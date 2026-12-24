// What each LFO moves, as one choice. Surge lets an LFO move any number of parameters, which no port can show.
#pragma once
#include "motion.h"
#include <array>

namespace r3 {
class LfoTargets
{
  public:
    static constexpr const char *kNames[] = {"As patch", "Off", "Pitch", "Osc 1 Pitch", "Osc 2 Pitch", "Osc 3 Pitch", "Osc 1 Shape",
                                             "Osc 2 Shape", "Osc 3 Shape", "Filter 1", "Filter 2", "Resonance", "Volume", "Pan", "FM"};
    static constexpr int kTop = std::size(kNames) - 1;

    LfoTargets(SurgeSynthesizer *s, Motion *m) : synth(s), motion(m) {}

    // The LFOs of both layers are numbered through, 12 each. "As patch" is several targets, or one not listed.
    int get(int n) const
    {
        const int scene = n / n_lfos;
        int found = 0, last = 1;
        routings(patch(), scene, [&](const ModulationRouting &m, bool global) {
            if (m.source_id != ms_lfo1 + n % n_lfos) return;
            ++found;
            last = 0;
            for (int t = 2; t <= kTop && !global; ++t)
                if (m.destination_id == destination(scene, t)->param_id_in_scene) last = t;
        });
        return found > 1 ? 0 : last;
    }

    void set(int n, int t)
    {
        if (t < 1 || t > kTop || t == get(n))
            return;                         // "As patch" only tells: there is nothing to go back to
        motion->remove(n + 1);
        if (t == 1)
            return;
        // How far the LFO goes at full amount.
        const Parameter *p = destination(n / n_lfos, t);
        const float depth = t <= 5 ? p->get_modulation_f01(p->extend_range ? 1 : 12) : t <= 8 ? .5f : t <= 10 ? p->get_modulation_f01(48)
                          : t == 11 ? .5f : t == 12 ? p->get_modulation_f01(24) : t == 13 ? .5f : p->get_modulation_f01(24);
        synth->setModDepth01(p->id, (modsources)(ms_lfo1 + n % n_lfos), n / n_lfos, 0, depth);
    }

    template <typename F> static void routings(const SurgePatch &p, int scene, F f)
    {
        for (auto *list : {&p.scene[scene].modulation_voice, &p.scene[scene].modulation_scene})
            for (auto &m : *list) f(m, false);
        for (auto &m : p.modulation_global)
            if (m.source_scene == scene) f(m, true);
    }

  private:
    SurgeSynthesizer *synth;
    Motion *motion;
    SurgePatch &patch() const { return synth->storage.getPatch(); }

    const Parameter *destination(int scene, int t) const
    {
        const auto &s = patch().scene[scene];
        const Parameter *list[] = {&s.pitch, &s.osc[0].pitch, &s.osc[1].pitch, &s.osc[2].pitch, &s.osc[0].p[0], &s.osc[1].p[0], &s.osc[2].p[0],
                                   &s.filterunit[0].cutoff, &s.filterunit[1].cutoff, &s.filterunit[0].resonance, &s.vca_level, &s.pan, &s.fm_depth};
        return list[t - 2];
    }
};
}
