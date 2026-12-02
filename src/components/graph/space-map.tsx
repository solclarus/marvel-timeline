import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

import { EARTH, SPACE, type WorldSpot } from "@/data/locations";
import { useI18n } from "@/lib/i18n";
import { motionMs } from "@/lib/motion";
import { cn } from "@/lib/utils";

import { ACCENT } from "./globe";

// How far apart the map's worlds spread on the plane, and how far a world
// may sit above or below it.
const SPREAD = 1.25;
const HEIGHT = 0.16;

// A small height off the plane for each world, the same every time, so
// space has depth; Earth on the plane.
function heightOf(world: WorldSpot) {
  if (world.key === EARTH) return 0;
  let hash = 0;
  for (const char of world.key) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return ((((hash % 1000) + 1000) % 1000) / 1000 - 0.5) * 2 * HEIGHT;
}

// A world's place in the scene: the map's x across the plane, its y into
// it, and its height up from it.
const placeOf = (world: WorldSpot) =>
  new Vector3(world.x * SPREAD, heightOf(world), world.y * SPREAD);

// A world as a hologram sphere: a rim of light, the rest nearly clear.
function sphereMaterial() {
  return new ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform float strength;
      uniform float time;
      uniform float phase;
      varying vec3 vNormal;
      void main() {
        float rim = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
        // A gentle pulse, each world in its own time.
        float pulse = 0.78 + 0.22 * sin(time * 1.6 + phase);
        gl_FragColor = vec4(tint, (rim * 0.9 + 0.14) * strength * pulse);
      }`,
    uniforms: {
      tint: { value: ACCENT },
      strength: { value: 0.6 },
      time: { value: 0 },
      phase: { value: Math.random() * Math.PI * 2 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

// The galactic plane's faint polar grid: rings, and spokes from the middle.
function grid() {
  const [r, g, b] = ACCENT;
  const material = new LineBasicMaterial({
    color: new Color(r, g, b),
    transparent: true,
    opacity: 0.14,
  });
  const group = new Group();
  for (const radius of [0.45, 0.9, 1.35, 1.8]) {
    const points = Array.from({ length: 128 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2;
      return new Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    group.add(new LineLoop(new BufferGeometry().setFromPoints(points), material));
  }
  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return [new Vector3(0, 0, 0), new Vector3(Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8)];
  }).flat();
  group.add(new LineSegments(new BufferGeometry().setFromPoints(spokes), material));
  return group;
}

// Stars far round the scene, the same every time.
function stars() {
  const positions: number[] = [];
  for (let i = 0; i < 500; i++) {
    const r = (n: number) => {
      const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const θ = r(1) * Math.PI * 2;
    const φ = Math.acos(r(2) * 2 - 1);
    const d = 5 + r(3) * 3;
    positions.push(d * Math.sin(φ) * Math.cos(θ), d * Math.cos(φ), d * Math.sin(φ) * Math.sin(θ));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  const [r, g, b] = ACCENT;
  return new Points(
    geometry,
    new PointsMaterial({
      color: new Color(r, g, b),
      size: 0.035,
      transparent: true,
      opacity: 0.6,
    }),
  );
}

// How bright a world's sphere glows, and how large it's drawn.
function light(mesh: Mesh, strength: number, scale: number) {
  (mesh.material as ShaderMaterial).uniforms.strength.value = strength;
  mesh.scale.setScalar(scale);
}

// The worlds the works visit, Earth among them, in a 3D space: each a small
// hologram sphere where the stories place it (see SPACE) on a galactic
// plane seen from above at a slant, with a faint grid and stars, the whole
// turning slowly but while something's selected. Dragging turns it. The selected work's worlds stand out,
// named, the rest dim. Picking one calls `onPick`.
export function SpaceMap({
  size,
  marked,
  picked,
  onPick,
}: {
  size: number;
  // The selected work's worlds; while there are any, or a world is picked,
  // space holds still.
  marked: Set<string>;
  picked: string | null;
  onPick: (key: string) => void;
}) {
  const { locale } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const still = useRef(false);
  useEffect(() => {
    still.current = marked.size > 0 || picked !== null;
  }, [marked, picked]);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const scene = useRef<{
    render: () => void;
    spheres: Map<string, Mesh>;
  } | null>(null);

  // The scene, once per size.
  useEffect(() => {
    const canvas = canvasRef.current!;
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size, false);
    const camera = new PerspectiveCamera(36, 1, 0.1, 100);
    // Far enough back for the whole galaxy, however it's turned.
    camera.position.set(0, 2.4, 4.6);
    camera.lookAt(0, -0.15, 0);
    const world = new Scene();
    const galaxy = new Group();
    galaxy.add(grid());
    const spheres = new Map<string, Mesh>();
    for (const spot of SPACE) {
      const mesh = new Mesh(
        new SphereGeometry(spot.key === EARTH ? 0.032 : 0.022, 32, 24),
        sphereMaterial(),
      );
      mesh.position.copy(placeOf(spot));
      spheres.set(spot.key, mesh);
      galaxy.add(mesh);
    }
    world.add(stars(), galaxy);

    // Turns the galaxy, draws it, and moves each label over its world:
    // fainter the further back.
    const render = () => {
      galaxy.rotation.y = turn.current;
      galaxy.updateMatrixWorld();
      renderer.render(world, camera);
      for (const element of [...(labelsRef.current?.children ?? [])] as HTMLElement[]) {
        const mesh = spheres.get(element.dataset.key!);
        if (!mesh) continue;
        const point = mesh.getWorldPosition(new Vector3());
        const screen = point.clone().project(camera);
        const x = ((screen.x + 1) / 2) * size;
        const y = ((1 - screen.y) / 2) * size;
        element.style.transform = `translate(${x}px, ${y}px)`;
        // Nearer the camera, the larger z on the plane after turning.
        const depth = Math.max(0, Math.min(1, (point.z + SPREAD * 1.2) / (SPREAD * 2.4)));
        element.style.setProperty("--depth", String(0.45 + depth * 0.55));
        element.style.zIndex = String(Math.round(depth * 100));
      }
    };
    scene.current = { render, spheres };
    render();

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!drag.current && !still.current) turn.current += (now - last) * 0.00006;
      for (const mesh of spheres.values()) {
        (mesh.material as ShaderMaterial).uniforms.time.value = now / 1000;
      }
      last = now;
      render();
      frame = requestAnimationFrame(tick);
    };
    // Turning always, but when motion is reduced.
    if (motionMs(1) > 0) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      scene.current = null;
      world.traverse((object) => {
        const thing = object as Mesh;
        thing.geometry?.dispose();
        (thing.material as ShaderMaterial | undefined)?.dispose();
      });
      renderer.dispose();
    };
  }, [size]);

  // The selected work's worlds bright, the rest dim.
  useEffect(() => {
    const current = scene.current;
    if (!current) return;
    for (const [key, mesh] of current.spheres) {
      const on = marked.has(key) || key === picked;
      light(mesh, on ? 1.4 : marked.size > 0 ? 0.3 : 0.75, on ? 1.4 : 1);
    }
    current.render();
  }, [marked, picked, size]);

  return (
    <div
      className="relative cursor-grab touch-none text-marquee select-none active:cursor-grabbing"
      style={{ width: size, height: size }}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, from: turn.current };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start) return;
        turn.current = start.from + ((event.clientX - start.x) / size) * Math.PI;
        scene.current?.render();
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <canvas ref={canvasRef} aria-hidden style={{ width: size, height: size }} />
      <div ref={labelsRef} className="pointer-events-none absolute inset-0">
        {SPACE.map((world) => {
          const on = marked.has(world.key) || world.key === picked;
          const dim = marked.size > 0 && !on;
          const name = locale === "ja" ? world.nameJa : world.name;
          return (
            <button
              key={world.key}
              type="button"
              data-key={world.key}
              onClick={() => onPick(world.key)}
              aria-label={name}
              aria-pressed={world.key === picked}
              className={cn(
                "pointer-events-auto absolute top-0 left-0 -mt-3.5 -ml-3.5 flex size-7 items-center justify-center rounded-full opacity-(--depth) focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none",
                dim && "opacity-[calc(var(--depth)*0.5)]",
              )}
            >
              <span
                className={cn(
                  "absolute top-full mt-0.5 text-[10.5px] tracking-wide whitespace-nowrap",
                  on ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
