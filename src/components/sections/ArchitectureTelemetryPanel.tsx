"use client";

import type { Locale } from "@/data/locales";
import { inspectorNodes, inspectorText } from "@/data/inspectorCopy";
import { useState } from "react";
import { Activity, Cpu, Layers, Play } from "lucide-react";
import { useSound } from "@/components/chrome/SoundProvider";
import {
  HETDEX_NODES,
  INITIAL_SCHEDULER_TASKS,
  NEUROSCHED_NODES,
  type SchedulerTask,
} from "@/data/architecture";

interface ArchitectureTelemetryPanelProps {
  locale?: Locale;
  variant: "neurosched" | "hetdex";
}

/**
 * Interactive System Architecture and Live Telemetry toggle panel
 * tailored for NeuroSched (x86 boot + MLP vs Round-Robin) and HETDEX.
 */
export function ArchitectureTelemetryPanel({
  variant,
  locale = "en",
}: ArchitectureTelemetryPanelProps) {
  const { playTick, playChime } = useSound();
  const [mode, setMode] = useState<"architecture" | "telemetry">("architecture");
  const isNeuroSched = variant === "neurosched";
  const nodes = inspectorNodes(isNeuroSched ? NEUROSCHED_NODES : HETDEX_NODES, locale);
  const t = (label: string) => inspectorText(locale, label);
  const heading = t(isNeuroSched ? "Kernel architecture and scheduler demo" : "System Architecture & Live Telemetry");
  const [selectedNodeId, setSelectedNodeId] = useState(nodes[0]!.id);
  const [schedulerMode, setSchedulerMode] = useState<"mlp" | "round-robin">("mlp");
  const [tickCount, setTickCount] = useState(0);
  const [tasks, setTasks] = useState<SchedulerTask[]>(INITIAL_SCHEDULER_TASKS);

  const selectedNode =
    nodes.find((n) => n.id === selectedNodeId) ?? nodes[0]!;

  const sortedTasks = [...tasks].sort((a, b) =>
    schedulerMode === "mlp" ? a.mlpOrder - b.mlpOrder : a.rrOrder - b.rrOrder,
  );

  const meanWaitNum =
    tasks.reduce((sum, t, idx) => {
      const weight =
        schedulerMode === "mlp" ? t.waitMs : t.waitMs + (idx + 1) * 1.45;
      return sum + weight;
    }, 0) / Math.max(1, tasks.length);
  const avgWait = `${meanWaitNum.toFixed(1)} ms`;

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
      aria-label={heading}
    >
      {/* Header + Interactive Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] pb-5">
        <div>
          {!isNeuroSched && <p className="font-mono text-[11px] uppercase tracking-wider text-[#8a8a85]">
            {t("Interactive Inspector")}
          </p>}
          <h2 className="mt-1 text-xl font-medium tracking-[-0.02em] text-[#161615] sm:text-2xl">
            {heading}
          </h2>
        </div>

        <div
          className="inline-flex rounded-full border border-black/[0.08] bg-white p-1"
          role="tablist"
          aria-label={t("Inspector mode")}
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
            {t("Architecture")}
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
            {t(isNeuroSched ? "Scheduler demo" : "Live Telemetry")}
          </button>
        </div>
      </div>

      {mode === "architecture" ? (
        <div role="tabpanel" className="mt-6 space-y-6">
          {/* Interactive Pipeline / Boot Sequence Nodes */}
          <div>
            <p className="mb-3 font-mono text-[11px] text-[#8a8a85]">
              {isNeuroSched
                ? t("x86 boot and scheduler pipeline")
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
                    aria-pressed={isActive}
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
                        {t("LAYER")} {node.step}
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
                {t("SELECTED LAYER")} {selectedNode.step} · {selectedNode.scope}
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
                    {t("Example task queue")}
                  </p>
                  <h3 className="mt-0.5 text-[15px] font-medium text-[#161615]">
                    Embedded MLP vs. Standard {t("Round-Robin")}
                  </h3>
                </div>

                <div className="inline-flex rounded-full bg-[#f5f5f2] p-1">
                  <button
                    type="button"
                    aria-pressed={schedulerMode === "mlp"}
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
                    {t("MLP Neural")}
                  </button>
                  <button
                    type="button"
                    aria-pressed={schedulerMode === "round-robin"}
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
                    {t("Round-Robin")}
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {sortedTasks.map((task, idx) => (
                  <div
                    key={task.pid}
                    className="flex flex-col gap-1 rounded-xl bg-[#f5f5f2] px-3 py-2.5 text-[12px] sm:grid sm:grid-cols-12 sm:items-center sm:gap-2 sm:px-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 sm:contents">
                      <span className="font-mono text-[11px] text-[#8a8a85] tabular-nums sm:col-span-2">
                        #{idx + 1} · {task.pid}
                      </span>
                      <span className="font-mono font-medium text-[#161615] tabular-nums sm:order-last sm:col-span-3 sm:text-right">
                        {schedulerMode === "mlp"
                          ? `score ${task.mlpScore.toFixed(2)}`
                          : `slice ${idx * 4}ms`}
                      </span>
                    </div>
                    <span className="truncate font-mono font-medium text-[#161615] sm:col-span-4">
                      {task.name}
                    </span>
                    <span className="text-[#8a8a85] sm:col-span-3">
                      {task.ioRatio} · {task.burstMs}{t("ms burst")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#8a8a85]">
                <span>
                  {schedulerMode === "mlp"
                    ? t("The demo shows one possible task order based on neural scores.")
                    : t("Round-Robin gives equal fixed slices regardless of burst length or I/O readiness.")}
                </span>
                <span className="font-mono font-medium text-[#161615] tabular-nums">
                  {t("Mean queue wait")}: {avgWait}
                </span>
              </div>
              <p className="mt-3 text-[12px] text-[#53534e]">
                {t("This browser demo uses sample tasks and scores. The published QEMU results are shown above.")}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Live Telemetry View */
        <div role="tabpanel" className="mt-6 space-y-5">
          {isNeuroSched && <p className="text-[13px] text-[#53534e]">
            {t("This browser demo uses sample tasks and scores. The published QEMU results are shown above.")}
          </p>}
          <div className={`grid gap-3 sm:grid-cols-2 ${isNeuroSched ? "" : "lg:grid-cols-4"}`}>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {isNeuroSched ? t("Demo tick") : t("SURVEY BAND")}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615] tabular-nums">
                {variant === "neurosched" ? `#${tickCount}` : "350..550nm"}
              </p>
            </div>
            {!isNeuroSched && <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {t("COMPUTE CLUSTER")}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615] tabular-nums">
                UT TACC
              </p>
            </div>}
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {variant === "neurosched" ? t("MEAN WAIT") : t("MISSION PROGRAM")}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615] tabular-nums">
                {variant === "neurosched" ? avgWait : "NASA DEE"}
              </p>
            </div>
            {!isNeuroSched && <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                {t("OBSERVATORY")}
              </p>
              <p className="mt-1 font-mono text-2xl font-medium text-[#161615]">
                Rubin DOE
              </p>
            </div>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f5f2] text-[#161615]">
                <Cpu size={16} />
              </span>
              <div>
                <p className="text-[13px] font-medium text-[#161615]">
                  {variant === "neurosched"
                    ? t("Example neural scores and queue waits")
                    : t("Empirical Spectral & Deep-Field Pipeline")}
                </p>
                <p className="text-[12px] text-[#8a8a85]">
                  {variant === "neurosched"
                    ? t("Advance one demo tick to see the sample scores and queue waits change.")
                    : t("Batch spectral extraction combined with NASA Dark Energy Explorers triage.")}
                </p>
              </div>
            </div>

            {variant === "neurosched" && (
              <button
                type="button"
                onClick={stepKernelTick}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#161615] px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-85"
              >
                <Play size={12} /> {t("Step demo tick")}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
