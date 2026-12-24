// Checks Surge XT-S, and that its patches sound like the full version's. small_test <surge-xt.so> <bundle dir> [levels]
// A plugin with its own copy of the C++ library, like the Dwarf's, keeps its own chance: "levels" compares
// only how loud things are.
#include "harness.h"
#include <atomic>
#include <ctime>

// The engine's sources of chance, replaced by fixed ones so that two takes can be compared sample by
// sample. The program is linked with -rdynamic, which puts these ahead of the C++ library's.
static std::atomic<unsigned> chance{1};
extern "C" {
long _ZNSt6chrono3_V212system_clock3nowEv() { return 123456789; }
unsigned _ZNSt13random_device9_M_getvalEv(void *) { return chance = chance * 1664525 + 1013904223; }
time_t time(time_t *p) { if (p) *p = 1000; return 1000; }
}
static void sameChance() { chance = 1; srand(1); }

static std::vector<std::string> lines(const std::string &path)
{
    std::vector<std::string> r;
    std::ifstream f(path);
    for (std::string l; std::getline(f, l);) r.push_back(l);
    return r;
}

int main(int argc, char **v)
{
    const bool levels = argc > 3;
    const std::string bundle = v[2];
    const auto all = lines(bundle + "/patches.txt"), fit = lines(bundle + "/patches-s.txt");
    auto full = openPlugin(v[1], bundle, 0);
    const auto fullSym = sym, fullOuts = outs; const auto fullDefaults = defaults;
    sym.clear(); outs.clear(); defaults.clear();
    auto d = openPlugin(v[1], bundle, 1);
    const auto ownSym = sym, ownOuts = outs; const auto ownDefaults = defaults;
    kFirst = sym.at("osc1_type");
    auto useFull = [&](bool f) { sym = f ? fullSym : ownSym; outs = f ? fullOuts : ownOuts; defaults = f ? fullDefaults : ownDefaults; };
    auto held = [](Inst &p) { p.midi(0x90, 48, 100); p.run(20); return p.run(200); };
    auto release = [](Inst &p) { p.midi(0x80, 48, 0); p.run(800); };

    {
        Inst a(d, bundle);
        check(a.run(100) < 1e-6 && a.requests == 0, "defaults match the engine");
        const double open = held(a);
        a["filter1_type"] = 1; a["filter1_cutoff"] = -40; a.run(100);
        check(open > 1e-3 && a.run(200) < open * .8, "it plays, and the filter closes");
        a["volume"] = -48; a.run(20);
        check(a.run(50) < open * .05, "the last fixed control lands where it should");
        a["volume"] = 0; release(a);
        const int n = sym.at("lfo2_to") - kFirst;
        a.midi(0xb0, 99, n >> 7); a.midi(0xb0, 98, n & 127); a.midi(0xb0, 6, 127); a.midi(0xb0, 38, 127); a.run(20);
        check(a["lfo2_to"] == 14, "NRPN reaches an LFO's target");
    }
    {
        Inst s(d, bundle); s.run(10); s.midi(0x90, 48, 100); bool finite = true;
        for (auto &[n, i] : sym)
            if (i >= kFirst) for (float x : {0.f, 1.f, defaults[i]}) { s.ctl[i] = x; finite &= std::isfinite(s.run(2)); }
        check(finite, "every control swept without NaN");
    }

    // An LFO on each target: the note has to move, and the control has to say so.
    for (int t = 2; t <= 14; ++t)
    {
        auto render = [&](int target) {
            sameChance();
            Inst p(d, bundle); p.run(10);
            p["filter1_type"] = p["filter2_type"] = 1; p["filter1_cutoff"] = p["filter2_cutoff"] = 0; p["filter1_resonance"] = .5f;
            p["filter_balance"] = 0; p["osc2_mute"] = p["osc3_mute"] = 0; p["fm_mode"] = 1; p["fm_depth"] = 0;
            p["osc2_pitch"] = 3; p["osc3_pitch"] = 5; p["volume"] = -12;
            p["lfo1_rate"] = 2; p["lfo1_amount"] = .5f; p.run(20);
            p["lfo1_to"] = target; p.run(20);
            check(p["lfo1_to"] == target, "  target stays");
            std::vector<float> r; p.midi(0x90, 48, 100);
            for (int k = 0; k < 200; ++k) { p.run(1); r.insert(r.end(), p.out[0], p.out[0] + Inst::N); r.insert(r.end(), p.out[1], p.out[1] + Inst::N); }
            return r; };
        const auto off = render(1), again = render(1), on = render(t);
        double diff = 0, sum = 0;
        check(levels || off == again, "  two takes without it are identical");
        for (size_t i = 0; i < on.size(); ++i) diff += pow(on[i] - off[i], 2), sum += off[i] * off[i];
        printf("     target %d changes the sound by %.2f\n", t, sqrt(diff / sum));
        if (levels) continue;
        check(diff > sum * 1e-3 && std::isfinite(diff), "an LFO moves its target");
    }

    // Effects
    {
        Inst p(d, bundle); p.run(10);
        const double plain = held(p); release(p);
        const float first = p["fx1_type"], amount = p["fx1_amount"];
        printf("     Init Saw effects %g %g %g\n", first, p["fx2_type"], p["fx3_type"]);
        (void)amount;
        p["fx1_type"] = 5; p.run(100, true);
        const double dirty = held(p); p["fx1_knob4"] = 1; p.run(50); const double more = p.run(200); release(p);
        printf("     plain %.3f, distorted %.3f, more %.3f\n", plain, dirty, more);
        check(fabs(dirty / plain - 1) > .02 && fabs(more / dirty - 1) > .02, "a distortion and its knob");
        p["fx1_type"] = 0; p["fx2_type"] = 1; p.run(100, true);
        auto tail = [&](float x) { p["fx2_amount"] = x; p.run(50); held(p); p.midi(0x80, 48, 0); p.run(60); return p.run(100); };
        const double dry = tail(0), wet = tail(1);
        printf("     delay tail %.5f, %.5f\n", dry, wet);
        check(wet > dry * 3 + 1e-4, "a delay and its amount");
    }

    // The sequencer, with both voices over 64 steps, and a modulation row that leaves the three LFOs alone
    {
        Inst p(d, bundle); p.run(10);
        p["lfo1_to"] = 9; p["lfo2_to"] = 2; p["lfo3_to"] = 13; p.run(20);
        p["motion_volume"] = 1; p.run(1); p["motion_volume"] = 0; p.run(100);
        check(p["motion"] > 0 && p["lfo1_to"] == 9 && p["lfo2_to"] == 2 && p["lfo3_to"] == 13, "modulation gets its own LFO");
        p["seq_run"] = 1; p["seq_length"] = 64; p["seq_rate"] = 7;
        for (int i = 1; i <= 64; ++i) p[("seq_step" + std::to_string(i)).c_str()] = i % 12, p[("seq2_step" + std::to_string(i)).c_str()] = i % 12 + 7;
        p.run(10); p.midi(0x90, 48, 100); std::map<int, int> seen; double level = 0;
        for (int i = 0; i < 1600; ++i) { level += p.run(1); seen[p.meter("seq_position")]++; }
        check(seen.size() == 64 && !seen.count(0) && level > 1, "64 steps with two voices");
        p["patch"] = 60; p.run(400, true);
        check(p.run(200) > 1e-3 && p["seq2_step64"] == 64 % 12 + 7, "and on through a patch change");
        check(p.meter("load") > 0 && p.meter("load") < 100, "the load meter moves");
    }

    // A pedalboard brings everything back, also when an LFO or effect was switched off since the patch loaded.
    {
        int at = 0;
        Inst a(d, bundle);
        for (int i = 1; i < (int)fit.size() && !at; i += 7)
        {
            a["patch"] = i; a.run(300, true);
            if (a["lfo1_to"] != 1 && a["lfo2_to"] != 1 && a["fx1_type"] && a["fx2_type"]) at = i;
        }
        printf("     using %s\n", fit[at].c_str());
        check(at > 0, "a patch with two LFOs and two effects");
        a["lfo1_to"] = 1; a["fx1_type"] = 0; a["lfo3_to"] = 10; a["lfo3_rate"] = 3; a["macro2"] = .3f; a.run(100, true);
        Store store; save(a, store);
        Inst b(d, bundle); load(b, store);
        for (size_t i = 5; i < a.ctl.size(); ++i) b.ctl[i] = a.ctl[i];
        b.run(300, true);
        int diff = 0;
        for (auto &[n, i] : sym) if (i >= kFirst && fabsf(a.ctl[i] - b.ctl[i]) > 1e-3f) printf("     %s %g vs %g\n", n.c_str(), a.ctl[i], b.ctl[i]), ++diff;
        check(!diff && b["lfo1_to"] == 1 && b["lfo3_to"] == 10 && !b["fx1_type"], "pedalboard restore");
    }

    // Patches sound the same on both. How long a patch takes to load moves its free-running parts a little,
    // so two takes of the full version are also up to -35 dB apart. On two cores chance has no fixed order.
    {
        int off = 0, tried = 0;
        for (size_t i = 3; i < fit.size(); i += 40, ++tried)
        {
            const int inFull = std::find(all.begin(), all.end(), fit[i]) - all.begin();
            auto render = [&](bool f) {
                useFull(f); sameChance();
                Inst p(f ? full : d, bundle); p["cores"] = 1; p["oversample"] = 1; p["patch"] = f ? inFull : i; p.run(300, true);
                std::vector<float> r;
                for (int n : {48, 55}) p.midi(0x90, n, 100);
                for (int k = 0; k < 400; ++k) { p.run(1); r.insert(r.end(), p.out[0], p.out[0] + Inst::N); }
                return r; };
            const auto a = render(true), b = render(false);
            double sum = 0, other = 0, diff = 0;
            for (size_t k = 0; k < a.size(); ++k) sum += a[k] * a[k], other += b[k] * b[k], diff += pow(a[k] - b[k], 2);
            const double db = 10 * log10(diff / sum + 1e-30), louder = 10 * log10(other / sum);
            if ((levels ? fabs(louder) > 5 : db > -30) && ++off) printf("     %s: %.0f dB apart, level %+.1f dB\n", fit[i].c_str(), db, louder);
        }
        printf("     %d patches compared\n", tried);
        check(!off, "patches play as on the full version");
    }
    printf("%d failed\n", fails);
    return fails != 0;
}
