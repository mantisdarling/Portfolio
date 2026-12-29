const circle = 2 * Math.PI;
const clamp01 = (x: number) => Math.max(0, Math.min(x, 1));

const reflections = Array.from({ length: 64 }, (_, index) => {
  const light = index / 63;
  const red = Math.round(98 + 157 * light);
  const green = Math.round(152 + 103 * light);
  const blue = Math.round(176 + 79 * light);
  return `rgb(${red}, ${green}, ${blue})`;
});

type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
};

type Ripple = { angle: number; age: number; amplitude: number };

export function createDialWater(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  let width = 0;
  let height = 0;
  let radius = 1;
  let arc = Math.PI;
  let samples = 0;
  let previous = 0;
  let flow = 0;
  let swell = 0;
  let phase = 0;
  let crestPhase = 0;
  let travel = 0;
  let lift = 0;
  let currentDirection = 1;
  let sprayAmount = 0;
  const drops: Drop[] = [];
  const ripples: Ripple[] = [];

  function resize(viewWidth: number, viewHeight: number, wheelRadius: number) {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    width = Math.min(2 * wheelRadius + 224, viewWidth);
    height = Math.min(2 * wheelRadius + 224, viewHeight + 112);
    radius = Math.max(1, wheelRadius);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, width * scale / 2, 112 * scale);

    const bottom = height - 112;
    const verticalLimit = Math.acos(Math.max(-1, 1 - (bottom + 12) / radius));
    const horizontalLimit = width / 2 + 12 < radius && bottom < radius * 1.5
      ? Math.asin((width / 2 + 12) / radius)
      : Math.PI;
    arc = Math.min(horizontalLimit, verticalLimit);
    samples = Math.ceil(2 * radius * arc / 2.5);
    drops.length = ripples.length = 0;
    flow = swell = lift = sprayAmount = 0;
    previous = 0;
  }

  // Shortest signed distance along the rim. A crest can cross the angular seam.
  function distance(theta: number) {
    return radius * (theta - circle * Math.round(theta / circle));
  }

  function surface(theta: number) {
    const local = theta - phase;
    const wave = Math.sin(6 * local + 0.68 * Math.sin(3 * local));
    const chop = Math.sin(15 * local - travel * 3 + wave * 1.3);
    const capillary = Math.sin(36 * local + travel * 5 + 1.6 * chop);
    const rolling = 7.5 + 3.4 * wave + 1.65 * chop + 0.72 * capillary;

    // The crest steepens on the leading side and fans out behind the flow.
    const along = distance(theta - crestPhase);
    const front = Math.tanh(flow * 4) * Math.tanh(along / 52);
    const spread = Math.min(168, width * 0.21) * (1 - 0.35 * front);
    const crest = Math.exp(-((along / spread) ** 2));
    const breaking = Math.max(0, Math.abs(flow) - 0.42);
    const current = 0.48 + 0.52 * swell;
    const turbulence = 0.055 * capillary + 0.105 * breaking * Math.sin(71 * local + travel * 4);
    let depth = 1.3 + current * rolling + lift * crest * (1 + turbulence);
    for (const ripple of ripples) {
      const offset = Math.abs(distance(theta - ripple.angle)) - ripple.age * 145;
      if (Math.abs(offset) < 32) {
        depth += ripple.amplitude * Math.exp(-offset * offset / 110) *
          Math.cos(offset * 0.28) * (1 - ripple.age / 0.36) ** 2;
      }
    }
    return Math.max(0.6, depth);
  }

  // Vary the reflected light along the surface rather than painting uniform
  // bands. Each pass fades into the one below it through the water.
  function reflectionGradient(offset: number, contrast: number) {
    const gradient = ctx.createLinearGradient(-width / 2, 0, width / 2, radius * 0.12);
    for (let i = 0; i <= 48; i++) {
      const x = i / 48;
      const p = x * width / 92 - phase * 2.1 + offset;
      const light = Math.sin(p * 3.6 + Math.sin(p * 2.7)) + 0.6 * Math.sin(p * 7.8 + travel);
      const brightness = clamp01(0.6 + contrast * light);
      gradient.addColorStop(x, reflections[Math.round(brightness * 63)]!);
    }
    return gradient;
  }

  function drawSurface() {
    const outline = new Path2D();
    const lip = new Path2D();
    const sheet = new Path2D();
    const caustic = new Path2D();
    const shade = new Path2D();
    const base = new Path2D();
    const highlight = new Path2D();
    for (let i = 0; i <= samples; i++) {
      const theta = arc * (2 * i / samples - 1);
      const x = Math.sin(theta);
      const y = -Math.cos(theta);
      const depth = surface(theta);
      const local = theta - phase * 0.62;
      const shimmer = Math.sin(18 * local + 1.5 * Math.sin(9 * theta + travel * 2));
      const reflection = Math.sin(42 * local + shimmer * 2.4);
      const crest = radius + depth;
      const ridge = crest - Math.min(1.4, depth * 0.25);
      const face = radius + depth * (0.68 + 0.15 * shimmer);
      const light = radius + depth * (0.48 + 0.12 * shimmer + 0.08 * reflection);
      const shadow = radius + depth * (0.24 + 0.1 * reflection);
      const inner = radius - 2.3 + swell * shimmer;
      outline.lineTo(crest * x, radius + crest * y);
      lip.lineTo(ridge * x, radius + ridge * y);
      sheet.lineTo(face * x, radius + face * y);
      caustic.lineTo(light * x, radius + light * y);
      shade.lineTo(shadow * x, radius + shadow * y);
      base.lineTo(inner * x, radius + inner * y);
      if (reflection > 0.12 && depth > 4) highlight.lineTo(face * x, radius + face * y);
      else highlight.moveTo(face * x, radius + face * y);
    }
    ctx.save();
    const intensity = 0.62 + 0.38 * swell;
    const fill = (path: Path2D, color: string | CanvasGradient, opacity: number) => {
      path.arc(0, radius, radius - 4, arc - Math.PI / 2, -arc - Math.PI / 2, true);
      path.closePath();
      ctx.globalAlpha = opacity * intensity;
      ctx.fillStyle = color;
      ctx.fill(path);
    };
    fill(outline, "#6f99aa", 0.94);
    fill(lip, "#f4fcff", 0.94);
    fill(sheet, reflectionGradient(0, 0.42), 0.66);
    fill(caustic, "#ffffff", 0.5);
    fill(shade, reflectionGradient(1.28, 0.34), 0.86);
    fill(base, "#afd1da", 0.42);
    ctx.globalAlpha = intensity;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.35;
    ctx.stroke(highlight);
    ctx.beginPath();
    ctx.arc(0, radius, radius - 0.6, -arc - Math.PI / 2, arc - Math.PI / 2);
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();
  }

  function bead(x: number, y: number, size: number, chrome = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    const gloss = ctx.createRadialGradient(-0.34, -0.48, 0.04, 0, 0, 1.08);
    gloss.addColorStop(0, "#ffffff");
    gloss.addColorStop(0.28, chrome ? "#e4edf0" : "#f4fcff");
    gloss.addColorStop(0.56, chrome ? "#8698a4" : "#bedce5");
    gloss.addColorStop(0.76, chrome ? "#344650" : "#688d9e");
    gloss.addColorStop(0.94, "#d3eaf3");
    gloss.addColorStop(1, "#ffffff");
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, circle);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(255,255,255,.94)";
    ctx.beginPath();
    ctx.ellipse(-0.31, -0.47, 0.32, 0.14, -0.56, 0, circle);
    ctx.fill();
    ctx.restore();
  }

  function emit(strength: number) {
    // Water separates at the steep leading face. Smaller beads travel farther.
    const scatter = (Math.random() + Math.random() - 1) * 0.15;
    const theta = crestPhase + Math.sign(flow) * (0.05 + scatter);
    const x = Math.sin(theta);
    const y = -Math.cos(theta);
    const offset = radius + surface(theta) + 1.4;
    const mass = Math.random() ** 2;
    const tangent = Math.sign(flow) * (100 + strength * (165 + 110 * Math.random() - 85 * mass));
    const outward = 86 + strength * (88 + Math.random() * 124 - 64 * mass);
    const size = 0.9 + mass * (1.8 + strength * 2.25);
    drops.push({
      x: x * offset, y: y * offset,
      vx: -y * tangent + x * outward,
      vy: x * tangent + y * outward,
      size,
      age: 0,
    });
    if (mass > 0.65 && strength > 0.55) {
      drops.push({
        x: x * offset, y: y * offset,
        vx: -y * tangent * 0.8 + x * outward * 0.74,
        vy: x * tangent * 0.8 + y * outward * 0.74,
        size: size * 0.42, age: 0,
      });
    }
  }

  function updateDrops(dt: number) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const ripple = ripples[i]!;
      ripple.age += dt;
      if (ripple.age >= 0.36) ripples.splice(i, 1);
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i]!;
      // Surface tension draws the spray back to the curved sheet. Gravity
      // breaks the symmetry between the ascending and descending sides.
      const distanceToCenter = Math.hypot(drop.x, drop.y);
      const ax = -1150 * drop.x / distanceToCenter;
      const ay = 385 - 1150 * drop.y / distanceToCenter;
      drop.x += (drop.vx + 0.5 * ax * dt) * dt;
      drop.y += (drop.vy + 0.5 * ay * dt) * dt;
      drop.vx += ax * dt;
      drop.vy += ay * dt;
      drop.age += dt;
      const theta = Math.atan2(drop.x, -drop.y);
      const landed = Math.hypot(drop.x, drop.y) <= radius + surface(theta);
      if (landed || drop.age >= 1) {
        if (landed && drop.size > 2 && drop.age > 0.09) {
          ripples.push({ angle: theta, age: 0, amplitude: drop.size * 0.82 });
        }
        drops.splice(i, 1);
      }
    }
  }

  function paint(now: number, velocity: number) {
    const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
    previous = now;
    const input = Math.tanh(velocity * radius / 1800);
    const response = input * flow < 0 ? 0.052 : Math.abs(input) > Math.abs(flow) ? 0.046 : 0.24;
    flow += (input - flow) * -Math.expm1(-dt / response);
    const energy = Math.abs(flow);
    const scale = Math.min(1, width / 540);
    const rising = energy > swell;
    swell += (energy - swell) * -Math.expm1(-dt / (rising ? 0.065 : 0.26));
    if (swell < 0.002 && energy < 0.002) swell = 0;

    // Start a new swell just upstream when the previous one has dissipated.
    if (swell < 0.07 && Math.abs(input) > 0.08 && lift < 1) {
      crestPhase = -Math.sign(input) * Math.min(arc * 0.45, 0.36);
    }
    // Carry the last spin into a gentle current, independent of the selection.
    if (energy > 0.11) currentDirection = Math.sign(flow);
    const drift = currentDirection * 44 / radius;
    const advance = dt * (flow * Math.min(1.62, width / radius * 0.91) + drift * (1 - energy));
    phase += advance;
    crestPhase += advance;
    // Once the breaking crest leaves the visible arc, feed it in from upstream.
    const extent = Math.min(Math.PI, arc + Math.min(0.55, width * 0.62 / radius));
    if (Math.abs(crestPhase) > extent) crestPhase -= Math.sign(crestPhase) * extent * 2;
    travel += Math.abs(advance);
    const desiredLift = (8 * energy + 25 * energy ** 2) * scale;
    lift += (desiredLift - lift) * -Math.expm1(-dt / (desiredLift > lift ? 0.082 : 0.29));

    updateDrops(dt);
    const strength = clamp01((energy - 0.36) / 0.64);
    // Integrate emission over time so fast flicks release a short, uneven spray.
    if (strength > 0 && lift > 4 && flow * input > 0) {
      const rate = (38 + 92 * strength) * strength * clamp01(Math.abs(input) * 2);
      sprayAmount += dt * rate;
      while (sprayAmount >= 1 && drops.length < 60) {
        emit(strength);
        sprayAmount -= 1;
      }
      sprayAmount = Math.min(1, sprayAmount);
    } else {
      sprayAmount = 0;
    }

    ctx.clearRect(-width / 2, -112, width, height);
    drawSurface();
    for (const drop of drops) {
      ctx.save();
      ctx.globalAlpha = clamp01(drop.age / 0.04) * clamp01((1 - drop.age) / 0.16);
      const stretch = 1 + Math.min(0.65, Math.hypot(drop.vx, drop.vy) / 720);
      ctx.translate(drop.x, radius + drop.y);
      ctx.rotate(Math.atan2(drop.vy, drop.vx));
      ctx.scale(stretch, 1 / Math.sqrt(stretch));
      bead(0, 0, drop.size);
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = "rgba(30,55,65,.32)";
    ctx.shadowOffsetY = 2;
    ctx.shadowBlur = 5;
    ctx.scale(1 + 0.36 * energy, 1 - 0.14 * energy);
    bead(0, 0, 8.5, true);
    ctx.restore();
    return swell > 0 || lift > 0.04 || drops.length > 0 || ripples.length > 0;
  }

  return { resize, paint };
}
