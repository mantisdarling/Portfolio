"use client";

import { useState } from "react";
import {
  HETDEX_NODES,
  NEUROSCHED_NODES,
  measurements,
} from "@/data/architecture";
import type { Locale } from "@/data/locales";

export function ArchitectureTelemetryPanel({
  variant,
  locale,
}: {
  variant: "neurosched" | "hetdex";
  locale: Locale;
}) {
  const i = locale === "hi" ? 1 : locale === "ru" ? 2 : 0;
  const kernel = variant === "neurosched";
  const nodes = kernel ? NEUROSCHED_NODES : HETDEX_NODES;
  const [active, setActive] = useState(0);
  const [metric, setMetric] = useState(0);
  const row = measurements[metric]!;
  const delta = ((100 * (row.rr - row.neural)) / row.rr).toFixed(1);
  return (
    <section className="mt-12 rounded-3xl bg-[#f5f5f2] p-5 sm:p-9">
      <h2 className="text-2xl font-medium tracking-tight">
        {kernel
          ? [
              "From boot to scheduling",
              "बूट से शेड्यूलिंग तक",
              "От загрузки до планирования",
            ][i]
          : [
              "How HETDEX works",
              "HETDEX कैसे काम करता है",
              "Как работает HETDEX",
            ][i]}
      </h2>
      <div className="mt-5 flex flex-wrap gap-2">
        {nodes.map((node, index) => (
          <button
            type="button"
            key={node.name}
            aria-pressed={index === active}
            className="rounded-full bg-white px-4 py-2 text-sm aria-pressed:bg-black aria-pressed:text-white"
            onClick={() => setActive(index)}
          >
            {node.name}
          </button>
        ))}
      </div>
      <p className="mt-5 max-w-2xl leading-relaxed" aria-live="polite">
        {nodes[active]!.text[i]}
      </p>
      {kernel && (
        <div className="mt-8 rounded-2xl bg-white p-5 sm:p-8">
          <h3 className="text-xl font-medium">
            {
              [
                "Reported QEMU results",
                "प्रकाशित QEMU परिणाम",
                "Опубликованные результаты QEMU",
              ][i]
            }
          </h3>
          <p className="mt-2 text-sm text-[#575954]">
            {
              [
                "Values in timer ticks from one workload with 50 fallback events.",
                "एक परीक्षण के टाइमर टिक। राउंड रॉबिन पर 50 बार वापसी हुई।",
                "Такты таймера для одной нагрузки с 50 переходами на резервный алгоритм.",
              ][i]
            }
          </p>
          <div className="my-6 flex flex-wrap gap-2">
            {measurements.map((m, index) => (
              <button
                type="button"
                key={m.rr}
                aria-pressed={index === metric}
                className="rounded-lg border border-black/10 px-3 py-2 text-sm aria-pressed:bg-[#d5e8ef]"
                onClick={() => setMetric(index)}
              >
                {m.label[i]}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {[row.rr, row.neural].map((value, index) => (
              <div className="mb-4" key={index}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{index ? "NeuroSched" : "Round-robin"}</span>
                  <strong>{value.toFixed(2)}</strong>
                </div>
                <div className="rounded-full bg-[#efefeb]">
                  <div
                    className="h-3 rounded-full transition-[width] duration-500"
                    style={{
                      width: (value / 64) * 100 + "%",
                      background: index ? "#307186" : "#999e9f",
                    }}
                  />
                </div>
              </div>
            ))}
            <p className="text-sm">
              {row.neural === row.rr
                ? ["Same completion time", "समान अवधि", "Одинаковое время"][i]
                : "−" + delta + "% · " + row.label[i]}
            </p>
          </div>
          <a
            className="mt-5 inline-block text-sm underline underline-offset-4"
            href="https://github.com/mantisdarling/NeuroSched/blob/main/README.md#performance-benchmarks"
          >
            {
              [
                "Source and test setup",
                "स्रोत और परीक्षण",
                "Источник и методика",
              ][i]
            }{" "}
            ↗
          </a>
        </div>
      )}
    </section>
  );
}
