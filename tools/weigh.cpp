// Measures how heavy each factory patch is, with the plugin itself: weigh [<surge-xt.so> <bundle> [passes [every nth]]]
// Holds a four-note chord for 4 seconds in every patch, and prints "notes,average,peak,patch" in % of one CPU core
// of the computer it runs on. Peak is the heaviest third of a second, which is what the meter on the face
// would show. Each pass starts with two patches at 3 notes that were also read on a real Dwarf.
// Without arguments it looks for the installed plugin, as on a Dwarf. tools/weigh.py runs it.
#include "../tests/harness.h"
#include <algorithm>
#include <array>
#include <filesystem>

static constexpr double kBlock = Inst::N / 48000.;

struct Weight { double average, peak; };

static void load(Inst &p, int patch)
{
    for (int n = 0; n < 128; ++n) p.midi(0x80, n, 0), n % 32 == 31 ? (void)p.run(1) : (void)0;
    if (p["patch"] == patch) return;
    // A new patch moves some of the ports, once it's there. Then wait until they rest.
    p.requests = 0;
    p["patch"] = patch;
    for (int k = 0, quiet = 0, last = 0; k < 4000 && quiet < 40; ++k)
    {
        p.run(1, true);
        quiet = p.requests && p.requests == last ? quiet + 1 : 0;
        last = p.requests;
    }
}

static Weight weigh(Inst &p, const std::vector<int> &notes)
{
    static constexpr int kBlocks = 4 / kBlock, kWindow = 1 / 3. / kBlock;
    std::vector<double> took(kBlocks);
    p["panic"] = 1; p.run(1); p["panic"] = 0; p.run(20);
    for (int n : notes) p.midi(0x90, n, 100);
    for (double &t : took) p.run(1), t = p.total;
    for (int n : notes) p.midi(0x80, n, 0);
    Weight w{};
    double window = 0;
    for (int i = 0; i < kBlocks; ++i)
    {
        w.average += took[i] / kBlocks;
        window += took[i] - (i >= kWindow ? took[i - kWindow] : 0);
        w.peak = std::max(w.peak, window / kWindow);
    }
    return {w.average / kBlock * 100, w.peak / kBlock * 100};
}

static std::string installed()
{
    for (std::string dir : {"/root/.lv2", "/data/plugins", "/data/lv2", "/usr/lib/lv2", "/usr/local/lib/lv2"})
        if (std::filesystem::exists(dir + "/surge-xt.lv2/surge-xt.so")) return dir + "/surge-xt.lv2";
    std::error_code none;
    using std::filesystem::recursive_directory_iterator;
    for (auto &e : recursive_directory_iterator("/data", std::filesystem::directory_options::skip_permission_denied, none))
        if (e.path().filename() == "surge-xt.so") return e.path().parent_path();
    fputs("Surge XT isn't installed here\n", stderr);
    exit(1);
}

int main(int argc, char **v)
{
    const std::string bundle = argc > 2 ? v[2] : installed(), so = argc > 2 ? v[1] : bundle + "/surge-xt.so";
    const int passes = argc > 3 ? atoi(v[3]) : 1, every = argc > 4 ? atoi(v[4]) : 1;
    std::vector<std::string> patches;
    std::ifstream list(bundle + "/patches.txt");
    for (std::string l; std::getline(list, l);) patches.push_back(l);

    Inst p(openPlugin(so.c_str(), bundle, 0), bundle);
    p.run(100);
    auto print = [&](int patch, const std::vector<int> &notes) {
        load(p, patch);
        const auto w = weigh(p, notes);
        printf("%zu,%.3f,%.3f,%s\n", notes.size(), w.average, w.peak, patches[patch].c_str());
        fflush(stdout); };
    for (int pass = 0; pass < passes; ++pass)
    {
        for (const char *known : {"Templates/Init Saw", "Brass/JX-10 Double Brass"})
            print(std::find(patches.begin(), patches.end(), known) - patches.begin(), {48, 52, 55});
        for (size_t i = 0; i < patches.size(); i += every)
        {
            print(i, {48, 52, 55, 60});
            if (i % 20 == 0) fprintf(stderr, "\rpass %d of %d: %zu of %zu patches ", pass + 1, passes, i, patches.size());
        }
    }
    fputs("\rdone                                    \n", stderr);
}
