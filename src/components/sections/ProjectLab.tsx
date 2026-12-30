"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Locale } from "@/data/locales";

function Ink({ angle }: { angle: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const render = useRef<((n: number) => void) | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let closed = false;
    let dispose = () => {};
    import("three")
      .then((T) => {
        if (closed || !canvas.current || !canvas.current.getContext("webgl2"))
          return;
        const renderer = new T.WebGLRenderer({
          canvas: canvas.current,
          antialias: true,
        });
        renderer.setSize(1000, 460, false);
        const scene = new T.Scene();
        scene.background = new T.Color(0x101111);
        const camera = new T.PerspectiveCamera(42, 1000 / 460, 0.1, 100);
        const geometry = new T.TorusKnotGeometry(1.1, 0.34, 136, 12);
        const material = new T.MeshBasicMaterial({
          color: 0xf7f5ef,
          wireframe: true,
        });
        const knot = new T.Mesh(geometry, material);
        scene.add(knot);
        render.current = (n) => {
          const a = (n - 50) / 28;
          camera.position.set(Math.sin(a) * 5.6, 1, Math.cos(a) * 5.6);
          camera.lookAt(0, 0, 0);
          renderer.render(scene, camera);
        };
        render.current(Number(canvas.current.dataset.angle));
        setReady(true);
        dispose = () => {
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          render.current = null;
        };
      })
      .catch(() => {
        /* The SVG remains usable without WebGL. */
      });
    return () => {
      closed = true;
      dispose();
    };
  }, []);
  useEffect(() => {
    render.current?.(angle);
  }, [angle]);
  return (
    <div className="relative aspect-[100/46]">
      <canvas ref={canvas} data-angle={angle} className="absolute size-full" />
      {!ready && (
        <svg className="absolute size-full" viewBox="0 0 400 200">
          {Array.from({ length: 30 }, (_, i) => (
            <ellipse
              key={i}
              cx={200 + ((angle - 50) * i) / 35}
              cy="100"
              rx="96"
              ry="36"
              fill="none"
              stroke="white"
              transform={`rotate(${i * 6 + angle} 200 100)`}
            />
          ))}
        </svg>
      )}
    </div>
  );
}

export function ProjectLab({ slug, locale }: { slug: string; locale: Locale }) {
  const [n, setN] = useState(45);
  const [label, setLabel] = useState("Hello, world");
  const [choice, setChoice] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const t = (en: string, hi: string, ru: string) => ({ en, hi, ru })[locale];
  const range = (name: string) => (
    <label className="block mt-4">
      {name} <span className="float-right font-mono">{n}%</span>
      <input
        className="w-full h-10 accent-[#85e1ff]"
        type="range"
        value={n}
        min="0"
        max="100"
        onChange={(e) => setN(Number(e.target.value))}
      />
    </label>
  );
  const tabs = (items: string[]) => (
    <div className="flex flex-wrap gap-2 mb-5">
      {items.map((item, i) => (
        <button
          key={item}
          onClick={() => setChoice(i)}
          aria-pressed={choice === i}
          className="rounded-full px-4 py-3 border border-white/25 aria-pressed:bg-white aria-pressed:text-black"
        >
          {item}
        </button>
      ))}
    </div>
  );
  const tasks = [
    { name: "A", duration: 7 },
    { name: "B", duration: 2 },
    { name: "C", duration: 4 },
  ];
  const queue = choice ? [tasks[1]!, tasks[2]!, tasks[0]!] : tasks;
  const clues = [
    t(
      "The last train left at 21:10.",
      "आखिरी ट्रेन 21:10 पर निकली।",
      "Последний поезд ушёл в 21:10.",
    ),
    t(
      "The station clock runs 8 minutes fast.",
      "स्टेशन की घड़ी 8 मिनट आगे है।",
      "Часы на станции спешат на 8 минут.",
    ),
    t(
      "The photo shows 21:15 on the station clock.",
      "फ़ोटो में स्टेशन की घड़ी 21:15 दिखाती है।",
      "На фото часы вокзала показывают 21:15.",
    ),
  ];
  return (
    <section className="my-10 rounded-3xl bg-[#101111] p-5 text-white sm:p-10 text-sm">
      <p className="font-mono uppercase tracking-widest text-xs mb-5 text-[#b0dce5]">
        {t("Interactive example", "इंटरैक्टिव उदाहरण", "Интерактивный пример")}{" "}
        / {slug}
      </p>
      {slug === "neurosched" && (
        <>
          <h2 className="text-2xl mb-5">
            {t(
              "What changes when short jobs run first?",
              "छोटे कार्य पहले चलाने पर क्या बदलता है?",
              "Что меняет порядок задач?",
            )}
          </h2>
          {tabs([
            t("Arrival order", "आगमन क्रम", "По поступлению"),
            t("Shortest first", "छोटे पहले", "Короткие первыми"),
          ])}
          <div className="flex gap-1 mb-4">
            {queue.map((task) => (
              <div
                key={task.name}
                style={{ flex: task.duration }}
                className="rounded-md bg-sky-200/25 py-7 text-center font-mono"
              >
                {task.name} · {task.duration}
              </div>
            ))}
          </div>
          <output className="text-lg">
            {t(
              "Average wait in ticks",
              "औसत प्रतीक्षा (टिक)",
              "Ожидание в тактах",
            )}{" "}
            {((queue[0]!.duration * 2 + queue[1]!.duration) / 3).toFixed(2)}
          </output>
          <p className="mt-2 text-white/75">
            {t(
              "All jobs arrive at tick zero. The project measurements appear below.",
              "सभी कार्य शून्य पर आते हैं। वास्तविक माप नीचे हैं।",
              "Все задачи поступают одновременно. Замеры проекта ниже.",
            )}
          </p>
        </>
      )}
      {slug === "idiot-box" && (
        <>
          {tabs(["Android", "Linux"])}
          <div className="grid sm:grid-cols-2 gap-5 items-center">
            <label className="font-mono text-green-200">
              main.js
              <br />
              <br />
              render(
              <input
                aria-label={t("Edit text", "पाठ बदलें", "Изменить текст")}
                value={label}
                maxLength={52}
                className="block border-b w-full p-3 bg-white/10 text-white"
                onChange={(e) => setLabel(e.target.value)}
              />
              )
            </label>
            <output
              className={`grid place-items-center bg-green-100 text-black p-4 text-center break-all mx-auto border-4 border-white/40 ${choice ? "w-full aspect-video rounded-md" : "rounded-3xl w-36 aspect-[3/4]"}`}
            >
              {label}
            </output>
          </div>
        </>
      )}
      {slug === "techfest-iitb-parallax" && (
        <>
          <Ink angle={n} />
          {range(t("Orbit", "परिक्रमा", "Поворот"))}
        </>
      )}
      {slug === "her-story" && (
        <>
          <h2 className="text-xl mb-5">
            {t(
              "Was the photo taken before the last train?",
              "क्या फ़ोटो आखिरी ट्रेन से पहले ली गई?",
              "Снимок сделан до последнего поезда?",
            )}
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {clues.map((c, i) => (
              <button
                key={i}
                aria-pressed={found.includes(i)}
                onClick={() =>
                  setFound((old) =>
                    old.includes(i) ? old.filter((j) => i !== j) : [...old, i],
                  )
                }
                className="rounded-xl bg-[#26211e] min-h-28 p-5 text-left aria-pressed:bg-[#f6eacf] aria-pressed:text-black"
              >
                <span className="block font-mono mb-2">0{i + 1} ↗</span>
                {found.includes(i)
                  ? c
                  : t("Reveal clue", "सुराग खोलें", "Открыть улику")}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-4">
            {found.length === 3
              ? t(
                  "21:07 · Three minutes before departure.",
                  "21:07 · प्रस्थान से तीन मिनट पहले।",
                  "21:07 · За три минуты до отправления.",
                )
              : found.length + " / 3"}
          </p>
        </>
      )}
      {slug === "wonderbroadcast" && (
        <>
          {tabs([t("Race", "रेस", "Гонка"), t("Lab", "लैब", "Лаборатория")])}
          <div className="relative aspect-video overflow-hidden rounded-xl">
            <Image
              src={
                choice
                  ? "/images/skillme-drone-lab.png"
                  : "/images/multigp-night-race.png"
              }
              alt=""
              fill
              sizes="(max-width:768px) 90vw,900px"
              className="object-cover"
            />
            <div
              style={{ opacity: n / 100 }}
              className="absolute left-[6%] bottom-[10%] bg-white p-3 text-black font-mono font-bold"
            >
              MANTISDARLING / {choice ? "LAB" : "FPV"}
            </div>
          </div>
          {range(
            t("Title opacity", "शीर्षक की अपारदर्शिता", "Непрозрачность титра"),
          )}
        </>
      )}
    </section>
  );
}
