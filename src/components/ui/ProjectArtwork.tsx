import Image from "next/image";
import { useId } from "react";
import type { Project } from "@/data/portfolio";

interface ProjectArtworkProps {
  title: string;
  label: string;
  accent: string;
  photo?: string;
  pattern?: Project["pattern"];
  className?: string;
}

/**
 * Use a supplied cover photo or a procedural SVG background.
 */
export function ProjectArtwork({
  title,
  label,
  accent,
  photo,
  pattern = "grid",
  className = "",
}: ProjectArtworkProps) {
  const uid = useId();
  const patternId = `grid-${pattern}-${uid}`;
  return (
    <div
      className={`relative overflow-hidden bg-[#0d0d0d] text-white ${className}`}
      role="img"
      aria-label={`${title} · ${label}`}
    >
      {photo ? (
        <>
          <Image src={photo} alt="" fill sizes="(max-width: 768px) 100vw, 440px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.8),transparent_31%,transparent_58%,rgba(0,0,0,.88))]" />
        </>
      ) : (
      <svg
        className="absolute inset-0 h-full w-full opacity-90"
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={patternId}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          width="640"
          height="420"
          fill={`url(#${patternId})`}
        />

        {pattern === "grid" && (
          <>
            <rect x="70" y="70" width="220" height="140" fill="none" stroke={accent} strokeWidth="2" />
            <rect x="190" y="130" width="280" height="180" fill={accent} fillOpacity="0.14" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            <line x1="70" y1="210" x2="470" y2="130" stroke={accent} strokeWidth="1.5" strokeDasharray="6 6" />
          </>
        )}

        {pattern === "diagonal" && (
          <>
            <line x1="-40" y1="360" x2="420" y2="-40" stroke={accent} strokeWidth="28" strokeOpacity="0.35" />
            <line x1="120" y1="460" x2="620" y2="-20" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
            <circle cx="470" cy="145" r="76" fill="none" stroke={accent} strokeWidth="2" />
          </>
        )}

        {pattern === "bars" && (
          <>
            {[90, 150, 210, 270, 330, 390, 450, 510].map((x, idx) => {
              const heights = [120, 180, 95, 220, 165, 250, 140, 195];
              const h = heights[idx] ?? 120;
              return (
                <rect
                  key={x}
                  x={x}
                  y={330 - h}
                  width="32"
                  height={h}
                  fill={idx === 5 ? accent : "rgba(255,255,255,0.16)"}
                />
              );
            })}
            <line x1="70" y1="330" x2="570" y2="330" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
          </>
        )}

        {pattern === "radial" && (
          <>
            <circle cx="320" cy="210" r="150" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
            <circle cx="320" cy="210" r="100" fill="none" stroke={accent} strokeWidth="2" />
            <circle cx="320" cy="210" r="46" fill={accent} fillOpacity="0.24" />
            <line x1="120" y1="210" x2="520" y2="210" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
            <line x1="320" y1="30" x2="320" y2="390" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
          </>
        )}

        {pattern === "signal" && (
          <>
            <polyline
              points="40,260 120,260 155,170 195,300 240,120 290,260 350,260 390,190 430,285 480,150 530,260 600,260"
              fill="none"
              stroke={accent}
              strokeWidth="3"
            />
            <circle cx="240" cy="120" r="6" fill={accent} />
            <circle cx="480" cy="150" r="6" fill="#ffffff" />
          </>
        )}
      </svg>
      )}

      {/* Telemetry overlays */}
      <div className="relative z-10 flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-white/70">
          <span>{label}</span>
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
            ACTIVE
          </span>
        </div>
        <div className="border-t border-white/20 pt-3">
          <p className="text-lg font-bold tracking-tight text-white md:text-xl">
            {title}
          </p>
        </div>
      </div>
    </div>
  );
}
