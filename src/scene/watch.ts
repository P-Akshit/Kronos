import * as T from "three";
import type { Watch } from "../model/catalog";
import { face, bezel, display, digits, surface, isLight, tau } from "./art";
import {
  box,
  disc,
  group,
  material,
  flat,
  mesh,
  poly,
  ring,
  decal,
  radial,
  type Mat,
  type Obj,
} from "./shapes";

function crown(parent: Obj, m: Mat, y: number, x: number, s = 1) {
  const a = group(parent, x, y, 0);
  a.rotation.y = Math.PI / 2;
  a.scale.setScalar(s);
  disc(a, m, 0.144, 0.143);
  ring(a, m, 0.124, 0.16, 0.063, 0.033);
  disc(a, m, 0.118, 0.024, 0.087);
  radial(a, 34, (v) => box(v, m, 0.018, 0.031, 0.124, 0, 0.147, 0, 0.003));
}
function hand(p: Obj, hour: boolean, w: Watch, m: Mat, lume: Mat) {
  const a = group(p, 0, 0, hour ? 0.009 : 0.032);
  const diver = w.style === "diver",
    rolex = w.brand === "Rolex" && diver;
  const reach = hour ? 0.47 : 0.69;
  const width = (hour ? 0.048 : 0.036) * (diver ? 1 : 0.68);
  const blade = [
    [0, reach],
    [-width, reach - 0.091],
    [-width, 0.049],
    [-width * 0.64, -0.041],
    [width * 0.64, -0.041],
    [width, 0.049],
    [width, reach - 0.091],
  ];
  const shadow = new T.MeshBasicMaterial({
    color: 0,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });
  poly(a, shadow, blade, -0.006, 0.003).position.x = 0.018;
  poly(a, m, blade, 0, 0.013, 0.005);
  if (diver || ["field", "pilot", "sport"].includes(w.style)) {
    const k = width * 0.68;
    poly(
      a,
      lume,
      [
        [0, reach - 0.03],
        [-k, reach - 0.094],
        [-k, 0.109],
        [k, 0.109],
        [k, reach - 0.094],
      ],
      0.015,
      0.003,
    );
    if (w.brand === "Omega")
      box(
        a,
        flat(w.dial),
        k * 1.65,
        reach - 0.264,
        0.004,
        0,
        reach / 2 - 0.027,
        0.023,
      );
  }
  if (rolex && hour) {
    const hub = group(a, 0, 0.337, 0.021);
    disc(hub, m, 0.093, 0.014);
    disc(hub, lume, 0.075, 0.008, 0.009);
    radial(hub, 3, (v) => box(v, m, 0.013, 0.084, 0.004, 0, 0.04, 0.016));
  }
  return a;
}
export function housing(
  w: Watch,
  body: Obj,
  front: Obj,
  hands: Obj,
  back: Obj,
) {
  const gold = w.finish === "gold",
    dark = w.finish === "black",
    square = w.style === "digital",
    tank = w.style === "tank";
  const steel = material(
    gold ? "#f8bf68" : dark ? "#222329" : "#d0d4d9",
    dark ? 0.1 : 0.93,
    dark ? 0.47 : 0.255,
  );
  const polished = material(
    gold ? "#ffd383" : dark ? "#292b30" : "#eff0f1",
    dark ? 0.13 : 0.99,
    dark ? 0.33 : 0.13,
  );
  const bright = material("#f3f3f4", 0.92, 0.18);
  const gasket = flat("#07090b"),
    lume = flat("#eafeff");
  const royal = w.style === "royal",
    cushion = w.style === "nautilus",
    diver = w.style === "diver";
  const hasBezel = !!w.bezel || diver;
  const radius = hasBezel ? 0.772 : royal ? 0.814 : 0.861;
  let screen: ReturnType<typeof surface> | undefined,
    screenMat: T.MeshBasicMaterial | undefined;
  let displayCanvas: HTMLCanvasElement | undefined;
  if (square || tank) {
    const scale = w.name.includes("G-Shock") ? 1.13 : 1;
    if (square) {
      for (const target of [body, front, back]) target.scale.setScalar(scale);
      box(body, steel, 2.12, 1.926, 0.429, 0, 0, -0.045, 0.164);
      for (const s of [-1, 1]) {
        box(body, steel, 1.448, 0.291, 0.31, 0, s * 0.907, -0.077, 0.095);
        for (let i = -1; i <= 1; i++)
          box(
            body,
            polished,
            0.37,
            0.089,
            0.088,
            i * 0.399,
            s * 0.986,
            0.02,
            0.032,
          );
        for (const y of [-1, 1])
          if (!(s === 1 && y === 1))
            crown(body, bright, y * 0.498, s * 1.046, 0.72);
      }
      box(front, polished, 2.068, 1.783, 0.149, 0, 0, 0, 0.073);
      box(front, gasket, 1.971, 1.68, 0.067, 0, 0, 0.052, 0.033);
      box(back, bright, 1.85, 1.735, 0.109, 0, 0, 0, 0.053);
      for (const sign of [-1, 1])
        for (const y of [-1, 1])
          disc(back, steel, 0.067, 0.035, -0.058, sign * 0.811, y * 0.756);
      screen = surface(1280, 2, 1024);
      screenMat = decal(screen.canvas);
      displayCanvas = display(w);
      mesh(front, new T.PlaneGeometry(1.95, 1.56), screenMat, 0, 0, 0.089);
    } else {
      box(body, steel, 1.59, 2.133, 0.29, 0, 0, 0, 0.13);
      for (const s of [-1, 1])
        box(body, polished, 0.219, 2.41, 0.36, s * 0.684, 0, 0.05, 0.072);
      const c = display(w);
      mesh(front, new T.PlaneGeometry(1.15, 1.805), decal(c), 0, 0, 0.038);
      crown(body, polished, 0, 0.831, 0.82);
      box(back, steel, 1.277, 1.88, 0.065);
    }
  } else {
    const sides = royal ? 8 : 144;
    const casing = group(body);
    if (royal) casing.rotation.z = Math.PI / 8;
    ring(casing, steel, 0.814, 0.954, -0.012, 0.341, sides, 0.047);
    ring(casing, polished, 0.872, 0.958, 0.122, 0.046, sides, 0.019);
    ring(casing, polished, 0.815, 0.915, -0.167, 0.092, sides, 0.021);
    for (const sign of [-1, 1])
      for (const y of [-1, 1]) {
        const lug = group(body);
        lug.scale.set(sign, y, 1);
        const g = poly(
          lug,
          steel,
          [
            [0.495, 0.59],
            [0.827, 0.419],
            [0.758, 0.627],
            [0.678, 1.124],
            [0.512, 1.133],
          ],
          -0.17,
          0.257,
          0.023,
        );
        const v = g.geometry.attributes.position;
        for (let i = 0; i < v.count; i++)
          v.setZ(
            i,
            v.getZ(i) -
              Math.pow(Math.max(0, v.getY(i) - 0.62), 2) * 0.49 +
              0.05,
          );
        g.geometry.computeVertexNormals();
        if (diver || royal)
          box(body, steel, 0.191, 0.126, 0.232, 0.93, y * 0.198, -0.008, 0.053);
      }
    if (cushion)
      for (const s of [-1, 1])
        box(body, steel, 0.4, 0.68, 0.351, s * 0.892, 0, 0, 0.11);
    const cr = group(body);
    if (w.brand === "Seiko" && diver) cr.rotation.z = -Math.PI / 6;
    crown(cr, polished, 0, cushion ? 1.12 : 1.034);
    if (diver && w.brand === "Omega") {
      const valve = group(body);
      valve.rotation.z = Math.PI * 0.854;
      crown(valve, polished, 0, 1.03, 0.79);
    }
    if (w.style === "chrono")
      for (const y of [-1, 1]) {
        const b = group(body);
        b.rotation.z = 0.438 * y;
        crown(b, steel, 0, 1.026, 0.73);
      }
    disc(body, steel, 0.847, 0.038, -0.188);
    disc(back, steel, 0.84, 0.113);
    ring(back, polished, 0.724, 0.84, -0.054, 0.053);
    disc(back, steel, 0.738, 0.037, -0.075);
    ring(back, polished, 0.618, 0.661, -0.092, 0.016);
    radial(back, 72, (v) =>
      box(v, steel, 0.039, 0.052, 0.052, 0, 0.799, -0.048, 0.005),
    );
    const mount = group(front);
    if (royal) mount.rotation.z = Math.PI / 8;
    if (hasBezel) {
      ring(front, gasket, 0.831, 0.965, -0.056, 0.051);
      ring(front, polished, 0.798, 0.985, 0.008, 0.106, 184, 0.014);
      radial(front, 112, (v) =>
        box(v, steel, 0.036, 0.045, 0.087, 0, 0.978, 0.004, 0.007),
      );
      ring(front, polished, 0.937, 0.984, 0.054, 0.029);
      mesh(
        front,
        new T.RingGeometry(radius + 0.02, 0.962, 192),
        decal(bezel(w)),
        0,
        0,
        0.071,
      );
      ring(front, polished, radius + 0.001, radius + 0.026, 0.067, 0.032);
    } else {
      if (!royal && !cushion)
        ring(mount, polished, 0.837, 0.967, -0.006, 0.121, sides, 0.039);
      if (cushion || royal) {
        // A round inner aperture inside a rounded porthole or an eight-sided bezel.
        const outline = new T.Shape();
        const points = royal ? 8 : 96;
        for (let i = 0; i < points; i++) {
          const t = ((i + 0.5) * tau) / points,
            sn = Math.sin(t),
            cs = Math.cos(t);
          const x = royal
            ? cs * 1.032
            : Math.sign(cs) * Math.abs(cs) ** 0.72 * 0.968;
          const y = royal
            ? sn * 1.032
            : Math.sign(sn) * Math.abs(sn) ** 0.72 * 0.962;
          if (i === 0) outline.moveTo(x, y);
          else outline.lineTo(x, y);
        }
        outline.closePath();
        const hole = new T.Path();
        hole.absarc(0, 0, radius + 0.037, 0, tau, true);
        outline.holes.push(hole);
        mesh(
          front,
          new T.ExtrudeGeometry(outline, {
            depth: 0.075,
            bevelSize: 0.027,
            bevelThickness: 0.027,
            bevelSegments: 4,
            curveSegments: 72,
          }),
          steel,
          0,
          0,
          -0.043,
        );
      }
      if (royal) {
        radial(front, 8, (v) => {
          disc(v, gasket, 0.044, 0.021, 0.056, 0, 0.906, 6);
          disc(v, bright, 0.041, 0.028, 0.055, 0, 0.906, 6);
          box(v, gasket, 0.009, 0.06, 0.004, 0, 0.906, 0.071).rotation.z = 0.63;
        });
      }
      if (w.name.includes("Datejust"))
        radial(
          front,
          112,
          (v) =>
            (box(
              v,
              polished,
              0.029,
              0.104,
              0.056,
              0,
              0.908,
              0.033,
              0.009,
            ).rotation.y = 0.65),
        );
    }
    ring(front, steel, radius - 0.004, radius + 0.025, 0.002, 0.111);
    mesh(front, new T.CircleGeometry(radius, 160), decal(face(w)), 0, 0, 0.012);
    if (w.date && w.brand === "Rolex") {
      const glass = new T.MeshPhongMaterial({
        color: 0xd6eeff,
        transparent: true,
        opacity: 0.146,
        shininess: 68,
        depthWrite: false,
      });
      box(front, glass, 0.231, 0.179, 0.072, 0.566, 0, 0.144, 0.036);
      box(
        front,
        new T.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.42,
        }),
        0.164,
        0.006,
        0.004,
        0.568,
        0.073,
        0.176,
        0.002,
      );
    }
  }
  const ink = tank
    ? flat("#1b3872")
    : isLight(w.dial)
      ? material(gold ? "#68421d" : "#202327", 0.56, 0.24)
      : bright;
  const hour = hand(hands, true, w, ink, lume),
    minute = hand(hands, false, w, ink, lume);
  const red = w.brand === "Omega" || w.brand === "Timex" || w.brand === "Casio";
  const second = group(hands, 0, 0, 0.068),
    thin = flat(red ? "#e84436" : isLight(w.dial) ? "#36271a" : "#fafbfc");
  box(second, thin, 0.009, 0.893, 0.006, 0, 0.25, 0);
  if (diver) {
    disc(second, ink, 0.041, 0.008, 0, 0, 0.531);
    disc(second, lume, 0.031, 0.003, 0.005, 0, 0.531);
    disc(second, thin, 0.018, 0.007, 0, 0, -0.18);
  }
  if (w.name.includes("GMT")) {
    const gmt = group(hands);
    gmt.rotation.z = 2.1;
    box(gmt, flat("#e13c2d"), 0.019, 0.656, 0.008, 0, 0.325, 0);
    poly(
      gmt,
      lume,
      [
        [-0.047, 0.57],
        [0.047, 0.57],
        [0, 0.71],
      ],
      0.009,
      0.007,
    );
  }
  disc(hands, ink, 0.041, 0.04, 0.071);
  disc(hands, thin, 0.017, 0.012, 0.094);
  second.visible = !w.noSeconds && w.style !== "chrono";
  hands.visible = !square;
  if (!hasBezel) hands.scale.setScalar(tank ? 0.8 : royal ? 1.055 : 1.112);
  let prev = -1;
  return (time: number) => {
    const hz = w.hz ?? (["Automatic", "Manual"].includes(w.drive) ? 8 : 1);
    const tick = Math.floor(time * hz);
    if (tick === prev) return false;
    prev = tick;
    hour.rotation.z = (-tau * time) / 43200;
    minute.rotation.z = (-tau * time) / 3600;
    second.rotation.z = (-tau * tick) / hz / 60;
    if (screen && screenMat && displayCanvas) {
      screen.drawImage(displayCanvas, -1, -0.8, 2, 1.6);
      digits(screen, time);
      screenMat.map!.needsUpdate = true;
    }
    return true;
  };
}
