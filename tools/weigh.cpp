// Measures how heavy each factory patch is, with the plugin itself: weigh [<surge-xt.so> <bundle> <first> <every nth>]
// Holds a four-note chord for 4 seconds in every patch, and prints "average,peak,patch" in % of one CPU core
// of the computer it runs on. Peak is the heaviest third of a second, which is what the meter on the face
// would show. tools/weigh.py runs it.
// Without arguments it looks for the installed plugin, as on a Dwarf. With them it runs in QEMU with weigh-cache.c,
// which adds the instructions and memory accesses at three moments of the chord, before each patch's line.
#include "../tests/harness.h"
#include <algorithm>
#include <array>
#include <filesystem>
#include <sys/syscall.h>
#include <unistd.h>

static constexpr double kBlock = Inst::N / 48000.;
static const std::vector<int> kChord{48, 52, 55, 60};
static constexpr int kCounted = 16;      // blocks, as weigh.py knows too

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

// What weigh-cache.c sees, in blocks 0.2 s, 1.3 s and 2.7 s into the chord
static void count(Inst &p, const std::vector<int> &notes)
{
    auto tell = [](int state) { syscall(SYS_getpid, 0x5e5e00 + state); };
    p["panic"] = 1; p.run(1); p["panic"] = 0; p.run(20);
    for (int n : notes) p.midi(0x90, n, 100);
    for (int wait : {75, 390, 502})
    {
        p.run(wait);
        tell(1); p.run(6);
        tell(2); p.run(kCounted);
        tell(3);
    }
    for (int n : notes) p.midi(0x80, n, 0);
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
    const int first = argc > 3 ? atoi(v[3]) : 0, every = argc > 4 ? atoi(v[4]) : 1;
    std::vector<std::string> patches;
    std::ifstream list(bundle + "/patches.txt");
    for (std::string l; std::getline(list, l);) patches.push_back(l);

    Inst p(openPlugin(so.c_str(), bundle, 0), bundle);
    // The emulator counts one thread, so all the work has to be in it.
    if (argc > 2) p["cores"] = 1;
    p.run(100);
    for (size_t i = first; i < patches.size(); i += every)
    {
        load(p, i);
        if (argc > 2) count(p, kChord), printf("%s\n", patches[i].c_str());
        else
        {
            const auto w = weigh(p, kChord);
            printf("%.1f,%.1f,%s\n", w.average, w.peak, patches[i].c_str());
        }
        fflush(stdout);
        if (i % 20 == 0) fprintf(stderr, "\r%zu of %zu patches ", i, patches.size());
    }
    fputs("\rdone                                    \n", stderr);
}
