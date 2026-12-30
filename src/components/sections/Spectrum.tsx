"use client";
import { useState } from "react";
import type { Locale } from "@/data/locales";

export function Spectrum({ locale }: { locale: Locale }) {
  const [shift, setShift] = useState(2.5);
  const t = (en: string, hi: string, ru: string) => ({ en, hi, ru })[locale];
  const wavelength = 121.6 * (1 + shift);
  const x = (wavelength - 350) * 3;
  return (
    <section className="mt-10 grid gap-6 rounded-3xl bg-[#0a1825] p-6 text-white md:grid-cols-[1fr_1.4fr] md:p-10">
      <div className="self-center">
        <p className="font-mono text-xs text-[#9ddded]">HETDEX / Lyα</p>
        <h2 className="mt-4 text-3xl tracking-tight">
          {t(
            "Follow a line of light",
            "प्रकाश रेखा का पीछा करें",
            "След света",
          )}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[#c5d9e3]">
          {t(
            "Hydrogen emits this line at about 121.6 nm. Change the redshift to see where it appears in the observed spectrum. This illustration uses simulated data.",
            "हाइड्रोजन की यह रेखा लगभग 121.6 nm पर निकलती है। रेडशिफ्ट बदलकर कृत्रिम स्पेक्ट्रम में इसका स्थान देखें।",
            "Линия водорода излучается на длине волны около 121,6 нм. Измените красное смещение на этом модельном спектре.",
          )}
        </p>
      </div>
      <div className="min-w-0">
        <svg viewBox="0 0 600 236" className="w-full" aria-hidden="true">
          {Array.from({ length: 135 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 317) % 600}
              cy={(i * i * 43) % 180}
              r={0.7 + (i % 4) * 0.27}
              fill="#b6dce7"
              opacity={0.2 + (i % 5) * 0.11}
            />
          ))}
          {[0, 150, 300, 450, 600].map((k) => (
            <g key={k}>
              <path d={`M${k} 0v200`} stroke="#ffffff26" />
              <text
                x={k}
                y="228"
                fill="#bbcdd6"
                fontSize="19"
                textAnchor={k === 0 ? "start" : k === 600 ? "end" : "middle"}
              >
                {350 + k / 3}
              </text>
            </g>
          ))}
          <path d={`M${x} 0v200`} stroke="#8addff" strokeDasharray="4 4" />
          <polyline
            fill="none"
            stroke="#99e8ff"
            strokeWidth="2"
            points={Array.from(
              { length: 301 },
              (_, i) =>
                i * 2 +
                "," +
                (
                  169 +
                  4 * Math.sin(i * 3.7) +
                  3 * Math.cos(i * 0.73) -
                  132 * Math.exp(-(((2 * i - x) / 10) ** 2))
                ).toFixed(2),
            ).join(" ")}
          />
        </svg>
        <label className="mt-4 block font-mono text-sm">
          z = {shift.toFixed(2)}{" "}
          <output className="float-right">{wavelength.toFixed(1)} nm</output>
          <input
            className="block h-11 w-full accent-sky-200"
            aria-label={t("Redshift", "रेडशिफ्ट", "Красное смещение")}
            type="range"
            min="2"
            max="3.4"
            step=".01"
            value={shift}
            onChange={(e) => setShift(Number(e.target.value))}
          />
        </label>
      </div>
    </section>
  );
}
