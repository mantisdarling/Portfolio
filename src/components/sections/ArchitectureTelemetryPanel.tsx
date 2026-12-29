"use client";

import { useState } from "react";
import { Activity, Cpu, Layers, Play } from "lucide-react";
import { useSound } from "@/components/chrome/SoundProvider";

interface ArchNode {
  id: string;
  step: string;
  title: string;
  scope: string;
  detail: string;
  io: string;
}

interface SchedulerTask {
  pid: string;
  name: string;
  burstMs: number;
  waitMs: number;
  ioRatio: string;
  mlpScore: number;
  rrOrder: number;
  mlpOrder: number;
}

const NEUROSCHED_NODES: ArchNode[] = [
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

const INITIAL_TASKS: SchedulerTask[] = [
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

const HETDEX_NODES: ArchNode[] = [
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

interface ArchitectureTelemetryPanelProps {
  variant: "neurosched" | "hetdex";
}

/**
 * Interactive System Architecture and Live Telemetry toggle panel
 * tailored for NeuroSched (x86 boot + MLP vs Round-Robin) and HETDEX.
 */
export function ArchitectureTelemetryPanel({
  variant,
}: ArchitectureTelemetryPanelProps) {
  const { playTick, playChime } = useSound();
  const [mode, setMode] = useState<"architecture" | "telemetry">("architecture");
  const nodes = variant === "neurosched" ? NEUROSCHED_NODES : HETDEX_NODES;
  const [selectedNodeId, setSelectedNodeId] = useState(nodes[0]!.id);
  const [schedulerMode, setSchedulerMode] = useState<"mlp" | "round-robin">("mlp");
  const [tickCount, setTickCount] = useState(1024);
  const [tasks, setTasks] = useState<SchedulerTask[]>(INITIAL_TASKS);

  const selectedNode =
    nodes.find((n) => n.id === selectedNodeId) ?? nodes[0]!;

  const sortedTasks = [...tasks].sort((a, b) =>
    schedulerMode === "mlp" ? a.mlpOrder - b.mlpOrder : a.rrOrder - b.rrOrder,
  );

  const avgWait =
    schedulerMode === "mlp"
      ? "4.2 ms"
      : "11.5 ms";

  const stepKernelTick = () => {
    playChime();
    setTickCount((c) => c + 1);
    setTasks((prev) =>
      prev.map((t) => {
        const delta = t.mlpOrder === 1 ? -2 : 1;
        const nextWait = Math.max(1, Math.min(24, t.waitMs + delta));
        const nextScore = Number(
          Math.min(0.98, Math.max(0.25, t.mlpScore + (t.mlpOrder === 1 ? -0.02 : 0.015))).toFixed(2),
        );
        return { ...t, waitMs: nextWait, mlpScore: nextScore };
      }),
    );
  };

  return (
    <section
      className="mt-14 rounded-[1.75rem] border border-[#ebebe7] bg-[#f5f5f2] p-6 sm:p-8"
      aria-label="System Architecture and Live Telemetry"
    >
      {/* Header + Interactive Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#8a8a85]">
            Interactive Inspector
          </p>
          <h2 className="mt-1 text-xl font-medium tracking-[-0.02em] text-[#161615] sm:text-2xl">
            System Architecture &amp; Live Telemetry
          </h2>
        </div>

        <div
          className="inline-flex rounded-full border border-black/[0.08] bg-white p-1"
          role="tablist"
          aria-label="Inspector mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "architecture"}
            onClick={() => {
              playTick();
              setMode("architecture");
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              mode === "architecture"
                ? "bg-[#161615] text-white"
                : "text-[#8a8a85] hover:text-[#161615]"
            }`}
          >
            <Layers size={13} />
            Architecture
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "telemetry"}
            onClick={() => {
              playTick();
              setMode("telemetry");
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              mode === "telemetry"
                ? "bg-[#161615] text-white"
                : "text-[#8a8a85] hover:text-[#161615]"
            }`}
          >
            <Activity size={13} />
            Live Telemetry
          </button>
        </div>
      </div>

      {mode === "architecture" ? (
        <div className="mt-6 space-y-6">
          {/* Interactive Pipeline / Boot Sequence Nodes */}
          <div>
            <p className="mb-3 font-mono text-[11px] text-[#8a8a85]">
              {variant === "neurosched"
                ? "32-bit x86 Boot Sequence & Kernel Pipeline (click any node)"
                : "HETDEX Spectral & Deep-Field Pipeline (click any node)"}
            </p>
            <div
              className={`grid gap-2.5 sm:grid-cols-2 ${
                variant === "neurosched" ? "lg:grid-cols-3" : "lg:grid-cols-4"
              }`}
            >
              {nodes.map((node) => {
                const isActive = node.id === selectedNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      playTick();
                      setSelectedNodeId(node.id);
                    }}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-[#161615] bg-[#161615] text-white shadow-sm"
                        : "border-black/[0.06] bg-white text-[#161615] hover:border-black/20"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between font-mono text-[10px]">
                      <span className={isActive ? "text-white/60" : "text-[#8a8a85]"}>
                        LAYER {node.step}
                      </span>
                      <span className={isActive ? "text-white/75" : "text-[#8a8a85]"}>
                        {node.io}
                      </span>
                    </div>
                    <p className="mt-2 text-[14px] font-medium tracking-[-0.01em]">
                      {node.title}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        isActive ? "text-white/70" : "text-[#8a8a85]"
                      }`}
                    >
                      {node.scope}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Node Detail Card */}
          <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-[#8a8a85]">
                SELECTED LAYER {selectedNode.step} · {selectedNode.scope}
              </span>
              <span className="rounded-full bg-[#efefeb] px-2.5 py-0.5 font-mono text-[10px] text-[#161615]">
                {selectedNode.io}
              </span>
            </div>
            <h3 className="mt-2 text-lg font-medium text-[#161615]">
              {selectedNode.title}
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#161615]/80">
              {selectedNode.detail}
            </p>
          </div>

          {/* NeuroSched: MLP Neural Scheduler vs Standard Round-Robin */}
          {variant === "neurosched" && (
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebebe7] pb-4">
                <div>
                  <p className="font-mono text-[11px] text-[#8a8a85]">
                    Scheduling Comparison
                  </p>
                  <h3 className="mt-0.5 text-[15px] font-medium text-[#161615]">
                    Embedded MLP vs. Standard Round-Robin
                  </h3>
                </div>

                <div className="inline-flex rounded-full bg-[#f5f5f2] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      setSchedulerMode("mlp");
                    }}
                    className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                      schedulerMode === "mlp"
                        ? "bg-[#161615] text-white"
                        : "text-[#8a8a85] hover:text-[#161615]"
                    }`}
                  >
                    MLP Neural
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      setSchedulerMode("round-robin");
                    }}
                    className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                      schedulerMode === "round-robin"
                        ? "bg-[#161615] text-white"
                        : "text-[#8a8a85] hover:text-[#161615]"
                    }`}
                  >
                    Round-Robin
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {sortedTasks.map((task, idx) => (
                  <div
                    key={task.pid}
                    className="grid grid-cols-12 items-center gap-2 rounded-xl bg-[#f5f5f2] px-3.5 py-2.5 text-[12px]"
                  >
                    <span className="col-span-2 font-mono text-[11px] text-[#8a8a85] tabular-nums">
                      #{idx + 1} · {task.pid}
                    </span>
                    <span className="col-span-4 font-mono font-medium text-[#161615]">
                      {task.name}
                    </span>
                    <span className="col-span-3 text-[#8a8a85]">
                      {task.ioRatio} · {task.burstMs}ms burst
                    </span>
                    <span className="col-span-3 text-right font-mono font-medium text-[#161615] tabular-nums">
                      {schedulerMode === "mlp"
                        ? `score ${task.mlpScore.toFixed(2)}`
                        : `slice ${idx * 4}ms`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#8a8a85]">
                <span>
                  {schedulerMode === "mlp"
                    ? "MLP prioritizes short, I/O-bound tasks first to eliminate convoy blocking."
                    : "Round-Robin gives equal fixed slices regardless of burst length or I/O readiness."}
                </span>
                <span className="font-mono font-medium text-[#161615] tabular-nums">
                  Mean queue wait: {avgWait}
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Live Telemetry View */
        <div className="mt-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {variant === "neurosched" ? "PIT TICK (IRQ0)" : "SURVEY BAND"}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615] tabular-nums">
                {variant === "neurosched" ? `#${tickCount}` : "350..550nm"}
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {variant === "neurosched" ? "MLP INFERENCE" : "COMPUTE CLUSTER"}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615] tabular-nums">
                {variant === "neurosched" ? "1.8 us" : "UT TACC"}
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {variant === "neurosched" ? "MEAN WAIT" : "MISSION PROGRAM"}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615] tabular-nums">
                {variant === "neurosched" ? avgWait : "NASA DEE"}
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {variant === "neurosched" ? "RUNTIME" : "OBSERVATORY"}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615]">
                {variant === "neurosched" ? "QEMU x86" : "Rubin DOE"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f5f2] text-[#161615]">
                <Cpu size={16} />
              </span>
              <div>
                <p className="text-[13px] font-medium text-[#161615]">
                  {variant === "neurosched"
                    ? "Simulated Fixed-Point Kernel Run Queue"
                    : "Empirical Spectral & Deep-Field Pipeline"}
                </p>
                <p className="text-[12px] text-[#8a8a85]">
                  {variant === "neurosched"
                    ? "Step the timer interrupt to watch MLP scores update in real time."
                    : "Batch spectral extraction combined with NASA Dark Energy Explorers triage."}
                </p>
              </div>
            </div>

            {variant === "neurosched" && (
              <button
                type="button"
                onClick={stepKernelTick}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#161615] px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-85"
              >
                <Play size={12} /> Step IRQ0 Tick
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
