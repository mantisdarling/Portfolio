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
    title: "Multiboot handoff",
    scope: "32-bit x86 entry",
    detail:
      "GRUB loads the Multiboot2 kernel. A second header supports QEMU’s direct Multiboot1 loader.",
    io: "GRUB / QEMU",
  },
  {
    id: "gdt-idt",
    step: "02",
    title: "Stack and x87 setup",
    scope: "Assembly startup",
    detail:
      "The assembly entry point sets up the stack and enables the x87 floating-point unit before it calls the C kernel.",
    io: "ESP / CR0",
  },
  {
    id: "kmain",
    step: "03",
    title: "Freestanding kmain",
    scope: "Bare-Metal C Kernel",
    detail:
      "The C kernel initializes VGA text output and COM1 serial logging, then prepares the synthetic process workload.",
    io: "VGA / COM1",
  },
  {
    id: "features",
    step: "04",
    title: "Task Feature Vector",
    scope: "Runtime Telemetry Capture",
    detail:
      "Each ready task is described by elapsed wait, remaining CPU burst, priority, an I/O flag and the number of I/O yields.",
    io: "5 features",
  },
  {
    id: "mlp",
    step: "05",
    title: "Embedded MLP Engine",
    scope: "Freestanding C inference",
    detail:
      "A compact multilayer perceptron uses x87 floating-point arithmetic to score ready tasks without libc or heap allocation.",
    io: "5 → 8 → 1",
  },
  {
    id: "switch",
    step: "06",
    title: "Dispatch with fallback",
    scope: "Tick-based scheduling experiment",
    detail:
      "The simulation advances the selected task by one CPU tick. If the best neural score is below 0.65, round-robin selects the task for that tick.",
    io: "0.65 threshold",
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
