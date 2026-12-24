// Surge XT for MOD: an LV2 shell around Surge's engine (no JUCE, no GUI).
// Copyright (c) 2026 guky667. GPL-3.0-or-later, like Surge XT itself.
//
// Every engine parameter is an LV2 control port, so it can be assigned to the
// Dwarf's controls or MIDI-learned. The same parameters answer to NRPN: the
// NRPN number is the parameter number, the 14-bit value covers its range.
#include "small.h"
#include "patchnotes.h"
#include "filesystem/import.h"

#include <lv2/core/lv2.h>
#include <lv2/atom/atom.h>
#include <lv2/atom/util.h>
#include <lv2/midi/midi.h>
#include <lv2/state/state.h>
#include <lv2/time/time.h>
#include <lv2/urid/urid.h>
#include "control-input-port-change-request.h"

#include <link.h>
#include <sys/mman.h>

#include <bit>
#include <chrono>
#include <fstream>
#include <thread>

using namespace r3;

namespace {

struct Plugin final : SurgeSynthesizer::PluginLayer
{
    std::unique_ptr<SurgeSynthesizer> synth;
    std::vector<std::string> patches;
    std::string bundle;

    const float *audioIn[2]{};
    float *audioOut[2]{};
    const LV2_Atom_Sequence *events{};
    const float *own[kOwn]{};                   // our own controls, from kPanic
    float *meters[kPortCount - kLoad]{};        // outputs, from kLoad
    const float *ctl[kControls]{};              // parameters, macros

    float lastPort[kControls]{};                // what the port held when last looked at
    float lastEngine[kControls]{};              // what the engine held when last looked at
    bool normalised[n_total_params]{};
    int fxDisable = -1;
    int lastPatch = 0, scanPorts = 0, scanEngine = 0, pos = 0;
    std::array<int, 8> turning{-1, -1, -1, -1, -1, -1, -1, -1}; // ports that moved last
    unsigned turned = 0;
    double boardTempo = 120, sampleRate = 48000;
    double busy = 0;                            // seconds spent in run() since the meter last moved
    uint32_t metered = 0;                        // frames since the load meter last moved
    bool loading = false, first = true;

    std::vector<OwnControl> controls;           // describes `own`
    float lastOwn[kOwn]{};                      // what each held when last looked at
    int scanOwn = 0;
    Sequencer seq;
    int recorded = -1, recordRoot = -1;         // steps recorded so far, or -1
    int recordKey = -1;                         // the only key in the last one, or -1
    uint64_t clock = 0, recordTime = 0;         // in frames
    struct { int ch = 0, key = 60; } lastKey;   // the last one played, which auditioned steps are relative to
    struct { int ch = 0, key = -1; } heard;     // the note of an auditioned step
    uint64_t heardUntil = 0;
    bool pedal = false;                         // the sustain pedal, while it holds the sequence
    std::unique_ptr<Motion> motion;
    std::unique_ptr<LfoTargets> targets;
    std::unique_ptr<PatchNotes> patchNotes;
    int lane = 0;                               // the motion sequence being edited, or 0
    bool motionStale = true;
    struct { uint8_t lsb = 127, msb = 127, coarse = 0; bool active = false; } nrpn[16];

    const LV2_ControlInputPort_Change_Request *request{};
    LV2_URID uMidi{}, uObject{}, uBlank{}, uPosition{}, uBpm{}, uSpeed{}, uBeat{}, uBar{}, uBpb{},
        uFloat{}, uDouble{}, uLong{}, uInt{}, uState{}, uPatch{}, uSlots{}, uChunk{};

    void surgeParameterUpdated(const SurgeSynthesizer::ID &, float) override {}
    void surgeMacroUpdated(long, float) override {}

    Parameter *param(int i) const { return synth->storage.getPatch().param_ptr[i]; }

    // Surge XT-S shows a choice of the controls. Inside the plugin both versions number their ports
    // the same, except that S has only `count` sound controls. The host's numbers have no gaps.
    std::unique_ptr<Small> small;
    int count = kControls;

    int hostPort(int port) const
    {
        if (!small) return port;
        return port >= kLoad ? port - kControls + count - 1 : port > kLayer ? port - 1 : port;
    }

    // The value of sound control i, as its port shows it.
    float controlValue(int i) const
    {
        if (!small) return engineValue(i);
        const int id = small->resolve(i);
        return id == Small::kNone ? lastEngine[i] : engineValue(id);
    }

    void setControl(int i, float v)
    {
        const int id = small ? small->resolve(i) : i;
        if (id != Small::kNone) setFromPort(id, v);
    }

    void setControl01(int i, float v)
    {
        const int id = small ? small->resolve(i) : i;
        if (id != Small::kNone) setNormalised(id, v);
    }

    float engineValue(int i) const
    {
        if (i >= kFirstTarget)
            return targets->get(i - kFirstTarget);
        if (i >= n_total_params)
            return synth->getMacroParameterTarget01(i - n_total_params);
        const Parameter *p = param(i);
        return normalised[i] ? p->get_value_f01() : rawValue(p);
    }

    // One bit per effect slot. Its declared range is all of int, too coarse for a float.
    void setFxMask(int m)
    {
        param(fxDisable)->val.i = std::clamp(m, 0, kFxMask);
        synth->fx_suspend_bitmask = param(fxDisable)->val.i;
        synth->storage.getPatch().valuesChanged();
    }

    void setNormalised(int i, float v)
    {
        v = std::clamp(v, 0.f, 1.f);
        if (i >= kFirstTarget)
        {
            targets->set(i - kFirstTarget, (int)lrintf(v * LfoTargets::kTop));
            motionStale = true;
            return;
        }
        if (i >= n_total_params)
        {
            synth->setMacroParameter01(i - n_total_params, v);
            return;
        }
        SurgeSynthesizer::ID id;
        if (i == fxDisable)
            setFxMask((int)lrintf(v * kFxMask));
        else if (param(i)->ctrltype != ct_none && synth->fromSynthSideId(i, id))
            synth->setParameter01(id, v, true);
    }

    void setFromPort(int i, float v)
    {
        if (i == fxDisable)
        {
            setFxMask((int)lrintf(v));
            return;
        }
        if (i >= kFirstTarget)
            v /= LfoTargets::kTop;
        if (i < n_total_params && !normalised[i])
        {
            // A few integer ranges depend on another parameter; a single choice has no range.
            const Parameter *p = param(i);
            if (p->valtype == vt_int && p->val_max.i <= p->val_min.i)
                return;
            // Surge packs integers into 0.005..0.995, so plain (v - min) / (max - min) can miss.
            v = p->valtype == vt_int
                    ? Parameter::intScaledToFloat(std::clamp((int)lrintf(v), p->val_min.i, p->val_max.i),
                                                  p->val_max.i, p->val_min.i)
                    : p->value_to_normalized(v);
        }
        setNormalised(i, v);
    }

    void startPatch(int n)
    {
        lastPatch = n;
        if (n < 0 || n >= (int)patches.size())
            return;
        std::lock_guard<std::mutex> g(synth->patchLoadSpawnMutex);
        strncpy(synth->patchid_file, patches[n].c_str(), FILENAME_MAX - 1);
        synth->has_patchid_file = true;
        loading = true;
    }

    float get(int port) const { return *own[port - kPanic]; }

    // Moves one of our own controls, on the unit and on the face too.
    void ask(int port, float v)
    {
        if (request && get(port) != v)
            request->request_change(request->handle, hostPort(port), v);
        lastOwn[port - kPanic] = get(port);
    }

    void playNote(int ch, int key, int velocity) { synth->playNote(ch, key, velocity, 0); }
    void releaseNote(int ch, int key) { synth->releaseNote(ch, key, 0); }
    bool moveNotes(const Sequencer::Key *from, const Sequencer::Key *to, int n)
    {
        SurgeSynthesizer::NoteMove moves[Sequencer::kMaxKeys];
        for (int i = 0; i < n; ++i)
        {
            if (from[i].ch != to[i].ch) return false;
            moves[i] = {from[i].ch, from[i].key, to[i].key};
        }
        return synth->moveNotes(moves, n);
    }
    void stopSequence()
    {
        seq.clear([this](int ch, int key) { releaseNote(ch, key); });
    }

    void trigger(int port)
    {
        const int n = patches.size();
        switch (port)
        {
        case kPanic:
            stopSequence();
            heard.key = -1;
            synth->allSoundOff();       // quick fade, then every voice, key and effect tail is cleared
            break;
        case kPatchPrev: ask(kPatch, (lastPatch + n - 1) % n); break;
        case kPatchNext: ask(kPatch, (lastPatch + 1) % n); break;
        case kSeqRest: record(Sequencer::kRest); break;
        case kSeqClear:
        case kSeqClear2:
            for (int i = 0; i < Sequencer::kSteps; ++i)
                setStep(port - kSeqClear, i, Sequencer::kRest);
            break;
        case kSeqDown: transpose(-1); break;
        case kSeqUp: transpose(1); break;
        case kMotionFilter: addMotion(Motion::kFilter); break;
        case kMotionPitch: addMotion(Motion::kPitch); break;
        case kMotionVolume: addMotion(Motion::kVolume); break;
        case kMotionRemove:
            if (lane && !engineBusy())
                motion->remove(lane), motionStale = true;
            break;
        case kPatchNotes: takeNotes(); break;
        case kPatchStrip:
            if (!engineBusy())
                patchNotes->strip([this](int id, float v) { setNormalised(id, v); }), motionStale = true;
            break;
        }
    }

    // One of our own controls holds a new value.
    void ownChanged(int port, float v)
    {
        const int i = (int)lrintf(v);
        auto &lighter = synth->storage.lighter;
        switch (port)
        {
        case kLayer: lighter.layer = i; break;
        case kMaxNotes: lighter.maxNotes = i; break;
        case kMaxUnison: lighter.maxUnison = i; break;
        case kEffects: lighter.effects = v > .5f; break;
        case kSeqRun:
            if (!i) stopSequence();
            pedal = false;
            break;
        case kSeqHold: seq.setLatch(i || pedal); break;
        case kSeqRecord:
            if (i)
                recorded = 0, recordRoot = recordKey = -1, stopSequence();
            else
            {
                if (recorded > 0) ask(kSeqLength, seq.length = recorded), followSequencer();
                recorded = -1;
            }
            break;
        case kSeqEditStep:
            for (int v = 0; v < Sequencer::kVoices; ++v)
                ask(kSeqEditNote + v, seq.step[v][std::clamp(i, 1, Sequencer::kSteps) - 1]);
            break;
        case kSeqEditNote:
        case kSeqEditNote2: setStep(port - kSeqEditNote, std::clamp((int)lrintf(get(kSeqEditStep)), 1, Sequencer::kSteps) - 1, i); break;
        case kSeqRate: followSequencer(); break;
        case kSeqLength: seq.length = i; followSequencer(); break;
        case kSeqSwing: seq.swing = v / 100; break;
        case kSeqGate: seq.gate = v / 100; break;
        case kSeqDirection: seq.direction = i; break;
        case kSeqGlue: seq.glue = i; break;
        case kSeqAudition: audition(i); break;
        case kMotion: motionStale = true; break;
        default:
            if (port >= kSeqStep1 && port <= kSeqStepLast)
                setStep((port - kSeqStep1) / Sequencer::kSteps, (port - kSeqStep1) % Sequencer::kSteps, i);
            else if (port >= kMotionRate && port <= kMotionStepLast && lane)
            {
                motion->set(lane, port, v);
                showMotion(port);
            }
        }
    }

    // Moves every note of the sequence. At the end of the range nothing moves, so that it keeps its shape.
    void transpose(int by)
    {
        const auto isNote = [](int v) { return v > Sequencer::kRest && v < Sequencer::kTie; };
        for (const auto &voice : seq.step)
            for (int v : voice)
                if (isNote(v) && !isNote(v + by)) return;
        for (int voice = 0; voice < Sequencer::kVoices; ++voice)
            for (int i = 0; i < Sequencer::kSteps; ++i)
                if (const int v = seq.step[voice][i]; isNote(v)) setStep(voice, i, v + by);
    }

    // Holds one step's note, as the last key would play it, until the next call. Not over the sequence itself.
    void audition(int value)
    {
        if (heard.key >= 0) releaseNote(heard.ch, heard.key);
        heard.key = -1;
        const int key = lastKey.key + value;
        if (value <= Sequencer::kRest || value >= Sequencer::kTie || key < 0 || key > 127 || seq.position >= 0 || recorded >= 0)
            return;
        const int fixed = (int)lrintf(get(kVelocity));
        heard = {lastKey.ch, key};
        heardUntil = clock + 10 * sampleRate;       // in case the browser never says that it ended
        playNote(heard.ch, heard.key, fixed > 0 ? fixed : 100);
    }

    void followSequencer() { motion->followSequencer((int)lrintf(get(kSeqRate)), seq.length); }

    void setStep(int voice, int n, int value)
    {
        const int port = kSeqStep1 + voice * Sequencer::kSteps + n, edit = kSeqEditNote + voice;
        seq.step[voice][n] = value;
        if (lrintf(get(port)) != value)
            ask(port, value);
        if (n + 1 == lrintf(get(kSeqEditStep)) && lrintf(get(edit)) != value)
            ask(edit, value);
    }

    // While recording, every key or rest fills the next step. The first key is the root.
    void record(int value)
    {
        if (recorded < 0)
            return;
        setStep(0, recorded, value);
        setStep(1, recorded, Sequencer::kRest);
        if (++recorded == Sequencer::kSteps)
        {
            ask(kSeqRecord, 0);
            ownChanged(kSeqRecord, 0);
        }
    }

    void recordNote(int key)
    {
        auto fromRoot = [&](int k) { return std::clamp(k - recordRoot, Sequencer::kRest + 1, Sequencer::kTie - 1); };
        // Two keys within 50 ms are one step in both voices, the lower one first.
        if (recordKey >= 0 && key != recordKey && clock - recordTime < sampleRate * .05)
        {
            const int low = std::min(key, recordKey), high = std::max(key, recordKey), n = recorded - 1;
            recordKey = -1;
            if (n == 0) recordRoot = low;
            setStep(0, n, fromRoot(low));
            setStep(1, n, fromRoot(high));
            return;
        }
        if (recordRoot < 0) recordRoot = key;
        recordKey = key;
        recordTime = clock;
        record(fromRoot(key));
    }

    // Moves the notes that the patch plays by itself into the sequencer.
    void takeNotes()
    {
        if (engineBusy())
            return;
        const auto line = patchNotes->find();
        if (!line.lane)
            return;
        for (int i = 0; i < Sequencer::kSteps; ++i)
        {
            setStep(0, i, i < line.length ? line.step[i] : Sequencer::kRest);
            setStep(1, i, Sequencer::kRest);
        }
        patchNotes->release(line);
        for (auto [port, v] : {std::pair{kSeqRate, line.rate}, {kSeqLength, line.length}, {kSeqSwing, 50}, {kSeqGate, 100}, {kSeqDirection, 0}, {kSeqGlue, line.connected}, {kSeqRun, 1}})
        {
            ask(port, v);
            if (port != kSeqRun && port != kSeqRate) ownChanged(port, v);
        }
        motion->followSequencer(line.rate, line.length);
        motionStale = true;
    }

    void addMotion(Motion::Moves what)
    {
        if (engineBusy())
            return;
        const auto &p = synth->storage.getPatch();
        const int scene = p.scenemode.val.i == sm_single ? p.scene_active.val.i : get(kLayer) > 1.5f;
        if (const int n = motion->add(what, scene, small ? small->reserved() : 0, [this](int id, float v) { setFromPort(id, v); }))
        {
            ask(kMotion, n);
            motionStale = true;
        }
    }

    void showMotion(int port)
    {
        if (const float e = motion->get(lane, port); fabsf(e - get(port)) > 1e-4f)
            ask(port, e);
    }

    // The patch may have moved under the motion controls: find its sequences and show the chosen one.
    void refreshMotion()
    {
        motionStale = false;
        followSequencer();
        const int found = motion->found();
        lane = (int)lrintf(get(kMotion));
        if (!lane || !(found >> (lane - 1) & 1))
            lane = std::countr_zero((unsigned)found) % 32 + (found != 0);
        if (lane != lrintf(get(kMotion)))
            ask(kMotion, lane);
        lastOwn[kMotion - kPanic] = get(kMotion);
        for (int p = kMotionRate; lane && p <= kMotionStepLast; ++p)
        {
            showMotion(p);
            lastOwn[p - kPanic] = get(p);
        }
        *meters[kMotionFound - kLoad] = found;
        *meters[kMotionMoves - kLoad] = motion->moves(lane);
        *meters[kPatchHas - kLoad] = (patchNotes->find().lane ? 1 : 0) + (patchNotes->steps() ? 2 : 0);
    }

    void syncOwn()
    {
        if (motionStale)
            refreshMotion();
        // All of them every 4 blocks, so that a key pressed right after Record counts.
        for (int k = 0; k < kOwn / 4 + 1; ++k)
        {
            const int p = kPanic + scanOwn;
            scanOwn = (scanOwn + 1) % kOwn;
            const float v = get(p);
            if (p != kPatch && controls[p - kPanic].kind != OwnControl::kTrigger && v != lastOwn[p - kPanic])
                ownChanged(p, lastOwn[p - kPanic] = v);
        }
    }

    bool engineBusy() const { return synth->halt_engine || synth->has_patchid_file; }

    void syncPorts(uint32_t frames)
    {
        for (int t : {kPanic, kPatchPrev, kPatchNext, kSeqRest, kSeqClear, kSeqClear2, kMotionFilter, kMotionPitch, kMotionVolume, kMotionRemove, kPatchNotes, kPatchStrip, kSeqDown, kSeqUp})
        {
            // The host resets these after one block, so look at them every time.
            const bool down = get(t) > .5f, was = lastOwn[t - kPanic] > .5f;
            lastOwn[t - kPanic] = down;
            if (down && !was)
                trigger(t);
        }
        const int want = (int)lrintf(get(kPatch));
        if (first)
        {
            // Ports a pedalboard has already set differ from the engine and are applied below.
            first = false;
            for (int i = 0; i < count; ++i)
                lastPort[i] = lastEngine[i] = controlValue(i);
            for (int p = kPanic; p < kMotion; ++p)
                if (p != kSeqEditStep && p != kSeqEditNote && p != kSeqEditNote2)
                    ownChanged(p, lastOwn[p - kPanic] = get(p));
            lastOwn[kSeqAudition - kPanic] = get(kSeqAudition);
            ownChanged(kSeqEditStep, lastOwn[kSeqEditStep - kPanic] = get(kSeqEditStep));
        }
        if (want != lastPatch)
            startPatch(want);
        if (loading)
        {
            if (engineBusy())
                return;
            loading = false;
            motionStale = true;
            if (small) small->newPatch();
        }
        syncOwn();

        // Every port sits in its own cache line, so look at all of them within 21 ms only. Those that
        // moved lately are probably still being turned: look at them in every call.
        const auto look = [this](int i) {
            const float v = *ctl[i];
            if (fabsf(v - lastPort[i]) <= 1e-5f)
                return false;
            lastPort[i] = v;
            setControl(i, v);
            lastEngine[i] = controlValue(i);
            return true;
        };
        for (int i : turning)
            if (i >= 0) look(i);
        const int portsEnd = std::min<int>(count, scanPorts + count * frames / 1024 + 1);
        for (int i = scanPorts; i < portsEnd; ++i)
            if (look(i) && std::find(turning.begin(), turning.end(), i) == turning.end())
                turning[turned++ % turning.size()] = i;
        scanPorts = portsEnd == count ? 0 : portsEnd;
        // The other direction: a patch, NRPN or Surge's own MIDI map moved a parameter.
        // Spread over blocks so it stays cheap and a patch change doesn't hit the host at once.
        for (int k = 0; k < 16; ++k)
        {
            const int i = scanEngine;
            scanEngine = (scanEngine + 1) % count;
            const float e = controlValue(i);
            if (fabsf(e - lastEngine[i]) <= 1e-6f)
                continue;
            lastEngine[i] = e;
            if (request)
            {
                request->request_change(request->handle, hostPort(kFirstParam + i), e);
                lastPort[i] = *ctl[i];
            }
        }
    }

    // NRPN n, value 0..16383. Returns true if the CC belonged to an NRPN.
    bool nrpnCC(int ch, int cc, int v)
    {
        auto &n = nrpn[ch];
        switch (cc)
        {
        case 99: n.msb = v; n.active = true; return true;
        case 98: n.lsb = v; n.active = true; return true;
        case 101:
        case 100: n.active = false; return false;
        case 6: n.coarse = v; break;
        case 38: break;
        default: return false;
        }
        if (!n.active)
            return false;
        const int id = n.msb * 128 + n.lsb;
        // A 7-bit controller sends only CC 6: make 127 reach the top of the range.
        const float val = cc == 6 ? v / 127.f : (n.coarse * 128 + v) / 16383.f;
        if (id >= kOwnNrpn && id < kOwnNrpn + kOwn)
        {
            const auto &c = controls[id - kOwnNrpn];
            if (c.kind != OwnControl::kTrigger)
                ask(kPanic + id - kOwnNrpn, c.kind == OwnControl::kNumber ? c.lo + val * (c.hi - c.lo) : roundf(c.lo + val * (c.hi - c.lo)));
            else if (v)
                trigger(kPanic + id - kOwnNrpn);
        }
        else if (id < count && !loading)
            setControl01(id, val);
        return true;
    }

    void midi(const uint8_t *d, uint32_t size)
    {
        if (size < 2)
            return;
        const int ch = d[0] & 15, a = d[1] & 127, b = size > 2 ? d[2] & 127 : 0;
        switch (d[0] & 0xf0)
        {
        case 0x90:
            if (b)
            {
                const int fixed = (int)lrintf(get(kVelocity)), velocity = fixed > 0 ? fixed : b;
                lastKey = {ch, a};
                if (recorded >= 0)
                    recordNote(a);
                else if (get(kSeqRun) > .5f)
                {
                    seq.keyOn(ch, a, velocity);
                    break;
                }
                playNote(ch, a, velocity);
                break;
            }
            [[fallthrough]];
        case 0x80:
            if (!seq.keyOff(ch, a))
                synth->releaseNote(ch, a, b);
            break;
        case 0xa0: synth->polyAftertouch(ch, a, b); break;
        case 0xb0:
            if (nrpnCC(ch, a, b))
                break;
            if (a == 120)
                trigger(kPanic);
            else if (a == 123)
            {
                stopSequence();
                synth->allNotesOff();
            }
            else if (a == 64 && recorded >= 0)
            {
                if (b >= 64) record(Sequencer::kRest);
            }
            else if (a == 64 && get(kSeqRun) > .5f)
            {
                pedal = b >= 64;
                seq.setLatch(pedal || get(kSeqHold) > .5f);
            }
            else
                synth->channelController(ch, a, b);
            break;
        case 0xd0: synth->channelAftertouch(ch, a); break;
        case 0xe0: synth->pitchBend(ch, (b << 7 | a) - 8192); break;
        default: break;
        }
    }

    double number(const LV2_Atom *a, double fallback) const
    {
        if (!a) return fallback;
        if (a->type == uFloat) return ((const LV2_Atom_Float *)a)->body;
        if (a->type == uDouble) return ((const LV2_Atom_Double *)a)->body;
        if (a->type == uLong) return (double)((const LV2_Atom_Long *)a)->body;
        if (a->type == uInt) return ((const LV2_Atom_Int *)a)->body;
        return fallback;
    }

    void position(const LV2_Atom_Object *o)
    {
        const LV2_Atom *bpm{}, *speed{}, *beat{}, *bar{}, *bpb{};
        lv2_atom_object_get(o, uBpm, &bpm, uSpeed, &speed, uBeat, &beat, uBar, &bar, uBpb, &bpb, 0);
        auto &t = synth->time_data;
        boardTempo = std::max(1.0, number(bpm, boardTempo));
        t.timeSigNumerator = std::max(1, (int)number(bpb, t.timeSigNumerator));
        t.isPlaying = number(speed, t.isPlaying) > 0;
        if (beat && bar)
            t.ppqPos = number(bar, 0) * t.timeSigNumerator + number(beat, 0);
        synth->resetStateFromTimeData();
    }

    void showSequence(double stepBeats)
    {
        auto &s = synth->storage.noteSequencer;
        s.running = seq.position >= 0;
        if (!s.running)
            return;
        s.step = seq.position;
        s.previous = seq.previous;
        s.next = seq.next;
        s.fraction = seq.fraction();
        s.beats = seq.steps() * stepBeats;
    }

    // How much of the available time the plugin takes: the average over a third of a second.
    void meter(uint32_t frames, std::chrono::steady_clock::time_point start)
    {
        busy += std::chrono::duration<double>(std::chrono::steady_clock::now() - start).count();
        metered += frames;
        const float rate = sampleRate;
        if (metered < rate / 3)
            return;
        *meters[0] = roundf((float)(busy * rate / metered * 100));
        if (!loading && motion->found() != (int)*meters[kMotionFound - kLoad])
            motionStale = true;
        busy = 0;
        metered = 0;
    }

    void run(uint32_t frames)
    {
        const auto start = std::chrono::steady_clock::now();
        syncPorts(frames);
        if (heard.key >= 0 && clock > heardUntil) audition(Sequencer::kRest);
        const float bpm = get(kSeqBpm);
        *meters[kTempo - kLoad] = synth->time_data.tempo = bpm > .5f ? std::max(20.f, bpm) : boardTempo;

        const double stepBeats = kRates[std::clamp((int)lrintf(get(kSeqRate)), 0, (int)std::size(kRates) - 1)].beats;
        seq.stepFrames = stepBeats * 60 / synth->time_data.tempo * sampleRate;

        synth->crew.setSize((int)lrintf(get(kCores)) - 1);
        synth->setLite(get(kOversample) < .5f);
        // One note alone can't be shared. A chord that starts now is, from the next call on.
        if (synth->storage.activeVoiceCount > 1)
            synth->crew.startShift();

        const LV2_Atom_Event *ev = lv2_atom_sequence_begin(&events->body);
        for (uint32_t f = 0; f < frames;)
        {
            if (pos == 0)
            {
                // Surge works in blocks of 32, or 64 without oversampling: events land on the next block edge.
                const int size = synth->getBlockSize();
                for (; !lv2_atom_sequence_is_end(&events->body, events->atom.size, ev) &&
                       ev->time.frames < f + size;
                     ev = lv2_atom_sequence_next(ev))
                    event(ev);
                // A new note looks at where the sequence is.
                seq.process(size, [&](int ch, int key, int v) { showSequence(stepBeats); playNote(ch, key, v); },
                            [this](int ch, int key) { releaseNote(ch, key); },
                            [this](const Sequencer::Key *from, const Sequencer::Key *to, int n) { return moveNotes(from, to, n); });
                showSequence(stepBeats);
                synth->process();
                clock += size;
                auto &t = synth->time_data;
                t.ppqPos += size * t.tempo / 60.0 / sampleRate;
                synth->resetStateFromTimeData();
            }
            const int n = std::min<int>(synth->getBlockSize() - pos, frames - f);
            for (int c = 0; c < 2; ++c)
            {
                memcpy(synth->input[c] + pos, audioIn[c] + f, n * sizeof(float));
                memcpy(audioOut[c] + f, synth->output[c] + pos, n * sizeof(float));
            }
            pos = (pos + n) % synth->getBlockSize();
            f += n;
        }
        synth->crew.endShift();
        for (; !lv2_atom_sequence_is_end(&events->body, events->atom.size, ev);
             ev = lv2_atom_sequence_next(ev))
            event(ev);
        *meters[kSeqPosition - kLoad] = recorded >= 0 ? recorded + 1 : seq.position + 1;
        meter(frames, start);
    }

    void event(const LV2_Atom_Event *ev)
    {
        if (ev->body.type == uMidi)
            midi((const uint8_t *)(ev + 1), ev->body.size);
        else if (ev->body.type == uObject || ev->body.type == uBlank)
        {
            auto o = (const LV2_Atom_Object *)&ev->body;
            if (o->body.otype == uPosition)
                position(o);
        }
    }

    void waitForPatch()
    {
        for (int i = 0; i < 500 && synth->halt_engine; ++i)
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        // The loader thread still touches the synth after it lets go of the engine.
        std::lock_guard<std::mutex> g(synth->patchLoadSpawnMutex);
    }
};

// Loads the plugin's own code into memory now, instead of from flash the first time a note
// or a new patch needs it.
int preloadCode(dl_phdr_info *info, size_t, void *)
{
    const auto here = (ElfW(Addr))&preloadCode;
    auto each = [info](auto f) {
        for (int i = 0; i < info->dlpi_phnum; ++i)
            if (const auto &h = info->dlpi_phdr[i]; h.p_type == PT_LOAD && (h.p_flags & PF_R))
                f(info->dlpi_addr + h.p_vaddr, info->dlpi_addr + h.p_vaddr + h.p_memsz);
    };
    bool ours = false;
    each([&](auto from, auto to) { ours |= here >= from && here < to; });
    if (ours)
        each([](auto from, auto to) {
            from &= ~(ElfW(Addr))4095;
            mlock((const void *)from, to - from);
            for (auto a = from; a < to; a += 4096)
                (void)*(volatile const char *)a;
        });
    return 0;
}

extern const LV2_Descriptor descriptors[2];

LV2_Handle instantiate(const LV2_Descriptor *descriptor, double rate, const char *path,
                       const LV2_Feature *const *features)
{
    const LV2_URID_Map *m = nullptr;
    auto p = std::make_unique<Plugin>();
    for (; *features; ++features)
    {
        if (!strcmp((*features)->URI, LV2_URID__map))
            m = (const LV2_URID_Map *)(*features)->data;
        else if (!strcmp((*features)->URI, LV2_CONTROL_INPUT_PORT_CHANGE_REQUEST_URI))
            p->request = (const LV2_ControlInputPort_Change_Request *)(*features)->data;
    }
    if (!m)
        return nullptr;
    auto id = [m](const char *u) { return m->map(m->handle, u); };
    p->uMidi = id(LV2_MIDI__MidiEvent);
    p->uObject = id(LV2_ATOM__Object);
    p->uBlank = id(LV2_ATOM__Blank);
    p->uPosition = id(LV2_TIME__Position);
    p->uBpm = id(LV2_TIME__beatsPerMinute);
    p->uSpeed = id(LV2_TIME__speed);
    p->uBeat = id(LV2_TIME__barBeat);
    p->uBar = id(LV2_TIME__bar);
    p->uBpb = id(LV2_TIME__beatsPerBar);
    p->uFloat = id(LV2_ATOM__Float);
    p->uDouble = id(LV2_ATOM__Double);
    p->uLong = id(LV2_ATOM__Long);
    p->uInt = id(LV2_ATOM__Int);
    p->uChunk = id(LV2_ATOM__Chunk);
    p->uState = id("urn:guky667:surge-xt#state");
    p->uPatch = id("urn:guky667:surge-xt#patchIndex");
    p->uSlots = id("urn:guky667:surge-xt#slots");

    try
    {
        dl_iterate_phdr(preloadCode, nullptr);
        p->bundle = path;
        const std::string data = p->bundle + "/data";
        const bool s = descriptor == &descriptors[1];
        std::ifstream list(p->bundle + (s ? "/patches-s.txt" : "/patches.txt"));
        for (std::string l; std::getline(list, l);)
            p->patches.push_back(data + "/patches_factory/" + l + ".fxp");

        p->synth = std::make_unique<SurgeSynthesizer>(p.get(), data);
        p->synth->setSamplerate((float)rate);
        p->sampleRate = rate;
        p->synth->crew.hire();
        p->synth->process_input = true;
        p->synth->time_data.ppqPos = 0;
        p->synth->time_data.tempo = 120;
        if (!p->patches.empty())
            p->synth->loadPatchByPath(p->patches[0].c_str(), -1, "Init");
        p->controls = ownControls(p->patches.size());
        p->motion = std::make_unique<Motion>(p->synth.get());
        p->patchNotes = std::make_unique<PatchNotes>(p->synth.get(), p->motion.get());
        p->targets = std::make_unique<LfoTargets>(p->synth.get(), p->motion.get());
        p->fxDisable = p->synth->storage.getPatch().fx_disable.id;
        for (int i = 0; i < n_total_params; ++i)
            p->normalised[i] = isNormalised(p->param(i));
        if (s)
        {
            static const float asPatch = 0;
            p->own[kLayer - kPanic] = &asPatch;
            p->small = std::make_unique<Small>(p->synth.get());
            p->count = p->small->controls.size();
        }
    }
    catch (const std::exception &e)
    {
        fprintf(stderr, "surge-xt: %s\n", e.what());
        return nullptr;
    }
    return p.release();
}

void connect(LV2_Handle h, uint32_t port, void *data)
{
    auto *p = (Plugin *)h;
    if (p->small && port >= kLayer)
    {
        ++port;
        if (port >= (uint32_t)(kFirstParam + p->count))
            port += kControls - p->count;
    }
    if (port <= kInR)
        p->audioIn[port] = (const float *)data;
    else if (port <= kOutR)
        p->audioOut[port - kOutL] = (float *)data;
    else if (port == kEvents)
        p->events = (const LV2_Atom_Sequence *)data;
    else if (port < (uint32_t)kFirstParam)
        p->own[port - kPanic] = (const float *)data;
    else if (port >= (uint32_t)kLoad && port < (uint32_t)kPortCount)
        p->meters[port - kLoad] = (float *)data;
    else if (port < (uint32_t)kLoad)
        p->ctl[port - kFirstParam] = (const float *)data;
}

void activate(LV2_Handle h) { ((Plugin *)h)->synth->audio_processing_active = true; }
void run(LV2_Handle h, uint32_t n) { ((Plugin *)h)->run(n); }
void deactivate(LV2_Handle h) { ((Plugin *)h)->stopSequence(); ((Plugin *)h)->synth->allNotesOff(); }

void cleanup(LV2_Handle h)
{
    auto *p = (Plugin *)h;
    p->waitForPatch();
    delete p;
}

// The whole patch (modulation routings, wavetables, sequences), not only the ports.
LV2_State_Status save(LV2_Handle h, LV2_State_Store_Function store, LV2_State_Handle sh, uint32_t,
                      const LV2_Feature *const *)
{
    auto *p = (Plugin *)h;
    p->waitForPatch();
    void *data = nullptr;
    p->synth->populateDawExtraState();
    const unsigned size = p->synth->saveRaw(&data);
    const int32_t patch = p->lastPatch;
    const uint32_t flags = LV2_STATE_IS_POD | LV2_STATE_IS_PORTABLE;
    store(sh, p->uPatch, &patch, sizeof patch, p->uInt, flags);
    if (p->small)
        store(sh, p->uSlots, &p->small->slots, sizeof p->small->slots, p->uChunk, flags);
    return store(sh, p->uState, data, size, p->uChunk, flags);
}

// Not declared thread-safe, so mod-host keeps run() out while this works.
LV2_State_Status restore(LV2_Handle h, LV2_State_Retrieve_Function get, LV2_State_Handle sh, uint32_t,
                         const LV2_Feature *const *)
{
    auto *p = (Plugin *)h;
    size_t size = 0;
    uint32_t type = 0, flags = 0;
    if (auto n = (const int32_t *)get(sh, p->uPatch, &size, &type, &flags); n && size == 4)
        p->lastPatch = *n;
    const void *data = get(sh, p->uState, &size, &type, &flags);
    if (!data || !size)
        return LV2_STATE_ERR_NO_PROPERTY;
    p->waitForPatch();
    p->synth->has_patchid_file = false;
    p->synth->loadRaw(data, (int)size, false);
    p->synth->loadFromDawExtraState();
    p->motionStale = true;
    if (p->small)
    {
        p->small->choose();
        const auto *s = (const Small::Slots *)get(sh, p->uSlots, &size, &type, &flags);
        auto within = [](const std::array<int32_t, 3> &a, int n) { return std::all_of(a.begin(), a.end(), [n](int x) { return x >= 0 && x < n; }); };
        if (s && size == sizeof *s && within(s->lfo, n_lfos) && within(s->fx, n_fx_slots))
            p->small->slots = *s;
    }
    return LV2_STATE_SUCCESS;
}

const LV2_State_Interface stateInterface{save, restore};

const void *extensionData(const char *uri)
{
    return strcmp(uri, LV2_STATE__interface) ? nullptr : &stateInterface;
}

extern const LV2_Descriptor descriptors[2]{
    {"urn:guky667:surge-xt", instantiate, connect, activate, run, deactivate, cleanup, extensionData},
    {"urn:guky667:surge-xt-s", instantiate, connect, activate, run, deactivate, cleanup, extensionData}};
}

LV2_SYMBOL_EXPORT const LV2_Descriptor *lv2_descriptor(uint32_t i) { return i < 2 ? &descriptors[i] : nullptr; }
