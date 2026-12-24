#!/bin/bash
# Builds surge-xt.lv2 from source. Usage: ./build.sh [host|dwarf|all]
#   dwarf  the engine and plugin for the MOD Dwarf, into surge-xt.lv2/
#   host   the same for this computer, then regenerates the TTL and runs the tests
# Needs git, cmake, ninja, python3 with pip, a C++20 compiler and the aarch64 GNU binutils
# and gcc (for LuaJIT). Everything downloaded or built goes to work/.
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$PWD; export WORK=$ROOT/work
SURGE_COMMIT=99b9d86ffb16a048f69e4936fd2e43bce5c46a1b
ZIG_VERSION=0.13.0
BUNDLE=$ROOT/surge-xt.lv2
S=$WORK/surge
LV2=$S/libs/JUCE/modules/juce_audio_processors_headless/format_types/LV2_SDK/lv2
OPT="-std=c++20 -O2 -fno-char8_t -fPIC -fvisibility=hidden"
mkdir -p "$WORK"

if [ ! -e "$WORK/.surge-$SURGE_COMMIT" ]; then
    git init -q "$S"
    git -C "$S" fetch -q --depth 1 https://github.com/surge-synthesizer/surge.git $SURGE_COMMIT
    git -C "$S" checkout -q FETCH_HEAD
    git -C "$S" submodule update -q --init --recursive --depth 1 --jobs 4
    # What makes Surge fit a small CPU, and the Lighten settings. README.md says more.
    git -C "$S" apply "$ROOT/patches/surge.patch"
    for lib in sst-effects sst-filters sst-basic-blocks; do
        git -C "$S/libs/sst/$lib" apply "$ROOT/patches/$lib.patch"
    done
    touch "$WORK/.surge-$SURGE_COMMIT"
fi

engine() # build dir, extra cmake arguments
{
    local dir=$1; shift
    cmake -S "$S" -B "$dir" -GNinja -DCMAKE_BUILD_TYPE=Release -DENABLE_LTO=OFF \
        -DSURGE_SKIP_JUCE_FOR_RACK=TRUE "$@" > "$dir.log"
    ninja -C "$dir" surge-common > "$dir.log"
}

libs() # build dir, LuaJIT library
{
    echo -Wl,--start-group $(find "$1" -name '*.a' ! -name 'libluajit*') "$2" -Wl,--end-group -lpthread -ldl -lm
}

link_plugin() # output, compiler, build dir, LuaJIT library
{
    eval $2 $OPT $(python3 tools/surge_flags.py "$3") -I"$LV2" -Isrc -shared src/plugin.cpp -o "$1" \
        $(libs "$3" "$4") -Wl,--gc-sections -Wl,-z,defs -Wl,--version-script=src/exports.map -s
}

if [ "${1:-all}" != host ]; then
    if [ ! -e "$WORK/zig" ]; then
        python3 -m pip install -q --no-deps --target "$WORK/zig" ziglang==$ZIG_VERSION
    fi
    for t in cc c++ ar ranlib; do install -m 755 tools/zig-tool.sh "$WORK/z$t"; done
    # LuaJIT's CMake wrapper always builds for this computer, so cross-build it by hand.
    if [ ! -e "$WORK/luajit/src/libluajit.a" ]; then
        rm -rf "$WORK/luajit"; cp -r "$S/libs/luajitlib/LuaJIT" "$WORK/luajit"
        make -s -C "$WORK/luajit/src" libluajit.a BUILDMODE=static HOST_CC=gcc \
            CROSS=aarch64-linux-gnu- TARGET_SYS=Linux TARGET_CFLAGS=-fPIC > /dev/null
    fi
    engine "$WORK/dwarf" -DCMAKE_TOOLCHAIN_FILE="$ROOT/tools/dwarf.cmake"
    link_plugin "$BUNDLE/surge-xt.so" "$WORK/zc++" "$WORK/dwarf" "$WORK/luajit/src/libluajit.a"
    # The program that tools/weigh.py runs on a Dwarf
    "$WORK/zc++" -std=c++20 -O2 -s -I"$LV2" -Isrc tools/weigh.cpp -o tools/surge-weigh -ldl
fi

if [ "${1:-all}" != dwarf ]; then
    CXX="${CXX:-g++} $([ "$(uname -m)" = x86_64 ] && echo -msse4.1)"
    engine "$WORK/host"
    LUA=$(find "$WORK/host" -name libluajit.a | head -1)
    link_plugin "$WORK/surge-xt-host.so" "$CXX" "$WORK/host" "$LUA"
    eval $CXX $OPT $(python3 tools/surge_flags.py "$WORK/host") -Isrc src/gen_ttl.cpp -o "$WORK/gen_ttl" $(libs "$WORK/host" "$LUA")
    "$WORK/gen_ttl" "$BUNDLE" src/face/names.json
    g++ -std=c++20 -O1 -I"$LV2" -Isrc tests/host.cpp -o "$WORK/host_test" -ldl
    g++ -std=c++20 -O1 -Isrc tests/sequencer.cpp -o "$WORK/seq_test" && "$WORK/seq_test"
    g++ -std=c++20 -O1 -I"$LV2" -Isrc tests/small.cpp -o "$WORK/small_test" -rdynamic -ldl
    "$WORK/small_test" "$WORK/surge-xt-host.so" "$BUNDLE" > "$WORK/small_test.log" & small=$!
    "$WORK/host_test" "$WORK/surge-xt-host.so" "$BUNDLE"
    wait $small || { cat "$WORK/small_test.log"; exit 1; }
    tail -1 "$WORK/small_test.log"
fi
