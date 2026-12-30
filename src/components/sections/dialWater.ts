const circle = 2 * Math.PI;
const clamp01 = (x: number) => Math.max(0, Math.min(x, 1));

const reflections = Array.from({ length: 64 }, (_, index) => {
  const light = index / 63;
  const red = Math.round(52 + 203 * light);
  const green = Math.round(104 + 151 * light);
  const blue = Math.round(126 + 129 * light);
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
  let depths = new Float32Array(0);
  let sprayLimit = 0;
  let depthLimit = 0;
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

  function resize(viewWidth: number, viewHeight: number, wheelRadius: number, clearance: number) {
    const scale = Math.min(window.innerWidth < 400 ? 1.75 : 2, window.devicePixelRatio || 1);
    width = Math.min(2 * wheelRadius + 224, viewWidth);
    height = Math.min(wheelRadius, viewHeight) + 112;
    radius = Math.max(1, wheelRadius);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, width * scale / 2, 112 * scale);

    const bottom = height - 112;
    const verticalLimit = Math.acos(Math.max(-1, 1 - (bottom + 12) / radius));
    const horizontalLimit = Math.asin(Math.min(1, (width / 2 + 12) / radius));
    arc = Math.min(horizontalLimit, verticalLimit);
    samples = Math.ceil(2 * radius * arc / 2.5);
    depths = new Float32Array(samples + 1);
    // Leave a margin for antialiasing between the spray and the label line box.
    sprayLimit = clearance - 3;
    depthLimit = sprayLimit * 0.58;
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
    const reflectedWake = Math.sin(9 * theta + phase * 4 - 0.65 * wave);
    const rolling = 7.4 + 1.05 * reflectedWake + 2.9 * wave + 1.25 * chop + 0.44 * capillary;

    let depth = 1.3 + (0.48 + 0.52 * swell) * rolling;
    // Skip the breaking wave calculations when only the ambient current is visible.
    if (lift > 0.001) {
      // The crest steepens on the leading side and fans out behind the flow.
      const along = distance(theta - crestPhase);
      const front = Math.tanh(flow * 4) * Math.tanh(along / 52);
      const spread = Math.min(168, width * 0.15) * (1 - 0.35 * front);
      // A slower secondary wave trails the crest and catches light in its trough.
      const trail = along + Math.tanh(flow * 4) * Math.min(108, width * 0.18);
      const wake = Math.exp(-((trail / (spread * 0.72)) ** 2));
      const crest = Math.exp(-((along / (spread * 0.76)) ** 2));
      const breaking = Math.max(0, Math.abs(flow) - 0.42);
      const turbulence = 0.062 * capillary + 0.105 * breaking * Math.sin(71 * local + travel * 4);
      depth += lift * (crest * (1 + turbulence) + 0.38 * wake * (0.8 + 0.2 * chop));
    }
    for (const ripple of ripples) {
      const offset = Math.abs(distance(theta - ripple.angle)) - ripple.age * 145;
      if (Math.abs(offset) < 32) {
        depth += ripple.amplitude * Math.exp(-offset * offset / 110) *
          Math.cos(offset * 0.28) * (1 - ripple.age / 0.36) ** 2;
      }
    }
    // Compress tall crests progressively so the sheet never flattens against a hard clip.
    const knee = depthLimit * 0.6;
    return depth < knee ? Math.max(0.6, depth)
      : knee + (depthLimit - knee) * Math.tanh((depth - knee) / (depthLimit - knee));
  }

  function drawSurface() {
    // Sample the free surface once. The local normal bends a broad sky reflection
    // and a narrower glint in opposite directions as a wave passes.
    const step = 2 * arc / samples;
    for (let i = 0; i <= samples; i++) depths[i] = surface(i * step - arc);
    const sky = ctx.createConicGradient(-Math.PI, 0, radius);
    const reflected = ctx.createConicGradient(-Math.PI, 0, radius);
    const stride = Math.max(1, Math.floor(samples / 120));
    for (let i = 0; i <= samples; i += stride) {
      const theta = step * i - arc;
      const a = Math.max(0, i - 2);
      const b = Math.min(samples, i + 2);
      const slope = (depths[b]! - depths[a]!) / ((b - a) * radius * step);
      const tilt = Math.atan(slope);
      // Bend the sky reflection through the moving air/water interface.
      const transmission = Math.asin(Math.sin(tilt) / 1.333);
      const normal = theta - tilt - (tilt - transmission) * 1.4;
      const incidence = normal * 2 + 0.55;
      const ripple = 0.14 * Math.sin(13 * theta - phase * 9 + travel);
      const light = Math.cos(incidence + ripple);
      const glint = Math.exp(-30 * (light - 0.54) ** 2);
      const stop = clamp01((theta + Math.PI / 2) / circle);
      sky.addColorStop(stop, reflections[Math.round(63 * clamp01(0.45 + 0.27 * light + 0.5 * glint - 0.52 * slope))]!);
      reflected.addColorStop(stop, reflections[Math.round(63 * clamp01(0.48 - 0.26 * light + 0.7 * slope))]!);
    }
    const outline = new Path2D();
    const lip = new Path2D();
    const sheet = new Path2D();
    const caustic = new Path2D();
    const shade = new Path2D();
    const base = new Path2D();
    const highlight = new Path2D();
    const refracted = new Path2D();
    for (let i = 0; i <= samples; i++) {
      const theta = arc * (2 * i / samples - 1);
      const x = Math.sin(theta);
      const y = -Math.cos(theta);
      const depth = depths[i]!;
      const local = theta - phase * 0.62;
      const shimmer = Math.sin(18 * local + 1.5 * Math.sin(9 * theta + travel * 2));
      const reflection = Math.sin(42 * local + shimmer * 2.4);
      const crest = radius + depth;
      const ridge = crest - Math.min(1.4, depth * 0.25);
      const face = radius + depth * (0.71 + 0.1 * shimmer);
      const light = radius + depth * (0.51 + 0.1 * shimmer + 0.045 * reflection);
      const shadow = radius + depth * (0.22 + 0.06 * reflection);
      const inner = radius - 2.3 - swell * (2.6 + 1.9 * shimmer);
      // Compress the reflected band on the steep side of each moving crest.
      const slope = (depth - (depths[i-1] ?? depth)) / (step * radius);
      const band = radius + depth * (0.34 + 0.12 * Math.tanh(slope * 3) + 0.06 * reflection);
      if (depth > 6 && shimmer > -0.35) refracted.lineTo(band*x,radius+band*y);
      else refracted.moveTo(band*x,radius+band*y);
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
    const intensity = 0.76 + 0.2 * swell;
    const fill = (path: Path2D, color: string | CanvasGradient, opacity: number) => {
      path.arc(0, radius, radius - 7, arc - Math.PI / 2, -arc - Math.PI / 2, true);
      path.closePath();
      ctx.globalAlpha = opacity * intensity;
      ctx.fillStyle = color;
      ctx.fill(path);
    };
    fill(outline, reflected, 0.96);
    fill(lip, "#f7fcff", 0.88);
    fill(sheet, sky, 0.88);
    fill(caustic, "#ffffff", 0.5);
    fill(shade, reflected, 0.74 + 0.21 * swell);
    fill(base, "#e5f5f8", 0.72);
    ctx.globalAlpha = intensity;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.9;
    ctx.stroke(highlight);
    ctx.globalAlpha = 0.24 + 0.62 * swell;
    ctx.lineWidth = 0.8 + swell * 0.65;
    ctx.stroke(refracted);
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
    gloss.addColorStop(0.56, chrome ? "#8698a4" : "#97c9db");
    gloss.addColorStop(0.76, chrome ? "#344650" : "#32657c");
    gloss.addColorStop(0.94, chrome ? "#d3eaf3" : "#86b3c4");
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
    const scatter = (Math.random() + Math.random() - 1) * Math.min(0.44, 110 / radius);
    const theta = crestPhase + Math.sign(flow) * (0.05 + scatter);
    const x = Math.sin(theta);
    const y = -Math.cos(theta);
    const offset = radius + surface(theta) + 1.4;
    const mass = Math.random() ** (width < 768 ? 1.12 : 1.45);
    const tangent = Math.sign(flow) * (75 + strength * (106 + 90 * Math.random() - 65 * mass));
    const outward = Math.sqrt(sprayLimit / 31) * (95 + strength * (46 + Math.random() * 96 - 35 * mass));
    const size = 1.2 + mass * (1.25 + strength * 1.65) + (width < 768 ? 0.75 * strength : 0);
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
      // Let the spray hang briefly above the smaller mobile arc. The radial cap still protects labels.
      const tension = width < 768 ? 950 : 1150;
      const ax = -tension * drop.x / distanceToCenter;
      const ay = 385 - tension * drop.y / distanceToCenter;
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
    const input = Math.tanh(velocity * Math.max(radius, 640) / 1420);
    const response = input * flow < 0 ? 0.045 : Math.abs(input) > Math.abs(flow) ? 0.055 : 0.3;
    flow += (input - flow) * -Math.expm1(-dt / response);
    const energy = Math.abs(flow);
    const rising = energy > swell;
    swell += (energy - swell) * -Math.expm1(-dt / (rising ? 0.065 : 0.26));
    if (swell < 0.002 && energy < 0.002) swell = 0;

    // Start a new swell just upstream when the previous one has dissipated.
    if (swell < 0.07 && Math.abs(input) > 0.08 && lift < 1) {
      crestPhase = -Math.sign(input) * Math.min(arc * 0.45, 0.36);
    }
    // Carry the last spin into a gentle current, independent of the selection.
    if (energy > 0.11) currentDirection = Math.sign(flow);
    const drift = currentDirection * Math.min(0.14, 44 / radius);
    const advance = dt * (flow * Math.min(1.62, width / radius * 0.91) + drift * (1 - energy));
    phase += advance;
    crestPhase += advance;
    // Once the breaking crest leaves the visible arc, feed it in from upstream.
    const extent = Math.min(Math.PI, arc + Math.min(0.55, width * 0.62 / radius));
    if (Math.abs(crestPhase) > extent) crestPhase -= Math.sign(crestPhase) * extent * 2;
    travel += Math.abs(advance);
    const desiredLift = 5 * energy + 13 * energy ** 2;
    lift += (desiredLift - lift) * -Math.expm1(-dt / (desiredLift > lift ? 0.052 : 0.35));

    updateDrops(dt);
    // A short flick can finish before the slower body of water catches up.
    const impact = Math.max(energy, Math.abs(input) * 0.78);
    const strength = clamp01((impact - 0.24) / 0.76);
    // Integrate emission over time so fast flicks release a short, uneven spray.
    // Let the breaking wave shed droplets as it coasts, even after the dial stops.
    if (strength > 0 && lift > 1.8 && flow * input >= 0) {
      const rate = (43 + 78 * strength) * strength * clamp01(lift / 4.5);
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
      const stretch = 1 + Math.min(0.65, Math.hypot(drop.vx, drop.vy) / 720);
      // Ease the outermost part of each trajectory into the space below the text.
      // Keep the ballistic position for landing and ripple calculations.
      const distance = Math.hypot(drop.x, drop.y);
      const knee = radius + depthLimit;
      const headroom = sprayLimit - depthLimit - drop.size * stretch;
      const projected = distance <= knee ? distance
        : knee + headroom * Math.tanh((distance - knee) / headroom);
      const ratio = projected / distance;
      ctx.save();
      ctx.globalAlpha = clamp01(drop.age / 0.025) * clamp01((1 - drop.age) / 0.16);
      // A narrowing neck follows the fluid until the bead separates.
      if (drop.age < 0.085 && drop.size > 1.85 && projected < knee + 4) {
        const angle = Math.atan2(drop.x, -drop.y);
        const rootAngle = angle - Math.sign(flow) * drop.age * 110 / radius;
        const root = radius + surface(rootAngle) - 1;
        const neck = Math.min(2.65, drop.size) * (1 - drop.age / 0.085);
        const ax = Math.sin(rootAngle) * root;
        const ay = -Math.cos(rootAngle) * root;
        const bx = drop.x * ratio;
        const by = drop.y * ratio;
        const len = Math.max(1,Math.hypot(bx-ax,by-ay));
        const nx = (ay-by)/len * neck;
        const ny = (bx-ax)/len * neck;
        const jet = new Path2D();
        jet.moveTo(ax-nx*1.4,radius+ay-ny*1.4);
        jet.lineTo(bx-nx*.35,radius+by-ny*.35);
        jet.lineTo(bx+nx*.35,radius+by+ny*.35);
        jet.lineTo(ax+nx*1.4,radius+ay+ny*1.4);
        jet.closePath();
        ctx.fillStyle = "rgba(102,167,190,.65)";
        ctx.fill(jet);
        ctx.strokeStyle = "rgba(249,254,255,.82)";
        ctx.lineWidth = .65;
        ctx.stroke(jet);
      }
      ctx.translate(drop.x * ratio, radius + drop.y * ratio);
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

  function setDetail(fps:number) {
    if(fps >= 45 && fps <= 54)return;
    const count = Math.ceil(2 * radius * arc / (fps<45 ? 3.6 : 2.5));
    if(count!==samples && count>0){
      samples=count;
      depths=new Float32Array(count+1);
    }
  }
  return { resize, paint, setDetail };
}
