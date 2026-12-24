// The note sequencer on its own: 1000 frames a step, in blocks of 10.
#include "sequencer.h"
#include <cstdio>
#include <functional>
#include <map>
#include <string>
using Q = r3::Sequencer;
static int fails = 0;

// What it plays, as "note@from-to".
static std::string play(Q &q, int frames, std::function<void(int)> at = {})
{
    std::string log;
    std::map<int, int> on;
    for (int t = 0; t < frames; t += 10)
    {
        if (at) at(t);
        q.process(10, [&](int, int k, int) { if (on.count(k)) log += "!"; on[k] = t; },
                  [&](int, int k) { log += std::to_string(k) + "@" + std::to_string(on.at(k)) + "-" + std::to_string(t) + " "; on.erase(k); },
                  [&](const Q::Key *from, const Q::Key *to, int n) {
                      std::map<int, int> moved;
                      for (int i = 0; i < n; ++i) moved[to[i].key] = on.at(from[i].key), log += std::to_string(from[i].key) + ">" + std::to_string(to[i].key) + "@" + std::to_string(t) + " ";
                      for (int i = 0; i < n; ++i) on.erase(from[i].key);
                      on.merge(moved);
                      return true; });
    }
    for (auto [k, t0] : on) log += std::to_string(k) + "@" + std::to_string(t0) + "... ";
    return log;
}
static void same(const std::string &got, const std::string &want, const char *what)
{
    printf("%s  sequencer: %s\n", got == want ? "ok  " : "FAIL", what);
    if (got != want) printf("     got  %s\n     want %s\n", got.c_str(), want.c_str()), ++fails;
}
static Q make()
{
    Q q; q.stepFrames = 1000; q.length = 4;
    q.step[0][1] = 12; q.step[0][2] = Q::kRest; q.step[0][3] = 7;
    return q;
}

int main()
{
    Q q = make(); q.keyOn(0, 60, 100);
    same(play(q, 5000), "60@0-500 72@1000-1500 67@3000-3500 60@4000-4500 ", "steps, a rest and the loop");
    q = make(); q.keyOn(0, 60, 100); q.swing = .75;
    same(play(q, 4000), "60@0-750 72@1500-1750 67@3500-3750 ", "swing");
    q = make(); q.step[0][2] = Q::kTie; q.keyOn(0, 60, 100);
    same(play(q, 4000), "60@0-500 72@1000-2500 67@3000-3500 ", "a tie");
    q = make(); q.gate = 1; q.step[0][1] = 0; q.keyOn(0, 60, 100);
    same(play(q, 4000), "60@0-1000 60@1000-2000 67@3000... ", "full gate, the same key again");
    q = make(); q.direction = Q::kPingPong; q.step[0][2] = 5; q.keyOn(0, 60, 100);
    same(play(q, 7000), "60@0-500 72@1000-1500 65@2000-2500 67@3000-3500 65@4000-4500 72@5000-5500 60@6000-6500 ", "ping-pong");
    q = make(); q.keyOn(0, 60, 100); q.keyOn(0, 64, 100);
    same(play(q, 1000), "60@0-500 64@0-500 ", "a chord");
    q = make(); q.keyOn(0, 60, 100);
    same(play(q, 4000, [&](int t) { if (t == 1200) q.keyOff(0, 60); }), "60@0-500 72@1000-1200 ", "letting go stops it");
    q = make(); q.glue = true; q.step[0][1] = 4; q.keyOn(0, 60, 100); q.keyOn(0, 64, 100);
    same(play(q, 4500), "60>64@1000 64>68@1000 64@0-1500 68@0-1500 67>60@4000 71>64@4000 60@3000... 64@3000... ", "glue: chords move, and a rest ends them");
    q = make(); q.setLatch(true); q.keyOn(0, 60, 100);
    same(play(q, 5000, [&](int t) {
        if (t == 200) q.keyOff(0, 60);
        if (t == 2500) q.keyOn(0, 50, 100);
        if (t == 2600) q.keyOff(0, 50);
        if (t == 4200) q.setLatch(false); }),
         "60@0-500 72@1000-1500 57@3000-3500 50@4000-4200 ", "hold, a new key, and hold off");
    q = make(); q.step[1][0] = 7; q.step[1][1] = Q::kTie; q.step[1][3] = 12; q.keyOn(0, 60, 100);
    same(play(q, 4000), "60@0-500 72@1000-1500 67@0-1500 67@3000-3500 72@3000-3500 ", "a second voice with its own ties and rests");
    q = make(); q.step[1][0] = 0; q.step[1][1] = 5; q.keyOn(0, 60, 100);
    same(play(q, 2000), "60@0-500 72@1000-1500 65@1000-1500 ", "the same note in both voices plays once");
    q = make(); q.step[1][0] = 12; q.step[1][1] = Q::kTie; q.keyOn(0, 60, 100);
    same(play(q, 2000), "60@0-500 72@0-1000 72@1000-1500 ", "the first voice takes a note over from the second");
    return fails;
}
