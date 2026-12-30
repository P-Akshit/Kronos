import test from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  findWatches,
  straps,
  watchKey,
} from "../src/model/catalog.ts";
import { movementParts, outerParts, runs } from "../src/model/parts.ts";
import { parseProduct } from "../server/search.ts";
test("catalogue IDs, default bands and styles", () => {
  assert.equal(new Set(catalog.map(watchKey)).size, catalog.length);
  assert.deepEqual(straps, [
    "Silver",
    "Golden",
    "Black leather",
    "Brown leather",
    "Olive NATO",
    "Black NATO",
  ]);
  for (const w of catalog) {
    assert.ok(straps.includes(w.strap));
    assert.ok(/^#[\da-f]{6}$/i.test(w.dial));
    assert.ok(movementParts(w).length >= 4);
  }
});
test("model names, aliases and mixed punctuation", () => {
  for (const [q, name] of Object.entries({
    "Casio F91W": "F-91W",
    "F-91W": "F-91W",
    "HMT Sona": "Sona",
    dwc: "Everest III",
    "Delhi Watch Company": "Everest III",
    ap: "Royal Oak",
    pp: "Nautilus",
    Seamaster: "Seamaster Diver 300M",
    Parado: "Captain Cook",
    Rolex: "Submariner Date",
    "126610lv": "Submariner Date",
    T2N651: "Weekender",
    titan: "Edge",
    Fastrack: "Black Analog",
    Sonata: "Poze",
    MAXIMA: "Adventure",
    "DWC Vayu IV": "Vayu IV",
  }))
    assert.equal(findWatches(q)[0]?.name, name, q);
  assert.equal(findWatches("xxxyyyzzz").length, 0);
});
test("movement removal stops timekeeping and nonessential parts do not", () => {
  for (const w of catalog) {
    assert.equal(runs(w, []), true);
    assert.equal(runs(w, ["back", "band", "dial", "hands"]), true);
    assert.equal(runs(w, ["engine"]), false);
    for (const p of [...movementParts(w), ...outerParts(w)])
      assert.equal(runs(w, [p.id]), !p.required);
  }
});
test("the LCD has a driver and no mechanical hand train", () => {
  const f = findWatches("casio f91w")[0];
  assert.equal(f.style, "digital");
  assert.equal(f.caliber, "593");
  assert.ok(!outerParts(f).some((p) => p.id === "hands"));
  assert.ok(!movementParts(f).some((p) => p.id === "train"));
  assert.equal(runs(f, ["driver"]), false);
  assert.equal(runs(f, ["contacts"]), true);
  assert.equal(runs(f, ["cell"]), false);
});
test("rotor belongs only to automatic watches", () => {
  const a = findWatches("Rolex")[0],
    m = findWatches("Sona")[0];
  assert.equal(m.drive, "Manual");
  assert.ok(!movementParts(m).some((p) => p.id === "rotor"));
  assert.ok(movementParts(a).some((p) => p.id === "rotor"));
  assert.equal(runs(a, ["rotor"]), true);
  assert.equal(runs(a, ["barrel"]), false);
});
test("web product parser handles different case and dial colors, movement, units and plain text", () => {
  const w = parseProduct(
    {
      vendor: "Example",
      title: "Example 40mm Gold Black Diamond Dial",
      tags: ["Movement:Automatic"],
      handle: "black",
      body: "<b>The black diamond dial</b> has an elegant look. Caliber 9999 with a 72-hour power reserve. Water resistance: 100 m.",
    },
    "Example",
    "https://example.com/",
  );
  assert.equal(w.drive, "Automatic");
  assert.equal(w.size, "40 mm");
  assert.equal(w.water, "100 m");
  assert.equal(w.reserve, "72 hours");
  assert.equal(w.dial, "#0a0d10");
  assert.equal(w.caliber, "9999");
  assert.ok(!w.story.includes("<"));
});
test("unspecified measurements and unknown movements stay missing", () => {
  const w = parseProduct(
    {
      vendor: "Example",
      title: "Pilot",
      handle: "pilot",
      body: "An unlisted wristwatch with a textured dial.",
    },
    "Example",
    "https://example.com/",
  );
  assert.equal(w.drive, "Unknown");
  assert.equal(w.size, "");
  assert.equal(w.water, "");
  assert.equal(w.reserve, "");
  assert.equal(movementParts(w).length, 0);
  assert.notEqual(w.dial, "#8f232c");
});
