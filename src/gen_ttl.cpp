// Writes the TTL and the NRPN list from the engine itself, and the names that its face shows: gen_ttl <bundle dir> <names.json> (needs data/ and patches.txt in the bundle).
#include "targets.h"
#include <set>
#include "dsp/Oscillator.h"
#include "dsp/Effect.h"
#include <fstream>
#include <iostream>
#include <algorithm>
#include <regex>
#include <sstream>
#include <stdexcept>
using namespace r3;

struct Host : SurgeSynthesizer::PluginLayer
{
    void surgeParameterUpdated(const SurgeSynthesizer::ID &, float) override {}
    void surgeMacroUpdated(long, float) override {}
};

static std::string clean(std::string s)
{
    std::string r;
    for (char c : s)
        if (c == '"' || c == '\\') r += '\\', r += c;
        else r += c;
    return r;
}

// What someone would turn or switch while playing. MOD's settings, where controls are assigned to the Dwarf, list
// only these. The rest is for preparing a sound, on the face, and has its NRPN.
static bool isLive(const std::string &symbol)
{
    static const std::regex live(
        "panic|patch|patch_prev|patch_next|fixed_velocity|volume|macro[1-8]|layer|effects|cores|"
        "seq_(run|hold|glue|rate|length|swing|gate|direction|down|up)|volume_FX[12]|"
        "[ab]_(octave|portamento|level_o[123]|mute_o[123]|level_noise|fm_depth|osc[123]_param0|filter[12]_(cutoff|resonance|envmod)|"
        "ws_drive|feedback|env[12]_(attack|decay|sustain|release)|lfo[012]_(rate|magnitude)|volume|pan2|send_fx_[12])");
    return std::regex_match(symbol, live);
}

// Where the settings list one of Surge's parameters
static std::string groupOf(const Parameter *p)
{
    std::string name = p->get_storage_name();
    if (name == "volume") return "Play";
    if (p->scene > 0) name = name.substr(2);
    const auto is = [&](std::initializer_list<const char *> starts) {
        return std::any_of(starts.begin(), starts.end(), [&](const char *s) { return !name.rfind(s, 0); }); };
    if (p->ctrlgroup == cg_FX || is({"send_fx", "volume_FX", "fx_"})) return "Effects";
    if (!p->scene) return "Layers";
    const std::string layer = p->scene == 1 ? "A " : "B ";
    if (p->ctrlgroup == cg_LFO) return layer + "LFOs";
    if (p->ctrlgroup == cg_OSC || p->ctrlgroup == cg_MIX || is({"fm_", "drift", "noisecol"})) return layer + "Oscillators";
    if (p->ctrlgroup == cg_FILTER || is({"feedback", "fb_config", "f_balance", "lowcut", "ws_", "f2_", "ktrkroot"})) return layer + "Filters";
    return layer + "Voice + Env";
}

static int write(SurgeSynthesizer *s, const std::string &dir, const std::vector<std::string> &patches)
{
    const std::string file = "surge-xt", uri = "urn:guky667:" + file;
    std::ostringstream ownCsv;
    std::ofstream o(dir + "/" + file + ".ttl"), csv(dir + "/parameters.csv");
    csv << "nrpn,symbol,name,min,max\n";
    o << R"(@prefix atom:  <http://lv2plug.in/ns/ext/atom#> .
@prefix doap:  <http://usefulinc.com/ns/doap#> .
@prefix foaf:  <http://xmlns.com/foaf/0.1/> .
@prefix lv2:   <http://lv2plug.in/ns/lv2core#> .
@prefix mod:   <http://moddevices.com/ns/mod#> .
@prefix midi:  <http://lv2plug.in/ns/ext/midi#> .
@prefix pg:    <http://lv2plug.in/ns/ext/port-groups#> .
@prefix rdf:   <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix pprops: <http://lv2plug.in/ns/ext/port-props#> .
@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .
@prefix rsz:   <http://lv2plug.in/ns/ext/resize-port#> .
@prefix state: <http://lv2plug.in/ns/ext/state#> .
@prefix time:  <http://lv2plug.in/ns/ext/time#> .
@prefix urid:  <http://lv2plug.in/ns/ext/urid#> .

)" << "<" << uri << ">" << R"(
    a lv2:Plugin , lv2:InstrumentPlugin , doap:Project ;
    doap:name "Surge XT" ;
    doap:license <https://spdx.org/licenses/GPL-3.0-or-later> ;
    doap:maintainer [ foaf:name "guky667" ] ;
    rdfs:comment "Surge XT, the open source hybrid synthesizer by the Surge Synth Team, on MOD. Every parameter is a control here and an NRPN (see parameters.csv)." ;
    lv2:minorVersion 0 ; lv2:microVersion 1 ;
    # Raise this in every build: browsers keep a plugin's face and pictures for a year, by version.
    mod:releaseNumber 18 ;
    lv2:requiredFeature urid:map ;
    lv2:optionalFeature <http://kx.studio/ns/lv2ext/control-input-port-change-request> ;
    lv2:extensionData state:interface ;
)";
    int idx = 0;
    const char *io[4][3] = {{"Input", "in_l", "In L"}, {"Input", "in_r", "In R"},
                            {"Output", "out_l", "Out L"}, {"Output", "out_r", "Out R"}};
    for (auto &a : io)
        o << "    lv2:port [ a lv2:" << a[0] << "Port , lv2:AudioPort ; lv2:index " << idx++ << " ; lv2:symbol \""
          << a[1] << "\" ; lv2:name \"" << a[2] << "\" ] ;\n";
    o << "    lv2:port [ a lv2:InputPort , atom:AtomPort ; lv2:index " << idx++
      << " ; lv2:symbol \"events\" ; lv2:name \"MIDI In\" ; atom:bufferType atom:Sequence ;"
         " atom:supports midi:MidiEvent , time:Position ; rsz:minimumSize 8192 ] ;\n";

    // The settings list the controls by group, in this order, whatever the order of the ports. What they
    // leave out has to come last: they start and end a group at its first and last port, hidden or not.
    std::vector<std::string> groups{"Play", "Lighten", "Sequencer",
        "A Oscillators", "A Filters", "A Voice + Env", "A LFOs", "B Oscillators", "B Filters", "B Voice + Env", "B LFOs", "Effects", "On the face"};
    auto port = [&](const std::string &sym, const std::string &name, float def, float lo, float hi,
                    std::string props, std::string group, const std::vector<std::pair<float, std::string>> &pts) {
        if (!isLive(sym)) group = groups.back(), props += std::string(props.empty() ? "" : " , ") + "pprops:notOnGUI";
        const auto g = std::find(groups.begin(), groups.end(), group) - groups.begin();
        if (g == (long)groups.size()) throw std::runtime_error("no group " + group);
        o << "    lv2:port [ a lv2:InputPort , lv2:ControlPort ; lv2:index " << idx++ << " ; lv2:symbol \"" << sym
          << "\" ; lv2:name \"" << clean(name) << "\" ; lv2:default " << std::to_string(def) << " ; lv2:minimum "
          << std::to_string(lo) << " ; lv2:maximum " << std::to_string(hi) << " ; pg:group <" << uri << "#g" << g << ">";
        if (!props.empty()) o << " ; lv2:portProperty " << props;
        for (auto &[x, l] : pts)
            o << " ;\n        lv2:scalePoint [ rdfs:label \"" << clean(l) << "\" ; rdf:value " << std::to_string(x) << " ]";
        o << " ] ;\n";
    };

    std::vector<std::pair<float, std::string>> pts;
    auto note = [](int n) -> std::string {
        if (n == Sequencer::kRest) return "Rest";
        if (n == Sequencer::kTie) return "Tie";
        return (n > 0 ? "+" : "") + std::to_string(n);
    };
    const auto own = ownControls(patches.size());
    for (size_t i = 0; i < own.size(); ++i)
    {
        const auto &c = own[i];
        const int id = kPanic + i;
        const char *props[] = {"lv2:toggled , pprops:trigger", "lv2:toggled", "lv2:integer", "lv2:integer , lv2:enumeration", ""};
        pts.clear();
        for (int x = c.lo; c.kind == OwnControl::kChoice && x <= c.hi; ++x)
        {
            std::string l;
            if (id == kPatch) l = patches[x];
            else if (id == kLayer) l = std::array{"As patch", "A only", "B only"}[x];
            else if (id == kSeqRate) l = kRates[x].name;
            else if (id == kMotionRate) l = !x ? "As sequencer" : x <= (int)std::size(kRates) ? kRates[x - 1].name : "Other";
            else if (id == kSeqDirection) l = std::array{"Forward", "Backward", "Ping-pong", "Random"}[x];
            else if (id == kMotion)
                l = !x ? "None" : std::string(x > n_lfos ? "B" : "A") + ((x - 1) % n_lfos < n_lfos_voice ? " LFO " : " S-LFO ") + std::to_string((x - 1) % n_lfos_voice + 1);
            else l = note(x);
            pts.push_back({(float)x, l});
        }
        if (id >= kSeqStep1 && id <= kSeqStepLast)     // every note named, 64 times over, would be half the file
            pts = {{Sequencer::kRest, "Rest"}, {Sequencer::kTie, "Tie"}};
        port(c.symbol, c.name, c.def, c.lo, c.hi, props[c.kind], c.group, pts);
        ownCsv << kOwnNrpn + i << ',' << c.symbol << ",\"" << c.name << "\"," << c.lo << ',' << c.hi << '\n';
    }

    // A parameter as a port, with the engine's own range and choices
    auto engine = [&](int i, const std::string &sym, const std::string &name, const std::string &group, int nrpn) {
        Parameter *p = s->storage.getPatch().param_ptr[i];
        const bool norm = isNormalised(p);
        std::string props;
        float lo = 0, hi = 1, def = norm ? p->get_value_f01() : rawValue(p);
        pts.clear();
        if (!norm && p->valtype == vt_int)
        {
            lo = p->val_min.i, hi = std::max(p->val_max.i, p->val_min.i + 1);
            if (p == &s->storage.getPatch().fx_disable) lo = 0, hi = kFxMask;
            props = "lv2:integer";
            for (int x = p->val_min.i; x <= p->val_max.i && hi - lo < 200; ++x)
                pts.push_back({(float)x, p->get_display(true, Parameter::intScaledToFloat(x, p->val_max.i, p->val_min.i))});
            // A choice between names, rather than a number
            auto named = [](const auto &x) { return x.second.size() && (isalpha(x.second[0]) || x.second.find(" > ") != x.second.npos); };
            std::set<std::string> different;
            for (auto &x : pts) different.insert(x.second);
            if (p->is_discrete_selection() || (different.size() == pts.size() && std::all_of(pts.begin(), pts.end(), named))) props += " , lv2:enumeration";
            else pts.clear();
        }
        else if (!norm && p->valtype == vt_bool) props = "lv2:toggled";
        else if (!norm) lo = p->val_min.f, hi = p->val_max.f;
        port(sym, name, def, lo, hi, props, group, pts);
        csv << nrpn << ',' << sym << ",\"" << name << "\"," << lo << ',' << hi << '\n';
    };
    auto macro = [&](int i, const std::string &sym, int nrpn) {
        const auto n = std::to_string(i + 1);
        port(sym, "Macro " + n, s->getMacroParameterTarget01(i), 0, 1, "", "Play", {});
        csv << nrpn << ',' << sym << ",\"Macro " << n << "\",0,1\n";
    };
    for (int i = 0; i < n_total_params; ++i)
    {
        Parameter *p = s->storage.getPatch().param_ptr[i];
        const bool norm = isNormalised(p);
        std::string name = p->get_full_name(), sym = p->get_storage_name();
        if (norm)
        {
            // the engine's name follows the loaded type, so number these instead
            const int n = atoi(sym.c_str() + sym.find_last_not_of("0123456789") + 1) + 1;
            name = (p->ctrlgroup == cg_OSC ? "Osc " : "FX ") + std::to_string(p->ctrlgroup_entry + 1) +
                   (p->ctrlgroup == cg_OSC && n == 1 ? " Shape" : " Param " + std::to_string(n));
        }
        if (p->scene > 0)
            name = (p->scene == 1 ? "A " : "B ") + name;
        engine(i, sym, name, groupOf(p), i);
    }
    for (int i = 0; i < kMacros; ++i)
        macro(i, "macro" + std::to_string(i + 1), n_total_params + i);
    Motion motion(s);
    const LfoTargets targets(s, &motion);
    auto target = [&](int n, const std::string &sym, const std::string &name, const std::string &group, int nrpn) {
        pts.clear();
        for (int t = 0; t <= LfoTargets::kTop; ++t) pts.push_back({(float)t, LfoTargets::kNames[t]});
        port(sym, name, targets.get(n), 0, LfoTargets::kTop, "lv2:integer , lv2:enumeration", group, pts);
        csv << nrpn << ',' << sym << ",\"" << name << "\",0," << LfoTargets::kTop << '\n';
    };
    for (int n = 0; n < kTargets; ++n)
    {
        // Next to that LFO's other controls, and named like them
        Parameter &shape = s->storage.getPatch().scene[n / n_lfos].lfo[n % n_lfos].shape;
        std::string sym = shape.get_storage_name(), name = shape.get_full_name();
        const std::string scene = n < n_lfos ? "A" : "B";
        name = scene + " " + name.substr(0, name.rfind(' ')) + " Moves";
        target(n, sym.substr(0, sym.rfind('_')) + "_to", name, scene + " LFOs", kFirstTarget + n);
    }
    csv << ownCsv.str();
    const std::tuple<const char *, const char *, int> outs[] = {{"load", "CPU Load", 200}, {"seq_position", "Seq Position", Sequencer::kSteps + 1},
        {"motion_found", "Motion Sequences Found", (1 << 2 * n_lfos) - 1}, {"motion_moves", "Motion Moves", 3}, {"tempo", "Tempo", 300},
        {"patch_has", "Patch Has (1 = notes, 2 = steps)", 3}};
    for (auto &[sym, name, hi] : outs)
        o << "    lv2:port [ a lv2:OutputPort , lv2:ControlPort ; lv2:index " << idx++ << " ; lv2:symbol \"" << sym
          << "\" ; lv2:name \"" << name << "\" ; lv2:default 0.0 ; lv2:minimum 0.0 ; lv2:maximum " << hi << ".0 ] ;\n";
    o << "    rdfs:seeAlso <manifest.ttl> .\n\n";
    for (size_t g = 0; g < groups.size(); ++g)
        o << "<" << uri << "#g" << g << "> a pg:InputGroup ; lv2:index " << g << " ; lv2:name \""
          << groups[g] << "\" ; lv2:symbol \"g" << g << "\" .\n";
    std::cout << file << ": " << idx << " ports, expected " << kPortCount << '\n';
    return idx != kPortCount;
}

// What the parameters of each oscillator and effect type are called, as JSON.
static void writeNames(SurgeSynthesizer *s, const std::string &path)
{
    auto &patch = s->storage.getPatch();
    std::ofstream o(path);
    auto list = [&](const char *key, int types, const auto &name, auto &params, auto start) {
        o << '"' << key << "\":[";
        for (int t = 0; t < types; ++t)
        {
            for (auto &p : params) p.set_type(ct_none);
            start(t);
            o << (t ? ",\n" : "\n") << "[\"" << name[t] << '"';
            for (auto &p : params) o << ",\"" << (p.ctrltype == ct_none ? "" : p.get_name()) << '"';
            o << ']';
        }
        o << ']';
    };
    auto &osc = patch.scene[0].osc[0];
    auto &fx = patch.fx[0];
    alignas(16) static unsigned char buffer[oscillator_buffer_size];
    o << '{';
    list("osc", n_osc_types, osc_type_names, osc.p, [&](int t) {
        osc.type.val.i = t;
        auto *d = spawn_osc(t, &s->storage, &osc, patch.scenedata[0], patch.scenedataOrig[0], buffer);
        d->init_ctrltypes(0, 0);
        d->~Oscillator();
    });
    o << ',';
    list("fx", n_fx_types, fx_type_names, fx.p, [&](int t) {
        fx.type.val.i = t;
        if (std::unique_ptr<Effect> e{spawn_effect(t, &s->storage, &fx, patch.globaldata)}) e->init_ctrltypes();
    });
    o << "}\n";
}

int main(int, char **v)
{
    const std::string dir = v[1];
    Host h;
    auto s = std::make_unique<SurgeSynthesizer>(&h, dir + "/data");
    s->setSamplerate(48000);
    auto load = [&](const std::string &p) { s->loadPatchByPath((dir + "/data/patches_factory/" + p + ".fxp").c_str(), -1, "Init"); };
    std::vector<std::string> patches;
    std::ifstream list(dir + "/patches.txt");
    for (std::string l; std::getline(list, l);)
        patches.push_back(l);
    load(patches[0]);
    const int bad = write(s.get(), dir, patches);
    writeNames(s.get(), v[2]);
    return bad;
}
