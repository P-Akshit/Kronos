import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { fabric } from "./art";
import { box, group, material, mesh, texture, type Obj } from "./shapes";
import type { Strap, Watch } from "../model/catalog";

export function band(p: Obj, w: Watch, s: Strap) {
  const gold = s === "Golden",
    bracelet = gold || s === "Silver",
    wide = w.style === "digital" || w.style === "royal",
    tank = w.style === "tank";
  const a = group(p);
  const links = material(gold ? "#ffcd72" : "#dadee3", 0.84, 0.305),
    bright = material(gold ? "#ffd482" : "#e0e3e5", 0.98, 0.157);
  const surface = new T.MeshStandardMaterial({
    map: texture(fabric(s)),
    roughness: 0.74,
    metalness: 0,
  });
  const seg = 17,
    rad = 1.16,
    oval = 1.605,
    start = 0.6;
  const offset = tank ? 0.22 : 0;
  function path(t: number, sign: number) {
    return new T.Vector3(
      0,
      sign *
        (oval * Math.sin(t) + (1 - (t - start) / (Math.PI - start)) * offset),
      rad * (Math.cos(t) - Math.cos(start)) - 0.061,
    );
  }
  if (bracelet) {
    // A slight cylinder across each link gives a continuous brushed highlight.
    const shaped = (
      width: number,
      length: number,
      height: number,
      r: number,
    ) => {
      const g = new RoundedBoxGeometry(width, length, height, 2, r);
      const pos = g.attributes.position,
        norm = g.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i);
        pos.setZ(i, pos.getZ(i) - 0.27 * y * y - 0.067 * x * x);
        const v = new T.Vector3(
          norm.getX(i) + 0.134 * x * norm.getZ(i),
          norm.getY(i) + 0.54 * y * norm.getZ(i),
          norm.getZ(i),
        ).normalize();
        norm.setXYZ(i, v.x, v.y, v.z);
      }
      return g;
    };
    for (const sign of [1, -1]) {
      box(
        a,
        links,
        1.035,
        0.307,
        0.154,
        0,
        sign * 0.946,
        -0.045,
        0.027,
      ).rotation.x = -sign * 0.26;
      for (let i = 0; i < seg; i++) {
        const f = (i + 0.5) / seg,
          t = start + (Math.PI - start) * f,
          dt = (Math.PI - start) / seg;
        const width =
          (0.875 + 0.14 * Math.max(0, 1 - i * 0.25)) *
          (wide ? 1.17 : tank ? 0.85 : 1);
        for (let j = -1; j <= 1; j++) {
          const middle = j === 0,
            angle = t + (middle ? -0.46 * dt : 0),
            v = path(angle, sign);
          const link = group(a, j * width * 0.354, v.y, v.z);
          link.rotation.x =
            -sign *
            Math.atan2(
              rad * Math.sin(angle),
              oval * Math.cos(angle) - offset / (Math.PI - start),
            );
          const length = path(angle + dt / 2, sign).distanceTo(
            path(angle - dt / 2, sign),
          );
          mesh(
            link,
            shaped(
              width * (middle ? 0.401 : 0.29),
              length + 0.003,
              middle ? 0.156 : 0.134,
              0.016,
            ),
            middle ? bright : links,
            0,
            0,
            middle ? 0.015 : -0.003,
          );
          if (!middle && i < 8) {
            const pin = mesh(
              link,
              new T.CylinderGeometry(0.024, 0.024, 0.003, 16),
              bright,
              j * (width * 0.145),
              0,
              -0.01,
            );
            pin.rotation.z = Math.PI / 2;
          }
        }
      }
    }
    box(a, links, 0.82, 0.68, 0.131, 0, 0, path(Math.PI, 1).z, 0.041);
  } else {
    const g = new T.BufferGeometry(),
      pos: number[] = [],
      uv: number[] = [],
      index: number[] = [];
    const steps = 128,
      cols = 20;
    for (let i = 0; i <= steps; i++) {
      const f = Math.abs(1 - (i * 2) / steps),
        t = Math.PI - f * (Math.PI - start),
        v = path(t, i < steps / 2 ? -1 : 1);
      const angle = Math.atan2(rad * Math.sin(t), oval * Math.cos(t));
      for (let j = 0; j <= cols; j++) {
        const k = j / cols,
          x = k - 0.5,
          thick = 0.05 * (1 - x * x * 4);
        pos.push(
          x * (tank ? 0.88 : 1.01),
          v.y + Math.sin(angle) * thick * Math.sign(v.y),
          v.z + thick * Math.cos(angle),
        );
        uv.push(k, (i / steps) * 7);
        const n = i * (cols + 1) + j;
        if (j && i)
          index.push(n - cols - 2, n - cols - 1, n, n, n - 1, n - cols - 2);
      }
    }
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    surface.map!.wrapT = T.RepeatWrapping;
    surface.side = T.DoubleSide;
    surface.bumpMap = surface.map;
    surface.bumpScale = 0.022;
    mesh(a, g, surface);
    const liner = mesh(a, g, surface, 0, 0, -0.048);
    liner.scale.y = 0.985;
    for (const side of [0, cols]) {
      const edge: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const p = (i * (cols + 1) + side) * 3;
        edge.push(
          pos[p],
          pos[p + 1],
          pos[p + 2],
          pos[p],
          pos[p + 1] * 0.985,
          pos[p + 2] - 0.048,
        );
      }
      const sideGeo = new T.BufferGeometry();
      sideGeo.setAttribute("position", new T.Float32BufferAttribute(edge, 3));
      sideGeo.setIndex(
        Array.from({ length: steps }, (_, i) => [
          i * 2,
          i * 2 + 1,
          i * 2 + 2,
          i * 2 + 2,
          i * 2 + 1,
          i * 2 + 3,
        ]).flat(),
      );
      const edgeMat = new T.MeshBasicMaterial({
        color:
          s === "Brown leather"
            ? "#3c2014"
            : s === "Olive NATO"
              ? "#343523"
              : "#121315",
        side: T.DoubleSide,
      });
      mesh(a, sideGeo, edgeMat);
    }
    for (const sign of [1, -1]) {
      const e = group(a, 0, sign * 1.167, -0.22);
      e.rotation.x = -sign * 0.67;
      if (s.includes("NATO"))
        box(e, bright, 1.115, 0.104, 0.184, 0, 0, 0.016, 0.037);
      else box(e, surface, tank ? 0.87 : 1, 0.223, 0.122, 0, 0, 0, 0.063);
    }
    box(a, bright, 0.988, 0.27, 0.108, 0, 0, path(Math.PI, 1).z - 0.027, 0.034);
  }
  return a;
}
