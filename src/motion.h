// "Motion": the step sequences inside a patch. Surge has 12 LFOs per scene, and any of them can be a
// 16-step sequence that moves one or more parameters. Lanes are numbered 1..24: scene A's, then B's.
#pragma once
#include "ports.h"

namespace r3 {
class Motion
{
    SurgeSynthesizer *synth;
    SurgePatch &patch() const { return synth->storage.getPatch(); }
    static int sceneOf(int lane) { return (lane - 1) / n_lfos; }
    static int lfoOf(int lane) { return (lane - 1) % n_lfos; }
    LFOStorage &lfo(int lane) const { return patch().scene[sceneOf(lane)].lfo[lfoOf(lane)]; }
    StepSequencerStorage &steps(int lane) const { return patch().stepsequences[sceneOf(lane)][lfoOf(lane)]; }

    template <typename F> void routings(int scene, F f) const
    {
        for (auto *list : {&patch().scene[scene].modulation_voice, &patch().scene[scene].modulation_scene})
            for (auto &m : *list)
                f(m.source_id - ms_lfo1, &patch().scene[scene], m);
        for (auto &m : patch().modulation_global)
            if (m.source_scene == scene)
                f(m.source_id - ms_lfo1, nullptr, m);
    }

  public:
    enum Moves { kOther, kFilter, kPitch, kVolume };
    explicit Motion(SurgeSynthesizer *s) : synth(s) {}

    // One bit per lane that is a step sequence and moves something.
    int found() const
    {
        int used = 0;
        for (int s = 0; s < n_scenes; ++s)
            routings(s, [&](int l, const SurgeSceneStorage *, const ModulationRouting &) {
                if (l >= 0 && l < n_lfos && patch().scene[s].lfo[l].shape.val.i == lt_stepseq)
                    used |= 1 << (s * n_lfos + l);
            });
        return used;
    }

    Moves moves(int lane) const
    {
        Moves r = kOther;
        if (lane > 0)
            routings(sceneOf(lane), [&](int l, const SurgeSceneStorage *sc, const ModulationRouting &m) {
                if (l != lfoOf(lane) || !sc || r == kPitch)
                    return;
                const int d = m.destination_id;
                bool pitch = d == sc->pitch.param_id_in_scene;
                for (auto &o : sc->osc) pitch |= d == o.pitch.param_id_in_scene;
                if (pitch) r = kPitch;
                else if (d == sc->filterunit[0].cutoff.param_id_in_scene || d == sc->filterunit[1].cutoff.param_id_in_scene) r = kFilter;
                else if (d == sc->vca_level.param_id_in_scene) r = kVolume;
            });
        return r;
    }

    // What the control `port` (kMotionRate and up) should show for this lane.
    float get(int lane, int port) const
    {
        const auto &s = steps(lane);
        if (port >= kMotionStep1)
            return s.steps[port - kMotionStep1];
        if (port == kMotionLength)
            return s.loop_end + 1;
        const auto &rate = lfo(lane).rate;
        for (size_t i = 0; i < std::size(kRates); ++i)
            if (rate.temposync && fabsf(rate.val.f - speed(i)) < .01f)
                return i + 1;
        return 0;                       // a speed of the patch's own
    }

    void set(int lane, int port, float v)
    {
        auto &s = steps(lane);
        if (port >= kMotionStep1)
            // Up would mean louder than the patch, by a lot.
            s.steps[port - kMotionStep1] = std::clamp(v, -1.f, moves(lane) == kVolume ? 0.f : 1.f);
        else if (port == kMotionLength)
        {
            s.loop_end = std::clamp((int)lrintf(v) - 1, 0, n_stepseqsteps - 1);
            s.loop_start = std::min(s.loop_start, s.loop_end);
        }
        else if (v > .5f)
        {
            auto &rate = lfo(lane).rate;
            rate.temposync = true;
            rate.deactivated = false;
            rate.val.f = speed(std::min<size_t>(lrintf(v), std::size(kRates)) - 1);
            patch().valuesChanged();
        }
    }

    // Turns an unused LFO into a sequence that moves the filter, pitch or volume. Returns its lane, or 0.
    template <typename SetParam> int add(Moves what, int scene, SetParam setParam)
    {
        int used = 0;
        routings(scene, [&](int l, const SurgeSceneStorage *, const ModulationRouting &) { if (l >= 0 && l < n_lfos) used |= 1 << l; });
        int n = n_lfos_voice - 1;
        while (n >= 0 && (used & 1 << n)) --n;
        if (n < 0)
            return 0;
        auto &sc = patch().scene[scene];
        auto &l = sc.lfo[n];
        const int lane = scene * n_lfos + n + 1;
        l.shape.val.i = lt_stepseq;
        l.trigmode.val.i = lm_keytrigger;
        l.unipolar.val.b = false;
        l.start_phase.val.f = l.deform.val.f = 0;
        l.magnitude.val.f = l.magnitude.val_max.f;
        for (auto *p : {&l.delay, &l.attack, &l.hold, &l.decay}) p->val.f = p->val_min.f;
        for (auto *p : {&l.sustain, &l.release}) p->val.f = p->val_max.f;
        static constexpr float shapes[4][4] = {{}, {1, -.25, .25, -.5}, {0, 0, 1, 0}, {0, -1, -.25, -1}};
        auto &s = steps(lane);
        for (int i = 0; i < n_stepseqsteps; ++i) s.steps[i] = shapes[what][i & 3];
        s.loop_start = 0;
        s.trigmask = 0;
        s.shuffle = 0;
        set(lane, kMotionLength, n_stepseqsteps);
        set(lane, kMotionRate, 6);      // 1/16

        const Parameter *dest = &sc.pitch;
        float amount = sc.pitch.extend_range ? 1 : 12;      // an octave each way
        if (what == kVolume)
            dest = &sc.vca_level, amount = 48;
        else if (what == kFilter)
        {
            const bool first = sc.filterunit[0].type.val.i != sst::filters::fut_none, second = sc.filterunit[1].type.val.i != sst::filters::fut_none;
            auto &f = sc.filterunit[!first && second];
            if (!first && !second)
            {
                // nothing to move yet: switch on a low-pass
                setParam(f.type.id, sst::filters::fut_lp24);
                setParam(f.cutoff.id, 15);
            }
            dest = &f.cutoff, amount = 30;
        }
        synth->setModDepth01(dest->id, (modsources)(ms_lfo1 + n), scene, 0, dest->get_modulation_f01(amount));
        return lane;
    }

    void remove(int lane)
    {
        const int source = ms_lfo1 + lfoOf(lane), scene = sceneOf(lane);
        std::lock_guard g(synth->storage.modRoutingMutex);
        auto drop = [&](std::vector<ModulationRouting> &list, bool global) {
            std::erase_if(list, [&](auto &m) { return m.source_id == source && (!global || m.source_scene == scene); }); };
        drop(patch().scene[scene].modulation_voice, false);
        drop(patch().scene[scene].modulation_scene, false);
        drop(patch().modulation_global, true);
    }

  private:
    // Surge's LFO speed is log2 of steps per second, at 120 BPM.
    static float speed(size_t rate) { return log2f(2 / kRates[rate].beats); }
};
}
