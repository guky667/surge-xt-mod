// A 64-step note sequencer: held keys play the steps, transposed to each key.
#pragma once
#include <algorithm>
#include <cstdint>
#include <cstdlib>

namespace r3 {
struct Sequencer
{
    static constexpr int kSteps = 64, kRest = -25, kTie = 25, kMaxKeys = 16;
    enum Direction { kForward, kBackward, kPingPong, kRandom };

    // Settings
    int step[kSteps]{};                 // semitones from the held key, or kRest / kTie
    int length = kSteps, direction = kForward;
    double stepFrames = 6000, swing = .5, gate = .5;    // swing: the first of two steps' share
    bool latch = false;                 // keep playing the last keys after they are let go

    int position = -1;                  // the step now playing
    int previous = 0, next = 0;         // and the ones around it
    double fraction() const { return std::min(1., elapsed / current); }     // of the step
    double steps() const { return started + elapsed / stepFrames; }         // since the first one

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

    // Call before every engine block. play(ch, key, velocity) and stop(ch, key) drive the synth.
    template <typename Play, typename Stop> void process(int frames, Play play, Stop stop)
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
            started = elapsed = current = 0;
        }
        // To the nearest block edge.
        if (untilStep < frames * .5)
            advance(play, stop);
        else if (untilRelease < frames * .5)
            silence(stop);
        elapsed += frames;
        untilStep -= frames;
        untilRelease -= frames;
    }

    template <typename Stop> void halt(Stop stop)
    {
        silence(stop);
        position = -1;
    }

    template <typename Stop> void clear(Stop stop)
    {
        nKeys = 0;
        halt(stop);
    }

  private:
    static constexpr double kNever = 1e18;
    struct Key { uint8_t ch, key, velocity; bool down; };
    Key keys[kMaxKeys]{}, sounding[kMaxKeys]{};
    int nKeys = 0, nSounding = 0;
    uint32_t count = 0, seed = 1;
    double untilStep = 0, untilRelease = kNever;
    double elapsed = 0, current = 1;    // frames into the step, and its length
    double started = 0;                 // when it began, in steps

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

    template <typename Stop> void silence(Stop stop)
    {
        for (int i = 0; i < nSounding; ++i)
            stop(sounding[i].ch, sounding[i].key);
        nSounding = 0;
        untilRelease = kNever;
    }

    template <typename Play, typename Stop> void advance(Play play, Stop stop)
    {
        const int now = next, value = step[now];
        const double frames = stepFrames * 2 * (count & 1 ? 1 - swing : swing);
        next = pick(++count);
        previous = position < 0 ? now : position;
        position = now;
        started += current / stepFrames;
        current = frames;
        elapsed = 0;
        untilStep += frames;
        if (value == kTie)
            ;                           // whatever is sounding goes on
        else if (value == kRest)
            silence(stop);
        else
        {
            Key old[kMaxKeys];
            const int nOld = nSounding;
            std::copy(sounding, sounding + nOld, old);
            nSounding = 0;
            for (int i = 0; i < nKeys; ++i)
                if (const int key = keys[i].key + value; key >= 0 && key < 128)
                    sounding[nSounding++] = {keys[i].ch, (uint8_t)key, keys[i].velocity, true};
            // A held-over note ends after the new one starts, so that glides work,
            // unless it is the same key, which has to end first.
            auto among = [](const Key &k, const Key *list, int n) {
                return std::any_of(list, list + n, [&](const Key &o) { return o.ch == k.ch && o.key == k.key; }); };
            for (int i = 0; i < nOld; ++i)
                if (among(old[i], sounding, nSounding)) stop(old[i].ch, old[i].key);
            for (int i = 0; i < nSounding; ++i)
                play(sounding[i].ch, sounding[i].key, sounding[i].velocity);
            for (int i = 0; i < nOld; ++i)
                if (!among(old[i], sounding, nSounding)) stop(old[i].ch, old[i].key);
        }
        untilRelease = gate >= 1 || step[next] == kTie ? kNever : frames * gate;
    }
};
}
