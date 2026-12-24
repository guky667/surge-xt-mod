#!/usr/bin/env python3
"""Estimates how much CPU every factory patch needs and writes it to a table, for the coloured dots on the face.

    python3 weigh.py --qemu QEMU   counts what the Dwarf's processor would do, in an emulator, into weights.csv.
                                   GitHub does this whenever the plugin changes (.github/workflows/weigh.yml).
                                   QEMU is qemu-aarch64, built with plugins. Needs the headers of glib.
    python3 weigh.py --dwarf       on a Dwarf connected over USB, with Surge XT installed, into
                                   weights-dwarf.csv. Takes about an hour. Use an empty pedalboard.
                                   It asks for the Dwarf's SSH password.

Every patch holds C-E-G-C for 3 seconds in the emulator, or 4 on a Dwarf. tools/weigh.cpp does the playing."""
import argparse
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BLOCKS = 16  # in each count, as in weigh.cpp
# What the Dwarf's meter goes up by, in % of its audio time: per million instructions, per thousand memory accesses,
# and a fixed cost. These fit what it showed for this chord on a real Dwarf with build 15 best:
COST = 82.9, 10.0, 2.2
KNOWN = {"Leads/Quiz": 18.5, "Templates/Init Saw": 24.5, "Basses/Schnell": 37.5, "Splits/Split Personality": 47,
         "Pads/Formants MW": 48, "Keys/Organ 3": 58, "Polysynths/Keep 'em Coming": 81, "Brass/JX-10 Double Brass": 120}


def emulate(qemu, header):
    """patch -> three counts of (instructions, memory accesses) per block"""
    work = ROOT / "work"
    work.mkdir(exist_ok=True)
    glib = subprocess.run(["pkg-config", "--cflags", "glib-2.0"], check=True, stdout=subprocess.PIPE).stdout.decode().split()
    subprocess.run(["gcc", "-O2", "-shared", "-fPIC", f"-I{header}", *glib, HERE / "weigh-cache.c", "-o", work / "weigh-cache.so"], check=True)
    cores = os.cpu_count()

    def part(first, every):
        return subprocess.run([qemu, "-L", "/usr/aarch64-linux-gnu", "-plugin", work / "weigh-cache.so", HERE / "surge-weigh",
                               ROOT / "surge-xt.lv2/surge-xt.so", ROOT / "surge-xt.lv2", str(first), str(every)],
                              check=True, stdout=subprocess.PIPE, stderr=None if first == 0 else subprocess.DEVNULL).stdout.decode()

    counts = {}
    with ThreadPoolExecutor(cores) as pool:
        for text in pool.map(part, range(cores), [cores] * cores):
            lines = text.splitlines()
            for *three, name in zip(*[iter(lines)] * 4):
                counts[name] = [[int(x) / BLOCKS for x in c.split()] for c in three]
    return counts


def estimate(counts):
    """% of a Dwarf's audio time, with everything on one processor core"""
    load = lambda c: COST[0] * c[0] / 1e6 + COST[1] * c[1] / 1e3 + COST[2]
    for name, y in KNOWN.items():
        # The meter shows the heaviest moment
        print(f"{name}: a Dwarf showed {y}% with build 15, the estimate is now {max(map(load, counts[name])):.1f}%")
    return [f"{sum(map(load, c)) / 3:.1f},{max(map(load, c)):.1f},{name}" for name, c in counts.items()]


def dwarf(address):
    program = (HERE / "surge-weigh").read_bytes()
    command = "cat > /tmp/surge-weigh && chmod +x /tmp/surge-weigh && /tmp/surge-weigh; rm -f /tmp/surge-weigh"
    return subprocess.run(["ssh", address, command], check=True, input=program, stdout=subprocess.PIPE).stdout.decode().splitlines()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    how = ap.add_mutually_exclusive_group(required=True)
    how.add_argument("--qemu", help="the emulator")
    how.add_argument("--dwarf", nargs="?", const="root@192.168.51.1", metavar="ADDRESS", help="measure on a Dwarf")
    ap.add_argument("--header", default="/usr/include", help="where QEMU's qemu-plugin.h is")
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()

    if a.dwarf:
        note, lines = "Measured on a Dwarf", dwarf(a.dwarf)
    else:
        counts = emulate(a.qemu, a.header)
        note, lines = "Estimated for a Dwarf", estimate({p: counts[p] for p in (ROOT / "surge-xt.lv2/patches.txt").read_text(encoding="utf-8").splitlines()})
    out = a.out or HERE / ("weights-dwarf.csv" if a.dwarf else "weights.csv")
    out.write_text(f"# {note}: % of its audio time with 4 held notes, by tools/weigh.py\naverage,peak,patch\n" + "\n".join(lines) + "\n",
                   encoding="utf-8")
    print(f"{len(lines)} patches in {out}")
    for line in sorted(lines, key=lambda l: -float(l.split(",")[1]))[:10]:
        print("  heaviest:", line)


if __name__ == "__main__":
    main()
