// Port layout shared by the plugin and the TTL generator.
#pragma once
#include "SurgeSynthesizer.h"

namespace r3 {
// Parameters start at kFirstParam, then come the 8 macros and the load meter.
enum { kInL, kInR, kOutL, kOutR, kEvents, kPanic, kPatch, kLayer, kMaxNotes, kMaxUnison, kEffects, kMaxVelocity,
       kFirstParam };

static constexpr int kMacros = n_customcontrollers;
static constexpr int kControls = n_total_params + kMacros;
static constexpr int kFxMask = (1 << n_fx_slots) - 1;
static constexpr int kLoad = kFirstParam + kControls;
static constexpr int kPortCount = kLoad + 1;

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
