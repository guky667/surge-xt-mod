#!/bin/sh
# zcc / zc++ / zar / zranlib: zig's compiler, aimed at the Dwarf (Cortex-A35, glibc 2.27).
tool=$(basename "$0"); tool=${tool#z}
case $tool in
  cc|c++) exec "$(dirname "$0")/zig/ziglang/zig" "$tool" -target aarch64-linux-gnu.2.27 -mcpu=cortex_a35 "$@" ;;
  *) exec "$(dirname "$0")/zig/ziglang/zig" "$tool" "$@" ;;
esac
