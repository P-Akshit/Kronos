import type { Watch } from "../model/catalog";
import { isElectric } from "../model/catalog";
import * as T from "three";
import {
  group,
  disc,
  ring,
  box,
  mesh,
  poly,
  material,
  flat,
  radial,
  type Obj,
  type Mat,
} from "./shapes";
import { tau } from "./art";
export function mechanism(w: Watch, base: Obj, parts: Record<string, T.Group>) {
  const plate = material("#9399a1", 0.8, 0.29),
    gold = material("#edb44b", 0.71, 0.27),
    steel = material("#b2b8c4", 0.83, 0.31),
    dark = material("#303744", 0.63, 0.31),
    ink = flat("#13181e"),
    brass = material("#ffe195", 0.78, 0.29),
    bright = material("#edecf0"),
    ruby = material("#e21263", 0.33, 0.16),
    blue = material("#213c88", 0.68, 0.23);
  const animated: ((time: number) => void)[] = [];
  const part = (id: string, x: number, y: number, z: number) => {
    const a = group(base, x, y, z);
    parts[id] = a;
    a.userData.part = id;
    return a;
  };
  function screw(p: Obj, x: number, y: number, z: number, size = 0.043) {
    disc(p, ink, size * 1.14, 0.014, z, x, y, 28);
    disc(p, bright, size, 0.019, z + 0.004, x, y, 28);
    box(p, dark, 0.008, size * 1.78, 0.004, x, y, z + 0.015).rotation.z =
      15 * x + 8 * y;
  }
  function pivot(p: Obj, x: number, y: number, z: number, r = 0.032) {
    disc(p, dark, r * 1.14, 0.022, z, x, y, 32);
    disc(p, brass, r, 0.021, z + 0.006, x, y, 32);
    disc(p, ruby, r * 0.696, 0.015, z + 0.014, x, y, 32);
    disc(p, bright, r * 0.283, 0.016, z + 0.02, x, y, 24);
  }
  function wheel(
    p: Obj,
    x: number,
    y: number,
    z: number,
    r: number,
    teeth: number,
    speed: number,
    m: Mat = gold,
    solid = false,
  ) {
    const a = group(p, x, y, z);
    ring(a, m, r * (solid ? 0.14 : 0.78), r, 0.026, 0.031, 80);
    if (!solid)
      radial(a, 5, (v) =>
        box(v, m, r * 0.124, r * 0.816, 0.024, 0, r * 0.43, 0.026, 0.003),
      );
    disc(a, m, r * 0.24, 0.041, 0.026);
    radial(a, teeth, (v) =>
      box(v, m, (Math.PI * r) / teeth, 0.027, 0.026, 0, r + 0.006, 0.026),
    );
    pivot(p, x, y, z + 0.052, Math.min(0.034, r * 0.23));
    animated.push((t) => (a.rotation.z = speed * t));
    return a;
  }
  function spring(p: Obj, r: number, turns: number, m: Mat) {
    const pts = [];
    for (let i = 0; i <= 300; i++) {
      const a = (i / 300) * tau * turns;
      pts.push(
        new T.Vector3(
          (Math.cos(a) * r * i) / 300,
          (Math.sin(a) * r * i) / 300,
          0,
        ),
      );
    }
    mesh(
      p,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 320, 0.0036, 5, false),
      m,
    );
  }
  const quartz = isElectric(w);
  disc(base, dark, 0.823, 0.061, -0.125);
  disc(
    base,
    quartz ? material("#124c47", 0.25, 0.51) : material("#91979f", 0.86, 0.38),
    0.785,
    0.046,
    -0.087,
  );
  ring(base, bright, 0.776, 0.822, -0.071, 0.051);
  radial(base, 12, (a, i) => {
    if (i % 2 === 0) screw(a, 0, 0.724, -0.055, 0.033);
    else pivot(a, 0, 0.732, -0.055, 0.018);
  });
  if (w.drive === "Unknown") return () => {};
  if (!quartz) {
    for (let i = -9; i <= 9; i++)
      for (let j = -9; j <= 9; j++)
        if (Math.hypot(i, j) < 9.25)
          disc(base, plate, 0.032, 0.009, -0.064, i * 0.069, j * 0.069, 24);
    const barrel = part("barrel", -0.325, 0.255, -0.022);
    const drum = wheel(barrel, 0, 0, 0, 0.278, 54, 0.08, gold, true);
    ring(drum, brass, 0.241, 0.27, 0.044, 0.014);
    const coil = group(drum, 0, 0, 0.049);
    spring(coil, 0.236, 10, dark);
    screw(barrel, 0, 0, 0.083);
    const train = part("train", 0, 0, 0.004);
    wheel(train, 0.121, 0.108, -0.026, 0.176, 34, -0.127, brass);
    wheel(train, 0.446, 0.201, -0.026, 0.145, 28, 0.154);
    wheel(train, 0.405, -0.098, -0.026, 0.14, 27, -0.16, brass);
    wheel(train, 0.148, -0.206, -0.026, 0.123, 24, 0.18);
    wheel(train, 0.086, 0.462, -0.044, 0.151, 29, 0.146, bright, true);
    const escape = part("escape", 0.117, -0.444, 0.003);
    wheel(escape, 0, 0, 0, 0.098, 16, -0.6, bright);
    const fork = group(escape, -0.121, 0.025, 0.056);
    box(fork, gold, 0.15, 0.023, 0.019, -0.049, 0, 0);
    for (const i of [-1, 1]) {
      box(fork, brass, 0.024, 0.077, 0.021, 0.026, i * 0.033, 0).rotation.z =
        0.37 * i;
      box(fork, ruby, 0.028, 0.03, 0.023, 0.044, i * 0.064, 0);
    }
    pivot(escape, -0.121, 0.025, 0.079, 0.023);
    const balance = part("balance", -0.317, -0.295, 0.049);
    const osc = group(balance);
    ring(osc, gold, 0.211, 0.244, 0.036, 0.028);
    radial(osc, 12, (v, i) => {
      if (i % 3 === 0) box(v, brass, 0.022, 0.227, 0.017, 0, 0.11, 0.036);
      disc(v, dark, 0.008, 0.015, 0.05, 0, 0.228, 12);
    });
    spring(osc, 0.175, 7, blue);
    pivot(balance, 0, 0, 0.071, 0.046);
    animated.push((t) => {
      const phase = Math.sin(t * (w.hz ?? 8) * Math.PI);
      osc.rotation.z = phase * 1.65;
      fork.rotation.z = phase * 0.24;
    });
    const bridge = group(base, 0, 0, 0.013);
    poly(
      bridge,
      dark,
      [
        [0.33, -0.561],
        [0.5, -0.437],
        [0.637, -0.221],
        [0.554, -0.153],
        [0.283, -0.357],
      ],
      0,
      0.033,
      0.014,
    );
    screw(bridge, 0.396, -0.417, 0.044);
    screw(bridge, 0.558, -0.271, 0.044, 0.031);
    if (w.drive === "Automatic") {
      const rotor = part("rotor", 0, 0, 0.147);
      ring(rotor, steel, 0.081, 0.142, 0, 0.045);
      disc(rotor, bright, 0.086, 0.034);
      screw(rotor, 0, 0, 0.028, 0.057);
      const arc = new T.Shape();
      arc.absarc(0, 0, 0.75, Math.PI, tau, false);
      arc.absarc(0, 0, 0.561, tau, Math.PI, true);
      arc.closePath();
      mesh(
        rotor,
        new T.ExtrudeGeometry(arc, {
          depth: 0.026,
          bevelSize: 0.005,
          bevelThickness: 0.005,
          bevelSegments: 2,
          curveSegments: 64,
        }),
        steel,
        0,
        0,
        -0.032,
      );
      for (const r of [0.574, 0.606, 0.734])
        mesh(
          rotor,
          new T.RingGeometry(r, r + 0.009, 80, 1, Math.PI, Math.PI),
          brass,
          0,
          0,
          0.002,
        );
      for (const s of [-1, 1])
        poly(
          rotor,
          steel,
          [
            [s * 0.047, 0.033],
            [s * 0.157, 0.027],
            [s * 0.691, -0.037],
            [s * 0.56, -0.183],
            [s * 0.09, -0.091],
          ],
          -0.016,
          0.027,
          0.009,
        );
      for (let i = 0; i < 19; i++) {
        const a = (i * Math.PI) / 20 + Math.PI / 20;
        disc(
          rotor,
          dark,
          0.016,
          0.008,
          0.004,
          0.662 * Math.cos(a),
          -0.662 * Math.sin(a),
          18,
        );
      }
      animated.push(
        (t) => (rotor.rotation.z = Math.sin(t * 0.69) * 0.79 + 0.23),
      );
    }
  } else {
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) * 0.055;
      box(base, gold, 0.012, 0.37, 0.007, x, 0.387, -0.061);
      disc(base, gold, 0.017, 0.009, -0.06, x, 0.572);
      box(base, gold, 0.01, 0.48, 0.006, x, -0.254, -0.059);
    }
    const cell = part("cell", -0.317, 0.181, 0.001);
    disc(cell, dark, 0.332, 0.114);
    disc(cell, bright, 0.307, 0.129);
    ring(cell, steel, 0.248, 0.299, 0.063, 0.023);
    box(cell, dark, 0.1, 0.021, 0.007, 0, 0, 0.066);
    box(cell, dark, 0.021, 0.1, 0.007, 0, 0, 0.066);
    const chip = part("chip", 0.287, 0.241, -0.009);
    box(chip, ink, 0.296, 0.32, 0.071, 0, 0, 0, 0.021);
    for (let i = 0; i < 10; i++)
      for (const s of [-1, 1])
        box(
          chip,
          gold,
          0.078,
          0.016,
          0.019,
          0.165 * s,
          (i - 4.5) * 0.03,
          -0.013,
        );
    const pulse = flat("#ff8a3c");
    disc(chip, pulse, 0.018, 0.009, 0.037, -0.098, 0.11);
    // A visible once-per-second pulse represents the output of the divider.
    animated.push((t) => pulse.color.set(t % 1 < 0.28 ? "#ff8a3c" : "#582f22"));
    const crystal = part("crystal", 0.006, -0.531, 0.014);
    const tube = disc(crystal, bright, 0.073, 0.344);
    tube.rotation.y = Math.PI / 2;
    for (const s of [-1, 1])
      box(crystal, steel, 0.12, 0.016, 0.016, 0.223, s * 0.029, 0);
    if (w.drive === "Digital") {
      const driver = part("driver", 0.169, -0.204, 0);
      box(driver, dark, 0.51, 0.198, 0.076, 0, 0, 0, 0.018);
      for (let i = 0; i < 6; i++) {
        const light = flat("#49d1b7");
        box(driver, light, 0.047, 0.051, 0.006, (i - 2.5) * 0.069, 0, 0.04);
        animated.push((t) =>
          light.color.set(Math.floor(t) & (1 << i) ? "#7ce7cb" : "#1c5a54"),
        );
      }
      for (let i = -8; i <= 8; i++)
        box(driver, brass, 0.014, 0.122, 0.019, i * 0.026, -0.123, -0.012);
      const contacts = part("contacts", 0, 0, 0);
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          box(
            contacts,
            brass,
            0.059,
            0.177,
            0.054,
            0.631 * s,
            t * 0.288,
            0,
            0.013,
          ).rotation.z = 0.38 * t * s;
    } else {
      const coil = part("coil", -0.31, -0.265, 0.008),
        copper = material("#ec7640", 0.69, 0.31);
      box(coil, steel, 0.504, 0.105, 0.104);
      for (let i = -17; i <= 17; i++) {
        const a = disc(coil, copper, 0.089, 0.008, 0, i * 0.009);
        a.rotation.y = Math.PI / 2;
      }
      const train = part("train", 0.144, -0.226, 0.014);
      wheel(train, 0, 0, 0, 0.125, 24, -0.335);
      wheel(train, 0.275, -0.027, 0, 0.136, 26, 0.309, bright);
    }
  }
  return (time: number) => animated.forEach((f) => f(time));
}
