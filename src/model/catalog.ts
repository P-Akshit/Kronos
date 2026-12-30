export const straps = [
  "Silver",
  "Golden",
  "Black leather",
  "Brown leather",
  "Olive NATO",
  "Black NATO",
] as const;
export type Strap = (typeof straps)[number];
export type Drive =
  | "Automatic"
  | "Manual"
  | "Quartz"
  | "Digital"
  | "Solar"
  | "Unknown";
export type Style =
  | "diver"
  | "classic"
  | "field"
  | "digital"
  | "royal"
  | "nautilus"
  | "tank"
  | "chrono"
  | "pilot"
  | "sport";
export interface Watch {
  brand: string;
  name: string;
  ref: string;
  drive: Drive;
  caliber: string;
  size: string;
  water: string;
  reserve: string;
  style: Style;
  dial: string;
  strap: Strap;
  story: string;
  alias?: string;
  source?: string;
  online?: string;
  bezel?: string;
  finish?: "gold" | "black";
  date?: boolean;
  noSeconds?: boolean;
  hz?: number;
  extra?: string;
  custom?: boolean;
}
const black = "#0a0d10",
  blue = "#163c61",
  ivory = "#ece2c8",
  green = "#136451";
const dwc = "Delhi Watch Company",
  rolex = "Rolex",
  omega = "Omega",
  casio = "Casio";
function entry(
  brand: string,
  name: string,
  ref: string,
  alias: string,
  drive: Drive,
  caliber: string,
  size: string,
  water: string,
  reserve: string,
  style: Style,
  dial: string,
  band: number,
  story: string,
  opts: Partial<Watch> = {},
): Watch {
  return {
    brand,
    name,
    ref,
    alias,
    drive,
    caliber,
    size,
    water,
    reserve,
    style,
    dial,
    strap: straps[band],
    story,
    ...opts,
  };
}
export const catalog: Watch[] = [
  entry(
    rolex,
    "Submariner Date",
    "126610LV",
    "starbucks kermit green submariner",
    "Automatic",
    "3235",
    "41 mm",
    "300 m",
    "70 hours",
    "diver",
    black,
    0,
    "A professional dive watch with a green Cerachrom bezel, a black dial and a Cyclops lens over the date. Its unidirectional bezel tracks elapsed dive time.",
    {
      bezel: "#00734b",
      date: true,
      source: "https://www.rolex.com/watches/submariner/m126610lv-0002",
    },
  ),
  entry(
    casio,
    "F-91W",
    "F-91W-1",
    "f91w f91 module 593",
    "Digital",
    "593",
    "35.2 mm",
    "Splash resistant",
    "7 years",
    "digital",
    "#b3bba7",
    5,
    "Introduced in 1989, this slim digital watch pairs a rectangular resin case with a daily alarm, a stopwatch and an LED light. Three pushers control the display.",
    {
      finish: "black",
      source: "https://www.casio.com/in/watches/casio/product.F-91W-1/",
    },
  ),
  entry(
    "HMT",
    "Sona",
    "",
    "hindustan machine tools sona",
    "Manual",
    "0231",
    "~35 mm",
    "",
    "~36 hours",
    "classic",
    "#d8b878",
    3,
    "An Indian hand-wound dress watch with a slim gold-tone case and baton markers. Turning the crown winds its mainspring. Vintage dials and case sizes vary.",
    { finish: "gold", hz: 5, extra: "Vintage · Champagne dial" },
  ),
  entry(
    omega,
    "Seamaster Diver 300M",
    "210.30.42.20.03.001",
    "seamaster professional blue 300",
    "Automatic",
    "8800",
    "42 mm",
    "300 m",
    "55 hours",
    "diver",
    blue,
    0,
    "A blue ceramic dial engraved with waves sits beneath skeleton hands. A helium escape valve at ten o’clock distinguishes this saturation dive watch.",
    {
      bezel: "#103f76",
      date: true,
      hz: 7,
      source:
        "https://www.omegawatches.com/watch-omega-seamaster-diver-300m-co-axial-master-chronometer-42-mm-21030422003001",
    },
  ),
  entry(
    dwc,
    "Everest III",
    "9015",
    "dwc everest 3",
    "Automatic",
    "Miyota 9015",
    "37 mm",
    "100 m",
    "42 hours",
    "classic",
    "#85bdd3",
    0,
    "Inspired by high-altitude exploration, the Everest III layers floating luminous markers over a textured sunburst dial. This ice-blue edition has a screw-down crown.",
    {
      date: true,
      source: "https://delhiwatchcompany.com/products/dwc-everest-iii-9015",
    },
  ),
  entry(
    "Audemars Piguet",
    "Royal Oak",
    "15510ST.OO.1320ST.06",
    "ap royal oak blue",
    "Automatic",
    "4302",
    "41 mm",
    "50 m",
    "70 hours",
    "royal",
    blue,
    0,
    "Eight exposed screws frame the octagonal bezel of the Royal Oak. Its integrated bracelet leads into a steel case and a blue Grande Tapisserie dial.",
    {
      date: true,
      source:
        "https://www.audemarspiguet.com/com/en/watch-collection/royal-oak/15510ST.OO.1320ST.06.html",
    },
  ),
  entry(
    "Patek Philippe",
    "Nautilus",
    "5711/1A-010",
    "pp patek philippe philip",
    "Automatic",
    "324 S C",
    "40 mm",
    "120 m",
    "35–45 hours",
    "nautilus",
    "#244761",
    0,
    "The rounded octagon and side hinges take their shape from a ship’s porthole. Horizontal grooves cross the blue dial of this steel 5711 with the 324 S C movement.",
    { date: true },
  ),
  entry(
    rolex,
    "Submariner",
    "124060",
    "submariner no date",
    "Automatic",
    "3230",
    "41 mm",
    "300 m",
    "70 hours",
    "diver",
    black,
    0,
    "The no-date Submariner keeps a symmetrical black dial and a black ceramic timing bezel. Its luminous markers are shaped for easy reading underwater.",
    {
      bezel: "#111316",
      source: "https://www.rolex.com/watches/submariner/m124060-0001",
    },
  ),
  entry(
    rolex,
    "Datejust 41",
    "126334",
    "date just blue",
    "Automatic",
    "3235",
    "41 mm",
    "100 m",
    "70 hours",
    "classic",
    "#194674",
    0,
    "A fluted white gold bezel surrounds the blue sunray dial. The date changes at midnight and is magnified by a lens on the crystal.",
    { date: true },
  ),
  entry(
    rolex,
    "Cosmograph Daytona",
    "126500LN",
    "panda",
    "Automatic",
    "4131",
    "40 mm",
    "100 m",
    "72 hours",
    "chrono",
    "#eceeed",
    0,
    "A racing chronograph with a white dial, contrasting black counters and a ceramic tachymeter bezel. The scale converts a timed distance into average speed.",
    { bezel: black },
  ),
  entry(
    rolex,
    "GMT-Master II",
    "126710BLRO",
    "gmt master pepsi batman",
    "Automatic",
    "3285",
    "40 mm",
    "100 m",
    "70 hours",
    "diver",
    black,
    0,
    "The red and blue bezel carries a 24-hour scale. A separate arrow hand follows a second time zone while the local hour can be set independently.",
    { bezel: blue, date: true },
  ),
  entry(
    omega,
    "Speedmaster Moonwatch",
    "310.30.42.50.01.001",
    "professional",
    "Manual",
    "3861",
    "42 mm",
    "50 m",
    "50 hours",
    "chrono",
    black,
    0,
    "A hand-wound chronograph with a stepped black dial, three counters and a tachymeter scale. This Moonwatch edition uses a Hesalite crystal.",
    { bezel: black, hz: 6 },
  ),
  entry(
    casio,
    "A168",
    "A168WA-1",
    "a168wa",
    "Digital",
    "3298",
    "36.3 mm",
    "Splash resistant",
    "7 years",
    "digital",
    "#a9b59c",
    0,
    "A silver-tone digital watch with an electroluminescent backlight. The panel shows the time, day and date alongside alarm and hourly signal indicators.",
  ),
  entry(
    casio,
    "G-Shock DW-5600",
    "DW-5600E-1V",
    "gshock square 5600",
    "Digital",
    "3229",
    "42.8 mm",
    "200 m",
    "2 years",
    "digital",
    "#b1b59f",
    5,
    "A shock-resistant square case protects a digital module with a countdown timer, alarm and stopwatch. Raised corners buffer the screen against impacts.",
    { finish: "black" },
  ),
  entry(
    casio,
    "Duro",
    "MDV-106-1AV",
    "marlin",
    "Quartz",
    "2784",
    "44 mm",
    "200 m",
    "3 years",
    "diver",
    black,
    5,
    "A quartz diver with a rotating black bezel, a red seconds hand and a date window at three o’clock. The crown screws down to seal the steel case.",
    { bezel: black, date: true },
  ),
  entry(
    "HMT",
    "Pilot",
    "",
    "pilot",
    "Manual",
    "0231",
    "~36 mm",
    "",
    "~36 hours",
    "pilot",
    black,
    2,
    "A hand-wound Indian watch with high-contrast Arabic numerals. Its compact case and luminous hands reflect its roots in practical field watches.",
    { hz: 5, extra: "Vintage · Black dial" },
  ),
  entry(
    "HMT",
    "Janata",
    "",
    "janta",
    "Manual",
    "0231",
    "~35 mm",
    "",
    "~36 hours",
    "classic",
    ivory,
    3,
    "A restrained Indian mechanical watch with a hand-wound movement. This interpretation uses a light dial, slim hour markers and a sweeping seconds hand.",
    { hz: 5, extra: "Vintage · Cream dial" },
  ),
  entry(
    dwc,
    "Vayu IV",
    "VH31",
    "dwc vayu 4",
    "Quartz",
    "TMI VH31",
    "36 mm",
    "100 m",
    "",
    "pilot",
    black,
    5,
    "A compact aviation watch with a boxed mineral crystal and a NATO strap. The quartz seconds hand takes four small steps each second. DWC also offers a 40 mm version.",
    {
      hz: 4,
      finish: "black",
      source: "https://delhiwatchcompany.com/products/dwc-vayu-iv",
    },
  ),
  entry(
    dwc,
    "Vayu E6B",
    "NH35A",
    "dwc e6b",
    "Automatic",
    "TMI NH35A",
    "39 mm",
    "100 m",
    "41 hours",
    "field",
    black,
    0,
    "Inspired by the E6B flight computer, this pilot’s watch has a slide-rule bezel for in-flight calculations, a textured dial and a domed sapphire crystal.",
    {
      hz: 6,
      date: true,
      source: "https://delhiwatchcompany.com/products/dwc-vayu-e6b",
    },
  ),
  entry(
    dwc,
    "Havelock",
    "9039",
    "dwc diver",
    "Automatic",
    "Miyota 9039",
    "38 mm",
    "200 m",
    "42 hours",
    "diver",
    "#247597",
    0,
    "Named for the Andaman island, this dive watch pairs a rotating timing bezel with a blue dial. A no-date automatic movement keeps the design symmetrical.",
    {
      bezel: "#123d58",
      source: "https://delhiwatchcompany.com/products/dwc-havelock-9039",
    },
  ),
  entry(
    dwc,
    "Devanagari Chronograph",
    "VK64",
    "dwc devanagri",
    "Quartz",
    "VK64",
    "",
    "",
    "3 years",
    "chrono",
    "#91ccbd",
    3,
    "Devanagari numerals frame two counters. A hybrid movement combines a battery-powered time base with a mechanical reset for the chronograph.",
    {
      source:
        "https://delhiwatchcompany.com/products/dwc-devanagari-chronograph",
      date: true,
      noSeconds: true,
    },
  ),
  entry(
    "Timex",
    "Weekender",
    "T2N651",
    "weekender 38",
    "Quartz",
    "",
    "38 mm",
    "30 m",
    "",
    "field",
    "#f3eedf",
    4,
    "A casual field watch with an inner 24-hour scale, full Arabic numerals and a red seconds hand. Pressing its crown lights the dial with INDIGLO.",
  ),
  entry(
    "Timex",
    "Marlin",
    "TW2R47900",
    "hand wound",
    "Manual",
    "",
    "34 mm",
    "30 m",
    "",
    "classic",
    "#d6c9af",
    2,
    "A compact reissue of a 1960s dress watch with a domed acrylic crystal and a sunray dial. It needs regular winding at the crown.",
    { hz: 6 },
  ),
  entry(
    "Titan",
    "Edge",
    "1595NL01",
    "nt1595nl01",
    "Quartz",
    "",
    "37.3 mm",
    "30 m",
    "",
    "classic",
    black,
    2,
    "Just 3.6 mm thick, this slim steel dress watch has a black dial under sapphire glass. Its two hands leave the face almost entirely uninterrupted.",
    {
      noSeconds: true,
      source:
        "https://www.titan.co.in/product/titan-edge-anthracite-dial-watch-for-men-1595nl01.html",
    },
  ),
  entry(
    "Fastrack",
    "Black Analog",
    "38024PP25",
    "nt38024pp25",
    "Quartz",
    "",
    "52 mm",
    "",
    "",
    "sport",
    black,
    5,
    "A large black analog watch with a lightweight plastic case and an acrylic crystal. High-contrast markings give the dial a sporty look.",
    {
      finish: "black",
      source:
        "https://www.fastrack.in/product/fastrack-analog-watch-for-guys-with-black-dial-black-colour-strap-38024pp25.html",
    },
  ),
  entry(
    "Sonata",
    "Poze",
    "SP70019NP01W",
    "",
    "Quartz",
    "",
    "42 mm",
    "",
    "",
    "classic",
    black,
    2,
    "A round black dial sits inside a 42 mm metal case. A mineral crystal protects the analog display, driven by a battery-powered quartz movement.",
    {
      source:
        "https://www.sonatawatches.in/product/sonata-poze-quartz-analog-black-dial-watch-for-men-with-black-colour-strap-sp70019np01w.html",
    },
  ),
  entry(
    "Maxima",
    "Adventure",
    "43960PPAN",
    "army green",
    "Quartz",
    "",
    "",
    "30 m",
    "",
    "sport",
    "#474d32",
    4,
    "A sports watch with an army-green dial and a plastic case. The original combines analog hands with a digital display.",
    {
      finish: "black",
      source:
        "https://www.maximawatches.com/products/maxima-adventure-men-army-green-dial-analogue-watch-43960ppan/",
    },
  ),
  entry(
    "Rado",
    "Captain Cook",
    "R32505313",
    "parado automatic",
    "Automatic",
    "R763",
    "42 mm",
    "300 m",
    "80 hours",
    "diver",
    green,
    0,
    "A vintage-inspired diver with a curved green dial, oversized arrow hand and ceramic bezel. Its automatic movement can run for up to 80 hours.",
    { date: true, bezel: green, hz: 6 },
  ),
  entry(
    "Seiko",
    "5 Sports",
    "SRPD55",
    "seiko five skx",
    "Automatic",
    "4R36",
    "42.5 mm",
    "100 m",
    "41 hours",
    "diver",
    black,
    0,
    "An everyday automatic with a black timing bezel, luminous hour markers and a day-date window. Its recessed crown sits near four o’clock.",
    { date: true, bezel: black, hz: 6 },
  ),
  entry(
    "Seiko",
    "Prospex Alpinist",
    "SPB121",
    "alpinist",
    "Automatic",
    "6R35",
    "39.5 mm",
    "200 m",
    "70 hours",
    "field",
    green,
    3,
    "Gold-tone numerals stand out against a green sunburst dial. A second crown turns the internal compass scale on this mountain-inspired watch.",
    { date: true, hz: 6 },
  ),
  entry(
    "Tissot",
    "PRX Powermatic 80",
    "T137.407.11.041.00",
    "prx",
    "Automatic",
    "Powermatic 80",
    "40 mm",
    "100 m",
    "80 hours",
    "classic",
    blue,
    0,
    "A 1970s-inspired integrated steel bracelet meets a blue waffle dial. The self-winding movement stores up to 80 hours of energy.",
    { date: true, hz: 6 },
  ),
  entry(
    "Cartier",
    "Tank Must",
    "WSTA0041",
    "tank",
    "Quartz",
    "",
    "25.5 mm",
    "30 m",
    "",
    "tank",
    "#f5f1e9",
    2,
    "Two polished vertical rails frame the rectangular case. Roman numerals and blue sword hands give this large Tank Must its distinctive face.",
    { noSeconds: true },
  ),
  entry(
    "Hamilton",
    "Khaki Field Mechanical",
    "H69439931",
    "khaki",
    "Manual",
    "H-50",
    "38 mm",
    "50 m",
    "80 hours",
    "field",
    black,
    4,
    "A military-inspired field watch with luminous triangular markers and two rows of numerals. Its 38 mm steel case houses a hand-wound calibre.",
    { hz: 6 },
  ),
  entry(
    "Citizen",
    "Promaster Diver",
    "BN0150-28E",
    "eco drive",
    "Solar",
    "E168",
    "44 mm",
    "200 m",
    "6 months",
    "diver",
    black,
    5,
    "Light passes through the dial to a solar cell. The rechargeable cell keeps the hands running in the dark, even during a dive.",
    { date: true, bezel: black },
  ),
];
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\u0900-\u097f]/g, "");
export const watchKey = (w: Watch) =>
  norm(
    w.brand +
      w.name +
      w.ref +
      (w.custom
        ? w.style + w.drive + w.dial + (w.finish ?? "") + (w.bezel ?? "")
        : ""),
  );
export const isElectric = (w: Watch) =>
  ["Quartz", "Solar", "Digital"].includes(w.drive);
export const driveLabel = (w: Watch) =>
  ({
    Manual: "Hand-wound",
    Digital: "Digital quartz",
    Solar: "Solar quartz",
    Unknown: "Unconfirmed",
    Automatic: "Automatic",
    Quartz: "Quartz",
  })[w.drive];
export function findWatches(q: string, list = catalog) {
  const key = norm(q);
  if (!key) return list.slice(0, 7);
  return list
    .map((w) => {
      const full = norm(w.brand + w.name),
        ref = norm(w.ref),
        brand = norm(w.brand);
      const pieces = [
        full,
        ref,
        brand + ref,
        norm(w.name),
        ...(w.alias?.split(" ").map(norm) ?? []),
      ];
      const all = norm([full, ref, w.alias ?? "", w.caliber].join(" "));
      const tokens = q.split(/\s+/).map(norm).filter(Boolean);
      const score = pieces.includes(key)
        ? 5
        : brand === key
          ? 4
          : all.includes(key)
            ? 3
            : tokens.every((t) => all.includes(t))
              ? 2
              : 0;
      return { score, w };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.w);
}
