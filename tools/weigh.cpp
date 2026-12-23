// Estimates how heavy each factory patch is: weigh <bundle> > tools/weights.txt
// Prints "microseconds per 32-frame block with 3 held notes, on this computer" per patch, in patches.txt order.
#include "SurgeSynthesizer.h"
#include <algorithm>
#include <chrono>
#include <fstream>
struct Host : SurgeSynthesizer::PluginLayer
{
    void surgeParameterUpdated(const SurgeSynthesizer::ID &, float) override {}
    void surgeMacroUpdated(long, float) override {}
};

int main(int, char **v)
{
    const std::string dir = v[1];
    Host h;
    auto s = std::make_unique<SurgeSynthesizer>(&h, dir + "/data");
    s->setSamplerate(48000);
    s->time_data.tempo = 120;
    std::ifstream list(dir + "/patches.txt");
    for (std::string l; std::getline(list, l);)
    {
        s->loadPatchByPath((dir + "/data/patches_factory/" + l + ".fxp").c_str(), -1, "");
        for (int n : {48, 52, 55}) s->playNote(0, n, 100, 0);
        for (int i = 0; i < 300; ++i) s->process();
        // the quietest of many short runs, so that other programs don't count
        double best = 1e9;
        for (int r = 0; r < 25; ++r)
        {
            const auto t = std::chrono::steady_clock::now();
            for (int i = 0; i < 16; ++i) s->process();
            best = std::min(best, std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t).count() / 16);
        }
        printf("%.2f %s\n", best, l.c_str());
        s->allNotesOff();
        for (int i = 0; i < 20; ++i) s->process();
    }
}
