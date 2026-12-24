// The notes that a patch plays by itself, as in "Acid Seq 1": a step sequence that moves the pitch, starts the
// envelopes again, or both. They can move into the note sequencer, or go away with all the patch's steps.
#pragma once
#include "motion.h"

namespace r3 {
class PatchNotes
{
  public:
    struct Line
    {
        int lane = 0;                       // which sequence, numbered as in Motion, or 0 for none
        int step[n_stepseqsteps]{}, length = 0, rate = 0;
        bool connected = false;             // one long note that moves, without new envelopes
    };

    PatchNotes(SurgeSynthesizer *s, Motion *m) : synth(s), motion(m) {}

    Line find() const
    {
        const auto &p = patch();
        const bool single = p.scenemode.val.i == sm_single;
        for (int s = single ? p.scene_active.val.i : 0; s < (single ? p.scene_active.val.i + 1 : n_scenes); ++s)
            if (const Line l = find(s); l.lane)
                return l;
        return {};
    }

    // Hands over the notes: nothing moves the pitch any more, and the patch's other steps go along with the sequencer.
    // Returns the parameter that says how keys play together, if it has to be mono with single envelopes, or null.
    const Parameter *release(const Line &line)
    {
        const int scene = (line.lane - 1) / n_lfos, source = ms_lfo1 + (line.lane - 1) % n_lfos;
        auto &sc = patch().scene[scene];
        {
            std::lock_guard g(synth->storage.modRoutingMutex);
            for (auto *list : {&sc.modulation_voice, &sc.modulation_scene})
                std::erase_if(*list, [&](auto &m) { return m.source_id == source && isPitch(sc, m.destination_id); });
        }
        const float speed = sc.lfo[(line.lane - 1) % n_lfos].rate.val.f;
        for (int l = 0; l < n_lfos; ++l)
        {
            auto &s = patch().stepsequences[scene][l];
            if (sc.lfo[l].shape.val.i != lt_stepseq) continue;
            s.trigmask = 0;
            if (fabsf(sc.lfo[l].rate.val.f - speed) < .01f)
                s.follow |= s.loop_end + 1 == line.length ? s.follow_notes : s.follow_rate;
        }
        return line.connected ? &sc.polymode : nullptr;
    }

    // Takes away all the patch's steps. What they moved stays where it was on average, or for a level where it was
    // loudest, so that the sound stays. setParam takes the engine's number and a value from 0 to 1.
    template <typename SetParam> void strip(SetParam setParam)
    {
        const int found = motion->found();
        for (int lane = 1; lane <= n_scenes * n_lfos; ++lane)
        {
            const int scene = (lane - 1) / n_lfos, n = (lane - 1) % n_lfos;
            auto &sc = patch().scene[scene];
            auto &s = patch().stepsequences[scene][n];
            if (sc.lfo[n].shape.val.i == lt_stepseq) s.trigmask = 0;
            if (!(found >> (lane - 1) & 1)) continue;
            const int from = std::min(s.loop_start, s.loop_end), to = std::max(s.loop_start, s.loop_end);
            auto rest = [&](Parameter *p, float depth, bool pitch) {
                if (pitch || p->valtype != vt_float) return;
                float sum = 0, most = -1e9f;
                for (int i = from; i <= to; ++i)
                {
                    const float x = depth * value(sc.lfo[n], s, i);
                    sum += x / (to - from + 1);
                    most = std::max(most, x);
                }
                const char *name = p->get_storage_name();
                const bool level = strstr(name, "level") || strstr(name, "volume") || strstr(name, "_vca");
                setParam(p->id, p->value_to_normalized(std::clamp(p->val.f + (level ? most : sum), p->val_min.f, p->val_max.f)));
            };
            for (auto *list : {&sc.modulation_voice, &sc.modulation_scene})
                for (const auto &m : *list)
                    if (m.source_id == ms_lfo1 + n && !m.muted)
                        rest(patch().param_ptr[patch().scene_start[scene] + m.destination_id], m.depth, isPitch(sc, m.destination_id));
            for (const auto &m : patch().modulation_global)
                if (m.source_id == ms_lfo1 + n && m.source_scene == scene && !m.muted)
                    rest(patch().param_ptr[m.destination_id], m.depth, false);
            motion->remove(lane);
        }
    }

    // Whether there is anything to strip.
    bool steps() const { return motion->found() || find().lane; }

  private:
    SurgeSynthesizer *synth;
    Motion *motion;
    SurgePatch &patch() const { return synth->storage.getPatch(); }

    static bool isPitch(const SurgeSceneStorage &sc, int id)
    {
        return id == sc.pitch.param_id_in_scene || std::any_of(std::begin(sc.osc), std::end(sc.osc), [&](auto &o) { return id == o.pitch.param_id_in_scene; });
    }

    static float value(const LFOStorage &l, const StepSequencerStorage &s, int i)
    {
        return l.magnitude.val.f * (l.unipolar.val.b ? std::max(0.f, s.steps[i]) : s.steps[i]);
    }

    // How many semitones this LFO moves every oscillator that can be heard, at full amount. 0 if they don't move alike.
    float semitones(int scene, int l) const
    {
        const auto &sc = patch().scene[scene];
        float all = 0, osc[n_oscs]{};
        for (auto *list : {&sc.modulation_voice, &sc.modulation_scene})
            for (const auto &m : *list)
            {
                if (m.source_id != ms_lfo1 + l || m.muted) continue;
                if (m.destination_id == sc.pitch.param_id_in_scene) all += m.depth * (sc.pitch.extend_range ? 12 : 1);
                for (int o = 0; o < n_oscs; ++o)
                    if (m.destination_id == sc.osc[o].pitch.param_id_in_scene) osc[o] += m.depth * (sc.osc[o].pitch.extend_range ? 12 : 1);
            }
        const bool muted[] = {sc.mute_o1.val.b, sc.mute_o2.val.b, sc.mute_o3.val.b};
        float same = 0;
        bool any = false;
        for (int o = 0; o < n_oscs; ++o)
        {
            if (muted[o]) continue;
            if (any && fabsf(osc[o] - same) > .05f) return all;
            same = osc[o];
            any = true;
        }
        return all + same;
    }

    Line find(int scene) const
    {
        const auto &sc = patch().scene[scene];
        Line pitch, rhythm;
        for (int l = 0; l < n_lfos; ++l)
        {
            const auto &s = patch().stepsequences[scene][l];
            if (sc.lfo[l].shape.val.i != lt_stepseq || s.loop_start || s.loop_end < 1) continue;
            const float range = semitones(scene, l);
            Line line;
            line.lane = scene * n_lfos + l + 1;
            line.length = s.loop_end + 1;
            line.rate = nearest(sc.lfo[l].rate.val.f);
            // The sequencer can't go that fast, or that far.
            if (sc.lfo[l].rate.val.f > Motion::speed(std::size(kRates) - 1) + .5f) continue;
            bool moves = false, starts = false, full = false, far = false;
            for (int i = 0; i < line.length; ++i)
            {
                const float x = range * value(sc.lfo[l], s, i);
                line.step[i] = std::clamp((int)lrintf(x), Sequencer::kRest + 1, Sequencer::kTie - 1);
                full |= fabsf(x) > .9f;
                far |= fabsf(x) > Sequencer::kTie - .5f;
                moves |= line.step[i] != line.step[0];
                starts |= triggers(s, i);
            }
            moves &= full;
            // Moved notes would cross over to the other layer.
            far |= moves && patch().scenemode.val.i == sm_split;
            if (far || (moves ? pitch : rhythm).lane || !(moves || starts)) continue;
            // A step that neither starts nor moves anything goes on with the one before.
            for (int i = line.length - 1; i > 0; --i)
                if (!triggers(s, i) && line.step[i] == line.step[i - 1]) line.step[i] = Sequencer::kTie;
            line.connected = !starts;
            (moves ? pitch : rhythm) = line;
        }
        // The envelopes may start from another sequence, at the same speed. Then no note is connected.
        if (pitch.lane && rhythm.lane && pitch.connected && pitch.rate == rhythm.rate) pitch.connected = false;
        return pitch.lane ? pitch : rhythm;
    }

    static bool triggers(const StepSequencerStorage &s, int i) { return s.triggers(0, i) || s.triggers(1, i) || s.triggers(2, i); }

    static int nearest(float speed)
    {
        int best = 0;
        for (int i = 1; i < (int)std::size(kRates); ++i)
            if (fabsf(Motion::speed(i) - speed) < fabsf(Motion::speed(best) - speed)) best = i;
        return best;
    }
};
}
