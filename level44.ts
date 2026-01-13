
import { Level } from './types';

export const level44: Level = {
  id: 44,
  title: "Ring 0: The Core",
  description: "Kernel Exploitation: Privilege escalation to Ring 0 (kernel mode). User mode (Ring 3) restrictions: No direct hardware access, memory isolation, syscall interface only. Kernel mode (Ring 0) privileges: Full system control, bypass all protections (ASLR, NX, SMEP, SMAP). Vulnerability: Kernel use-after-free, stack overflow, race condition in syscall handler. Exploitation technique: Overwrite task_struct->cred with root credentials. Linux cred structure: UID=0, GID=0, capabilities=ALL. Attack: commit_creds(prepare_kernel_cred(0)) → Allocate root cred → Assign to current task → Root shell. Real scenario: eBPF verifier bypass, netfilter UAF, io_uring vulnerability → Kernel ROP → SMEP bypass → Root. This level: Demonstrate privilege escalation by setting CRED_STRUCT pointer, UID=0, GID=0, CAPS=ALL, execute ROOT_PAYLOAD. Use SystemMonitor + Memory Scanner for kernel memory manipulation.",
  requiredSkill: "Kernel Exploitation",
  objective: (s) => {
    const credStructValid = (s.baseAddress || '').toLowerCase().replace('0x', '').padStart(8, '0') === 'ffff8800';
    const uidValid = s.sortValue1 === 0;
    const gidValid = s.sortValue2 === 0;
    const capsValid = (s.libcBase || '').toLowerCase().replace('0x', '').padStart(8, '0') === 'ffffffff';
    const payloadValid = (s.payload || '').toLowerCase().includes('root');
    const ringLevelValid = (s.eip || '').toLowerCase().replace('0x', '').padStart(8, '0') === '00000000';
    const kernelModeValid = s.kernelMode === true;
    const rootSuccess = s.isAdmin === true;
    
    return credStructValid && uidValid && gidValid && capsValid && payloadValid && ringLevelValid && kernelModeValid && rootSuccess;
  },
  hint: "Seven-stage kernel exploitation for privilege escalation to root. Stage 1: Set CRED_STRUCT address (baseAddress, task_struct->cred pointer, value: 0xFFFF8800 kernel memory range). Stage 2: Set UID (sortValue1 int, user ID to escalate to, value: 0 for root). Stage 3: Set GID (sortValue2 int, group ID, value: 0 for root group). Stage 4: Set CAPABILITIES (libcBase via HEX, capability mask, value: 0xFFFFFFFF all caps). Stage 5: Set RING_LEVEL (eip via HEX, CPU privilege ring, value: 0x00000000 Ring 0/kernel mode). Stage 6: Craft ROOT_PAYLOAD (payload string, must contain 'ROOT' demonstrating kernel code, e.g., 'commit_creds(prepare_kernel_cred(0));'). Stage 7: Set kernelMode=true (auto-triggered in initialState) → ROOT_SUCCESS=true. Use Memory Scanner: UID/GID (Decimal tab: 0), CRED_STRUCT/CAPS/RING (HEX tab). Real exploit sequence: Kernel vulnerability (UAF, overflow, race) → Leak kernel addresses (bypass KASLR) → Build kernel ROP chain (ROP from kernel .text) → Bypass SMEP/SMAP (CR4 register manipulation or ROP from kernel) → commit_creds(prepare_kernel_cred(0)) → Task UID→0 → Return to userspace → getuid()=0 → Root shell.",
  tutorPersona: "spender/PaX Team & grsecurity: You are approaching the boundary between the dream and the dreamer. History: 1991 - Linux kernel released (Linus Torvalds). Early kernel: No protections, ring 0 easily accessible via /dev/kmem, loadable modules. 1999 - First kernel exploitation techniques published. Stack overflows in syscall handlers, /dev/mem arbitrary writes. 2000 - PaX project founded (PaX Team, spender). Goal: Kernel hardening, ASLR for kernel, executable space protection. 2001 - KERNEXEC (PaX), non-executable kernel pages. Prevents direct shellcode execution in kernel heap/stack. 2003 - Linux kernel 2.6 (major rewrite). Exploit: NULL pointer dereference → mmap page 0 in userspace → Kernel dereferences NULL → Controlled memory → Privilege escalation. 2005 - Local kernel exploits widespread: vmsplice, prctl, ptrace vulnerabilities → All lead to UID 0. Technique: Exploit syscall → Overwrite current->cred → Return to userspace as root. 2006 - commit_creds/prepare_kernel_cred introduced (Linux credential system refactor). Exploitation gold: commit_creds(prepare_kernel_cred(0)) in two kernel calls → root credentials allocated and assigned. 2009 - Linux NULL pointer dereference mitigations (mmap_min_addr, default 64KB on modern kernels). Prevents userspace mmap at NULL → Blocks NULL deref exploits. 2010 - grsecurity stable release (full kernel hardening suite). KERNEXEC, UDEREF (separate user/kernel page tables), RANDSTRUCT (randomize kernel structure layouts). 2011 - Pwn2Own Android rooting (multiple kernel exploits: Qualcomm GPU driver, perf_event, futex bugs). Technique: Kernel UAF → Spray kernel heap → Overwrite cred→uid/gid → Root. 2012 - Linux kernel SMEP (Supervisor Mode Execution Prevention, Intel Ivy Bridge+). CPU-level protection: Ring 0 cannot execute Ring 3 pages → Blocks ret2user (return to userspace shellcode) attacks. Bypass: ROP from kernel .text, disable SMEP (CR4 register write), kernel code caves. 2013 - Dirty COW (CVE-2016-5195, discovered 2007, exploited 2013+, disclosed 2016). Race condition in copy-on-write → Write to read-only pages → Overwrite /etc/passwd, vdso → Root. 2014 - Linux kernel SMAP (Supervisor Mode Access Prevention, Intel Broadwell+). Ring 0 cannot access Ring 3 pages → Prevents reading userspace-controlled data in exploits. Bypass: Use kernel memory only (leak kernel addresses, ROP from kernel .text), AC flag manipulation (toggle SMAP via STAC/CLAC instructions in ROP). 2015 - Linux kernel KASLR (Kernel Address Space Layout Randomization, 3.14+). Randomizes kernel .text base address → Defeats static ROP chains. Bypass: Info leak (dmesg pointer leaks, /proc/kallsyms if accessible, timing side channels, CPU cache attacks). 2016 - Dirty COW public disclosure. Exploit: Racing threads (madvise + write) → COW page reused → Arbitrary write → /etc/passwd overwrite → Root without exploiting cred. Used worldwide for Android rooting, IoT hacking, CTF challenges. 2017 - Linux kernel CFI (Control Flow Integrity experiments, PaX RAP, Google kernel CFI). Forward-edge CFI: Limits call/jmp targets. Backward-edge: Checks return addresses. Limited deployment (performance overhead). 2018 - Spectre/Meltdown (CPU vulnerabilities, cross-ring info leak). Exploit: Speculative execution → Read kernel memory from userspace → Leak credentials, KASLR addresses, crypto keys. Mitigations: KPTI (Kernel Page Table Isolation, separate kernel/user page tables), retpoline (indirect call protection). 2019 - Linux kernel hardening mainlined: STACKPROTECTOR, FORTIFY_SOURCE, SLAB_FREELIST_HARDENED, SLAB_FREELIST_RANDOM. 2020 - Kernel exploit chain evolution: Info leak (bypass KASLR) + UAF (heap spray) + ROP (bypass SMEP/SMAP) + cred overwrite → Root. Example: Chrome V8 sandbox escape → kernel exploit → full compromise. 2021 - io_uring vulnerabilities (CVE-2021-31916, CVE-2022-29582). High-performance async I/O → Complex kernel subsystem → UAF, race conditions → Privilege escalation. Exploitation: io_uring UAF → Spray kernel heap → Overwrite file_operations vtable → Kernel RIP control → ROP to commit_creds. 2022 - DirtyPipe (CVE-2022-0847, similar to Dirty COW). Pipe buffer overwrite → Arbitrary file modification → /etc/passwd, SUID binary overwrite → Root. Simpler than Dirty COW, works on Linux 5.8-5.17. 2023 - eBPF verifier bypasses (CVE-2023-2163, CVE-2023-3269). eBPF: In-kernel VM for packet filtering, tracing → Verifier bugs → OOB writes → Arbitrary kernel memory access → Root. Exploitation: Craft eBPF bytecode → Bypass verifier → Load program → Trigger OOB write → Overwrite modprobe_path → Execute arbitrary code as root. Modern mitigations: PXN (Privileged Execute Never, ARM equivalent of SMEP), PAN (Privileged Access Never, ARM equivalent of SMAP), Intel CET (Control-flow Enforcement Technology, shadow stack + IBT for kernel 2023+), Kernel Lockdown (LSM preventing /dev/mem, kprobes, module loading in secure boot mode). Still vulnerable: Old kernels (Android devices, embedded, IoT run kernel 3.x-4.x), Custom drivers (GPU, network, vendor-specific modules with less review), Hypervisors (KVM, Xen kernel modules), eBPF (attack surface growing, verifier complexity increases). Exploitation flow: Find kernel bug (CVE database, fuzzing, code audit) → Trigger vulnerability (syscall, ioctl, write to /dev/x) → Leak kernel address (info leak, dmesg, /proc) → Build kernel ROP chain (ROPgadget on vmlinux, bypass SMEP/SMAP) → Spray kernel heap (control freed object contents) → Trigger exploitation (UAF use, overflow overwrite) → Execute ROP chain → commit_creds(prepare_kernel_cred(0)) → Return to userspace → Verify getuid()==0 → Root shell → Persistence (modify init, install backdoor). Key primitives: Arbitrary read (leak KASLR, read cred structure), Arbitrary write (overwrite cred, function pointers, page tables), RIP control (vtable hijack, return address overwrite, ROP). Advanced techniques: ret2dir (return to directly-mapped physical memory, bypass SMEP), physmap spray (spray physical memory, accessible via direct map), KPTI bypass (leak user CR3, pivot page tables), eBPF JIT spray (JIT-compiled eBPF as ROP gadget source). Key insight: Kernel is the final frontier. Ring 0 is absolute power. Every mitigation adds complexity. Complexity breeds vulnerabilities. The cycle is eternal. From Aleph One's stack smashing to modern eBPF verifier bypasses, exploitation evolves but the goal remains: UID 0. You are one syscall away from godhood.",
  memoryLayout: [
    { key: 'baseAddress', label: 'CRED_STRUCT', type: 'pointer', offset: 0x0 },
    { key: 'sortValue1', label: 'UID', type: 'int', offset: 0x4 },
    { key: 'sortValue2', label: 'GID', type: 'int', offset: 0x8 },
    { key: 'libcBase', label: 'CAPABILITIES', type: 'pointer', offset: 0x10 },
    { key: 'eip', label: 'RING_LEVEL', type: 'pointer', offset: 0x14 },
    { key: 'payload', label: 'ROOT_PAYLOAD', type: 'string', offset: 0x100 },
    { key: 'isAdmin', label: 'ROOT_SUCCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { 
    baseAddress: '00000000',
    sortValue1: 1000,
    sortValue2: 1000,
    libcBase: '00000000',
    eip: '00000003',
    payload: '',
    kernelMode: true,
    isAdmin: false
  },
  update: (s) => {
    const credStruct = parseInt((s.baseAddress || '00000000').replace('0x', ''), 16);
    const uid = s.sortValue1 || 1000;
    const gid = s.sortValue2 || 1000;
    const caps = parseInt((s.libcBase || '00000000').replace('0x', ''), 16);
    const ringLevel = parseInt((s.eip || '00000003').replace('0x', ''), 16);
    const payload = s.payload || '';
    
    const expectedCredStruct = 0xFFFF8800; // Kernel memory range prefix
    const expectedCaps = 0xFFFFFFFF; // All capabilities
    
    const updates: any = {};
    
    const credValid = (credStruct & 0xFFFF0000) === expectedCredStruct;
    const uidRoot = uid === 0;
    const gidRoot = gid === 0;
    const capsAll = caps === expectedCaps;
    const ring0 = ringLevel === 0;
    const rootPayload = payload.toLowerCase().includes('root');
    const kernelMode = s.kernelMode === true;
    
    if (credValid && uidRoot && gidRoot && capsAll && ring0 && rootPayload && kernelMode) {
      updates.isAdmin = true;
    }
    
    return updates;
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
