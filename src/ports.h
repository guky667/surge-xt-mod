// Port layout shared by the plugin and the TTL generator.
#pragma once
#include "SurgeSynthesizer.h"
#include "sequencer.h"

namespace r3 {
// The plugin's own controls come first, then Surge's parameters, the 8 macros
// and the LFO targets, then the outputs.
enum {
    kInL, kInR, kOutL, kOutR, kEvents,
    kPanic, kPatch, kPatchPrev, kPatchNext,
    kLayer, kMaxNotes, kMaxUnison, kEffects, kVelocity,
    kSeqRun, kSeqHold, kSeqRecord, kSeqRest, kSeqClear, kSeqClear2, kSeqEditStep, kSeqEditNote, kSeqEditNote2, kSeqRate, kSeqBpm, kSeqLength, kSeqSwing, kSeqGate,
    kSeqDirection, kSeqStep1, kSeqStepLast = kSeqStep1 + Sequencer::kVoices * Sequencer::kSteps - 1,
    kMotion, kMotionFilter, kMotionPitch, kMotionVolume, kMotionRemove, kMotionRate, kMotionLength, kMotionStep1, kMotionStepLast = kMotionStep1 + n_stepseqsteps - 1,
    kPatchNotes, kPatchStrip, kSeqGlue, kOversample, kCores, kSeqDown, kSeqUp, kSeqAudition,
    kFirstParam
};
static_assert(n_stepseqsteps == Sequencer::kSteps);
static constexpr int kOwn = kFirstParam - kPanic;
static constexpr int kOwnNrpn = 1000;           // the NRPN of the first of our own controls

// Speeds for the sequencers: name, and length of a step in beats.
struct Rate { const char *name; double beats; };
static constexpr Rate kRates[] = {{"1/1", 4}, {"1/2", 2}, {"1/4", 1}, {"1/8", .5}, {"1/8T", 1 / 3.},
                                  {"1/16", .25}, {"1/16T", 1 / 6.}, {"1/32", .125}};

struct OwnControl
{
    enum Kind { kTrigger, kToggle, kInteger, kChoice, kNumber } kind;
    std::string symbol, name;
    float def, lo, hi;
    const char *group;
};

// In port order, from kPanic. The top of "patch" depends on the patch list.
inline std::vector<OwnControl> ownControls(int patches)
{
    using O = OwnControl;
    const float rates = std::size(kRates), rest = Sequencer::kRest, tie = Sequencer::kTie;
    std::vector<O> r{
        {O::kTrigger, "panic", "PANIC", 0, 0, 1, "Play"},
        {O::kChoice, "patch", "Patch", 0, 0, patches - 1.f, "Play"},
        {O::kTrigger, "patch_prev", "Previous Patch", 0, 0, 1, "Play"},
        {O::kTrigger, "patch_next", "Next Patch", 0, 0, 1, "Play"},
        // Ways to make a heavy patch lighter
        {O::kChoice, "layer", "Layers", 0, 0, 2, "Lighten"},
        {O::kInteger, "max_notes", "Max Notes (0 = patch)", 0, 0, 16, "Lighten"},
        {O::kInteger, "max_unison", "Max Unison (0 = patch)", 0, 0, 16, "Lighten"},
        {O::kToggle, "effects", "Effects", 1, 0, 1, "Lighten"},
        {O::kInteger, "fixed_velocity", "Fixed Velocity (0 = dynamic)", 0, 0, 127, "Play"},
        // The note sequencer
        {O::kToggle, "seq_run", "Sequencer", 0, 0, 1, "Sequencer"},
        {O::kToggle, "seq_hold", "Seq Hold", 0, 0, 1, "Sequencer"},
        {O::kToggle, "seq_record", "Seq Record", 0, 0, 1, "Sequencer"},
        {O::kTrigger, "seq_rest", "Seq Record Rest", 0, 0, 1, "Sequencer"},
        {O::kTrigger, "seq_clear", "Seq Clear Voice 1", 0, 0, 1, "Sequencer"},
        {O::kTrigger, "seq_clear2", "Seq Clear Voice 2", 0, 0, 1, "Sequencer"},
        {O::kInteger, "seq_edit_step", "Seq Edit Step", 1, 1, Sequencer::kSteps, "Sequencer"},
        {O::kChoice, "seq_edit_note", "Seq Edit Note", 0, rest, tie, "Sequencer"},
        {O::kChoice, "seq_edit_note2", "Seq Edit Note 2", rest, rest, tie, "Sequencer"},
        {O::kChoice, "seq_rate", "Seq Speed", 5, 0, rates - 1, "Sequencer"},
        {O::kInteger, "seq_bpm", "Seq BPM (0 = Board)", 0, 0, 300, "Sequencer"},
        {O::kInteger, "seq_length", "Seq Length", 16, 1, Sequencer::kSteps, "Sequencer"},
        {O::kInteger, "seq_swing", "Seq Swing %", 50, 50, 75, "Sequencer"},
        {O::kInteger, "seq_gate", "Seq Gate %", 50, 5, 100, "Sequencer"},
        {O::kChoice, "seq_direction", "Seq Direction", 0, 0, 3, "Sequencer"}};
    const float riff[16] = {0, 0, 12, 0, rest, 7, 10, 0, 0, 12, 0, rest, 3, 5, 7, 10};
    for (int i = 0; i < Sequencer::kSteps; ++i)
        r.push_back({O::kInteger, "seq_step" + std::to_string(i + 1), "Seq Step " + std::to_string(i + 1), riff[i % 16], rest, tie, "Sequencer"});
    for (int i = 0; i < Sequencer::kSteps; ++i)
        r.push_back({O::kInteger, "seq2_step" + std::to_string(i + 1), "Seq 2 Step " + std::to_string(i + 1), rest, rest, tie, "Sequencer"});
    // The patch's own step sequences, which move its parameters. 0 follows the note sequencer.
    r.push_back({O::kChoice, "motion", "Mod Sequence", 0, 0, 2 * n_lfos, "Modulation"});
    r.push_back({O::kTrigger, "motion_filter", "Add Filter Modulation", 0, 0, 1, "Modulation"});
    r.push_back({O::kTrigger, "motion_pitch", "Add Pitch Modulation", 0, 0, 1, "Modulation"});
    r.push_back({O::kTrigger, "motion_volume", "Add Volume Modulation", 0, 0, 1, "Modulation"});
    r.push_back({O::kTrigger, "motion_remove", "Remove Modulation", 0, 0, 1, "Modulation"});
    r.push_back({O::kChoice, "motion_rate", "Mod Speed", 0, 0, rates + 1, "Modulation"});
    r.push_back({O::kInteger, "motion_length", "Mod Length (0 = Seq)", 0, 0, n_stepseqsteps, "Modulation"});
    for (int i = 0; i < n_stepseqsteps; ++i)
        r.push_back({O::kNumber, "motion_step" + std::to_string(i + 1), "Mod Step " + std::to_string(i + 1), 0, -1, 1, "Modulation"});
    // The notes that a patch brings along: move them to the sequencer, or take away all its steps.
    r.push_back({O::kTrigger, "seq_from_patch", "Seq From Patch", 0, 0, 1, "Sequencer"});
    r.push_back({O::kTrigger, "patch_strip", "Strip Patch Sequences", 0, 0, 1, "Sequencer"});
    r.push_back({O::kToggle, "seq_glue", "Seq Glue", 0, 0, 1, "Sequencer"});
    r.push_back({O::kToggle, "oversample", "96 kHz Oversampling", 0, 0, 1, "Lighten"});
    r.push_back({O::kInteger, "cores", "Cores", 2, 1, 1 + VoiceCrew::maxHelpers, "Lighten"});
    r.push_back({O::kTrigger, "seq_down", "Seq Semitone Down", 0, 0, 1, "Sequencer"});
    r.push_back({O::kTrigger, "seq_up", "Seq Semitone Up", 0, 0, 1, "Sequencer"});
    // The face plays a step through this while it is being drawn. Rest is silence.
    r.push_back({O::kInteger, "seq_audition", "Seq Audition", rest, rest, tie, "Sequencer"});
    return r;
}

static constexpr int kMacros = n_customcontrollers;
static constexpr int kFirstTarget = n_total_params + kMacros;     // then what each LFO moves (targets.h)
static constexpr int kTargets = n_scenes * n_lfos;
static constexpr int kControls = kFirstTarget + kTargets;
static constexpr int kFxMask = (1 << n_fx_slots) - 1;
static constexpr int kLoad = kFirstParam + kControls;
static constexpr int kSeqPosition = kLoad + 1, kMotionFound = kLoad + 2, kMotionMoves = kLoad + 3, kTempo = kLoad + 4, kPatchHas = kLoad + 5;
static constexpr int kPortCount = kLoad + 6;

// Oscillator and effect parameters change meaning, type and range with the
// oscillator or effect type, so their ports are fixed at 0..1. The rest use
// Surge's own values.
inline bool isNormalised(const Parameter *p)
{
    return (p->ctrlgroup == cg_OSC && strstr(p->get_storage_name(), "_param")) ||
           (p->ctrlgroup == cg_FX && strstr(p->get_storage_name(), "_p"));
}

inline float rawValue(const Parameter *p)
{
    switch (p->valtype)
    {
    case vt_int: return (float)p->val.i;
    case vt_bool: return p->val.b ? 1.f : 0.f;
    default: return p->val.f;
    }
}
}
