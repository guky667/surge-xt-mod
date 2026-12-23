# Surge XT for the MOD Dwarf

[Surge XT](https://surge-synthesizer.github.io/), the open source hybrid synthesizer by the Surge Synth Team, as an LV2 plugin for the [MOD Dwarf](https://mod.audio/dwarf/). It uses Surge's own engine, without its desktop interface.

**Early test build.** It passes its tests in emulation and is now being tried on a real Dwarf. The pedal face is a first version.

## Install

1. Connect the Dwarf over USB.
2. Upload [`surge-xt.mk`](surge-xt.mk) at https://builder.mod.audio/buildroot and click Install.

It's an instrument: it plays from MIDI notes. The audio inputs feed Surge's "Audio In" oscillators.

## The face

Browse or search the factory patches, step through them with the arrows, and watch the CPU meter. The coloured dots are a rough estimate of how heavy each patch is with 3 held notes.

## Sequencers

**Sequencer** plays notes. It works with any patch and stays as it is when you change patches.

- With Play on, the keys you hold run through up to 64 steps, transposed to each key. Chords work too. Hold, or the sustain pedal, keeps it going. The face shows 16 steps at a time, on four pages. Seq Length sets how many play.
- With Record on, each key you press fills the next step. The first key is the root. Rest, or the sustain pedal, leaves a step empty. Record switches off after 64 steps, or switch it off sooner to set the length.
- On the Dwarf, a good page is Seq Edit Step, Seq Edit Note and Seq Speed on the knobs, with Sequencer and Seq Record on the footswitches.

**Motion** edits the step sequences inside a patch (up to 16 steps, Surge's own limit), which move its parameters while a key is held. Most of the "Sequences" patches have one. The buttons add a new one that moves the filter, the pitch or the volume. Motion belongs to the patch: loading another patch replaces it, and the pedalboard saves it.

Both follow the pedalboard's tempo.

## Controls

- **Previous Patch** and **Next Patch** step through the patches from a footswitch.
- **PANIC** is the first control. Put it on a footswitch: one press silences every stuck note.
- **Lighten** makes a heavy patch playable without changing how Surge sounds: play only layer A or B of a two-layer patch, limit the notes or the unison voices, or turn the effects off. These settings stay when you change the patch.
- **Max Velocity** plays every note at full velocity, however softly you press.
- **Every parameter is a control:** 766 Surge parameters, the 8 macros and the patch (641 factory patches). Assign them to the Dwarf's knobs and switches, or MIDI-learn them, as with any plugin.
- **NRPN:** every control also answers to an NRPN number, listed in [`parameters.csv`](surge-xt.lv2/parameters.csv). CC 99 and 98 pick the number (high and low 7 bits), then CC 6 sets the value over the full range. Add CC 38 for 14-bit steps.
- **Oscillator and effect parameters** ("Osc 1 Param 1", "FX 1 Param 1") run from 0 to 1, because what they do depends on the oscillator or effect type.
- Changing the patch moves the controls to match. Pedalboards save the whole sound.

## Why the plugin is in the repo ready-built

Surge is C++20, and the MOD builder's compiler is older than that. So `surge-xt.lv2/surge-xt.so` is built here with a newer compiler that targets the Dwarf's processor and system libraries, and the recipe only installs it. It runs on 64-bit units, so not on the Duo.

`./build.sh` rebuilds it from Surge's source at a pinned commit, regenerates the TTL from the engine and runs the tests.

| Path | What it is |
| --- | --- |
| `surge-xt.lv2/` | the bundle that gets installed, with Surge's factory patches and wavetables |
| `src/plugin.cpp` | the LV2 plugin around the engine |
| `src/gen_ttl.cpp` | writes the plugin's TTL and `parameters.csv` from the engine |
| `patches/` | changes to Surge: a memory layout that suits the Dwarf (same sound), and the Lighten settings |
| `src/face/`, `tools/face.py` | the pedal face, and the script that puts it in the bundle |
| `tools/weigh.cpp` | measures how heavy each factory patch is |
| `src/sequencer.h`, `src/motion.h` | the note sequencer, and the editing of a patch's own sequences |
| `tests/host.cpp` | loads the bundle like MOD's host and checks it |

## Licence

GPL-3.0-or-later, like Surge XT. Surge XT is by the [Surge Synth Team](https://github.com/surge-synthesizer/surge). This port is not affiliated with them or with MOD Audio.
