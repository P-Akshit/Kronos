import type { Watch, Strap } from "../model/catalog";
export const tau = 2 * Math.PI;
export type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient | CanvasPattern;
export function surface(n = 1536, size = 2, h = n) {
  const canvas = document.createElement("canvas");
  canvas.width = n;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(n / 2, h / 2);
  ctx.scale(n / size, n / size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  return ctx;
}
export function grad(g: CanvasGradient, ...colors: string[]) {
  colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
  return g;
}
export function metal(c: Pen, gold = false) {
  const a = gold
    ? [
        "#8a4e18",
        "#fed48c",
        "#fffed6",
        "#ad7034",
        "#f4c97a",
        "#72401d",
        "#ffde94",
      ]
    : [
        "#42464c",
        "#bdc2c8",
        "#fafbff",
        "#838790",
        "#f7f7f7",
        "#44474a",
        "#c8cbd1",
      ];
  return grad(c.createConicGradient(0.42, 0, 0), ...a, ...a, a[0]);
}
export function rect(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: Paint,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
  c.fill();
}
export function circle(c: Pen, r: number, col: Paint, x = 0, y = 0) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = col;
  c.fill();
}
function line(c: Pen, p: number[], col: Paint, w: number, fill = false) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  if (fill) {
    c.closePath();
    c.fillStyle = col;
    c.fill();
  } else {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
}
function write(
  c: Pen,
  s: string,
  x: number,
  y: number,
  size: number,
  col: Paint,
  weight = 500,
  family = "Arial",
  width = 2,
) {
  c.fillStyle = col;
  c.font = weight + " " + size * 1000 + "px " + family;
  c.save();
  c.translate(x, y);
  c.scale(0.001, 0.001);
  c.fillText(s, 0, 0, width * 1000);
  c.restore();
}
const white = "#f6f8f3";
function coronet(c: Pen, ink: Paint) {
  c.save();
  c.translate(0, -0.582);
  c.scale(0.815, 0.815);
  for (let i = -2; i <= 2; i++) {
    let y = -0.062 + 0.009 * i * i;
    line(c, [i * 0.019, 0.039, i * 0.049, y, i * 0.027, 0.034], ink, 0, true);
    circle(c, 0.011, ink, i * 0.049, y);
  }
  line(
    c,
    [
      -0.1, -0.021, -0.046, 0.042, 0.046, 0.042, 0.097, -0.021, 0.042, 0.01,
      -0.042, 0.01,
    ],
    ink,
    0,
    true,
  );
  c.scale(1, 0.37);
  circle(c, 0.05, ink, 0, 0.111);
  circle(c, 0.035, "#14161a", 0, 0.112);
  c.restore();
}
export const isLight = (hex: string) =>
  Number.parseInt(hex.slice(1, 3), 16) * 0.3 +
    Number.parseInt(hex.slice(3, 5), 16) * 0.59 +
    Number.parseInt(hex.slice(5, 7), 16) * 0.11 >
  155;
export function face(w: Watch) {
  const c = surface();
  const rolex = w.brand === "Rolex",
    sub = rolex && w.style === "diver",
    omega = w.brand === "Omega",
    sea = omega && w.style === "diver",
    hmt = w.brand === "HMT",
    royal = w.style === "royal";
  const light = isLight(w.dial),
    ink = light ? "#121925" : white,
    steel = metal(c, w.finish === "gold" || w.name === "Prospex Alpinist");
  const field = ["field", "sport", "pilot"].includes(w.style);
  const diver = w.style === "diver",
    chrono = w.style === "chrono";
  rect(c, 0, 0, 2, 2, 0, w.dial);
  if (w.dial !== "#0a0d10") {
    c.globalAlpha = 0.22;
    circle(
      c,
      1,
      grad(
        c.createConicGradient(0.12, 0, 0),
        "black",
        "white",
        "black",
        "#acafbe",
        "#111",
        "#fff",
        "#121111",
        "#666",
        "black",
      ),
    );
    c.globalAlpha = 1;
  }
  if (sea)
    for (let y = -1; y < 1; y += 0.054) {
      c.beginPath();
      for (let x = -1; x < 1; x += 0.005)
        c.lineTo(x, y + Math.sin(26 * x) * 0.018);
      c.strokeStyle = "#d8edff58";
      c.lineWidth = 0.008;
      c.stroke();
    }
  if (royal || w.name.includes("Everest") || w.name.includes("PRX")) {
    const d = 0.054;
    for (let i = -19; i <= 19; i++)
      for (let j = -19; j <= 19; j++) {
        rect(c, i * d, j * d, d - 0.004, d - 0.004, 0.002, "#01070f55");
        rect(c, i * d, j * d - 0.004, d - 0.009, d - 0.009, 0.002, w.dial);
        rect(c, i * d, j * d - 0.024, d - 0.012, 0.002, 0, "#ffffffaa");
      }
  }
  if (w.style === "nautilus")
    for (let i = -1; i < 1; i += 0.071) rect(c, 0, i, 2, 0.013, 0, "#01060f66");
  circle(
    c,
    1,
    grad(
      c.createRadialGradient(0, 0, 0.55, 0, 0, 1),
      "#0000",
      "#00000009",
      "#00000024",
      "#000000a6",
    ),
  );
  const lume = "#edfff6";
  for (let i = 0; i < 60; i++) {
    c.save();
    c.rotate((i * tau) / 60);
    const major = i % 5 === 0;
    if (i !== 30 || field || chrono)
      rect(
        c,
        0,
        -0.936,
        major ? 0.016 : 0.009,
        major ? 0.059 : 0.044,
        0.001,
        ink,
      );
    if (
      major &&
      !(w.date && i === (sea || w.name.includes("Devanagari") ? 30 : 15))
    ) {
      if (diver) {
        c.shadowColor = "#020206";
        c.shadowOffsetY = 5;
        c.shadowBlur = 7;
        for (let j = 0; j < 2; j++) {
          const col = j ? lume : steel;
          c.shadowColor = j ? "transparent" : "#0008";
          if (!i)
            line(
              c,
              [
                -0.141 + 0.024 * j,
                -0.877 + 0.018 * j,
                0,
                -0.652 - 0.032 * j,
                0.141 - 0.024 * j,
                -0.877 + 0.018 * j,
              ],
              col,
              0,
              true,
            );
          else if (i % 15 === 0)
            rect(c, 0, -0.753, 0.09 - 0.029 * j, 0.236 - 0.035 * j, 0.009, col);
          else circle(c, 0.078 - j * 0.016, col, 0, -0.785);
        }
        if (sea && i % 15 === 0) rect(c, 0, -0.762, 0.011, 0.29, 0, w.dial);
      } else if (field) {
        c.translate(0, -0.781);
        c.rotate((-i * tau) / 60);
        write(c, String(i / 5 || 12), 0, 0, 0.166, ink, 600);
      } else if (w.name.includes("Devanagari")) {
        c.translate(0, -0.78);
        c.rotate((-i * tau) / 60);
        write(
          c,
          String(i / 5 || 12).replace(/\d/g, (k) => "०१२३४५६७८९"[+k]),
          0,
          0,
          0.13,
          ink,
        );
      } else {
        const h = chrono ? 0.1 : 0.206;
        rect(c, 0, -0.89 + h / 2, 0.069, h, 0.004, light ? "#735833" : "#ddd");
        rect(c, 0, -0.89 + h / 2, 0.064, h - 0.01, 0.003, steel);
        rect(
          c,
          0,
          -0.89 + h / 2,
          0.028,
          h - 0.022,
          0.002,
          hmt ? "#33291d" : ink,
        );
        if (!i && royal) rect(c, 0.002, -0.787, 0.012, h, 0, w.dial);
      }
    }
    c.restore();
  }
  if (w.style === "field")
    for (let i = 1; i <= 12; i++)
      write(
        c,
        String(i + 12),
        0.594 * Math.sin((i * tau) / 12),
        -0.594 * Math.cos((i * tau) / 12),
        0.074,
        ink,
        600,
      );
  if (chrono) {
    for (const [i, x] of [-0.48, 0.48, 0].entries()) {
      if (!x && w.name.includes("Devanagari")) continue;
      c.save();
      c.translate(x, x ? 0 : 0.46);
      circle(c, 0.234, steel);
      circle(c, 0.227, light ? "#22262b" : "#090c10");
      circle(c, 0.17, w.dial);
      for (let k = 0; k < 30; k++) {
        c.rotate(tau / 30);
        rect(c, 0, -0.199, 0.007, k % 5 ? 0.021 : 0.044, 0, white);
      }
      c.rotate(2 * i + 0.45);
      rect(c, 0, -0.07, 0.014, 0.21, 0, ink);
      circle(c, 0.022, steel);
      c.restore();
    }
  }
  const brand =
    w.brand === "Delhi Watch Company" ? "DWC" : w.brand.toUpperCase();
  if (rolex) {
    if (!chrono) coronet(c, ink);
    write(
      c,
      "ROLEX",
      0,
      chrono ? -0.52 : -0.472,
      0.115,
      ink,
      700,
      "Georgia,serif",
    );
    write(
      c,
      "OYSTER PERPETUAL" + (w.date ? " DATE" : ""),
      0,
      chrono ? -0.43 : -0.38,
      0.047,
      ink,
      600,
    );
    if (sub) {
      write(
        c,
        w.name.includes("GMT") ? "GMT-MASTER II" : "SUBMARINER",
        0,
        0.334,
        0.054,
        ink,
        600,
      );
      if (!w.name.includes("GMT"))
        write(c, "1000ft = 300m", 0, 0.406, 0.058, ink, 600, "Georgia,serif");
      write(c, "SUPERLATIVE CHRONOMETER", 0, 0.483, 0.044, ink, 500);
      write(c, "OFFICIALLY CERTIFIED", 0, 0.548, 0.044, ink, 500);
    } else if (!chrono) write(c, "DATEJUST", 0, -0.319, 0.053, ink, 600);
  } else if (omega) {
    write(c, "Ω", 0, -0.592, 0.137, ink, 600, "Georgia,serif");
    write(c, "OMEGA", 0, -0.485, 0.075, ink, 600);
    write(
      c,
      sea ? "Seamaster" : "Speedmaster",
      0,
      -0.37,
      0.086,
      sea ? "#ff524b" : ink,
      500,
      "cursive",
    );
    if (sea) {
      write(c, "CO-AXIAL", 0, 0.34, 0.05, ink, 600);
      write(c, "MASTER CHRONOMETER", 0, 0.41, 0.046, ink);
      write(c, "300m / 1000ft", 0, 0.48, 0.05, ink);
    }
  } else {
    write(
      c,
      hmt ? "hmt" : brand,
      0,
      field ? -0.38 : -0.47,
      hmt ? 0.161 : 0.103,
      ink,
      700,
      hmt || w.brand.startsWith("Patek") ? "Georgia,serif" : "Arial",
      0.73,
    );
    if (hmt) write(c, w.name, 0, -0.31, 0.084, ink, 500, "cursive");
    if (!chrono)
      write(
        c,
        hmt
          ? "17 JEWELS"
          : w.drive === "Automatic"
            ? "AUTOMATIC"
            : w.brand === "Timex"
              ? "INDIGLO"
              : w.drive === "Solar"
                ? "ECO-DRIVE"
                : w.drive === "Manual"
                  ? "MECHANICAL"
                  : "QUARTZ",
        0,
        0.372,
        0.051,
        ink,
        500,
      );
  }
  if (w.brand === "Maxima") {
    rect(c, 0, 0.36, 0.63, 0.26, 0.028, "#959b79");
    write(c, "10:08  32", 0, 0.36, 0.11, "#10150c", 700, "monospace");
  }
  if (
    [
      "Rolex",
      "Omega",
      "Tissot",
      "Rado",
      "Patek Philippe",
      "Audemars Piguet",
    ].includes(w.brand)
  )
    write(c, "SWISS   MADE", 0, 0.932, 0.035, ink);
  if (w.date) {
    c.save();
    if (sea || w.name.includes("Devanagari")) c.translate(0, 0.746);
    else c.translate(0.731, 0);
    rect(c, 0, 0, 0.224, 0.163, 0.009, steel);
    rect(c, 0, 0, 0.203, 0.141, 0.004, white);
    write(c, "28", 0, 0.008, 0.131, "#121315", 700);
    c.restore();
  }
  rect(
    c,
    0,
    0,
    2,
    2,
    0,
    grad(
      c.createLinearGradient(-0.7, -0.7, 0.55, 0.91),
      "#e2efff31",
      "#effaff04",
      "#0000",
      "#46536811",
    ),
  );
  return c.canvas;
}
export function bezel(w: Watch) {
  const c = surface(2048);
  const chrono = w.style === "chrono",
    gmt = w.name.includes("GMT");
  circle(c, 1, w.bezel ?? "#101519");
  if (gmt) rect(c, 0, 0.5, 2, 1, 0, "#9e2430");
  circle(
    c,
    1,
    grad(
      c.createConicGradient(-0.2, 0, 0),
      "#0006",
      "#0008",
      "#f9ffff0f",
      "#0005",
      "#06091666",
      "#ffffff37",
      "#ffffff12",
      "#0004",
      "#0006",
    ),
  );
  for (let i = 0; i < 60; i++) {
    c.save();
    c.rotate((i * tau) / 60);
    if (!i && !chrono) {
      line(c, [-0.088, -0.978, 0.088, -0.978, 0, -0.824], white, 0, true);
      circle(c, 0.046, "#344240", 0, -0.923);
      circle(c, 0.041, metal(c), 0, -0.923);
      circle(c, 0.032, "#e7ffef", 0, -0.923);
    } else if (chrono) {
      rect(c, 0, -0.841, 0.006, i % 5 ? 0.014 : 0.033, 0, white);
      if (i > 5 && !(i % 5))
        write(c, String(Math.round(3600 / i)), 0, -0.907, 0.059, white, 700);
      if (i === 3) write(c, "TACHYMETRE", 0, -0.9, 0.045, white, 600);
    } else if (i % 10 === 0 || (gmt && i % 5 === 0))
      write(
        c,
        String(gmt ? i * 0.4 : i),
        0,
        -0.897,
        gmt ? 0.099 : 0.121,
        white,
        600,
      );
    else if (i % 5 === 0) rect(c, 0, -0.898, 0.029, 0.129, 0.002, white);
    else if (i < 16 || w.brand === "Omega")
      rect(c, 0, -0.928, 0.014, 0.065, 0.001, white);
    c.restore();
  }
  return c.canvas;
}
export function display(w: Watch) {
  const c = surface(1280, 2, 1024);
  if (w.style === "tank") {
    rect(c, 0, 0, 2, 1.6, 0, w.dial);
    for (let i = 0; i < 12; i++) {
      c.save();
      c.rotate((Math.PI * i) / 6);
      write(
        c,
        [
          "XII",
          "I",
          "II",
          "III",
          "IIII",
          "V",
          "VI",
          "VII",
          "VIII",
          "IX",
          "X",
          "XI",
        ][i],
        0,
        -0.682,
        0.174,
        isLight(w.dial) ? "#0c0d16" : white,
        600,
        "serif",
      );
      c.restore();
    }
    write(
      c,
      w.brand,
      0,
      -0.34,
      0.11,
      isLight(w.dial) ? "#191923" : white,
      600,
      "serif",
      0.62,
    );
    return c.canvas;
  }
  const blue = /^F-?91/i.test(w.name) ? "#2079da" : "#ac3431";
  rect(c, 0, 0, 2, 1.6, 0, "#090b10");
  rect(c, 0, 0, 1.98, 1.57, 0.139, blue);
  rect(c, 0, 0, 1.901, 1.488, 0.112, "#080b10");
  const yellow = "#e3b641";
  write(
    c,
    w.brand.toUpperCase(),
    -0.46,
    -0.579,
    0.152,
    white,
    900,
    "Arial",
    0.73,
  );
  write(c, w.name, 0.5, -0.565, 0.109, yellow, 600, "Arial", 0.68);
  line(c, [-0.89, -0.464, 0.89, -0.464], blue, 0.02);
  rect(c, 0, 0.002, 1.779, 0.902, 0.085, "#b4c1c1");
  rect(c, 0, 0, 1.73, 0.858, 0.069, "#151a19");
  rect(c, 0, 0, 1.672, 0.78, 0.045, w.dial);
  rect(
    c,
    0,
    0,
    1.672,
    0.78,
    0.045,
    grad(c.createLinearGradient(0, -0.4, 0, 0.38), "#0006", "#0000", "#0000"),
  );
  const ink = "#152022";
  write(c, "24H", -0.622, -0.205, 0.086, ink, 700);
  write(c, "MO", 0.02, -0.206, 0.207, ink, 600, "monospace");
  write(c, "28", 0.607, -0.206, 0.193, ink, 600, "monospace");
  write(c, "ALARM   CHRONOGRAPH", 0, 0.535, 0.078, white, 600);
  write(c, "WATER", -0.418, 0.667, 0.081, white, 600);
  write(c, "RESIST", 0.413, 0.667, 0.081, white, 600);
  rect(c, 0, 0.666, 0.244, 0.101, 0.031, "#be373b");
  write(c, "WR", 0, 0.67, 0.084, white, 700);
  return c.canvas;
}
export function digits(c: Pen, seconds: number) {
  const ink = "#151e1c";
  const n = [
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((a) => String(Math.floor(a)).padStart(2, "0"))
    .join("");
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(
      [-0.65, -0.365, 0.015, 0.3, 0.55, 0.74][i],
      0.124 + (i >= 4 ? 0.061 : 0),
    );
    if (i >= 4) c.scale(0.68, 0.67);
    c.transform(1, 0, -0.065, 1, 0, 0);
    for (const j of [
      "012456",
      "25",
      "02346",
      "02356",
      "1235",
      "01356",
      "013456",
      "025",
      "0123456",
      "012356",
    ][+n[i]]) {
      const l = +j;
      if (l % 3 === 0)
        rect(c, 0, (l / 3 - 1) * 0.188, 0.178, 0.037, 0.013, ink);
      else
        rect(
          c,
          l % 3 === 1 ? -0.095 : 0.095,
          l < 3 ? -0.093 : 0.093,
          0.037,
          0.155,
          0.012,
          ink,
        );
    }
    c.restore();
  }
  if (Math.floor(seconds) % 2 === 0) {
    circle(c, 0.026, ink, -0.184, 0.036);
    circle(c, 0.026, ink, -0.198, 0.193);
  }
}
export function fabric(band: Strap) {
  const c = surface(512),
    nato = band.includes("NATO"),
    metalBand = ["Silver", "Golden"].includes(band);
  const shade =
    band === "Brown leather"
      ? "#874323"
      : band === "Olive NATO"
        ? "#606644"
        : nato
          ? "#22242a"
          : "#242428";
  if (metalBand) {
    const gold = band === "Golden";
    rect(c, 0, 0, 2, 2, 0, "#181611");
    for (let x = -1; x <= 1; x++)
      for (let y = -2; y <= 2; y++) {
        const cx = x * 0.688,
          cy = y * 0.65 + (x === 0 ? 0.32 : 0);
        rect(
          c,
          cx,
          cy,
          x ? 0.582 : 0.76,
          0.625,
          0.049,
          grad(
            c.createLinearGradient(0, cy - 0.314, 0, cy + 0.314),
            ...(gold
              ? ["#ffedb8", "#aa712c", "#daa653", "#ffe8a7", "#9c6925"]
              : ["#fdfdff", "#73787c", "#c0c4c8", "#e8edf1", "#757b7f"]),
          ),
        );
      }
  } else {
    rect(c, 0, 0, 2, 2, 0, shade);
    if (nato)
      for (let i = -64; i < 64; i++) {
        rect(c, 0, i / 64, 2, 0.005, 0, "#000a");
        rect(c, i / 64, 0, 0.005, 2, 0, "#ffffff59");
        if (i % 5 === 0) rect(c, i / 64, 0, 0.009, 2, 0, "#0009");
      }
    else
      for (const x of [-0.809, 0.809]) {
        rect(c, x, 0, 0.133, 2, 0, "#0003");
        for (let i = -4; i < 4; i++)
          rect(
            c,
            x,
            i / 4 + 0.118,
            0.038,
            0.179,
            0.019,
            band === "Brown leather" ? "#e1b080" : "#a19e95",
          );
      }
    rect(
      c,
      0,
      0,
      2,
      2,
      0,
      grad(
        c.createLinearGradient(-1, 0, 1, 0),
        "#0006",
        "#fff1",
        "#0000",
        "#ffffff10",
        "#0005",
      ),
    );
  }
  for (let i = 0; i < 38000; i++) {
    c.fillStyle = Math.random() < 0.46 ? "#ffffff18" : "#0002";
    c.fillRect(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      metalBand ? 0.003 : 0.01,
      metalBand ? 0.13 : 0.009,
    );
  }
  return c.canvas;
}
