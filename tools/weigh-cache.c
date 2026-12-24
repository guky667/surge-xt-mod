// A plugin for QEMU that counts what tools/weigh.cpp does on a Dwarf: the instructions, and the reads and writes
// that its caches can't serve and that go to memory. tools/weigh.py turns the two into CPU time.
// The program switches it with getpid(kMagic + state), as weigh.cpp does. Nothing is counted until then.
#include <qemu-plugin.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

QEMU_PLUGIN_EXPORT int qemu_plugin_version = QEMU_PLUGIN_VERSION;

// The Rockchip RK3308's four Cortex-A35 cores: 32 KB for code and data each, and 256 KB together
enum { kLine = 6, kL1Sets = 128, kCodeSets = 256, kL2Sets = 256, kMagic = 0x5e5e00, kGetpid = 172 };
static uint64_t data[kL1Sets * 4], code[kCodeSets * 2], l2[kL2Sets * 16];
static uint64_t instructions, memory;
static int on;
static unsigned thread;

// Looks for the line in its set, most recent first, and moves it to the front.
static int find(uint64_t *cache, int sets, int ways, uint64_t line)
{
    uint64_t *set = cache + (line % sets) * ways;
    int i = 0;
    while (i < ways - 1 && set[i] != line) ++i;
    const int hit = set[i] == line;
    memmove(set + 1, set, i * sizeof *set);
    set[0] = line;
    return hit;
}

static void on_block(unsigned cpu, void *count) { if (on && cpu == thread) instructions += (uintptr_t)count; }

static void on_code(unsigned cpu, void *line)
{
    if (on && cpu == thread && !find(code, kCodeSets, 2, (uintptr_t)line) && !find(l2, kL2Sets, 16, (uintptr_t)line)) ++memory;
}

static void on_data(unsigned cpu, qemu_plugin_meminfo_t info, uint64_t address, void *unused)
{
    if (!on || cpu != thread) return;
    const uint64_t line = address >> kLine;
    if (!find(data, kL1Sets, 4, line) && !find(l2, kL2Sets, 16, line)) ++memory;
}

static void on_translate(qemu_plugin_id_t id, struct qemu_plugin_tb *block)
{
    const size_t n = qemu_plugin_tb_n_insns(block);
    qemu_plugin_register_vcpu_tb_exec_cb(block, on_block, QEMU_PLUGIN_CB_NO_REGS, (void *)n);
    uint64_t last = 0;
    for (size_t i = 0; i < n; ++i)
    {
        struct qemu_plugin_insn *insn = qemu_plugin_tb_get_insn(block, i);
        const uint64_t line = qemu_plugin_insn_vaddr(insn) >> kLine;
        if (line != last) qemu_plugin_register_vcpu_insn_exec_cb(insn, on_code, QEMU_PLUGIN_CB_NO_REGS, (void *)line);
        last = line;
        qemu_plugin_register_vcpu_mem_cb(insn, on_data, QEMU_PLUGIN_CB_NO_REGS, QEMU_PLUGIN_MEM_RW, NULL);
    }
}

static void on_syscall(qemu_plugin_id_t id, unsigned cpu, int64_t number, uint64_t a1, uint64_t a2, uint64_t a3,
                       uint64_t a4, uint64_t a5, uint64_t a6, uint64_t a7, uint64_t a8)
{
    if (number != kGetpid || (a1 & ~0xffull) != kMagic) return;
    on = a1 & 0xff;       // 0 rests, 1 fills the caches, 2 starts counting, 3 prints the counts and rests
    thread = cpu;
    if (on == 2) instructions = memory = 0;
    if (on != 3) return;
    on = 0;
    printf("%llu %llu\n", (unsigned long long)instructions, (unsigned long long)memory);
    fflush(stdout);
}

QEMU_PLUGIN_EXPORT int qemu_plugin_install(qemu_plugin_id_t id, const qemu_info_t *info, int argc, char **argv)
{
    qemu_plugin_register_vcpu_tb_trans_cb(id, on_translate);
    qemu_plugin_register_vcpu_syscall_cb(id, on_syscall);
    return 0;
}
