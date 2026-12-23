// Surge XT for MOD: an LV2 shell around Surge's engine (no JUCE, no GUI).
// Copyright (c) 2026 guky667. GPL-3.0-or-later, like Surge XT itself.
//
// Every engine parameter is an LV2 control port, so it can be assigned to the
// Dwarf's controls or MIDI-learned. The same parameters answer to NRPN: the
// NRPN number is the parameter number, the 14-bit value covers its range.
#include "ports.h"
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
    const float *panic{}, *patch{}, *layer{}, *maxNotes{}, *maxUnison{}, *effects{}, *maxVelocity{};
    float *load{};
    const float *ctl[kControls]{};              // parameters, macros

    float lastPort[kControls]{};                // what the port held when last looked at
    float lastEngine[kControls]{};              // what the engine held when last looked at
    bool normalised[n_total_params]{};
    int fxDisable = -1;
    int lastPatch = 0, scanPorts = 0, scanEngine = 0, pos = 0;
    double busy = 0;                            // seconds spent in run() since the meter last moved
    uint32_t metered = 0;                        // frames since the load meter last moved
    bool loading = false, first = true, panicDown = false;
    struct { uint8_t lsb = 127, msb = 127, coarse = 0; bool active = false; } nrpn[16];

    const LV2_ControlInputPort_Change_Request *request{};
    LV2_URID uMidi{}, uObject{}, uBlank{}, uPosition{}, uBpm{}, uSpeed{}, uBeat{}, uBar{}, uBpb{},
        uFloat{}, uDouble{}, uLong{}, uInt{}, uState{}, uPatch{}, uChunk{};

    void surgeParameterUpdated(const SurgeSynthesizer::ID &, float) override {}
    void surgeMacroUpdated(long, float) override {}

    Parameter *param(int i) const { return synth->storage.getPatch().param_ptr[i]; }

    float engineValue(int i) const
    {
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
    }

    void setNormalised(int i, float v)
    {
        v = std::clamp(v, 0.f, 1.f);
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

    bool engineBusy() const { return synth->halt_engine || synth->has_patchid_file; }

    void syncPorts()
    {
        const int want = (int)lrintf(*patch);
        const bool down = *panic > 0.5f;
        if (down && !panicDown)
            synth->allSoundOff();       // quick fade, then every voice, key and effect tail is cleared
        panicDown = down;
        auto &lighter = synth->storage.lighter;
        lighter.layer = (int)lrintf(*layer);
        lighter.maxNotes = (int)lrintf(*maxNotes);
        lighter.maxUnison = (int)lrintf(*maxUnison);
        lighter.effects = *effects > 0.5f;
        if (first)
        {
            // Ports a pedalboard has already set differ from the engine and are applied below.
            first = false;
            for (int i = 0; i < kControls; ++i)
                lastPort[i] = lastEngine[i] = engineValue(i);
        }
        if (want != lastPatch)
            startPatch(want);
        if (loading)
        {
            if (engineBusy())
                return;
            loading = false;
        }

        // Every port sits in its own cache line, so look at a quarter of them per call.
        const int portsEnd = std::min(kControls, scanPorts + kControls / 4 + 1);
        for (int i = scanPorts; i < portsEnd; ++i)
        {
            const float v = *ctl[i];
            if (fabsf(v - lastPort[i]) > 1e-5f)
            {
                lastPort[i] = v;
                setFromPort(i, v);
                lastEngine[i] = engineValue(i);
            }
        }
        scanPorts = portsEnd == kControls ? 0 : portsEnd;
        // The other direction: a patch, NRPN or Surge's own MIDI map moved a parameter.
        // Spread over blocks so it stays cheap and a patch change doesn't hit the host at once.
        for (int k = 0; k < 16; ++k)
        {
            const int i = scanEngine;
            scanEngine = (scanEngine + 1) % kControls;
            const float e = engineValue(i);
            if (fabsf(e - lastEngine[i]) <= 1e-6f)
                continue;
            lastEngine[i] = e;
            if (request)
            {
                request->request_change(request->handle, kFirstParam + i, e);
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
        if (id < kControls && !loading)
            setNormalised(id, val);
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
                synth->playNote(ch, a, *maxVelocity > 0.5f ? 127 : b, 0);
                break;
            }
            [[fallthrough]];
        case 0x80: synth->releaseNote(ch, a, b); break;
        case 0xa0: synth->polyAftertouch(ch, a, b); break;
        case 0xb0:
            if (nrpnCC(ch, a, b))
                break;
            if (a == 120)
                synth->allSoundOff();
            else if (a == 123)
                synth->allNotesOff();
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
        t.tempo = std::max(1.0, number(bpm, t.tempo));
        t.timeSigNumerator = std::max(1, (int)number(bpb, t.timeSigNumerator));
        t.isPlaying = number(speed, t.isPlaying) > 0;
        if (beat && bar)
            t.ppqPos = number(bar, 0) * t.timeSigNumerator + number(beat, 0);
        synth->resetStateFromTimeData();
    }

    // How much of the available time the plugin takes: the average over a third of a second.
    void meter(uint32_t frames, std::chrono::steady_clock::time_point start)
    {
        busy += std::chrono::duration<double>(std::chrono::steady_clock::now() - start).count();
        metered += frames;
        const float rate = synth->storage.samplerate;
        if (metered < rate / 3)
            return;
        *load = roundf((float)(busy * rate / metered * 100));
        busy = 0;
        metered = 0;
    }

    void run(uint32_t frames)
    {
        const auto start = std::chrono::steady_clock::now();
        syncPorts();

        const LV2_Atom_Event *ev = lv2_atom_sequence_begin(&events->body);
        for (uint32_t f = 0; f < frames;)
        {
            if (pos == 0)
            {
                // Surge works in blocks of 32: events land on the next block edge.
                for (; !lv2_atom_sequence_is_end(&events->body, events->atom.size, ev) &&
                       ev->time.frames < f + BLOCK_SIZE;
                     ev = lv2_atom_sequence_next(ev))
                    event(ev);
                synth->process();
                auto &t = synth->time_data;
                t.ppqPos += BLOCK_SIZE * t.tempo / 60.0 * synth->storage.dsamplerate_inv;
                synth->resetStateFromTimeData();
            }
            const int n = std::min<int>(BLOCK_SIZE - pos, frames - f);
            for (int c = 0; c < 2; ++c)
            {
                memcpy(synth->input[c] + pos, audioIn[c] + f, n * sizeof(float));
                memcpy(audioOut[c] + f, synth->output[c] + pos, n * sizeof(float));
            }
            pos = (pos + n) % BLOCK_SIZE;
            f += n;
        }
        for (; !lv2_atom_sequence_is_end(&events->body, events->atom.size, ev);
             ev = lv2_atom_sequence_next(ev))
            event(ev);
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

LV2_Handle instantiate(const LV2_Descriptor *, double rate, const char *path,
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

    try
    {
        dl_iterate_phdr(preloadCode, nullptr);
        p->bundle = path;
        const std::string data = p->bundle + "/data";
        std::ifstream list(p->bundle + "/patches.txt");
        for (std::string l; std::getline(list, l);)
            p->patches.push_back(data + "/patches_factory/" + l + ".fxp");

        p->synth = std::make_unique<SurgeSynthesizer>(p.get(), data);
        p->synth->setSamplerate((float)rate);
        p->synth->process_input = true;
        p->synth->time_data.ppqPos = 0;
        p->synth->time_data.tempo = 120;
        if (!p->patches.empty())
            p->synth->loadPatchByPath(p->patches[0].c_str(), -1, "Init");
        p->fxDisable = p->synth->storage.getPatch().fx_disable.id;
        for (int i = 0; i < n_total_params; ++i)
            p->normalised[i] = isNormalised(p->param(i));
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
    if (port <= kInR)
        p->audioIn[port] = (const float *)data;
    else if (port <= kOutR)
        p->audioOut[port - kOutL] = (float *)data;
    else if (port == kEvents)
        p->events = (const LV2_Atom_Sequence *)data;
    else if (port == kPanic)
        p->panic = (const float *)data;
    else if (port == kPatch)
        p->patch = (const float *)data;
    else if (port == kLayer)
        p->layer = (const float *)data;
    else if (port == kMaxNotes)
        p->maxNotes = (const float *)data;
    else if (port == kMaxUnison)
        p->maxUnison = (const float *)data;
    else if (port == kEffects)
        p->effects = (const float *)data;
    else if (port == kMaxVelocity)
        p->maxVelocity = (const float *)data;
    else if (port == kLoad)
        p->load = (float *)data;
    else if (port < (uint32_t)kLoad)
        p->ctl[port - kFirstParam] = (const float *)data;
}

void activate(LV2_Handle h) { ((Plugin *)h)->synth->audio_processing_active = true; }
void run(LV2_Handle h, uint32_t n) { ((Plugin *)h)->run(n); }
void deactivate(LV2_Handle h) { ((Plugin *)h)->synth->allNotesOff(); }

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
    return LV2_STATE_SUCCESS;
}

const LV2_State_Interface stateInterface{save, restore};

const void *extensionData(const char *uri)
{
    return strcmp(uri, LV2_STATE__interface) ? nullptr : &stateInterface;
}

const LV2_Descriptor descriptor{"urn:guky667:surge-xt", instantiate, connect, activate,
                                run, deactivate, cleanup, extensionData};
}

LV2_SYMBOL_EXPORT const LV2_Descriptor *lv2_descriptor(uint32_t i) { return i ? nullptr : &descriptor; }
