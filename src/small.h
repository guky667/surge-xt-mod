// Surge XT-S: one layer, 3 oscillators, 3 LFOs and 3 effects of the same engine, on about 120 controls.
// Surge has 12 LFOs per layer and 16 effect slots, and patches use any of them, so the three LFOs and
// effects here stand for the ones that the loaded patch uses.
#pragma once
#include "motion.h"
#include <array>

namespace r3 {
struct SmallControl
{
    enum Kind { kFixed, kLfo, kLfoTo, kFxType, kFxAmount, kFxKnob } kind;
    std::string symbol, name, group;
    std::string param;      // kFixed: the engine's name for it, or its number for a macro
    int unit = 0, n = 0;    // which LFO or effect, and which of its parameters
};

inline std::vector<SmallControl> smallControls()
{
    using C = SmallControl;
    std::vector<C> r;
    auto fixed = [&](std::string symbol, std::string name, std::string group, std::string param) {
        r.push_back({C::kFixed, symbol, name, group, param}); };
    for (int i = 1; i <= 3; ++i)
    {
        const auto n = std::to_string(i), osc = "osc" + n, name = "Osc " + n, in = "a_osc" + n;
        fixed(osc + "_type", name + " Type", name, in + "_type");
        fixed(osc + "_octave", name + " Octave", name, in + "_octave");
        fixed(osc + "_pitch", name + " Pitch", name, in + "_pitch");
        for (int k = 0; k < n_osc_params; ++k)
            fixed(osc + "_p" + std::to_string(k + 1), name + " Param " + std::to_string(k + 1), name, in + "_param" + std::to_string(k));
        fixed(osc + "_level", name + " Level", name, "a_level_o" + n);
        fixed(osc + "_mute", name + " Mute", name, "a_mute_o" + n);
    }
    fixed("noise_level", "Noise Level", "Mixer", "a_level_noise");
    fixed("noise_mute", "Noise Mute", "Mixer", "a_mute_noise");
    fixed("noise_color", "Noise Color", "Mixer", "a_noisecol");
    fixed("ring_level", "Ring Mod Level", "Mixer", "a_level_ring12");
    fixed("ring_mute", "Ring Mod Mute", "Mixer", "a_mute_ring12");
    fixed("fm_mode", "FM Routing", "Mixer", "a_fm_switch");
    fixed("fm_depth", "FM Depth", "Mixer", "a_fm_depth");
    for (int i = 1; i <= 2; ++i)
    {
        const auto n = std::to_string(i);
        for (auto [s, name] : {std::pair{"type", "Type"}, {"cutoff", "Cutoff"}, {"resonance", "Resonance"}, {"envmod", "Env Amount"}, {"keytrack", "Key Track"}})
            fixed("filter" + n + "_" + s, "Filter " + n + " " + name, "Filters", "a_filter" + n + "_" + s);
    }
    fixed("filter_routing", "Filter Routing", "Filters", "a_fb_config");
    fixed("filter_balance", "Filter Balance", "Filters", "a_f_balance");
    fixed("shaper_type", "Shaper Type", "Filters", "a_ws_type");
    fixed("shaper_drive", "Shaper Drive", "Filters", "a_ws_drive");
    for (int i = 1; i <= 2; ++i)
        for (auto [s, name] : {std::pair{"attack", "Attack"}, {"decay", "Decay"}, {"sustain", "Sustain"}, {"release", "Release"}})
            fixed((i == 1 ? "amp_" : "fenv_") + std::string(s), (i == 1 ? "Amp " : "Filter Env ") + std::string(name), "Envelopes",
                  "a_env" + std::to_string(i) + "_" + s);
    fixed("velocity", "Velocity Sense", "Envelopes", "a_vca_velsense");
    fixed("octave", "Octave", "Voice", "a_octave");
    fixed("glide", "Glide", "Voice", "a_portamento");
    fixed("play_mode", "Play Mode", "Voice", "a_polymode");
    fixed("drift", "Drift", "Voice", "a_drift");
    fixed("bend_up", "Bend Up", "Voice", "a_pbrange_up");
    fixed("bend_down", "Bend Down", "Voice", "a_pbrange_dn");
    fixed("width", "Width", "Voice", "a_pan2");
    for (int u = 0; u < 3; ++u)
    {
        const auto n = std::to_string(u + 1), name = "LFO " + n;
        // Numbers are places in Surge's LFO block.
        for (auto [s, l, k] : {std::tuple{"shape", " Shape", 0}, {"rate", " Rate", 1}, {"to", " To", -1}, {"amount", " Amount", 3},
                               {"deform", " Deform", 4}, {"trigger", " Trigger", 5}, {"fade", " Fade In", 8}})
            r.push_back({k < 0 ? C::kLfoTo : C::kLfo, "lfo" + n + "_" + s, name + l, "LFOs", "", u, k});
    }
    for (int u = 0; u < 3; ++u)
    {
        const auto n = std::to_string(u + 1), name = "FX " + n;
        r.push_back({C::kFxType, "fx" + n + "_type", name + " Type", "Effects", "", u});
        r.push_back({C::kFxAmount, "fx" + n + "_amount", name + " Amount", "Effects", "", u});
        for (int k = 0; k < 4; ++k)
            r.push_back({C::kFxKnob, "fx" + n + "_knob" + std::to_string(k + 1), name + " Knob " + std::to_string(k + 1), "Effects", "", u, k});
    }
    fixed("volume", "Volume", "Output", "volume");
    for (int i = 0; i < n_customcontrollers; ++i)
        fixed("macro" + std::to_string(i + 1), "Macro " + std::to_string(i + 1), "Macros", std::to_string(n_total_params + i));
    return r;
}

// The four knobs of each effect type and its mix, as places in its parameter list. -1 is none.
static constexpr int8_t kFxKnobs[n_fx_types][5] = {
    {-1, -1, -1, -1, -1}, /* Delay */ {0, 1, 2, 5, 10}, /* Reverb 1 */ {1, 2, 3, 4, 9}, /* Phaser */ {3, 4, 1, 0, 6},
    /* Rotary */ {0, 1, 2, 4, 7}, /* Distortion */ {4, 5, 11, 10, -1}, /* EQ */ {0, 3, 6, 9, 10}, /* Freq Shift */ {0, 1, 2, 3, 4},
    /* Conditioner */ {0, 1, 2, 4, -1}, /* Chorus */ {0, 1, 2, 3, 6}, /* Vocoder */ {0, 1, 2, 3, 11}, /* Reverb 2 */ {1, 2, 5, 7, 9},
    /* Flanger */ {0, 2, 3, 7, 10}, /* Ring Mod */ {0, 1, 2, 4, 8}, /* Airwindows */ {0, 1, 2, 3, -1}, /* Neuron */ {0, 1, 2, 5, -1},
    /* Graphic EQ */ {1, 3, 6, 8, -1}, /* Resonator */ {0, 3, 6, 10, 11}, /* CHOW */ {0, 1, 2, -1, 3}, /* Exciter */ {0, 1, 2, 3, 4},
    /* Ensemble */ {1, 2, 3, 4, 10}, /* Combulator */ {1, 2, 3, 4, 11}, /* Nimbus */ {2, 3, 4, 10, 11}, /* Tape */ {0, 1, 3, 8, 11},
    /* Treemonster */ {0, 1, 4, 5, 7}, /* Waveshaper */ {2, 3, 4, 7, 8}, /* Mid-Side */ {9, 10, 11, 0, -1}, /* Spring */ {0, 1, 3, 4, 7},
    /* Bonsai */ {0, 1, 2, 9, 10}, /* Audio In */ {0, 2, 9, -1, 10}, /* Floaty */ {0, 1, 2, 7, 10}, /* Convolution */ {1, 2, 4, 7, 8}};

class Small
{
  public:
    using C = SmallControl;
    struct Slots { std::array<int32_t, 3> lfo, fx; };
    static constexpr const char *kTargets[] = {"As patch", "Off", "Pitch", "Osc 1 Pitch", "Osc 2 Pitch", "Osc 3 Pitch", "Osc 1 Shape",
                                               "Osc 2 Shape", "Osc 3 Shape", "Filter 1", "Filter 2", "Resonance", "Volume", "Pan", "FM"};
    static constexpr int kTop = std::size(kTargets) - 1;
    static constexpr int kNone = -1, kTo = -2;

    const std::vector<C> controls = smallControls();
    Slots slots{};

    explicit Small(SurgeSynthesizer *s, Motion *m) : synth(s), motion(m)
    {
        for (auto &c : controls)
        {
            int id = kNone;
            if (c.kind == C::kFixed && isdigit(c.param[0])) id = std::stoi(c.param);
            else if (c.kind == C::kFixed)
                for (auto *p : patch().param_ptr)
                    if (c.param == p->get_storage_name()) id = p->id;
            fixed.push_back(id);
        }
        newPatch();
    }

    // Whether the loaded patch can be played on this version as it is.
    static bool fits(const SurgePatch &p)
    {
        return p.scenemode.val.i == sm_single && p.scene_active.val.i == 0 && std::popcount(lfosUsed(p)) <= 3 && std::popcount(fxUsed(p)) <= 3;
    }

    // After loading a patch. Free LFOs start at a moderate amount, so that turning one on isn't a shock.
    void newPatch()
    {
        choose();
        const unsigned used = lfosUsed(patch());
        for (int i : slots.lfo)
            if (!(used >> i & 1)) patch().scene[0].lfo[i].magnitude.set_value_f01(.25f);
    }

    // The LFOs and effects that the patch uses, then free ones.
    void choose()
    {
        const auto &p = patch();
        int n = 0;
        const unsigned lfos = lfosUsed(p), fx = fxUsed(p);
        for (int want : {1, 0})
            for (int i = 0; i < n_lfos && n < 3; ++i)
                if ((lfos >> i & 1) == (unsigned)want) slots.lfo[n++] = i;
        n = 0;
        for (int i : fxslot_order)
            if (n < 3 && fx >> i & 1) slots.fx[n++] = i;
        for (int i : {fxslot_ains1, fxslot_ains2, fxslot_ains3, fxslot_ains4})
            if (n < 3 && p.fx[i].type.val.i == fxt_off) slots.fx[n++] = i;
    }

    // The LFOs that a new modulation row has to leave alone.
    int reserved() const { return 1 << slots.lfo[0] | 1 << slots.lfo[1] | 1 << slots.lfo[2]; }

    // The engine's parameter behind control i right now, or kNone or kTo.
    int resolve(int i) const
    {
        const auto &c = controls[i];
        if (c.kind == C::kFixed) return fixed[i];
        if (c.kind == C::kLfoTo) return kTo;
        if (c.kind == C::kLfo) return patch().scene[0].lfo[slots.lfo[c.unit]].shape.id + c.n;
        const int slot = slots.fx[c.unit];
        const auto &fx = patch().fx[slot];
        if (c.kind == C::kFxType) return fx.type.id;
        if (c.kind == C::kFxAmount)
            for (auto [send, at] : {std::pair{0, fxslot_send1}, {1, fxslot_send2}, {2, fxslot_send3}, {3, fxslot_send4}})
                if (slot == at) return patch().scene[0].send_level[send].id;
        const int place = kFxKnobs[std::clamp(fx.type.val.i, 0, n_fx_types - 1)][c.kind == C::kFxAmount ? 4 : c.n];
        return place < 0 || fx.p[place].ctrltype == ct_none ? kNone : fx.p[place].id;
    }

    // What an LFO moves, as a place in kTargets.
    int target(int i) const
    {
        int found = 0, last = 1;
        routings(patch(), [&](const ModulationRouting &m, bool global) {
            if (m.source_id != ms_lfo1 + slots.lfo[controls[i].unit]) return;
            ++found;
            last = 0;
            for (int t = 2; t <= kTop && !global; ++t)
                if (m.destination_id == destination(t)->param_id_in_scene) last = t;
        });
        return found > 1 ? 0 : last;
    }

    void setTarget(int i, int t)
    {
        const int lfo = slots.lfo[controls[i].unit];
        if (t < 1 || t > kTop || t == target(i))
            return;                         // "As patch" only tells: there is nothing to go back to
        motion->remove(lfo + 1);
        if (t == 1)
            return;
        // How far Amount goes at the top.
        const Parameter *p = destination(t);
        const float depth = t <= 5 ? p->get_modulation_f01(p->extend_range ? 1 : 12) : t <= 8 ? .5f : t <= 10 ? p->get_modulation_f01(48)
                          : t == 11 ? .5f : t == 12 ? p->get_modulation_f01(24) : t == 13 ? .5f : p->get_modulation_f01(24);
        synth->setModDepth01(p->id, (modsources)(ms_lfo1 + lfo), 0, 0, depth);
    }

  private:
    SurgeSynthesizer *synth;
    Motion *motion;
    std::vector<int> fixed;
    SurgePatch &patch() const { return synth->storage.getPatch(); }

    const Parameter *destination(int t) const
    {
        const auto &s = patch().scene[0];
        const Parameter *list[] = {&s.pitch, &s.osc[0].pitch, &s.osc[1].pitch, &s.osc[2].pitch, &s.osc[0].p[0], &s.osc[1].p[0], &s.osc[2].p[0],
                                   &s.filterunit[0].cutoff, &s.filterunit[1].cutoff, &s.filterunit[0].resonance, &s.vca_level, &s.pan, &s.fm_depth};
        return list[t - 2];
    }

    template <typename F> static void routings(const SurgePatch &p, F f)
    {
        for (auto *list : {&p.scene[0].modulation_voice, &p.scene[0].modulation_scene})
            for (auto &m : *list) f(m, false);
        for (auto &m : p.modulation_global)
            if (m.source_scene == 0) f(m, true);
    }

    static unsigned lfosUsed(const SurgePatch &p)
    {
        unsigned r = 0;
        routings(p, [&](const ModulationRouting &m, bool) {
            if (m.source_id >= ms_lfo1 && m.source_id < ms_lfo1 + n_lfos) r |= 1u << (m.source_id - ms_lfo1); });
        return r;
    }

    static unsigned fxUsed(const SurgePatch &p)
    {
        unsigned r = 0;
        for (int i = 0; i < n_fx_slots; ++i)
            if (p.fx[i].type.val.i != fxt_off && !(p.fx_disable.val.i >> i & 1)) r |= 1u << i;
        return r;
    }
};
}
