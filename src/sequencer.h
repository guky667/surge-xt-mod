// A 64-step note sequencer with two voices: held keys play the steps, transposed to each key.
#pragma once
#include <algorithm>
#include <cstdint>
#include <cstdlib>

namespace r3 {
struct Sequencer
{
    static constexpr int kSteps = 64, kRest = -25, kTie = 25, kMaxKeys = 16, kVoices = 2;
    enum Direction { kForward, kBackward, kPingPong, kRandom };

    // Settings
    int step[kVoices][kSteps]{};        // semitones from the held key, or kRest / kTie
    Sequencer() { std::fill_n(step[1], +kSteps, +kRest); }
    int length = kSteps, direction = kForward;
    double stepFrames = 6000, swing = .5, gate = .5;    // swing: the first of two steps' share
    bool glue = false;                  // a note goes on into the next one instead of ending
    bool latch = false;                 // keep playing the last keys after they are let go

    int position = -1;                  // the step now playing
    int previous = 0, next = 0;         // and the ones around it
    double fraction() const { return std::min(1., elapsed / current); }     // of the step
    double steps() const { return started + fraction() * share; }         // since the first one

    void keyOn(int ch, int key, int velocity)
    {
        if (std::none_of(keys, keys + nKeys, [](const Key &k) { return k.down; }))
            nKeys = 0;                  // the first key after letting go replaces a latched chord
        keyRemove(ch, key);
        if (nKeys < kMaxKeys)
            keys[nKeys++] = {(uint8_t)ch, (uint8_t)key, (uint8_t)velocity, true};
    }

    // Returns true if the key was one of the sequencer's.
    bool keyOff(int ch, int key)
    {
        for (int i = 0; i < nKeys; ++i)
            if (keys[i].ch == ch && keys[i].key == key)
            {
                if (latch) keys[i].down = false;
                else keyRemove(ch, key);
                return true;
            }
        return false;
    }

    void setLatch(bool on)
    {
        if (latch && !on)
            nKeys = (int)(std::remove_if(keys, keys + nKeys, [](const Key &k) { return !k.down; }) - keys);
        latch = on;
    }

    struct Key { uint8_t ch, key, velocity; bool down; };

    // Call before every engine block. play(ch, key, velocity) and stop(ch, key) drive the synth.
    // move(from, to, count) takes sounding keys to others. It returns false if it can't.
    template <typename Play, typename Stop, typename Move> void process(int frames, Play play, Stop stop, Move move)
    {
        if (!nKeys)
        {
            if (position >= 0) halt(stop);
            return;
        }
        if (position < 0)
        {
            count = 0;
            untilStep = 0;
            next = pick(0);
            previous = next;
            started = share = 0;
        }
        // To the nearest block edge.
        if (untilStep < frames * .5)
            advance(play, stop, move);
        else
            for (int v = 0; v < kVoices; ++v)
                if (untilRelease[v] < frames * .5)
                    silence(v, stop);
        elapsed += frames;
        untilStep -= frames;
        for (double &u : untilRelease) u -= frames;
    }

    template <typename Stop> void halt(Stop stop)
    {
        for (int v = 0; v < kVoices; ++v) silence(v, stop);
        position = -1;
    }

    template <typename Stop> void clear(Stop stop)
    {
        nKeys = 0;
        halt(stop);
    }

  private:
    static constexpr double kNever = 1e18;
    Key keys[kMaxKeys]{}, sounding[kVoices][kMaxKeys]{};
    int nKeys = 0, nSounding[kVoices]{};
    uint32_t count = 0, seed = 1;
    double untilStep = 0, untilRelease[kVoices]{kNever, kNever};
    double elapsed = 0, current = 1;    // frames into the step, and its length
    double started = 0, share = 0;      // when it began, and its length, in even steps

    void keyRemove(int ch, int key)
    {
        nKeys = (int)(std::remove_if(keys, keys + nKeys, [=](const Key &k) { return k.ch == ch && k.key == key; }) - keys);
    }

    int pick(uint32_t n)
    {
        const int len = std::clamp(length, 1, kSteps);
        switch (direction)
        {
        case kBackward: return len - 1 - n % len;
        case kPingPong:
        {
            const int period = std::max(1, 2 * len - 2), i = n % period;
            return i < len ? i : period - i;
        }
        case kRandom:
            seed = seed * 1664525 + 1013904223;
            return (seed >> 16) % len;
        default: return n % len;
        }
    }

    template <typename Stop> void silence(int v, Stop stop)
    {
        for (int i = 0; i < nSounding[v]; ++i)
            stop(sounding[v][i].ch, sounding[v][i].key);
        nSounding[v] = 0;
        untilRelease[v] = kNever;
    }

    static bool among(const Key &k, const Key *list, int n)
    {
        return std::any_of(list, list + n, [&](const Key &o) { return o.ch == k.ch && o.key == k.key; });
    }

    template <typename Play, typename Stop, typename Move> void advance(Play play, Stop stop, Move move)
    {
        const int now = next;
        const double frames = stepFrames * 2 * (count & 1 ? 1 - swing : swing);
        next = pick(++count);
        previous = position < 0 ? now : position;
        position = now;
        started += share;
        share = frames / stepFrames;
        current = frames;
        elapsed = 0;
        untilStep += frames;
        for (int v = 0; v < kVoices; ++v)
        {
            begin(v, step[v][now], play, stop, move);
            untilRelease[v] = gate >= 1 || step[v][next] == kTie || (glue && step[v][next] != kRest) ? kNever : frames * gate;
        }
    }

    template <typename Play, typename Stop, typename Move> void begin(int v, int value, Play play, Stop stop, Move move)
    {
        if (value == kTie)
            return;                     // whatever is sounding goes on
        if (value == kRest)
        {
            silence(v, stop);
            return;
        }
        Key old[kMaxKeys], *notes = sounding[v];
        const int nOld = nSounding[v];
        std::copy(notes, notes + nOld, old);
        int n = 0;
        for (int i = 0; i < nKeys; ++i)
        {
            const Key k{keys[i].ch, (uint8_t)(keys[i].key + value), keys[i].velocity, true};
            // The second voice leaves out a key that the first one is playing.
            if (keys[i].key + value >= 0 && keys[i].key + value < 128 && !(v && among(k, sounding[0], nSounding[0])))
                notes[n++] = k;
        }
        nSounding[v] = n;
        // The first voice takes over a key that the second one still holds.
        if (v == 0)
            nSounding[1] = (int)(std::remove_if(sounding[1], sounding[1] + nSounding[1], [&](const Key &k) {
                const bool taken = among(k, notes, n);
                if (taken) stop(k.ch, k.key);
                return taken; }) - sounding[1]);
        if (glue && n && n == nOld && move(old, notes, n))
            return;
        // A held-over note ends after the new one starts, so that glides work,
        // unless it is the same key, which has to end first.
        for (int i = 0; i < nOld; ++i)
            if (among(old[i], notes, n)) stop(old[i].ch, old[i].key);
        for (int i = 0; i < n; ++i)
            play(notes[i].ch, notes[i].key, notes[i].velocity);
        for (int i = 0; i < nOld; ++i)
            if (!among(old[i], notes, n)) stop(old[i].ch, old[i].key);
    }
};
}
