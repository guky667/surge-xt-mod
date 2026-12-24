# Surge XT for the MOD Dwarf

[Surge XT](https://surge-synthesizer.github.io/), the open source hybrid synthesizer by the Surge Synth Team, as an LV2 plugin for the [MOD Dwarf](https://mod.audio/dwarf/). It uses Surge's own engine, without its desktop interface.

**Early test build.** It passes its tests in emulation and is now being tried on a real Dwarf. The pedal face is a first version.

## Install

1. Connect the Dwarf over USB.
2. Upload [`surge-xt.mk`](surge-xt.mk) at https://builder.mod.audio/buildroot and click Install.

It's an instrument: it plays from MIDI notes. The audio inputs feed Surge's "Audio In" oscillators.

The [manual](surge-xt.lv2/modgui/manual.pdf) explains every control, the sequencer and a good layout for the Dwarf.

## Two versions

The recipe installs both, and they work side by side with the same engine and sound.

- **Surge XT** has everything: two layers and all 766 of Surge's parameters.
- **Surge XT-S** has 121 sound controls, the main ones as knobs on its face: one layer with 3 oscillators, 2 filters, 3 LFOs and 3 effects, and the same sequencer. 560 of the 641 factory patches fit it. It has its own [manual](surge-xt.lv2/modgui-s/manual.pdf) and [NRPN list](surge-xt.lv2/parameters-s.csv).

## The face

Browse or search the factory patches, step through them with the arrows, and watch the CPU meter. The coloured dots are a rough estimate of how heavy each patch is with 4 held notes, at 48 kHz on one processor core.

## Sequencers

**Sequencer** plays notes: the keys you hold run through up to 64 steps, transposed to each key. Two voices make harmonies. Draw the steps on the face, or press Record and play them in. Every step sounds while you click it, and two buttons move the whole sequence by a semitone. It works with any patch and stays as it is when you change patches.

**Modulation** moves the filter, pitch or volume step by step along with the notes. It edits the step sequences inside a patch, which most of the "Sequences" patches have, and adds new ones. It belongs to the patch: loading another patch replaces it, and the pedalboard saves it.

Patches that play their own notes, like the Acid ones, can hand them to the sequencer for editing, or have them stripped to leave the bare sound.

Both follow the pedalboard's tempo, or a BPM of Surge's own.

## Controls

- **Previous Patch** and **Next Patch** step through the patches from a footswitch.
- **PANIC** is the first control. Put it on a footswitch: one press silences every stuck note.
- **Lighten** makes a heavy patch playable without changing how Surge sounds: play only layer A or B of a two-layer patch, limit the notes or the unison voices, or turn the effects off. These settings stay when you change the patch.
- **96 kHz** is oversampling, as Surge does on a computer. It is off to begin with: the engine then runs at 48 kHz, which nearly halves the CPU and mostly changes what is above 10 kHz.
- **Cores** shares the notes of a chord between 1 to 3 of the Dwarf's processor cores, without changing the sound.
- **Glue** lets the sequencer's notes, or whole chords, flow into each other without a new attack.
- **Fixed Velocity** plays every note at one velocity, however hard you press. 0 follows your keys.
- **Every parameter is a control:** 766 Surge parameters, what each of the 24 LFOs moves, the 8 macros and the patch (641 factory patches). Assign them to the Dwarf's knobs and switches, or MIDI-learn them, as with any plugin. Only the sequencer and modulation steps are left out of the settings, because you draw them on the face.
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
| `src/patchnotes.h` | finds the notes a patch plays by itself, and moves or strips them |
| `src/targets.h` | the choice of what each LFO moves |
| `src/small.h` | the controls of Surge XT-S, and how its LFOs and effects find the ones a patch uses |
| `src/gen_ttl.cpp` | writes the TTL and NRPN list of both versions from the engine, and picks the patches that fit the S |
| `patches/` | changes to Surge: a memory layout that suits the Dwarf (same sound), leaner oscillator and filter loops (same sound), notes shared between processor cores, running without oversampling, the Lighten settings, and step sequences that are up to 64 steps long and follow the note sequencer |
| `src/face/`, `tools/face.py` | the pedal face, and the script that puts it in the bundle |
| `src/manual/`, `tools/manual.js` | the manual, and the script that prints it to PDF |
| `tools/weigh.py`, `tools/weights.csv` | plays a chord in every factory patch and estimates its CPU on a Dwarf, and the resulting table. GitHub runs it when the plugin changes. `--dwarf` measures on a real Dwarf |
| `src/sequencer.h`, `src/motion.h` | the note sequencer, and the editing of a patch's own sequences |
| `tests/host.cpp`, `tests/small.cpp` | load each version like MOD's host and check it |

## Licence

GPL-3.0-or-later, like Surge XT. Surge XT is by the [Surge Synth Team](https://github.com/surge-synthesizer/surge). This port is not affiliated with them or with MOD Audio.
