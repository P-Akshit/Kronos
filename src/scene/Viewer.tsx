import { useEffect, useRef, useState } from "react";
import * as T from "three";
import type { Watch, Strap } from "../model/catalog";
import { movementParts, type Mode } from "../model/parts";
import { housing } from "./watch";
import { mechanism } from "./movement";
import { band } from "./straps";
import { group, release } from "./shapes";
import {
  face,
  display,
  digits,
  bezel,
  fabric,
  metal,
  rect,
  circle,
  tau,
} from "./art";

export interface Settings {
  watch: Watch;
  strap: Strap;
  mode: Mode;
  removed: string[];
  selected: string;
  running: boolean;
  speed: number;
  pick: (id: string) => void;
}
export type Action = "plus" | "minus" | "reset" | "back" | "front" | "side";
function renderer(
  canvas: HTMLCanvasElement,
  w: Watch,
  settings: () => Settings,
) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new T.Scene();

  const ambient = new T.HemisphereLight(0xf0f3ff, 0x969198, 1.16),
    sun = new T.DirectionalLight(0xfff8ed, 1.67);
  sun.position.set(-3, 6, 5);
  scene.add(ambient, sun);
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 50);
  camera.position.z = 12;
  const root = group(scene);
  const parts: Record<string, T.Group> = {};
  for (const id of ["body", "hands", "dial", "back", "engine", "band"]) {
    const a = (parts[id] = group(root));
    a.userData.part = id;
  }
  const clock = housing(w, parts.body, parts.dial, parts.hands, parts.back);
  const animate = mechanism(w, parts.engine, parts);
  let strap = settings().strap;
  let materialBand = band(parts.band, w, strap);
  let width = 0,
    height = 0;
  let dirty = true,
    zoom = 1,
    target = 1,
    panX = 0,
    panY = 0,
    dist = 0,
    spread = 0,
    mode: Mode = settings().mode;
  const to = new T.Quaternion();
  const pose = (x: number, y: number, z: number) =>
    to.setFromEuler(new T.Euler(x, y, z, "ZXY"));
  function home() {
    if (mode === "Exploded") pose(0.42, -0.917, -0.32);
    else if (mode === "Movement") pose(0.08, -0.13, -0.09);
    else pose(0.114, -0.38, -0.298);
    target = 1;
    panX = panY = 0;
    dirty = true;
  }
  home();
  root.quaternion.copy(to);
  const clamp = (n: number) => Math.min(3.2, Math.max(0.5, n));
  const control = (cmd: Action) => {
    dirty = true;
    switch (cmd) {
      case "plus":
        target = clamp(target * 1.2);
        break;
      case "minus":
        target = clamp(target / 1.2);
        break;
      case "back":
        pose(0, Math.PI, 0);
        break;
      case "front":
        pose(0, 0, 0);
        break;
      case "side":
        pose(0, -Math.PI / 2, 0);
        break;
      case "reset":
        home();
    }
  };
  const onResize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (width && height) renderer.setSize(width, height, false);
    dirty = true;
  };
  const resize = new ResizeObserver(onResize);
  resize.observe(canvas);
  onResize();
  const touches = new Map<number, T.Vector2>();
  const ray = new T.Raycaster();
  const down = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    dist = touches.size > 1 ? 100 : 0;
  };
  const move = (e: PointerEvent) => {
    const p = touches.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    dist += Math.hypot(dx, dy);
    const other = [...touches.values()].find((x) => x !== p);
    if (other) {
      const prev = p.distanceTo(other);
      p.set(e.clientX, e.clientY);
      if (prev > 1) target = clamp((target * p.distanceTo(other)) / prev);
      panX += dx / 2;
      panY -= dy / 2;
    } else if (e.shiftKey || e.buttons === 2) {
      panX += dx;
      panY -= dy;
    } else
      to.premultiply(
        new T.Quaternion().setFromEuler(new T.Euler(dy * 0.009, dx * 0.009, 0)),
      );
    p.set(e.clientX, e.clientY);
    dirty = true;
  };
  function up(e: PointerEvent) {
    touches.delete(e.pointerId);
    if (mode === "Assembled" || dist > 4 || e.type !== "pointerup") return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) / width) * 2 - 1,
        1 - (2 * (e.clientY - r.top)) / height,
      ),
      camera,
    );
    const hits = ray.intersectObject(root, true);
    for (const hit of hits) {
      let id = "",
        isVisible = true;
      for (let n: T.Object3D | null = hit.object; n; n = n.parent) {
        if (!n.visible) isVisible = false;
        if (n.userData.part && !id) id = n.userData.part;
      }
      if (!isVisible) continue;
      if (mode === "Exploded" && !(id in layers)) id = "engine";
      if (id && !(id === "engine" && mode === "Movement")) settings().pick(id);
      break;
    }
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    target = clamp(target * Math.exp(-0.0016 * e.deltaY));
    dirty = true;
  }
  const prevent = (e: Event) => e.preventDefault();
  canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("contextmenu", prevent);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  const layers: Record<string, [number, number]> = {
    hands: [0.245, 1.86],
    dial: [0.171, 0.987],
    body: [0, 0],
    band: [0, 0],
    engine: [-0.019, -0.976],
    back: [-0.269, -1.768],
  };
  let prev = performance.now(),
    time = 36508,
    elapsed = 0,
    frame = 0,
    last = "",
    lastDraw = 0;
  const local = new T.Vector3(),
    focus = new T.Vector3();
  const positions = new Map<T.Group, number>();
  for (const a of Object.values(parts)) positions.set(a, a.position.z);
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    const s = settings(),
      dt = Math.min((now - prev) / 1000, 1);
    prev = now;
    const amount = 1 - Math.exp(-dt * 13);
    if (mode !== s.mode) {
      mode = s.mode;
      home();
    }
    if (s.strap !== strap) {
      release(materialBand);
      strap = s.strap;
      materialBand = band(parts.band, w, strap);
      dirty = true;
    }
    const key = [
      s.removed.join(","),
      s.selected,
      s.running,
      s.speed,
      mode,
    ].join("-");
    if (key !== last) {
      last = key;
      dirty = true;
    }
    if (s.running) {
      time += dt * s.speed;
      elapsed += dt * s.speed;
    }
    if (clock(time)) dirty = true;
    if (mode !== "Assembled" && s.running && now - lastDraw > 32) {
      animate(elapsed);
      dirty = true;
    }
    if (!dirty || !height || !width) return;
    dirty = false;
    lastDraw = now;
    root.quaternion.slerp(to, amount);
    if (root.quaternion.angleTo(to) > 0.0001) dirty = true;
    const gap = mode === "Exploded" ? 1 : 0;
    spread += (gap - spread) * amount;
    zoom += (target - zoom) * amount;
    if (Math.abs(spread - gap) + Math.abs(zoom - target) > 0.0001) dirty = true;
    const inner = mode === "Movement";
    for (const [id, a] of Object.entries(parts)) {
      const layer = layers[id];
      a.visible =
        !s.removed.includes(id) &&
        (!inner || !layer || id === "engine") &&
        !(id === "hands" && w.style === "digital");
      if (
        id === "engine" &&
        mode === "Assembled" &&
        !s.removed.includes("dial") &&
        !s.removed.includes("back") &&
        !s.removed.includes("body") &&
        spread < 0.005
      )
        a.visible = false;
      if (layer) a.position.z = layer[0] + (layer[1] - layer[0]) * spread;
      else {
        const lift =
          (positions.get(a) ?? 0) + (inner && id === s.selected ? 0.203 : 0);
        a.position.z += (lift - a.position.z) * amount;
        if (Math.abs(lift - a.position.z) > 0.0001) dirty = true;
      }
    }
    const small = width < 560;
    const frameSize = inner
      ? Math.max(small ? 2.58 : 2.34, ((small ? 2.32 : 2.04) * height) / width)
      : Math.max(small ? 4.96 : 4.58, ((small ? 3.31 : 3.26) * height) / width);
    const visible =
      frameSize + spread * Math.max(0.34, (1.75 * height) / width);
    local.set(0, 0, inner || mode === "Exploded" ? 0 : -0.44);
    if (s.selected && parts[s.selected]) {
      local
        .copy(parts[s.selected].position)
        .multiplyScalar(inner ? 0.65 : 0.51);
      if (inner) local.z -= 0.019;
    }
    focus.lerp(local, amount);
    if (focus.distanceTo(local) > 0.0005) dirty = true;
    root.position.copy(focus).applyQuaternion(root.quaternion).negate();
    camera.zoom = zoom * (s.selected ? (inner ? 1.32 : 1.12) : 1);
    const ratio = visible / height;
    root.position.x += (panX * ratio) / camera.zoom;
    root.position.y += ((panY + (small ? 2 : -4)) * ratio) / camera.zoom;
    camera.left = (-width / 2) * ratio;
    camera.right = -camera.left;
    camera.top = visible / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(loop);
  return {
    control,
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("contextmenu", prevent);
      release(root);
      renderer.resetState();
      renderer.dispose();
    },
  };
}
function fallback(
  canvas: HTMLCanvasElement,
  w: Watch,
  settings: () => Settings,
) {
  const ctx = canvas.getContext("2d")!,
    isRect = ["tank", "digital"].includes(w.style);
  const dial = isRect ? display(w) : face(w),
    rim = bezel(w);
  let zoom = 1,
    strap = settings().strap,
    material = fabric(strap),
    time = 36508,
    previous = performance.now();
  function draw() {
    const s = settings();
    const now = performance.now();
    if (s.running) time += Math.min((now - previous) / 1000, 1) * s.speed;
    previous = now;
    if (s.strap !== strap) {
      strap = s.strap;
      material = fabric(strap);
    }
    canvas.width = canvas.clientWidth * 2;
    canvas.height = canvas.clientHeight * 2;
    const d = Math.min(canvas.width / 2.85, canvas.height / 4.9) * zoom;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(d, d);
    ctx.rotate(0.17);
    if (s.mode === "Movement") {
      circle(ctx, 1, metal(ctx));
      circle(ctx, 0.927, "#46484c");
      const names = [
        "cell",
        "crystal",
        "chip",
        "coil",
        "driver",
        "contacts",
        "train",
        "balance",
        "barrel",
        "escape",
        "rotor",
      ];
      let n = 0;
      for (const id of names)
        if (movementParts(w).some((p) => p.id === id)) {
          const angle = (n++ * tau) / 5,
            x = 0.55 * Math.sin(angle),
            y = -0.55 * Math.cos(angle);
          if (s.removed.includes(id)) continue;
          circle(
            ctx,
            0.274,
            id === s.selected ? "orange" : metal(ctx, true),
            x,
            y,
          );
          circle(ctx, 0.201, "#2c3036", x, y);
          ctx.fillStyle = "white";
          ctx.font = ".079px Arial";
          ctx.textAlign = "center";
          ctx.fillText(id, x, y);
        }
      return;
    }
    if (!s.removed.includes("band"))
      for (let i = -2; i <= 1; i++) ctx.drawImage(material, -0.5, i, 1, 1);
    const x = s.mode === "Exploded" ? 0.35 : 0;
    if (!s.removed.includes("body"))
      rect(
        ctx,
        -x,
        0,
        2,
        2,
        isRect ? 0.145 : 1,
        metal(ctx, w.finish === "gold"),
      );
    ctx.translate(x, 0);
    if (!s.removed.includes("dial")) {
      if (isRect) {
        ctx.drawImage(dial, -0.954, -0.763, 1.908, 1.526);
        if (w.style === "digital") {
          ctx.save();
          ctx.scale(0.954, 0.954);
          digits(ctx, time);
          ctx.restore();
        }
      } else {
        if (w.bezel) ctx.drawImage(rim, -0.965, -0.965, 1.93, 1.93);
        ctx.save();
        const r = w.bezel ? 0.754 : 0.877;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, tau);
        ctx.clip();
        ctx.drawImage(dial, -r, -r, r * 2, r * 2);
        ctx.restore();
      }
    }
    if (w.style !== "digital" && !s.removed.includes("hands")) {
      ctx.translate(x, 0);
      for (const i of w.noSeconds || w.style === "chrono"
        ? [43200, 3600]
        : [43200, 3600, 60]) {
        ctx.save();
        ctx.rotate((time * tau) / i);
        const l = i > 3600 ? 0.424 : 0.69;
        rect(
          ctx,
          0,
          -l / 2,
          i === 60 ? 0.011 : 0.057,
          l,
          0.01,
          i === 60 ? "red" : "#a4a4a4",
        );
        ctx.restore();
      }
    }
  }
  draw();
  const interval = setInterval(draw, 250);
  return {
    control(cmd: Action) {
      zoom = cmd === "plus" ? zoom * 1.16 : cmd === "minus" ? zoom / 1.16 : 1;
      draw();
    },
    dispose() {
      clearInterval(interval);
    },
  };
}
export function Viewer({
  action,
  ...s
}: Settings & { action: React.RefObject<((cmd: Action) => void) | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    state = useRef(s);
  state.current = s;
  const [basic, setBasic] = useState(false);
  useEffect(() => {
    const c = canvas.current!;
    const view = renderer(c, s.watch, () => state.current);
    setBasic(!view);
    const instance = view ?? fallback(c, s.watch, () => state.current);
    action.current = instance.control;
    return () => {
      action.current = null;
      instance.dispose();
    };
  }, [s.watch, action]);
  return (
    <>
      <canvas
        ref={canvas}
        className="interactive"
        aria-label={s.watch.brand + " " + s.watch.name + " interactive watch"}
      />
      {basic && (
        <small className="notice">2D preview · Enable WebGL 2 for 3D</small>
      )}
    </>
  );
}
