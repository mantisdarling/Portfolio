import { createDialWater } from "./dialWater";

type DialElements = {
  reduced: boolean;
  section: HTMLElement;
  stage: HTMLElement;
  wheel: HTMLElement;
  canvas: HTMLCanvasElement;
  step: number;
  count: number;
  rotate: (degrees: number) => void;
  select: (index: number) => void;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function mountRotaryDial({
  section, stage, wheel, canvas, reduced, step, count, rotate, select,
}: DialElements) {
  const last = -(count - 1) * step;
  const bound = (value: number) => clamp(value, last, 0);
  const stop = (value: number) => bound(Math.round(value / step) * step);
  const events = new AbortController();
  const { signal } = events;
  const water = "createConicGradient" in CanvasRenderingContext2D.prototype ? createDialWater(canvas) : undefined;
  canvas.style.visibility = water ? "visible" : "hidden";
  let radius = 0;
  let chosen = -1;
  let frame = 0;
  let visible = false;
  let activeWater = false;
  let lastPaint = -Infinity;
  let previousTime = 0;
  let lastScroll = -Infinity;
  let scrollAngle = readScroll();
  let angle = stop(scrollAngle);
  let goal = angle;
  let speed = 0;
  let draggedSpeed = 0;
  let previousAngle = angle;
  let pointer: { id: number; theta: number | null; time: number } | null = null;

  function readScroll() {
    if (reduced) return 0;
    const bounds = section.getBoundingClientRect();
    return bound(-bounds.top / Math.max(1, bounds.height - stage.clientHeight) * last);
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  const media = stage.querySelector<HTMLElement>(".dial-window");
  let totalFrameTime = 0;
  let samples = 0;
  function render(now: number) {
    const index = Math.round(-angle / step);
    if (index !== chosen) {
      chosen = index;
      select(index);
    }
    rotate(angle * 180 / Math.PI);
    const elapsed = Math.max(0.006, (now - previousTime) / 1000);
    const velocity = (angle - previousAngle) / elapsed;
    if (media && !reduced && (velocity || speed || media.style.transform)) {
      media.style.transform = Math.abs(velocity) < .005 ? "" :
        "perspective(850px) rotateY("+ (Math.tanh(velocity/6)*4).toFixed(2)+"deg)";
    }
    previousTime = now;
    previousAngle = angle;
    if (water && visible && !reduced && (velocity !== 0 || activeWater || now - lastPaint >= 31)) {
      if (Math.abs(velocity) > .01 && elapsed < .2) {
        totalFrameTime += elapsed;
        if (++samples === 24) {
          const fps = Math.round(samples / totalFrameTime);
          water.setDetail(fps);
          if (process.env.NODE_ENV === "development") console.debug("[Dial] moving frames per second",fps);
          samples = totalFrameTime = 0;
        }
      }
      activeWater = water.paint(now, velocity);
      lastPaint = now;
    }
  }

  function update(now: number) {
    frame = 0;
    const tracking = now - lastScroll < 92;
    if (!pointer) {
      if (reduced) { angle = goal; speed = 0; }
      if (!tracking) goal = stop(goal);
      // Closed-form critical damping keeps velocity continuous between scroll and snap.
      const dt = clamp((now - previousTime) / 1000, 0, 0.05);
      const rate = tracking ? 32 : 16;
      const offset = angle - goal;
      const slope = speed + rate * offset;
      const decay = Math.exp(-rate * dt);
      angle = bound(goal + (offset + slope * dt) * decay);
      speed = (speed - rate * slope * dt) * decay;
      if (Math.abs(angle - goal) < 0.0003 && Math.abs(speed) < 0.008) {
        angle = goal;
        speed = 0;
      }
    }
    render(now);
    if ((visible && water && !reduced) || (!pointer && (tracking || angle !== goal || speed !== 0))) wake();
  }

  function onScroll() {
    const next = readScroll();
    if (next === scrollAngle) return;
    scrollAngle = next;
    if (pointer) return;
    const now = performance.now();
    if (!frame) previousTime = now - 12;
    lastScroll = now;
    // Ease through each indexed stop without losing small trackpad deltas.
    goal = next - Math.sin(next * 2 * Math.PI / step) * step * 0.085;
    wake();
  }

  function seek(target: number, velocity: number) {
    lastScroll = -Infinity;
    goal = stop(target);
    const distance = goal - angle;
    const approach = Math.sign(distance) * velocity;
    speed = Math.sign(distance) * clamp(approach, 0, 16 * Math.abs(distance));
    // Align the page with direct manipulation so the next scroll starts here.
    const bounds = section.getBoundingClientRect();
    const range = bounds.height - stage.clientHeight;
    if (!reduced && bounds.top <= 1 && bounds.top + range >= -1) {
      window.scrollBy({ top: bounds.top + range * goal / last, behavior: "instant" });
      scrollAngle = readScroll();
    }
    wake();
  }

  function polar(event: PointerEvent, bounds: DOMRect) {
    const x = event.clientX - bounds.left - radius;
    const y = event.clientY - bounds.top - radius;
    return Math.hypot(x, y) < radius * 0.2 ? null : Math.atan2(x, -y);
  }

  function startDrag(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    const theta = polar(event, wheel.getBoundingClientRect());
    if (theta === null) return;
    pointer = { id: event.pointerId, theta, time: event.timeStamp };
    draggedSpeed = speed = 0;
    lastScroll = -Infinity;
    wheel.querySelector<HTMLElement>('[role="slider"]')?.focus({ preventScroll: true });
    wheel.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    const samples = event.getCoalescedEvents?.();
    const bounds = wheel.getBoundingClientRect();
    for (const sample of samples?.length ? samples : [event]) {
      const theta = polar(sample, bounds);
      const dt = Math.max(0.001, (sample.timeStamp - pointer.time) / 1000);
      const diff = theta === null || pointer.theta === null ? 0 : theta - pointer.theta;
      pointer.time = sample.timeStamp;
      pointer.theta = theta;
      const next = bound(angle + Math.atan2(Math.sin(diff), Math.cos(diff)));
      const instant = clamp((next - angle) / dt, -10, 10);
      const weight = instant * draggedSpeed < 0 ? 0.75 : -Math.expm1(-dt / 0.034);
      draggedSpeed += (instant - draggedSpeed) * weight;
      angle = next;
    }
    if (!frame) previousTime = performance.now() - 12;
    wake();
  }

  function releaseDrag(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    const pause = Math.max(0, event.timeStamp - pointer.time - 18);
    const release = event.type === "pointerup" ? draggedSpeed * Math.exp(-pause / 42) : 0;
    pointer = null;
    seek(angle + release / 5.2, release);
  }

  function onKey(event: KeyboardEvent) {
    if (pointer) return;
    const base = stop(goal);
    const targets: Record<string, number> = {
      ArrowRight: base - step, ArrowUp: base - step,
      ArrowLeft: base + step, ArrowDown: base + step,
      Home: 0, End: last,
    };
    const next = targets[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    seek(next, speed);
  }

  function resize() {
    radius = wheel.getBoundingClientRect().width / 2;
    const clearance = parseFloat(getComputedStyle(stage).getPropertyValue("--clearance"));
    water?.resize(stage.clientWidth, stage.clientHeight, radius, clearance);
    if (reduced) water?.paint(0, 0);
    // Recalculate after layout changes even when the browser emits no scroll event.
    scrollAngle = readScroll();
    if (!pointer && !reduced) {
      lastScroll = -Infinity;
      angle = previousAngle = goal = stop(scrollAngle);
      speed = 0;
    }
    wake();
  }

  const observer = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) {
      lastPaint = -Infinity;
      wake();
    }
  });
  visibility.observe(stage);
  observer.observe(stage);
  observer.observe(wheel);
  resize();
  window.addEventListener("scroll", onScroll, { passive: true, signal });
  wheel.addEventListener("pointerdown", startDrag, { signal });
  wheel.addEventListener("pointermove", moveDrag, { signal });
  wheel.addEventListener("pointerup", releaseDrag, { signal });
  wheel.addEventListener("pointercancel", releaseDrag, { signal });
  wheel.addEventListener("lostpointercapture", releaseDrag, { signal });
  wheel.addEventListener("keydown", onKey, { signal });
  stage.querySelectorAll<HTMLButtonElement>("[data-dial-step]").forEach(button=>{
    button.addEventListener("click",()=>{
      if (!pointer) seek(stop(goal)-Number(button.dataset.dialStep)*step, speed);
    },{signal});
  });
  return () => {
    events.abort();
    observer.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
  };
}
