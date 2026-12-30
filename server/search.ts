import * as http from "node:http";
import type { Connect } from "vite";
import {
  norm,
  watchKey,
  type Watch,
  type Style,
  type Drive,
} from "../src/model/catalog.ts";

if (process.env.HTTPS_PROXY && typeof http.setGlobalProxyFromEnv === "function")
  http.setGlobalProxyFromEnv();
const colors: Record<string, string> = {
  black: "#0a0d10",
  white: "#f3f1ea",
  silver: "#cdd0d1",
  pink: "#e0abae",
  blue: "#184968",
  brown: "#653825",
  green: "#165e49",
  olive: "#525e35",
  grey: "#4a535b",
  gray: "#4a535b",
  red: "#8f232c",
  burgundy: "#651b2a",
  turquoise: "#56bfcc",
  orange: "#db681b",
  yellow: "#f3be33",
  gold: "#d9b875",
  champagne: "#ddc18a",
  cream: "#f6eddb",
  ivory: "#efe6d5",
  purple: "#573d68",
  teal: "#006766",
  salmon: "#c9866c",
  navy: "#132842",
  anthracite: "#363943",
};
function clean(v: string) {
  return v
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|amp|quot|#39|#x27|apos);/gi, (c) =>
      c === "&nbsp;" ? " " : c === "&amp;" ? "&" : c === "&quot;" ? '"' : "'",
    )
    .replace(/\s+/g, " ")
    .trim();
}
export type Product = {
  vendor: string;
  title: string;
  body: string;
  tags?: string[];
  handle: string;
  ref?: string;
};
export function parseProduct(
  item: Product,
  online: string,
  source: string,
): Watch {
  const tags = item.tags ?? [];
  const tagged = (pattern: RegExp) =>
    tags
      .find((x) => pattern.test(x))
      ?.split(":")
      .pop()
      ?.trim() || "";
  const brand = clean(item.vendor).replace(/^TIMEX$/, "Timex");
  const title = clean(item.title)
    .replace(/[®™]/g, "")
    .trim();
  const name = (
    title.toLowerCase().startsWith(brand.toLowerCase() + " ")
      ? title.slice(brand.length + 1)
      : title
  )
    .replace(/^(DWC|Timex) /i, "")
    .replace(/\s*\(20\d\d\)\s*$/, "");
  const body = clean(item.body || "");
  const info = [
    ...tags.filter((t) => t.includes(":")),
    name,
    body,
    ...tags,
  ].join(" ");
  const ref =
    item.ref ||
    item.handle.match(/tw[a-z0-9]{6,14}$/i)?.[0]?.toUpperCase() ||
    name.match(
      /\b(?:[A-Z]{2,6}[-]?\d{3,7}[A-Z0-9-]{0,8}|\d{5,6}[A-Z]{0,5})\b/,
    )?.[0] ||
    "";
  const caliber =
    info
      .match(
        /\b(?:calib(?:re|er)|movement)\s*[:.]?\s*((?:(?:Miyota|Seiko|ETA|Sellita|Ronda|TMI)\s+)?[a-z]{0,4}[-.]?\d[\da-z.-]{1,13})/i,
      )?.[1]
      ?.replace(/\.$/, "") ?? "";
  const movement = tagged(/^Movement:/i) || info;
  const drive: Drive =
    /\bdigital\b/i.test(name) && !/(?:analog|hybrid)/i.test(name)
      ? "Digital"
      : /eco.drive|solar/i.test(movement)
        ? "Solar"
        : /automatic|self.wind|perpetual movement|\b(?:nh3[458]a?|miyota 90[13]5|miyota 8215)\b/i.test(
              movement,
            )
          ? "Automatic"
          : /hand.w[oi]|manual(?:ly)?[ -]w|handwind/i.test(movement)
            ? "Manual"
            : /quartz|mecaquartz|battery.powered|vh31|1L45|\bvk6\d\b/i.test(
                  movement,
                )
              ? "Quartz"
              : "Unknown";
  const size =
    tagged(/^Case Size:\s*\d{2}(?:\.\d+)?$/i) ||
    info.match(
      /(?:case (?:dimensions|width|diameter|size)|diameter)\s*:?\s*(\d{2}(?:\.\d+)?)\s*mm/i,
    )?.[1] ||
    info.match(/\b([2-5]\d(?:\.\d+)?)\s*mm\b/i)?.[1];
  const water =
    info.match(
      /(?:water[ -]resistan\w*|depth rating|w\/r)\D{0,24}(\d{1,4})\s*(m\b|metres?|meters?|bar|atm)/i,
    ) ||
    info.match(
      /(\d{1,4})\s*(m\b|metres?|meters?|bar|atm)\s*(?:of )?(?:water|wr\b)/i,
    );
  const reserve =
    info.match(
      /(?:power reserve|battery life)\D{0,22}(\d+(?:[–-]\d+)?)\s*[- ]?(hours?|h\b|years?|months?|days?)/i,
    ) ||
    info.match(
      /(\d+)[ -](hour|year|month|day)s? (?:of )?(?:power reserve|battery life)/i,
    );
  const style: Style =
    drive === "Digital"
      ? "digital"
      : /royal oak|octagonal/i.test(name)
        ? "royal"
        : /nautilus|aquanaut/i.test(name)
          ? "nautilus"
          : /tank\b|rectangular case/i.test(info)
            ? "tank"
            : /chronograph|daytona|speedmaster/i.test(info)
              ? "chrono"
              : /diver|submariner|dive watch|rotating bezel|dive bezel|gmt.master|havelock/i.test(
                    info,
                  )
                ? "diver"
                : /vayu|field watch|pilot|military|field mechanical/i.test(info)
                  ? "field"
                  : /adventure|sport watch/i.test(info)
                    ? "sport"
                    : "classic";
  const colorWords = Object.keys(colors).join("|");
  const directDial = info.match(
    new RegExp(
      "\\b(" +
        colorWords +
        ")(?: (?:sunburst|sunray|diamond|lacquered|ceramic|textured|opaline|matte|gradient|enamel)){0,2} dial",
      "i",
    ),
  )?.[1];
  const bezelTone = info.match(
    new RegExp("\\b(" + colorWords + ")(?: ceramic)? bezel", "i"),
  )?.[1];
  const dialText =
    tagged(/^dial colou?r:/i) ||
    directDial ||
    info.match(/dial colou?r\s*:?\s*(\w+)/i)?.[1] ||
    name;
  const colorHit = dialText
    .toLowerCase()
    .split(/[^a-z]+/)
    .find((s) => colors[s]);
  const dial =
    drive === "Digital" ? "#b5bda9" : colors[colorHit ?? ""] || "#11151b";
  const finish = /black (?:resin|pvd|plastic|ceramic)|black-coated/i.test(info)
    ? "black"
    : /yellow gold|rose gold|gold.tone case/i.test(info)
      ? "gold"
      : undefined;
  const description = body
    .split(/(?<=[.!?])\s/)
    .filter(
      (s) =>
        s.length > 28 &&
        s.length < 330 &&
        !/sale |off all|warranty|order|restock|shipping|stock|batches|discount|return in|add to cart|notify me|free delivery|sign up/i.test(
          s,
        ),
    )
    .slice(0, 2)
    .join(" ");
  const story =
    description.length > 0 && description.length < 420
      ? description
      : [
          brand + " " + name + ".",
          size ? "The case measures " + size + " mm." : "",
          drive !== "Unknown"
            ? "It uses a " +
              {
                Manual: "hand-wound",
                Automatic: "self-winding",
                Digital: "digital quartz",
                Quartz: "quartz",
                Solar: "solar quartz",
              }[drive] +
              " movement."
            : "",
          "See the product page for the original design.",
        ]
          .filter(Boolean)
          .join(" ");
  return {
    brand,
    name: name || title,
    ref,
    online,
    source,
    story,
    drive,
    caliber,
    size: size ? Number(size) + " mm" : "",
    water: water
      ? water[1] +
        " " +
        (/bar|atm/i.test(water[2]) ? water[2].toUpperCase() : "m")
      : "",
    reserve: reserve
      ? reserve[1] +
        " " +
        reserve[2].toLowerCase().replace(/s$/, "").replace(/^h$/, "hour") +
        "s"
      : "",
    date: /\bdate (?:window|display|aperture)|complication:date|function: date|datejust|date at/i.test(
      info,
    ),
    finish,
    style,
    dial,
    hz: /VH31/i.test(caliber) ? 4 : undefined,
    strap: /brown leather/i.test(info)
      ? "Brown leather"
      : /leather strap/i.test(info)
        ? "Black leather"
        : /olive nato/i.test(info)
          ? "Olive NATO"
          : /nylon strap|rubber strap|resin band|silicone strap|nato\b/i.test(
                info,
              )
            ? "Black NATO"
            : finish === "gold"
              ? "Golden"
              : "Silver",
    bezel:
      style === "diver"
        ? bezelTone
          ? colors[bezelTone.toLowerCase()]
          : dial
        : style === "chrono" && /tachymeter/i.test(info)
          ? colors.black
          : undefined,
  };
}

async function read(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(5500),
    headers: {
      Accept:
        url.includes(".json") || url.includes("w/api.php")
          ? "application/json"
          : "text/html,application/xml;q=0.9,*/*;q=0.8",
      "User-Agent": "KronosWatchExplorer/2.0 (watch model search)",
    },
  });
  if (!response.ok) throw Error("Catalogue unavailable");
  return response.text();
}
function matches(q: string, text: string) {
  const key = norm(text);
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((t) => key.includes(norm(t)) || t === "watch" || t === "watches");
}
async function store(q: string, host: string, label: string) {
  const url = "https://" + host;
  const data = JSON.parse(
    await read(
      url +
        "/search/suggest.json?q=" +
        encodeURIComponent(q) +
        "&resources[type]=product",
    ),
  );
  const products: Product[] = data.resources.results.products;
  return products
    .filter(
      (p) =>
        p.vendor &&
        p.handle &&
        /^[a-z0-9-]+$/i.test(p.handle) &&
        matches(q, [p.title, p.handle, p.vendor].join(" ")) &&
        !/\b(?:strap only|watch box|watch rolls?|storage|gift card|winder|pouch)\b/i.test(
          p.title,
        ),
    )
    .slice(0, 8)
    .map((p) => parseProduct(p, label, url + "/products/" + p.handle));
}
async function casio(q: string) {
  const term = q.replace(/^casio\s+/i, "");
  const rows = await store(term, "casioau.com", "Casio Australia");
  return Promise.all(
    rows.slice(0, 5).map(async (row) => {
      let details = "";
      try {
        const text = clean(await read(row.source!));
        details =
          text.match(
            /Basic Information.{1,3500}?(?:Module \d+|A design concept)/i,
          )?.[0] ??
          text.match(/Basic Information.{1,1800}/i)?.[0] ??
          "";
      } catch {
        /* Keep name and description when detailed specs are unavailable. */
      }
      const description = row.name + " " + row.story + " " + details;
      const model = row.name.toUpperCase();
      const digit =
        /^(?:F[- ]?\d|AE[- ]?\d|A[- ]?\d|W[- ]?\d|DW[- ]?\d|B64|CA[- ]?\d)|digital (?:watch|display)|regular timekeeping: hour, minute, second, pm/i.test(
          description,
        );
      const size = details.match(
        /case size.{1,40}?\d+(?:\.\d+)?\s*[x×]\s*(\d+(?:\.\d+)?)/i,
      )?.[1];
      const module = details.match(/Module (\d+)/i)?.[1] ?? "";
      const water = details.match(/(\d+)[- ]meter water resistance/i)?.[1];
      const battery = details.match(/battery life:\s*(\d+) years/i)?.[1];
      const solar = /solar/i.test(description);
      const watch: Watch = {
        ...row,
        brand: "Casio",
        drive: digit ? "Digital" : solar ? "Solar" : "Quartz",
        ref: model,
        style: digit
          ? "digital"
          : /^(?:GA|GMA|GM)-?2100/.test(model)
            ? "royal"
            : row.style,
        dial: digit ? "#acb6a1" : row.dial,
        finish: /resin band/i.test(details) ? "black" : row.finish,
        strap: /resin band/i.test(details) ? "Black NATO" : row.strap,
        size: size ? size + " mm" : row.size,
        water: water
          ? water + " m"
          : details.includes("Water resistant")
            ? "Splash resistant"
            : row.water,
        reserve: battery ? battery + " years" : row.reserve,
        caliber: module,
      };
      return watch;
    }),
  );
}
async function delhi(q: string) {
  const base = "https://delhiwatchcompany.com";
  const data = JSON.parse(await read(base + "/products.json?limit=250"));
  const titles = data.products as {
    title: string;
    body_html: string;
    handle: string;
  }[];
  const hits = titles.filter(
    (p) =>
      matches(q, "DWC Delhi Watch Company " + p.title) &&
      !/(?:bracelet|strap)$/i.test(p.title),
  );
  return Promise.all(
    hits.slice(0, 10).map(async (p, i) => {
      const url = base + "/products/" + encodeURIComponent(p.handle);
      let details = "";
      if (i < 4)
        try {
          const page = await read(url);
          details = clean(
            page.match(/<li><strong>(?:Watch )?Case[^]*?<\/ul>/i)?.[0] ||
              page.match(/<p>Movement<br>[^]*?Warranty/i)?.[0] ||
              "",
          );
        } catch {
          /* Use the summary in the public product feed. */
        }
      return parseProduct(
        {
          title: p.title,
          body: p.body_html,
          tags: details ? ["Specs: " + details] : [],
          handle: p.handle,
          vendor: "Delhi Watch Company",
        },
        "Delhi Watch Company",
        url,
      );
    }),
  );
}
async function india(q: string, brand: string, host: string) {
  const base = "https://www." + host;
  const search =
    q.replace(new RegExp("^" + brand + "\\s*", "i"), "") || "watch";
  const html = await read(
    brand === "Maxima"
      ? base + "/sitemap.xml"
      : base + "/search?q=" + encodeURIComponent(search),
  );
  const paths = [
    ...new Set(
      Array.from(
        html.matchAll(/\/products?\/([a-zA-Z0-9-]+)(\.html|\/)/g),
        (m) => m[0],
      ).filter(
        (path) =>
          matches(search, brand + " " + path) && !path.includes("gift-card"),
      ),
    ),
  ];
  const out = await Promise.allSettled(
    paths.slice(0, 4).map(async (path) => {
      const url = base + path,
        raw = await read(url);
      const full = clean(raw),
        title = clean(raw.match(/<title>([^]*?)<\/title>/i)?.[1] || "").replace(
          /Buy Online |\s*\|.*/gi,
          "",
        );
      if (!title || !matches(search, title + path) || /not found/i.test(title))
        throw Error();
      const ref = path
        .split("-")
        .at(-1)!
        .replace(/\.html|\//, "")
        .toUpperCase();
      const body =
        full.match(/Meet the Maxima[^]*?Model:/i)?.[0].replace(/Model:$/, "") ||
        "";
      const tags =
        full.match(/Glass Material[^]*?More Info/i)?.[0] ||
        full.match(/Watch Attributes[^]*?GENDER/i)?.[0] ||
        "";
      return parseProduct(
        {
          vendor: brand,
          title,
          body,
          tags: ["Details: " + tags],
          handle: path,
          ref,
        },
        brand,
        url,
      );
    }),
  );
  return out.flatMap((a) => (a.status === "fulfilled" ? [a.value] : []));
}
async function wiki(q: string) {
  const data = JSON.parse(
    await read(
      "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
        encodeURIComponent(q + " watch") +
        "&gsrlimit=5&prop=extracts&exintro=1&explaintext=1&exlimit=5&format=json&formatversion=2",
    ),
  );
  const pages: { title: string; extract: string }[] = data.query?.pages ?? [];
  return pages
    .filter(
      (a) =>
        a.extract &&
        matches(q, a.title) &&
        /\b(?:wristwatch|watch|timepiece|chronograph)\b/i.test(
          a.extract.slice(0, 280),
        ) &&
        !/manufacturer|company|brand of|smartwatch|watchmaker/i.test(
          a.extract.slice(0, 155),
        ),
    )
    .map((a) => {
      const brand = a.title.split(" ")[0];
      return parseProduct(
        { vendor: brand, title: a.title, body: a.extract, handle: "" },
        "Wikipedia (CC BY-SA)",
        "https://en.wikipedia.org/wiki/" +
          encodeURIComponent(a.title.replaceAll(" ", "_")),
      );
    });
}
export async function search(q: string) {
  const query = q
    .trim()
    .replace(/^ap\b/i, "Audemars Piguet")
    .replace(/^pp\b/i, "Patek Philippe")
    .replace(/^parado\b/i, "Rado");
  const providers: Promise<Watch[]>[] = [];
  const regional = [
    ["Titan", "titan.co.in"],
    ["Fastrack", "fastrack.in"],
    ["Sonata", "sonatawatches.in"],
    ["Maxima", "maximawatches.com"],
  ].find(([name]) => query.toLowerCase().includes(name.toLowerCase()));
  if (regional) providers.push(india(query, ...(regional as [string, string])));
  else if (/\bdwc\b|delhi watch/i.test(query)) providers.push(delhi(query));
  else if (/casio|g-shock|^f-?91|^ga-?2100|^dw-?\d/i.test(query))
    providers.push(casio(query), wiki(query));
  else if (/timex|^tw[0-9]/i.test(query))
    providers.push(
      store(query.replace(/^timex\s+/i, ""), "timex.com", "Timex"),
    );
  else {
    providers.push(
      store(query, "teddybaldassarre.com", "Teddy Baldassarre"),
      store(query, "wristaficionado.com", "Wrist Aficionado"),
      wiki(query),
    );
  }
  const res = await Promise.allSettled(providers);
  const unique = new Map<string, Watch>();
  for (const r of res)
    if (r.status === "fulfilled")
      for (const w of r.value)
        if (!unique.has(watchKey(w))) unique.set(watchKey(w), w);
  return {
    matches: [...unique.values()].slice(0, 15),
    offline: res.every((r) => r.status === "rejected"),
  };
}
const cache = new Map<
  string,
  { time: number; result: ReturnType<typeof search> }
>();
export const middleware: Connect.NextHandleFunction = async (
  req,
  res,
  next,
) => {
  const url = new URL(req.url || "/", "http://localhost");
  if (url.pathname !== "/api/watches") return next();
  const q = (url.searchParams.get("q") || "").trim();
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET" || norm(q).length < 2 || q.length > 86) {
    res.statusCode = 400;
    res.end('{"matches":[]}');
    return;
  }
  const key = q.toLowerCase();
  let item = cache.get(key);
  if (!item || Date.now() - item.time > 600000) {
    if (cache.size > 160) cache.delete(cache.keys().next().value!);
    item = { time: Date.now(), result: search(q) };
    cache.set(key, item);
  }
  try {
    const data = await item.result;
    if (data.offline) cache.delete(key);
    res.end(JSON.stringify(data));
  } catch {
    cache.delete(key);
    res.statusCode = 502;
    res.end('{"matches":[],"offline":true}');
  }
};
