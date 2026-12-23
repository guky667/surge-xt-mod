#!/usr/bin/env python3
"""Measures how much CPU every factory patch needs and writes it to a table, for the coloured dots on the face.

    python3 weigh.py           on this computer, into weights.csv. GitHub does this on an ARM machine
                               whenever the plugin changes (.github/workflows/weigh.yml).
    python3 weigh.py --dwarf   on a Dwarf connected over USB, with Surge XT installed, into
                               weights-dwarf.csv. Takes about half an hour. Use an empty pedalboard.
                               It asks for the Dwarf's SSH password.

Every patch holds C-E-G-C for 4 seconds. tools/weigh.cpp does the playing and the timing."""
import argparse
import platform
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
# What a Dwarf needed for these two patches with 3 notes, in % of its audio time.
KNOWN = {"Templates/Init Saw": 25, "Brass/JX-10 Double Brass": 70}


def here(so, passes, every):
    work = ROOT / "work"
    work.mkdir(exist_ok=True)
    lv2 = work / "surge/libs/JUCE/modules/juce_audio_processors_headless/format_types/LV2_SDK/lv2"
    subprocess.run(["g++", "-std=c++20", "-O2", f"-I{lv2}", f"-I{ROOT / 'src'}", ROOT / "tools/weigh.cpp",
                    "-o", work / "weigh", "-ldl"], check=True)
    return subprocess.run([work / "weigh", so, ROOT / "surge-xt.lv2", str(passes), str(every)],
                          check=True, stdout=subprocess.PIPE).stdout.decode()


def dwarf(address):
    program = (HERE / "surge-weigh").read_bytes()
    command = "cat > /tmp/surge-weigh && chmod +x /tmp/surge-weigh && /tmp/surge-weigh; rm -f /tmp/surge-weigh"
    return subprocess.run(["ssh", address, command], check=True, input=program, stdout=subprocess.PIPE).stdout.decode()


def table(text):
    """(notes, patch) -> (average, peak), the lowest of all passes, so that a busy moment doesn't count."""
    rows = {}
    for line in text.splitlines():
        notes, average, peak, name = line.split(",", 3)
        old = rows.get((int(notes), name), (1e9, 1e9))
        rows[int(notes), name] = (min(old[0], float(average)), min(old[1], float(peak)))
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dwarf", nargs="?", const="root@192.168.51.1", metavar="ADDRESS", help="measure on a Dwarf")
    ap.add_argument("--so", default=ROOT / "surge-xt.lv2/surge-xt.so", help="the plugin to run on this computer")
    ap.add_argument("--passes", type=int, default=6)
    ap.add_argument("--every", type=int, default=1, help="only every nth patch, for a quick look")
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()

    rows = table(dwarf(a.dwarf) if a.dwarf else here(a.so, a.passes, a.every))
    if a.dwarf:
        note, scale = "Measured on a Dwarf", lambda x: x
    else:
        # A line through the two patches that a real Dwarf has played
        (x1, y1), (x2, y2) = ((rows[3, name][1], y) for name, y in KNOWN.items())
        slope = (y2 - y1) / (x2 - x1)
        note, scale = f"Estimated for a Dwarf from {platform.machine()} {platform.system()}", lambda x: y1 + (x - x1) * slope
    out = a.out or HERE / ("weights-dwarf.csv" if a.dwarf else "weights.csv")
    lines = [f"{scale(average):.1f},{scale(peak):.1f},{name}" for (notes, name), (average, peak) in rows.items() if notes == 4]
    out.write_text(f"# {note}: % of its audio time with 4 held notes, by tools/weigh.py\naverage,peak,patch\n" + "\n".join(lines) + "\n",
                   encoding="utf-8")
    print(f"{len(lines)} patches in {out}")
    for line in sorted(lines, key=lambda l: -float(l.split(",")[1]))[:10]:
        print("  heaviest:", line)


if __name__ == "__main__":
    main()
