export interface ArchNode {
  id: string;
  step: string;
  title: string;
  scope: string;
  detail: string;
  io: string;
}

export interface SchedulerTask {
  pid: string;
  name: string;
  burstMs: number;
  waitMs: number;
  ioRatio: string;
  mlpScore: number;
  rrOrder: number;
  mlpOrder: number;
}

export const NEUROSCHED_NODES: ArchNode[] = [
  {
    id: "bios",
    step: "01",
    title: "BIOS & Multiboot",
    scope: "Real Mode -> 32-bit Protected Mode",
    detail:
      "Bootloader hands off control with A20 gate enabled, setting up the initial stack and Multiboot header so the kernel can enter 32-bit protected mode without OS dependencies.",
    io: "0x7C00 / 0x100000",
  },
  {
    id: "gdt-idt",
    step: "02",
    title: "GDT & IDT Tables",
    scope: "Descriptor Rings & PIT IRQ0",
    detail:
      "Initializes the Global Descriptor Table for flat 4 GB code/data segments and wires the Interrupt Descriptor Table to capture Programmable Interval Timer (IRQ0) ticks.",
    io: "IRQ0 / 1000 Hz",
  },
  {
    id: "kmain",
    step: "03",
    title: "Freestanding kmain",
    scope: "Bare-Metal C Kernel",
    detail:
      "Allocates static Task Control Blocks (TCBs), maps the VGA text buffer for deterministic kernel diagnostics, and initializes the zero-allocation run queue.",
    io: "Static TCB Pool",
  },
  {
    id: "features",
    step: "04",
    title: "Task Feature Vector",
    scope: "Runtime Telemetry Capture",
    detail:
      "Extracts 4 lightweight integer metrics per ready task on every timer tick: remaining burst estimate, accumulated wait time, recent I/O yield count, and priority class.",
    io: "4 x int32 features",
  },
  {
    id: "mlp",
    step: "05",
    title: "Embedded MLP Engine",
    scope: "Fixed-Point INT8 Inference",
    detail:
      "Runs a compact multi-layer perceptron directly inside kernel space using integer arithmetic (no FPU or libc required) to score which task minimizes overall wait time.",
    io: "4 -> 8 -> 1 MLP",
  },
  {
    id: "switch",
    step: "06",
    title: "Context Switch",
    scope: "Register & Stack Swap",
    detail:
      "Saves general-purpose registers and ESP/EIP of the outgoing task and dispatches the highest-scoring TCB immediately, cutting tail wait times compared to blind Round-Robin.",
    io: "iret / ESP swap",
  },
];

export const INITIAL_SCHEDULER_TASKS: SchedulerTask[] = [
  {
    pid: "PID 01",
    name: "vga_telemetry",
    burstMs: 2,
    waitMs: 14,
    ioRatio: "82% I/O",
    mlpScore: 0.94,
    rrOrder: 4,
    mlpOrder: 1,
  },
  {
    pid: "PID 02",
    name: "uart_input",
    burstMs: 3,
    waitMs: 11,
    ioRatio: "76% I/O",
    mlpScore: 0.89,
    rrOrder: 2,
    mlpOrder: 2,
  },
  {
    pid: "PID 03",
    name: "mlp_trainer",
    burstMs: 18,
    waitMs: 4,
    ioRatio: "12% I/O",
    mlpScore: 0.41,
    rrOrder: 1,
    mlpOrder: 4,
  },
  {
    pid: "PID 04",
    name: "mem_scrub",
    burstMs: 9,
    waitMs: 7,
    ioRatio: "35% I/O",
    mlpScore: 0.63,
    rrOrder: 3,
    mlpOrder: 3,
  },
];

export const HETDEX_NODES: ArchNode[] = [
  {
    id: "virus",
    step: "01",
    title: "VIRUS IFU Array",
    scope: "Hobby-Eberly Telescope",
    detail:
      "Captures wide-field optical spectra across thousands of fiber-optic bundles simultaneously, targeting Lyman-alpha emitting galaxies at high redshift.",
    io: "350 to 550 nm",
  },
  {
    id: "tacc",
    step: "02",
    title: "TACC Supercomputing",
    scope: "UT Austin Compute Cluster",
    detail:
      "Processes raw fiber exposures through calibration, sky-subtraction, and emission-line detection pipelines at scale.",
    io: "Batch HPC",
  },
  {
    id: "dee",
    step: "03",
    title: "Dark Energy Explorers",
    scope: "NASA Citizen Science",
    detail:
      "Pairs human visual verification with automated spectral scoring to separate real distant galaxies from cosmic rays, noise, and nearby artifacts.",
    io: "Spectral Triage",
  },
  {
    id: "rubin",
    step: "04",
    title: "Rubin Deep-Field",
    scope: "NSF & DOE Observatory",
    detail:
      "Cross-references deep-space telescope imaging to tag faint galaxy morphologies and unusual transient light signals.",
    io: "Deep-Field Catalog",
  },
];
