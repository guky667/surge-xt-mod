// Checks the behaviour a player relies on. host_test <surge-xt.so> <bundle dir>
#include "harness.h"
#include <atomic>
#include <ctime>

// The engine's sources of chance, replaced by fixed ones so that two takes can be compared sample by
// sample. The program is linked with -rdynamic, which puts these ahead of the C++ library's. A plugin
// with its own copy of that library, like the Dwarf's, keeps its own chance.
static std::atomic<unsigned> chance{1};
extern "C" {
long _ZNSt6chrono3_V212system_clock3nowEv() { return 123456789; }
unsigned _ZNSt13random_device9_M_getvalEv(void *) { return chance = chance * 1664525 + 1013904223; }
time_t time(time_t *p) { if (p) *p = 1000; return 1000; }
}
static void sameChance() { chance = 1; srand(1); }

int main(int, char **v)
{
    const std::string bundle = v[2];
    auto d = openPlugin(v[1], bundle);
    kFirst = sym.at("volume_FX1");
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
    Store store; save(a, store);
    for (int order = 0; order < 2; ++order)
    {
        Inst b(d, bundle);
        if (order) { for (size_t i = 5; i < a.ctl.size(); ++i) b.ctl[i] = a.ctl[i]; b.run(3); }
        load(b, store);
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
            Inst p(d, bundle); p["a_vca_velsense"] = -30; p["fixed_velocity"] = on; p.run(10); p.midi(0x90, 48, velocity); return p.run(200); };
        const double soft = level(0, 20), hard = level(0, 127), forced = level(127, 20), fixed = level(20, 127);
        printf("     velocity 20: %.4f, 127: %.4f, 20 fixed at 127: %.4f, 127 fixed at 20: %.4f\n", soft, hard, forced, fixed);
        check(soft < hard * .7 && fabs(forced / hard - 1) < .1 && fabs(fixed / soft - 1) < .1, "a fixed velocity replaces the played one");
    }
    // The sequencer in the plugin
    {
        Inst p(d, bundle); p["seq_run"] = 1; p["seq_rate"] = 7; p.run(10);
        check(p.run(50) < 1e-6 && p.meter("seq_position") == 0, "the sequencer waits for a key");
        p.midi(0x90, 48, 100); std::map<int, int> seen;
        for (int i = 0; i < 400; ++i) { p.run(1); seen[p.meter("seq_position")]++; }
        check(seen.size() == 16 && !seen.count(0), "it walks 16 steps by default");
        p["seq_length"] = 64; seen.clear();
        for (int i = 0; i < 1600; ++i) { p.run(1); seen[p.meter("seq_position")]++; }
        check(seen.size() == 64 && !seen.count(0), "and 64 when asked");
        // Four beats of 1/32 steps, at the plugin's own tempo and then the pedalboard's 120
        auto stepsIn = [&](double seconds) {
            int steps = 0;
            for (int i = 0, last = -1; i < seconds * 48000 / Inst::N; ++i)
            {
                p.run(1);
                if (const int at = p.meter("seq_position"); at != last) last = at, ++steps;
            }
            return steps; };
        p["seq_bpm"] = 60; p.run(8);
        const int slow = stepsIn(4), slowBpm = p.meter("tempo");
        p["seq_bpm"] = 0; p.run(8);
        const int board = stepsIn(2);
        check(abs(slow - 32) < 2 && slowBpm == 60 && abs(board - 32) < 2 && p.meter("tempo") == 120, "it has its own tempo, or the pedalboard's");
        p.midi(0x80, 48, 0); p.run(500);
        check(p.run(50) < 1e-5 && p.meter("seq_position") == 0, "and stops with the key");
        p["seq_hold"] = 1; p.run(5); p.midi(0x90, 48, 100); p.midi(0x80, 48, 0); p.run(500);
        check(p.run(100) > 1e-3, "Hold keeps it going");
        p["patch"] = 60; p.run(400, true);
        check(p.run(200) > 1e-3, "it goes on through a patch change");
        p["panic"] = 1; p.run(1); p["panic"] = 0; p.run(20);
        check(p.run(200) < 1e-6, "PANIC stops it");
        p.midi(0x90, 48, 100); p.midi(0x80, 48, 0); p.run(100); p["seq_run"] = 0; p.run(3000);
        check(p.run(50) < 1e-4, "so does switching it off");

        // Recording: keys, the Rest control and the sustain pedal. The first key is the root.
        p["seq_record"] = 1; p.run(5);
        for (int n : {60, 63, -1, 72})
        {
            if (n < 0) { p["seq_rest"] = 1; p.run(1); p["seq_rest"] = 0; }
            else p.midi(0x90, n, 100), p.midi(0x80, n, 0);
            p.run(20);
        }
        p.midi(0xb0, 64, 127); p.midi(0xb0, 64, 0); p.run(5); p["seq_record"] = 0; p.run(8);
        check(p["seq_step1"] == 0 && p["seq_step2"] == 3 && p["seq_step3"] == -25 && p["seq_step4"] == 12 &&
              p["seq_step5"] == -25 && p["seq_length"] == 5, "recording a sequence from the keys");
        p["seq_record"] = 1; p.run(5);
        for (int i = 0; i < 64; ++i) { p.midi(0x90, 48 + i % 13, 100); p.midi(0x80, 48 + i % 13, 0); p.run(20); }
        p.run(8);
        check(p["seq_record"] == 0 && p["seq_length"] == 64 && p["seq_step64"] == 63 % 13 && p["seq_step17"] == 3, "recording stops by itself after 64 steps");
        p["seq_record"] = 1; p.run(5);
        p.midi(0x90, 67, 100); p.midi(0x90, 60, 100); p.run(1); p.midi(0x80, 67, 0); p.midi(0x80, 60, 0); p.run(30);
        p.midi(0x90, 62, 100); p.run(3); p.midi(0x90, 69, 100); p.run(3); p.midi(0x80, 62, 0); p.midi(0x80, 69, 0); p.run(30);
        p.midi(0x90, 64, 100); p.midi(0x80, 64, 0); p.run(5); p["seq_record"] = 0; p.run(8);
        check(p["seq_step1"] == 0 && p["seq2_step1"] == 7 && p["seq_step2"] == 2 && p["seq2_step2"] == 9 && p["seq_step3"] == 4 &&
              p["seq2_step3"] == -25 && p["seq_length"] == 3, "two keys together record both voices");
        p["seq_edit_step"] = 1; p.run(8); check(p["seq_edit_note2"] == 7, "Edit Note 2 shows the second voice");
        p["seq_edit_note2"] = 12; p.run(8); check(p["seq2_step1"] == 12 && p["seq_step1"] == 0, "and changes it");
        p["seq_clear2"] = 1; p.run(1); p["seq_clear2"] = 0; p.run(8);
        check(p["seq2_step1"] == -25 && p["seq2_step2"] == -25 && p["seq_step3"] == 4 && p["seq_edit_note2"] == -25, "clearing the second voice leaves the first");
        p["seq_clear"] = 1; p.run(1); p["seq_clear"] = 0; p.run(8);
        check(p["seq_step1"] == -25 && p["seq_step64"] == -25, "clearing the first voice");
        for (int k = 1; k <= 64; ++k) p[("seq_step" + std::to_string(k)).c_str()] = (k - 1) % 13;
        p["seq_length"] = 64; p.run(8);
        p["seq_step2"] = 3; p["seq_edit_step"] = 64; p.run(8); check(p["seq_edit_note"] == 63 % 13, "Edit Step reaches the last one");
        p["seq_edit_step"] = 2; p.run(8); check(p["seq_edit_note"] == 3, "Edit Step shows the step's note");
        p["seq_edit_note"] = 5; p.run(8); check(p["seq_step2"] == 5 && p["seq_step1"] == 0, "Edit Note changes that step");
        p["seq_step2"] = 7; p.run(8); check(p["seq_edit_note"] == 7, "and follows it");

        p["patch"] = 0; p.run(400, true);
        p["patch_next"] = 1; p.run(1); p["patch_next"] = 0; p.run(400, true);
        check(p["patch"] == 1, "next patch");
        for (int k = 0; k < 2; ++k) { p["patch_prev"] = 1; p.run(1); p["patch_prev"] = 0; p.run(400, true); }
        check(p["patch"] == 640, "previous patch wraps round");
        const int n = 1000 + sym.at("seq_length") - sym.at("panic");
        p.midi(0xb0, 99, n >> 7); p.midi(0xb0, 98, n & 127); p.midi(0xb0, 6, 127); p.run(8);
        check(p["seq_length"] == 64, "NRPN moves the plugin's own controls");
    }
    // Motion: the patch's own sequences
    {
        Inst p(d, bundle); p.run(200);
        check(p["motion"] == 0 && p.meter("motion_found") == 0, "Init Saw has no motion");
        auto lanes = [](Inst &i) { return std::popcount((unsigned)i.meter("motion_found")); };
        for (std::string kind : {"motion_filter", "motion_pitch", "motion_volume"})
        {
            p[kind.c_str()] = 1; p.run(1); p[kind.c_str()] = 0; p.run(200);
            p.midi(0x90, 48, 100); p.run(47);
            double l[4]; for (auto &x : l) x = p.run(47);
            p.midi(0x80, 48, 0); p.run(1000);
            printf("     %s: lane %g, moves %g, levels %.3f %.3f %.3f %.3f\n", kind.c_str(), p["motion"], p.meter("motion_moves"), l[0], l[1], l[2], l[3]);
            check(p["motion"] > 0 && p["motion_rate"] == 0 && p["motion_length"] == 0 && p["motion_step3"] != p["motion_step4"], (kind + " adds a sequence").c_str());
        }
        check(p.meter("motion_moves") == 3 && lanes(p) == 3, "three sequences, the last moves the volume");
        p["motion_step5"] = 1; p.run(8); check(p["motion_step5"] == 0, "volume steps can't boost");
        p["motion_step5"] = -.5f; p["motion_step40"] = -.25f; p["motion_length"] = 0; p.run(8); p["motion_length"] = 7; p.run(8);
        Store store; save(p, store);
        Inst r(d, bundle); r.run(20); load(r, store); r.run(200);
        check(r["motion"] > 0 && lanes(r) == 3, "motion comes back with the pedalboard");
        r["motion"] = p["motion"]; r.run(50);
        check(r["motion_step5"] == -.5f && r["motion_step40"] == -.25f && r["motion_length"] == 7 && r["motion_rate"] == 0, "with its steps");
        p["motion_length"] = 0; p.run(8);
        {
            // The note sequencer starts a note on every step: the sequence has to go on through them.
            auto levels = [&](Inst &i, int steps) {
                i["seq_run"] = 1; i["seq_gate"] = 90; i["seq_rate"] = 3; i.run(8);
                i.midi(0x90, 48, 100);
                std::vector<double> r(steps);
                for (int at = 0; at <= steps;)
                {
                    const double level = i.run(1);
                    at = i.meter("seq_position");
                    if (at && at <= steps) r[at - 1] = std::max(r[at - 1], level);
                }
                i.midi(0x80, 48, 0); i["seq_run"] = 0; i.run(1000);
                return r; };
            Inst q(d, bundle); q.run(200);
            q["motion_volume"] = 1; q.run(1); q["motion_volume"] = 0; q.run(50);
            q["seq_length"] = 24;
            for (int k = 1; k <= 24; ++k) q[("seq_step" + std::to_string(k)).c_str()] = 0;
            auto follows = [&](int speed, int length, auto loud, const char *what) {
                for (int k = 1; k <= 64; ++k) q[("motion_step" + std::to_string(k)).c_str()] = loud(k) ? 0 : -1;
                q["motion_rate"] = speed; q["motion_length"] = length; q.run(20);
                const auto r = levels(q, 20);
                bool ok = true;
                for (int k = 2; k <= 20; ++k) ok &= (r[k - 1] > .06) == loud(length ? (k - 1) % length + 1 : k);
                check(ok, what);
                if (!ok) { for (double x : r) printf(" %.3f", x); puts(""); } };
            follows(0, 0, [](int k) { return k == 1 || k == 4 || k == 9 || k == 18; }, "modulation goes step by step with the notes, past 16");
            follows(4, 5, [](int k) { return k == 2 || k == 5; }, "or loops at its own length");
            check(q["seq_length"] == 24 && q["motion_length"] == 5, "without moving the sequencer");
        }
        p["motion_remove"] = 1; p.run(1); p["motion_remove"] = 0; p.run(200);
        check(lanes(p) == 2 && p["motion"] > 0 && p["motion_step5"] != -.5f, "removing one shows another");
        std::ifstream list(bundle + "/patches.txt");
        int n = 0, some = 0, all = 0;
        for (std::string l; std::getline(list, l); ++n)
            if (l.rfind("Sequences/", 0) == 0 && n % 5 == 0)
            {
                p["patch"] = n; p.run(30); p.run(60, true); p.run(200);
                ++all; some += p["motion"] > 0;
            }
        printf("     motion found in %d of %d Sequences patches\n", some, all);
        check(some > all / 2, "factory sequences show up");
    }
    // A patch's own notes, moved to the sequencer or taken away: Acid Seq 1
    {
        auto press = [](Inst &p, const char *s) { p[s] = 1; p.run(2); p[s] = 0; p.run(200, true); };
        // How much the level and the pitch, as zero crossings, change between steps
        auto moves = [](Inst &p) {
            std::vector<int> crossings;
            for (int i = 0; i < 16; ++i)
            {
                int n = 0;
                for (int b = 0; b < 47; ++b) { p.run(1); for (int k = 1; k < Inst::N; ++k) n += (p.out[0][k] > 0) != (p.out[0][k - 1] > 0); }
                crossings.push_back(n);
            }
            const auto [low, high] = std::minmax_element(crossings.begin(), crossings.end());
            return *high / std::max(1., (double)*low); };
        Inst p(d, bundle); p["seq2_step3"] = 5; p.run(20);
        check(p.meter("patch_has") == 0, "Init Saw has no notes of its own");
        p["patch"] = 551; p.run(500, true);
        check(p.meter("patch_has") == 3, "Acid Seq 1 has");
        press(p, "seq_from_patch");
        const int notes[] = {11, 0, 25, 9, 3, 0, 25, 6};
        bool same = p["seq_length"] == 8 && p["seq_rate"] == 5 && p["seq_run"] == 1 && p["seq_gate"] == 100 && p["seq_glue"] == 1 && p["a_polymode"] == 0 && p["seq2_step3"] == -25;
        for (int i = 0; i < 8; ++i) same &= p[("seq_step" + std::to_string(i + 1)).c_str()] == notes[i];
        check(same && p.meter("patch_has") == 2, "they move into the sequencer");
        p.midi(0x90, 36, 100); p.run(20);
        const double playing = moves(p);
        p.midi(0x80, 36, 0); p.run(1500);
        Store store; save(p, store);
        Inst r(d, bundle); load(r, store); for (size_t i = 5; i < p.ctl.size(); ++i) r.ctl[i] = p.ctl[i];
        r.run(300, true);
        check(r.meter("patch_has") == 2 && r["seq_step1"] == 11, "and a pedalboard keeps that");
        p["seq_run"] = 0; press(p, "patch_strip");
        p.midi(0x90, 36, 100); p.run(1500);         // until the envelopes rest
        const double free = moves(p);
        printf("     crossings change by %.2f with the notes, %.2f without\n", playing, free);
        check(p.meter("patch_has") == 0 && playing > 2.5 && free < 1.5 && p.run(20) > 1e-3, "Strip leaves the bare sound");
        p["patch"] = 60; p.run(400, true); p["patch"] = 551; p.run(500, true);
        check(p.meter("patch_has") == 3, "and loading the patch again brings everything back");
    }
    // Glue: with a slow attack, only notes that go on into each other get loud
    {
        auto level = [&](float glue, int poly, bool chord) {
            Inst p(d, bundle); p["a_env1_attack"] = 0; p["a_polymode"] = poly; p["seq_run"] = 1; p["seq_length"] = 4; p["seq_rate"] = 7; p["seq_glue"] = glue;
            for (int i = 0; i < 4; ++i) p[("seq_step" + std::to_string(i + 1)).c_str()] = i * 4;       // lands on the chord's own keys
            p.run(20); p.midi(0x90, 48, 100); if (chord) p.midi(0x90, 52, 100), p.midi(0x90, 56, 100);
            p.run(600);
            const double r = p.run(100);
            p.midi(0x80, 48, 0); p.midi(0x80, 52, 0); p.midi(0x80, 56, 0); p.run(1500);
            check(p.run(50) < 1e-5, "no note stays on");
            return r; };
        for (int mode : {0, 1, 2})
            check(level(1, mode, false) > 3 * level(0, mode, false), "glued notes swell as one");
        check(level(1, 0, true) > 3 * level(0, 0, true), "and so do chords");
    }
    // Moving the whole sequence, and hearing one step of it
    {
        auto press = [](Inst &p, const char *s) { p[s] = 1; p.run(2); p[s] = 0; p.run(100, true); };
        Inst p(d, bundle);
        p["seq_step1"] = 22; p["seq_step2"] = 25; p["seq_step3"] = -25; p["seq2_step1"] = -4; p.run(20);
        press(p, "seq_up"); press(p, "seq_up"); press(p, "seq_up");
        check(p["seq_step1"] == 24 && p["seq2_step1"] == -2 && p["seq_step2"] == 25 && p["seq_step3"] == -25, "the sequence moves up, and stops at the end of the range");
        press(p, "seq_down");
        check(p["seq_step1"] == 23 && p["seq2_step1"] == -3 && p["seq2_step2"] == -25, "and down, while ties and rests stay");
        p["seq_audition"] = 7; p.run(100);
        const double on = p.run(100);
        p["seq_audition"] = -25; p.run(1000);
        check(on > 1e-3 && p.run(50) < 1e-5, "a step sounds while it is held");
        p["seq_audition"] = 7; p.run(4600);
        check(p.run(50) < 1e-5, "but not forever");
        p["seq_run"] = 1; p.run(20); p.midi(0x90, 48, 100); p.run(20); p["seq_audition"] = 3; p.run(20); p["seq_audition"] = -25; p.run(20);
        p.midi(0x80, 48, 0); p.run(1000);
        check(p.run(50) < 1e-5, "nothing hangs when the sequence is playing");
    }
    // The engine's rate, and how many cores it plays on
    for (int patch : {0, 63, 120})
    {
        auto play = [&](float oversample, float cores) {
            Inst p(d, bundle); p["oversample"] = oversample; p["cores"] = cores; p["patch"] = patch; p.run(400, true);
            for (int n : {48, 52, 55, 60}) p.midi(0x90, n, 100);
            p.run(100);
            return p.run(800); };
        const double half = play(0, 1), full = play(1, 1), shared = play(1, 2), three = play(0, 3);
        printf("     patch %d: %.4f at 48 kHz, %.4f at 96, %.4f and %.4f on more cores\n", patch, half, full, shared, three);
        const auto near = [](double a, double b) { return a > b / 1.26 && a < b * 1.26; };      // 2 dB
        check(near(half, full) && near(shared, full) && near(three, half), "as loud at either rate, on one core or more");
    }
    {
        Inst p(d, bundle); p["patch"] = 63; p.run(400, true);
        for (int n : {48, 52, 55, 60}) p.midi(0x90, n, 100);
        p.run(200);
        const double level = p.run(200);
        bool fine = true;
        for (int i = 0; i < 12; ++i)
        {
            p["oversample"] = i % 2 == 0; p["cores"] = i % 3 + 1; p.run(3 + i);
            const double x = p.run(60);
            fine &= std::isfinite(x) && x < level * 3;
            for (int n : {48, 52, 55, 60}) p.midi(0x90, n, 100);
            p.run(40);
        }
        check(fine && p.run(200) > level / 4, "both can change under held notes");
        for (int n : {48, 52, 55, 60}) for (int i = 0; i < 13; ++i) p.midi(0x80, n, 0);
        p.run(5000);
        check(p.run(50) < 1e-4, "and no note hangs");
    }
    // The audio inputs, through the template Audio In Mono Osc 1
    {
        std::ifstream list(bundle + "/patches.txt");
        int patch = 0;
        for (std::string l; std::getline(list, l) && l != "Templates/Audio In Mono Osc 1";) ++patch;
        auto play = [&](float oversample) {
            Inst p(d, bundle); p["oversample"] = oversample; p["patch"] = patch; p.run(400, true);
            const double silent = p.run(20);
            p.midi(0x90, 60, 100);
            double sum = 0;
            for (int b = 0; b < 400; ++b)
            {
                for (int k = 0; k < Inst::N; ++k) p.in[0][k] = p.in[1][k] = .3f * sinf((b * Inst::N + k) * .0576f);
                const double x = p.run(1);
                if (b >= 200) sum += x / 200;
            }
            return silent < 1e-6 ? sum : 0; };
        const double half = play(0), full = play(1);
        check(full > .01 && fabs(half / full - 1) < .05, "the audio inputs are as loud at either rate");
    }
    // What each LFO moves, also in layer B, and through a pedalboard
    {
        Inst p(d, bundle); p.run(200);
        check(p["a_lfo0_to"] == 1 && p["b_lfo11_to"] == 1, "Init Saw's LFOs move nothing");
        p["scene_active"] = 1; p["a_lfo2_to"] = 9; p["b_lfo0_to"] = 12; p["b_lfo0_rate"] = 1; p["b_lfo7_to"] = 2; p.run(100);
        p.midi(0x90, 48, 100); p.run(20);
        double low = 1, high = 0;
        for (int i = 0; i < 30; ++i) { const double x = p.run(12); low = std::min(low, x); high = std::max(high, x); }
        printf("     volume between %.4f and %.4f\n", low, high);
        check(high > low * 2, "a layer B LFO moves the volume");
        Store store; save(p, store);
        Inst r(d, bundle); load(r, store);
        for (size_t i = 5; i < p.ctl.size(); ++i) r.ctl[i] = p.ctl[i];
        r.run(300, true);
        check(r["a_lfo2_to"] == 9 && r["b_lfo0_to"] == 12 && r["b_lfo7_to"] == 2, "a pedalboard keeps the targets");
        r["b_lfo0_to"] = 1; r.run(100);
        check(r["b_lfo0_to"] == 1 && r["b_lfo7_to"] == 2 && r["a_lfo2_to"] == 9, "Off frees just that one");
        const int n = sym.at("a_lfo5_to") - kFirst;
        r.midi(0xb0, 99, n >> 7); r.midi(0xb0, 98, n & 127); r.midi(0xb0, 6, 127); r.midi(0xb0, 38, 127); r.run(60);
        check(r["a_lfo5_to"] == 14, "NRPN reaches the targets");

        // An LFO on each target: the note has to move, and the control has to say so.
        auto render = [&](int target) {
            sameChance();
            Inst p(d, bundle); p.run(10);
            for (auto [s, x] : std::map<const char *, float>{{"a_filter1_type", 1}, {"a_filter2_type", 1}, {"a_filter1_cutoff", 0}, {"a_filter2_cutoff", 0}, {"a_filter1_resonance", .5f},
                     {"a_f_balance", 0}, {"a_mute_o2", 0}, {"a_mute_o3", 0}, {"a_fm_switch", 1}, {"a_fm_depth", 0}, {"a_osc2_pitch", 3}, {"a_osc3_pitch", 5}, {"volume", -12},
                     {"a_lfo0_rate", 2}, {"a_lfo0_magnitude", .5f}}) p[s] = x;
            p.run(50); p["a_lfo0_to"] = target; p.run(50);
            check(p["a_lfo0_to"] == target, "  target stays");
            std::vector<float> r; p.midi(0x90, 48, 100);
            for (int k = 0; k < 200; ++k) { p.run(1); for (auto &c : p.out) r.insert(r.end(), c, c + Inst::N); }
            return r; };
        const auto off = render(1);
        const bool comparable = off == render(1);
        printf("     two takes are %s\n", comparable ? "identical" : "different, so not compared");
        for (int t = 2; t <= 14; ++t)
        {
            const auto on = render(t);
            double diff = 0, sum = 0;
            for (size_t i = 0; i < on.size(); ++i) diff += pow(on[i] - off[i], 2), sum += off[i] * off[i];
            printf("     target %d changes the sound by %.2f\n", t, sqrt(diff / sum));
            check(std::isfinite(diff) && (!comparable || diff > sum * 1e-3), "an LFO moves its target");
        }
    }
    // The Lighten group, on a patch that plays both scenes at once.
    {
        const int dual = 63;            // Brass/JX-10 Double Brass
        auto play = [&](const char *s, float v) {
            Inst p(d, bundle); p["cores"] = 1; p["patch"] = dual; p.run(400, true);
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
        check(p.meter("load") > 0 && p.meter("load") < 100, "the load meter moves");
    }
    a.midi(0x90, 48, 100); a.midi(0x90, 55, 100); a.midi(0x90, 60, 100); a.midi(0x90, 64, 100);
    a.run(400);
    printf("     4 notes: average %.2f%%, busiest block %.2f%% of real time here\n", a.total / (400 * 128 / 48000.) * 100, a.busiest / (128 / 48000.) * 100);
    printf("%d failed\n", fails);
    return fails != 0;
}
