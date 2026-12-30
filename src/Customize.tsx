import { useState } from "react";
import { Box, ArrowRight } from "lucide-react";
import { type Watch, type Drive, type Style } from "./model/catalog";

const cases: Record<Style, string> = {
  classic: "Round · dress",
  field: "Round · field",
  pilot: "Round · pilot",
  diver: "Dive bezel",
  chrono: "Chronograph",
  sport: "Sport",
  royal: "Octagonal",
  nautilus: "Porthole",
  tank: "Rectangular",
  digital: "Rectangular LCD",
};
const drives: Record<Drive, string> = {
  Automatic: "Automatic",
  Manual: "Hand-wound",
  Quartz: "Quartz",
  Digital: "Digital quartz",
  Solar: "Solar quartz",
  Unknown: "Unconfirmed",
};
export function Customize({
  watch,
  query,
  load,
}: {
  watch?: Watch;
  query: string;
  load: (w: Watch) => void;
}) {
  const [drive, setDrive] = useState<Drive>(watch?.drive ?? "Unknown");
  const [style, setStyle] = useState<Style>(watch?.style ?? "classic");
  const [brand, ...model] = query.trim().split(/\s+/);
  const electric = drive === "Digital" || drive === "Quartz";
  const shape = style === "digital";
  return (
    <form
      className="custom"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const get = (k: string) => String(data.get(k) ?? "").trim();
        const name = get("name"),
          brand = get("brand");
        if (!name || !brand) return;
        const finish = get("case");
        const sameMovement = watch?.drive === drive;
        load({
          brand,
          name,
          style,
          drive,
          ref: get("reference"),
          caliber: get("caliber"),
          size: get("size"),
          water: get("water"),
          reserve: get("reserve"),
          strap: watch?.strap ?? "Silver",
          dial: shape ? "#b2bca8" : get("dial"),
          bezel: style === "diver" ? get("bezel") : undefined,
          finish: finish === "black" || finish === "gold" ? finish : undefined,
          date: get("date") === "on" && !shape,
          story:
            "Your " +
            cases[style].toLowerCase().replace(" · ", " ") +
            " design" +
            (drive === "Unknown"
              ? "."
              : " with a " + drives[drive].toLowerCase() + " movement.") +
            " This model uses your settings. Check the manufacturer’s specifications for the original watch.",
          custom: true,
          extra: "Custom model",
          hz: sameMovement ? watch.hz : undefined,
        });
      }}
    >
      <h2>Model a watch</h2>
      <label>
        Brand
        <input
          required
          pattern=".*\S.*"
          maxLength={50}
          name="brand"
          defaultValue={watch?.brand ?? brand}
          placeholder="Brand"
        />
      </label>
      <label>
        Model
        <input
          required
          pattern=".*\S.*"
          maxLength={80}
          name="name"
          defaultValue={watch?.name ?? model.join(" ")}
          placeholder="Watch name"
        />
      </label>
      <label>
        Case shape
        <select
          value={style}
          onChange={(e) => {
            const v = e.target.value as Style;
            setStyle(v);
            if (v === "digital") setDrive("Digital");
            else if (drive === "Digital") setDrive("Quartz");
          }}
        >
          {Object.entries(cases).map(([k, s]) => (
            <option key={k} value={k}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Movement
        <select
          value={drive}
          onChange={(e) => {
            const v = e.target.value as Drive;
            setDrive(v);
            if (v === "Digital") setStyle("digital");
            else if (shape) setStyle("classic");
          }}
        >
          {Object.entries(drives).map(([k, s]) => (
            <option key={k} value={k}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Case finish
        <select name="case" defaultValue={watch?.finish ?? "steel"}>
          <option value="steel">Steel</option>
          <option value="gold">Gold</option>
          <option value="black">Black</option>
        </select>
      </label>
      {!shape && (
        <label>
          Dial color
          <input
            type="color"
            name="dial"
            defaultValue={watch?.dial ?? "#152e49"}
          />
        </label>
      )}
      {style === "diver" && (
        <label>
          Bezel color
          <input
            type="color"
            name="bezel"
            defaultValue={watch?.bezel ?? "#173547"}
          />
        </label>
      )}
      {!shape && style !== "tank" && (
        <label className="date">
          <input type="checkbox" name="date" defaultChecked={watch?.date} />
          Date window
        </label>
      )}
      <details>
        <summary>Optional specifications</summary>
        <div>
          {[
            ["reference", "Reference", watch?.ref],
            ["caliber", "Calibre", watch?.caliber],
            ["size", "Case size", watch?.size],
            ["water", "Water resistance", watch?.water],
            [
              "reserve",
              electric ? "Battery life" : "Power reserve",
              watch?.reserve,
            ],
          ].map(([key, title, value]) => (
            <label key={key}>
              {title}
              <input maxLength={24} name={key} defaultValue={value} />
            </label>
          ))}
        </div>
      </details>
      <button className="cta">
        <Box />
        Build model
        <ArrowRight />
      </button>
    </form>
  );
}
