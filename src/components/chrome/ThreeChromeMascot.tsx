"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ThreeChromeMascotProps {
  size?: number;
  className?: string;
  showFace?: boolean;
  /** Normalized cursor gaze -1..1 */
  gazeX?: number;
  gazeY?: number;
  blink?: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  float waveField(vec3 p, float t) {
    float w = 0.0;
    w += sin(p.x * 2.4 + t * 0.85) * cos(p.y * 2.1 - t * 0.65) * 0.042;
    w += sin(p.z * 2.9 - t * 0.72 + p.x * 1.3) * 0.03;
    w += cos(p.y * 3.4 + t * 0.55 + p.z * 1.6) * 0.018;
    return w;
  }

  void main() {
    float disp = waveField(position, uTime);
    vec3 displaced = position + normal * disp;

    float eps = 0.025;
    vec3 t1 = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 t2 = normalize(cross(normal, t1));
    float d1 = waveField(position + t1 * eps, uTime);
    float d2 = waveField(position + t2 * eps, uTime);
    vec3 perturbed = normalize(normal - t1 * ((d1 - disp) / eps) * 0.85 - t2 * ((d2 - disp) / eps) * 0.85);

    vNormal = normalize(normalMatrix * perturbed);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vWorldPos = mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  // High-key studio white/silver chrome with crisp dark diagonal ribbon & softbox highlights
  float studioChrome(vec3 r, float t) {
    float diag = sin((r.x * 0.75 + r.y * 0.85) * 4.2 + sin(r.z * 2.5 + t * 0.45) * 0.9);
    float val = 0.74 + 0.22 * diag;

    // Crisp studio softboxes (top-left & right)
    float box1 = smoothstep(0.45, 0.92, dot(r, normalize(vec3(-0.45, 0.78, 0.45))));
    float box2 = smoothstep(0.55, 0.94, dot(r, normalize(vec3(0.72, 0.15, 0.65))));
    // Signature dark liquid-chrome diagonal streak
    float darkRibbon = smoothstep(0.58, 0.94, sin(r.y * 3.8 + r.x * 2.6 - t * 0.35));

    val = mix(val, 0.28, darkRibbon * 0.62);
    val = mix(val, 1.0, box1 * 0.92);
    val = mix(val, 0.98, box2 * 0.7);
    return clamp(val, 0.18, 1.0);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vWorldPos);
    vec3 R = reflect(-V, N);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Chromatic dispersion along curved edges (cyan / amber / violet)
    float shift = 0.025 + fresnel * 0.12;
    vec3 rDir = normalize(R + vec3(shift, -shift * 0.4, 0.0));
    vec3 gDir = R;
    vec3 bDir = normalize(R + vec3(-shift, shift * 0.4, 0.0));

    float cr = studioChrome(rDir, uTime);
    float cg = studioChrome(gDir, uTime);
    float cb = studioChrome(bDir, uTime);

    vec3 chrome = vec3(cr, cg, cb);

    // Subtle iridescent rim tint
    vec3 prism = mix(vec3(0.84, 0.94, 1.0), vec3(1.0, 0.91, 0.82), 0.5 + 0.5 * sin(R.x * 3.5 + uTime * 0.4));
    chrome = mix(chrome, prism * (0.85 + 0.18 * cg), fresnel * 0.52);

    // Crisp bright studio rim
    chrome += vec3(0.95) * pow(fresnel, 3.8) * 0.32;

    gl_FragColor = vec4(chrome, 1.0);
  }
`;

/**
 * Three.js WebGL liquid-chrome mascot with vertex displacement, studio chrome
 * reflections, chromatic rim dispersion, and 3D cursor-tracking eyes.
 */
export function ThreeChromeMascot({
  size = 64,
  className = "",
  showFace = true,
  gazeX = 0,
  gazeY = 0,
  blink = false,
}: ThreeChromeMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ gazeX, gazeY, blink });

  useEffect(() => {
    stateRef.current = { gazeX, gazeY, blink };
  }, [gazeX, gazeY, blink]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.z = 3.95;

    const root = new THREE.Group();
    scene.add(root);

    const sphereGeo = new THREE.SphereGeometry(1, 72, 72);
    const chromeUniforms = { uTime: { value: 0 } };
    const chromeMat = new THREE.ShaderMaterial({
      uniforms: chromeUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, chromeMat);
    root.add(sphereMesh);

    const faceGroup = new THREE.Group();
    const eyeGroupL = new THREE.Group();
    const eyeGroupR = new THREE.Group();
    const disposables: { dispose: () => void }[] = [sphereGeo, chromeMat];

    if (showFace) {
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0b0b0d });
      const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const eyeGeo = new THREE.SphereGeometry(0.135, 24, 24);
      const glintGeo = new THREE.SphereGeometry(0.044, 16, 16);
      const glintSmallGeo = new THREE.SphereGeometry(0.022, 12, 12);
      disposables.push(eyeMat, glintMat, eyeGeo, glintGeo, glintSmallGeo);

      const buildEye = (group: THREE.Group, x: number, tilt: number) => {
        group.position.set(x, -0.08, 1.015);
        group.rotation.z = tilt;

        const pupil = new THREE.Mesh(eyeGeo, eyeMat);
        pupil.scale.set(0.95, 1.32, 0.45);
        group.add(pupil);

        const glint1 = new THREE.Mesh(glintGeo, glintMat);
        glint1.position.set(-0.036, 0.072, 0.066);
        group.add(glint1);

        const glint2 = new THREE.Mesh(glintSmallGeo, glintMat);
        glint2.position.set(0.038, -0.065, 0.064);
        group.add(glint2);

        faceGroup.add(group);
      };

      buildEye(eyeGroupL, -0.25, -0.1);
      buildEye(eyeGroupR, 0.25, 0.1);

      // Tiny happy smile tucked between the bottom of the eyes
      const smileCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.095, -0.19, 1.025),
        new THREE.Vector3(0, -0.27, 1.048),
        new THREE.Vector3(0.095, -0.19, 1.025),
      );
      const smileGeo = new THREE.TubeGeometry(smileCurve, 20, 0.024, 12, false);
      const smileMesh = new THREE.Mesh(smileGeo, eyeMat);
      disposables.push(smileGeo);
      faceGroup.add(smileMesh);

      root.add(faceGroup);
    }

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReduced = mql.matches;

    let rafId = 0;
    const start = performance.now();

    const paint = () => {
      if (renderer.getContext().isContextLost()) return;
      renderer.render(scene, camera);
      if (!container.hasAttribute("data-darling-painted")) {
        container.setAttribute("data-darling-painted", "");
      }
    };
    const onLost = () => container.removeAttribute("data-darling-painted");
    const animate = (now: number) => {
      const elapsed = prefersReduced ? 0 : (now - start) * 0.001;
      chromeUniforms.uTime.value = elapsed;

      const { gazeX: gx, gazeY: gy, blink: isBlink } = stateRef.current;
      const targetRotY = prefersReduced ? 0 : gx * 0.36 + Math.sin(elapsed * 0.6) * 0.06;
      const targetRotX = prefersReduced ? 0 : gy * 0.26 + Math.cos(elapsed * 0.5) * 0.04;
      root.rotation.y += (targetRotY - root.rotation.y) * 0.1;
      root.rotation.x += (targetRotX - root.rotation.x) * 0.1;
      root.position.y = prefersReduced ? 0 : Math.sin(elapsed * 1.15) * 0.035;

      if (showFace) {
        const targetEyeScaleY = isBlink ? 0.12 : 1.0;
        eyeGroupL.scale.y += (targetEyeScaleY - eyeGroupL.scale.y) * 0.38;
        eyeGroupR.scale.y += (targetEyeScaleY - eyeGroupR.scale.y) * 0.38;
      }

      paint();
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      if (prefersReduced) {
        window.cancelAnimationFrame(rafId);
        animate(performance.now());
      } else {
        rafId = window.requestAnimationFrame(animate);
      }
    };
    mql.addEventListener("change", onMotionChange);
    // Reduced-motion mode has no continuous loop to redraw a restored WebGL context.
    const redraw = () => {
      if (prefersReduced) paint();
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);
    renderer.domElement.addEventListener("webglcontextrestored", redraw);
    window.addEventListener("pageshow", redraw);
    window.addEventListener("resize", redraw);

    rafId = window.requestAnimationFrame(animate);

    return () => {
      mql.removeEventListener("change", onMotionChange);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      onLost();
      renderer.domElement.remove();
      renderer.domElement.removeEventListener("webglcontextrestored", redraw);
      window.removeEventListener("pageshow", redraw);
      window.removeEventListener("resize", redraw);
      window.cancelAnimationFrame(rafId);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [size, showFace]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%" }}
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
