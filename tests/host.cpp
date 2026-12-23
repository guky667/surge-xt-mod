// Loads the bundle the way mod-host does and checks the behaviour a player relies on.
// host_test <surge-xt.so> <bundle dir>
#include <dlfcn.h>
#include <lv2/core/lv2.h>
#include <lv2/atom/atom.h>
#include <lv2/atom/util.h>
#include <lv2/state/state.h>
#include <lv2/urid/urid.h>
#include "control-input-port-change-request.h"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <map>
#include <regex>
#include <string>
#include <thread>
#include <vector>

static std::map<std::string, LV2_URID> urids;
static LV2_URID mapUri(LV2_URID_Map_Handle, const char *u) { return urids.emplace(u, urids.size() + 1).first->second; }
static std::map<std::string, int> sym;
static std::vector<float> defaults;
static int fails = 0;
static constexpr int kFirst = 12;    // the first parameter port, after audio, MIDI and the plugin's own controls
static int kLoad = 0;                // the CPU meter, an output
static void check(bool ok, const char *what) { printf("%s  %s\n", ok ? "ok  " : "FAIL", what); fails += !ok; }

struct Inst
{
    static constexpr int N = 128;
    const LV2_Descriptor *d;
    std::vector<float> ctl = defaults;
    float in[2][N]{}, out[2][N]{};
    alignas(8) uint8_t ev[4096]{};
    int requests = 0;
    LV2_ControlInputPort_Change_Request req{this, [](LV2_ControlInputPort_Change_Request_Handle h, uint32_t i, float v) {
        auto t = (Inst *)h; t->ctl[i] = v; t->requests++; return LV2_CONTROL_INPUT_PORT_CHANGE_SUCCESS; }};
    LV2_URID_Map map{nullptr, mapUri};
    LV2_Handle h;
    std::vector<std::vector<uint8_t>> pending;
    double peak = 0, busiest = 0, total = 0;
    Inst(const LV2_Descriptor *d_, const std::string &bundle) : d(d_)
    {
        LV2_Feature a{LV2_URID__map, &map}, b{LV2_CONTROL_INPUT_PORT_CHANGE_REQUEST_URI, &req};
        const LV2_Feature *f[] = {&a, &b, nullptr};
        h = d->instantiate(d, 48000, bundle.c_str(), f);
        for (int i = 0; i < 2; ++i) d->connect_port(h, i, in[i]), d->connect_port(h, 2 + i, out[i]);
        d->connect_port(h, 4, ev);
        for (size_t i = 5; i < ctl.size(); ++i) d->connect_port(h, i, &ctl[i]);
        d->activate(h);
    }
    ~Inst() { d->deactivate(h); d->cleanup(h); }
    void midi(int a, int b, int c) { pending.push_back({(uint8_t)a, (uint8_t)b, (uint8_t)c}); }
    float &operator[](const char *s) { return ctl.at(sym.at(s)); }
    double run(int blocks, bool realtime = false)
    {
        double e = 0; busiest = total = 0;
        for (int k = 0; k < blocks; ++k)
        {
            auto s = (LV2_Atom_Sequence *)ev;
            s->atom.type = mapUri(nullptr, LV2_ATOM__Sequence); s->atom.size = sizeof(LV2_Atom_Sequence_Body);
            s->body.unit = s->body.pad = 0;
            for (auto &m : pending)
            {
                auto x = (LV2_Atom_Event *)(ev + sizeof(LV2_Atom) + s->atom.size);
                x->time.frames = 5; x->body.type = mapUri(nullptr, "http://lv2plug.in/ns/ext/midi#MidiEvent"); x->body.size = 3;
                memcpy(x + 1, m.data(), 3); s->atom.size += sizeof(LV2_Atom_Event) + 8;
            }
            pending.clear();
            auto t = std::chrono::steady_clock::now();
            d->run(h, N);
            double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t).count();
            total += dt; busiest = std::max(busiest, dt);
            for (auto &c : out) for (float v : c) { e += v * v; if (!std::isfinite(v)) e = NAN; peak = std::max(peak, (double)fabsf(v)); }
            if (realtime) std::this_thread::sleep_for(std::chrono::microseconds(500));
        }
        return sqrt(e / blocks / N / 2);
    }
};

int main(int, char **v)
{
    const std::string bundle = v[2];
    std::ifstream f(bundle + "/surge-xt.ttl");
    std::regex re("lv2:index (\\d+) ; lv2:symbol \"([^\"]+)\"(?:.*lv2:default ([-0-9.]+))?");
    std::smatch m;
    for (std::string l; std::getline(f, l);)
        if (std::regex_search(l, m, re) && l.find("lv2:port") != std::string::npos)
            (m[2] == "load" ? kLoad = std::stoi(m[1]) : sym[m[2]] = std::stoi(m[1])), defaults.push_back(m[3].matched ? std::stof(m[3]) : 0);
    void *lib = dlopen(v[1], RTLD_NOW);
    if (!lib) { puts(dlerror()); return 1; }
    auto d = ((LV2_Descriptor_Function)dlsym(lib, "lv2_descriptor"))(0);
    printf("%zu ports\n", defaults.size());

    auto t = std::chrono::steady_clock::now();
    Inst a(d, bundle);
    if (!a.h) { puts("instantiate failed"); return 1; }
    printf("instantiate %.2f s\n", std::chrono::duration<double>(std::chrono::steady_clock::now() - t).count());
    check(a.run(100) < 1e-6, "silent without notes");
    check(a.requests == 0, "defaults in the TTL match the engine");
    a.midi(0x90, 48, 100); a.midi(0x90, 55, 100);
    const double open = a.run(200);
    check(open > 1e-3, "MIDI notes sound");

    a["a_filter1_type"] = 1; a["a_filter1_cutoff"] = -40;
    a.run(100);
    const double closed = a.run(200);
    printf("     rms %.4f -> %.4f\n", open, closed);
    check(closed < open * 0.8, "closing the filter from its port is audible");

    // NRPN: parameter number = port index - kFirst
    auto nrpn = [&](Inst &i, const char *s, int val) {
        const int n = sym.at(s) - kFirst;
        i.midi(0xb0, 99, n >> 7); i.midi(0xb0, 98, n & 127); i.midi(0xb0, 6, val >> 7); i.midi(0xb0, 38, val & 127); };
    nrpn(a, "a_filter1_cutoff", 16383); nrpn(a, "macro3", 8192); nrpn(a, "volume", 0);
    a.run(60);
    check(a["a_filter1_cutoff"] == 70, "NRPN moves the cutoff port to its top");
    check(fabsf(a["macro3"] - .5f) < .01f, "NRPN moves a macro");
    check(a["volume"] == -48, "NRPN moves the volume port");
    a["volume"] = 0; a["fx_disable"] = 5; a.run(20);
    check(a["fx_disable"] == 5, "FX disable mask holds");

    // Every port, both ends: nothing crashes, blows up or gets fought over.
    {
        Inst s(d, bundle); s.run(10); s.midi(0x90, 48, 100); bool finite = true;
        for (auto &[n, i] : sym)
            if (i >= kFirst) for (float x : {0.f, 1.f, defaults[i]}) { s.ctl[i] = x; finite &= std::isfinite(s.run(1)); }
        check(finite, "every parameter swept without NaN");
    }

    // A patch change moves the ports, and survives save / restore.
    a.requests = 0;
    a["patch"] = 60; a.midi(0x80, 48, 0); a.midi(0x80, 55, 0);
    a.run(400, true);
    printf("     %d ports moved by the patch\n", a.requests);
    check(a.requests > 20, "patch change moves the ports");
    const int before = a.requests; a.run(100);
    check(a.requests == before, "ports settle after a patch change");
    a["a_osc1_pitch"] = 7; a["macro1"] = .25f; a.run(20);
    using Store = std::map<LV2_URID, std::pair<std::vector<uint8_t>, LV2_URID>>;
    Store store;
    auto si = (const LV2_State_Interface *)d->extension_data(LV2_STATE__interface);
    si->save(a.h, [](LV2_State_Handle h, uint32_t k, const void *p, size_t n, uint32_t ty, uint32_t) {
        (*(Store *)h)[k] = {std::vector<uint8_t>((const uint8_t *)p, (const uint8_t *)p + n), ty}; return LV2_STATE_SUCCESS; }, &store, 0, nullptr);
    auto get = [](LV2_State_Handle h, uint32_t k, size_t *n, uint32_t *ty, uint32_t *fl) -> const void * {
        auto &s = *(Store *)h; if (!s.count(k)) return nullptr;
        *n = s[k].first.size(); *ty = s[k].second; *fl = 0; return s[k].first.data(); };
    for (int order = 0; order < 2; ++order)
    {
        Inst b(d, bundle);
        if (order) { for (size_t i = 5; i < a.ctl.size(); ++i) b.ctl[i] = a.ctl[i]; b.run(3); }
        si->restore(b.h, get, &store, 0, nullptr);
        if (!order) for (size_t i = 5; i < a.ctl.size(); ++i) b.ctl[i] = a.ctl[i];
        b.run(200, true);
        int diff = 0;
        for (auto &[n, i] : sym) if (i >= kFirst && fabsf(a.ctl[i] - b.ctl[i]) > 1e-3f) { if (diff++ < 5) printf("     %s %g vs %g\n", n.c_str(), a.ctl[i], b.ctl[i]); }
        check(diff == 0 && b["patch"] == 60 && b["a_osc1_pitch"] == 7, order ? "pedalboard restore, ports first" : "pedalboard restore, state first");
    }
    if (getenv("PROFILE"))
    {
        a.run(1500);
        for (int r = 0; r < 3; ++r)
        {
            for (int n : {48, 55, 60, 64}) a.midi(0x90, n, 100);
            for (int k = 0; k < 300; ++k) { a.run(1); if (k < 4 || a.busiest > .06 * 128 / 48000.) printf("     round %d block %d: %.1f%%\n", r, k, a.busiest * 48000 / 128 * 100); }
            for (int n : {48, 55, 60, 64}) a.midi(0x80, n, 0);
            a.run(1500);
        }
    }
    // Notes that never get their note-off: panic silences them, and playing on still works.
    {
        Inst p(d, bundle); p.midi(0x90, 48, 100); p.midi(0x90, 52, 100); p.midi(0xb0, 64, 127);
        check(p.run(100) > 1e-3, "stuck notes ring");
        p["panic"] = 1; p.run(1); p["panic"] = 0; p.run(10);
        check(p.run(50) < 1e-6, "panic silences them");
        p.midi(0x90, 50, 100);
        check(p.run(50) > 1e-3, "notes play after panic");
        // released while a new patch loads
        p["patch"] = 60; p.run(8, true); p.midi(0x80, 50, 0); p.run(300, true); p.run(6000);
        check(p.run(50) < 1e-4, "a note released during a patch change ends");
    }
    {
        auto level = [&](float on, int velocity) {
            Inst p(d, bundle); p["a_vca_velsense"] = -30; p["max_velocity"] = on; p.run(10); p.midi(0x90, 48, velocity); return p.run(200); };
        const double soft = level(0, 20), hard = level(0, 127), forced = level(1, 20);
        printf("     velocity 20: %.4f, 127: %.4f, 20 with Max Velocity: %.4f\n", soft, hard, forced);
        check(soft < hard * .7 && fabs(forced / hard - 1) < .1, "Max Velocity plays soft notes at full level");
    }
    // The Lighten group, on a patch that plays both scenes at once.
    {
        const int dual = 63;            // Brass/JX-10 Double Brass
        auto play = [&](const char *s, float v) {
            Inst p(d, bundle); p["patch"] = dual; p.run(400, true);
            if (s) p[s] = v;
            p.run(4);
            for (int n : {48, 52, 55}) p.midi(0x90, n, 100);
            p.run(300); const double rms = p.run(600);
            if (s) check(p[s] == v && rms > 1e-3, (std::string(s) + " still sounds").c_str());
            return p.total; };
        const double all = play(nullptr, 0), layer = play("layer", 1), notes = play("max_notes", 1), dry = play("effects", 0);
        printf("     time: all %.4f, one layer %.4f, one note %.4f, no effects %.4f\n", all, layer, notes, dry);
        check(layer < all * .95 && notes < all * .95, "fewer voices save time");
        Inst p(d, bundle); p["patch"] = dual; p.run(400, true);
        for (int n : {48, 52, 55}) p.midi(0x90, n, 100);
        p.run(300); p["layer"] = 2; check(p.run(200) > 1e-3, "dropping a layer under held notes");
        p.midi(0x80, 48, 0); p.midi(0x80, 52, 0); p.midi(0x80, 55, 0); p.run(4000);
        check(p.run(50) < 1e-4, "no note hangs after dropping a layer");
        check(p.ctl[kLoad] > 0 && p.ctl[kLoad] < 100, "the load meter moves");
    }
    a.midi(0x90, 48, 100); a.midi(0x90, 55, 100); a.midi(0x90, 60, 100); a.midi(0x90, 64, 100);
    a.run(400);
    printf("     4 notes: average %.2f%%, busiest block %.2f%% of real time here\n", a.total / (400 * 128 / 48000.) * 100, a.busiest / (128 / 48000.) * 100);
    printf("%d failed\n", fails);
    return fails != 0;
}
