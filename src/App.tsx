import { useState, useRef, useEffect, useMemo } from "react";
import {
  ArrowRight,
  Bookmark,
  Box,
  ChevronRight,
  CircleHelp,
  Cog,
  Eye,
  EyeOff,
  Layers,
  Maximize,
  Minimize,
  Minus,
  Mouse,
  Move3d,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Waves,
  Clock3,
  WatchIcon,
  X,
  Globe,
  ChevronLeft,
  ArrowUpRight,
  Check,
  Battery,
  ScanLine,
  LoaderCircle,
  Settings2,
} from "lucide-react";
import {
  catalog,
  driveLabel,
  findWatches,
  isElectric,
  straps,
  type Strap,
  type Watch,
  watchKey,
} from "./model/catalog";
import {
  modes,
  movementParts,
  outerParts,
  runs,
  type Mode,
} from "./model/parts";
import { Customize } from "./Customize";
import { Viewer, type Action } from "./scene/Viewer";
import { fabric } from "./scene/art";

type Saved = { watch: Watch; strap: Strap };
function local() {
  try {
    const a = JSON.parse(localStorage.getItem("kronos-saved") || "[]");
    if (Array.isArray(a))
      return a.filter(
        (x) => x?.watch?.brand && straps.includes(x.strap),
      ) as Saved[];
  } catch {}
  return [];
}
const modeIcons = [Box, Layers, Cog];
function Lookup({
  load,
  close,
  create,
}: {
  create: (q: string) => void;
  load: (w: Watch) => void;
  close: () => void;
}) {
  const [q, set] = useState(""),
    [web, results] = useState<Watch[]>([]),
    [status, note] = useState(""),
    [active, focus] = useState(-1);
  const pending = useRef(false);
  const found = findWatches(q),
    all = [...found, ...web];
  function choose(w: Watch) {
    load(w);
    close();
  }
  useEffect(() => {
    const c = new AbortController();
    const query = q.trim();
    if (query.length < 2) {
      note("");
      return;
    }
    note("Searching online…");
    if (location.protocol === "file:") {
      note("Offline collection · Use npm start for online results");
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/watches?q=" + encodeURIComponent(query), {
          signal: c.signal,
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!Array.isArray(data.matches)) throw Error();
        if (!c.signal.aborted) {
          if (pending.current && data.matches.length) {
            choose(data.matches[0]);
            return;
          }
          results(data.matches);
          note(
            data.matches.length
              ? "Online matches"
              : data.offline
                ? "Online sources unavailable"
                : "No further matches online",
          );
        }
      } catch {
        if (!c.signal.aborted) note("Online sources unavailable");
      }
    }, 380);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [q]);
  useEffect(() => {
    if (active >= 0)
      document
        .getElementById("hit-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active]);
  function row(w: Watch, i: number) {
    return (
      <button
        id={"hit-" + i}
        key={i}
        className={"row " + (i === active ? "selected" : "")}
        onClick={() => choose(w)}
      >
        <span
          className={"mini " + w.style}
          style={{
            background: w.dial,
            borderColor:
              w.bezel ?? (w.finish === "gold" ? "#eabb6f" : "#909396"),
          }}
        />
        <span>
          <b>
            {w.brand} {w.name}
          </b>
          <small>
            {[w.ref, w.online || driveLabel(w)].filter(Boolean).join("  ·  ")}
          </small>
        </span>
        <ChevronRight size={17} />
      </button>
    );
  }
  return (
    <>
      <button aria-label="Close search" className="scrim" onClick={close} />
      <div className="lookup">
        <form
          className="query"
          onSubmit={(e) => {
            e.preventDefault();
            const hit = all[active < 0 ? 0 : active];
            if (hit) choose(hit);
            else pending.current = true;
          }}
        >
          <Search />
          <input
            autoFocus
            aria-label="Search watches"
            value={q}
            maxLength={86}
            placeholder="Search by brand, model or reference…"
            onChange={(e) => {
              pending.current = false;
              set(e.target.value);
              results([]);
              focus(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                focus(
                  Math.max(
                    0,
                    Math.min(
                      all.length - 1,
                      active + (e.key === "ArrowDown" ? 1 : -1),
                    ),
                  ),
                );
              }
            }}
          />
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </form>
        <div className="results">
          {found.length > 0 && (
            <div className="sectionlabel">
              {q.trim() ? "In the collection" : "Popular watches"}
            </div>
          )}
          {found.map(row)}
          {status && (
            <div className="sectionlabel">
              {status.endsWith("…") ? (
                <LoaderCircle className="spin" size={15} />
              ) : (
                <Globe size={15} />
              )}
              {status}
            </div>
          )}
          {web.map((w, i) => row(w, i + found.length))}
          {!all.length && !status.endsWith("…") && (
            <p className="empty">
              No matching watch found. Try the brand and model together, or
              enter a reference number.
            </p>
          )}
          <button className="create" onClick={() => create(q)}>
            <Settings2 />
            Model a watch manually
            <ChevronRight />
          </button>
        </div>
      </div>
    </>
  );
}
function App() {
  const [query, changeQuery] = useState("");
  const [watch, select] = useState(catalog[0]),
    [strap, change] = useState<Strap>(watch.strap);
  const [mode, view] = useState<Mode>("Assembled"),
    [removed, hide] = useState<string[]>([]),
    [selected, pick] = useState("");
  const [paused, pause] = useState(false),
    [speed, rate] = useState(1),
    [large, expand] = useState(false);
  const [panel, show] = useState(""),
    [saved, save] = useState(local),
    [message, notify] = useState("");
  const action = useRef<((cmd: Action) => void) | null>(null);
  const running = runs(watch, removed),
    inner = mode === "Movement";
  const parts = inner ? movementParts(watch) : outerParts(watch);
  const current = parts.find((a) => a.id === selected);
  const savedIndex = saved.findIndex(
    (x) => watchKey(x.watch) === watchKey(watch) && x.strap === strap,
  );
  const fabrics = useMemo(
    () => straps.map((s) => fabric(s).toDataURL("image/jpeg", 0.94)),
    [],
  );
  const electric = isElectric(watch);
  function setMode(v: Mode) {
    if (!large) {
      document.querySelector("aside")?.scrollTo(0, 0);
      if (window.scrollY > 0)
        document.querySelector(".stage")?.scrollIntoView();
    }
    pick("");
    view(v);
    action.current?.("reset");
    if (v === "Movement") hide((r) => r.filter((id) => id !== "engine"));
  }
  function load(w: Watch, s = w.strap) {
    select(w);
    change(s);
    hide([]);
    pause(false);
    rate(1);
    expand(false);
    show("");
    setMode("Assembled");
    window.scrollTo(0, 0);
  }
  function toggle(id: string) {
    hide(
      removed.includes(id) ? removed.filter((p) => id !== p) : [...removed, id],
    );
  }
  function remember(i = savedIndex) {
    const next =
      i < 0 ? [{ watch, strap }, ...saved] : saved.filter((_, j) => i !== j);
    save(next);
    try {
      localStorage.setItem("kronos-saved", JSON.stringify(next));
      notify(i < 0 ? "Watch and strap saved" : "Removed from saved");
    } catch {
      notify("Saved list updated for this session only");
    }
  }
  useEffect(() => {
    const t = setTimeout(() => notify(""), 2300);
    return () => clearTimeout(t);
  }, [message]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (panel) show("");
        else if (large) expand(false);
        else if (selected) pick("");
        else setMode("Assembled");
      }
      if (panel || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        e.preventDefault();
        expand(false);
        window.scrollTo(0, 0);
        show("search");
      }
      if (e.key === "+" || e.key === "=") action.current?.("plus");
      if (e.key === "-") action.current?.("minus");
      if (e.key === "0") {
        pick("");
        action.current?.("reset");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel, large, selected]);
  const brand = watch.brand;
  const specs = [
    {
      icon: Cog,
      label: "Movement",
      value: driveLabel(watch) + (watch.caliber ? " · " + watch.caliber : ""),
    },
    { icon: WatchIcon, label: "Case size", value: watch.size },
    { icon: Waves, label: "Water resistance", value: watch.water },
    {
      icon: electric ? Battery : Clock3,
      label:
        electric && watch.drive !== "Solar" ? "Battery life" : "Power reserve",
      value: watch.reserve,
    },
  ];
  const unknown = watch.drive === "Unknown";
  const partSelect = (id: string) => pick(id === selected ? "" : id);
  function expandSpec() {
    return (
      <>
        {specs.map(({ icon: Icon, label, value }) => (
          <div className="spec" key={label}>
            <Icon />
            {label}
            <strong>{value || "Not listed"}</strong>
          </div>
        ))}
      </>
    );
  }
  const assembled = mode === "Assembled";
  return (
    <div className={"app " + (large ? "wide" : "")}>
      <header>
        <button
          className="logo"
          onClick={() => load(catalog[0])}
          aria-label="Kronos home"
        >
          <img src="/mark.svg" alt="" />
          KRONOS
        </button>
        <div className="search">
          <button
            className="bar"
            aria-label="Search watches"
            onClick={() => show("search")}
          >
            <Search />
            <span>Search by brand, model or reference...</span>
            <kbd>/</kbd>
          </button>
          {panel === "search" && (
            <Lookup
              create={(q) => {
                changeQuery(q);
                show("create");
              }}
              load={load}
              close={() => show("")}
            />
          )}
        </div>
        <nav>
          <button onClick={() => show("saved")} aria-label="Saved watches">
            <Bookmark />
            <span>Saved{saved.length ? " (" + saved.length + ")" : ""}</span>
          </button>
          <span className="divide" />
          <button aria-label="Help" title="Help" onClick={() => show("help")}>
            <CircleHelp />
          </button>
        </nav>
      </header>
      <main>
        <section className="stage">
          <div className="dots" />
          <div className="shadow" />
          <Viewer
            watch={watch}
            strap={strap}
            mode={mode}
            removed={removed}
            selected={selected}
            running={running && !paused}
            speed={speed}
            pick={partSelect}
            action={action}
          />
          <div className="tabs">
            {modes.map((v, i) => {
              const Icon = modeIcons[i];
              return (
                <button
                  key={v}
                  className={v === mode ? "active" : ""}
                  aria-pressed={v === mode}
                  onClick={() => setMode(v)}
                >
                  <Icon />
                  {v}
                </button>
              );
            })}
          </div>
          <div className="zoom">
            <button
              aria-label="Zoom in"
              title="Zoom in (+)"
              onClick={() => action.current?.("plus")}
            >
              <Plus />
            </button>
            <button
              aria-label="Zoom out"
              title="Zoom out (−)"
              onClick={() => action.current?.("minus")}
            >
              <Minus />
            </button>
            <span />
            <button
              aria-label="Reset view"
              title="Reset view (0)"
              onClick={() => {
                pick("");
                action.current?.("reset");
              }}
            >
              <RotateCcw />
            </button>
            <button
              aria-label={large ? "Exit fullscreen" : "Fullscreen"}
              title={large ? "Exit fullscreen" : "Fullscreen"}
              onClick={() => expand(!large)}
            >
              {large ? <Minimize /> : <Maximize />}
            </button>
          </div>
          <div className="footstage">
            <button
              className="running"
              disabled={!running}
              onClick={() => pause(!paused)}
              title={paused ? "Resume movement" : "Pause movement"}
              aria-label={paused ? "Resume movement" : "Pause movement"}
            >
              {paused || !running ? <Play /> : <Pause />}
              <i className={running && !paused ? "on" : ""} />
              {running ? (paused ? "Paused" : "Running") : "Stopped"}
            </button>
            <div className="hints">
              <Move3d />
              Drag to rotate
              <span />
              <Mouse />
              Scroll to zoom
            </div>
          </div>
        </section>
        <aside>
          {assembled ? (
            <div className="summary">
              <div className="intro">
                <button
                  className={"bookmark " + (savedIndex >= 0 ? "marked" : "")}
                  title={
                    savedIndex >= 0
                      ? "Remove saved watch"
                      : "Save watch and strap"
                  }
                  aria-label="Save watch and strap"
                  aria-pressed={savedIndex >= 0}
                  onClick={() => remember()}
                >
                  <Bookmark />
                </button>
                <div className="eyebrow">{brand}</div>
                <h1 className={watch.name.length > 22 ? "long" : ""}>
                  {watch.name}
                </h1>
                <div className="reference">
                  {watch.ref
                    ? "Ref. " + watch.ref
                    : watch.extra || driveLabel(watch)}
                  {watch.online && <> · Web match</>}
                  {watch.custom && watch.ref && <> · Custom model</>}
                </div>
                <p className="story">{watch.story}</p>
                {watch.online && (
                  <small className="estimate">
                    Approximate model from {watch.online}.{" "}
                    <a target="_blank" rel="noreferrer" href={watch.source}>
                      View source <ArrowUpRight />
                    </a>
                  </small>
                )}
              </div>
              <div className="specs block">
                <div className="rowTitle">
                  <h2>Specifications</h2>
                  <button className="more" onClick={() => show("details")}>
                    View all <ChevronRight />
                  </button>
                </div>
                {expandSpec()}
              </div>
              <div className="config block">
                <div className="rowTitle">
                  <h2>Strap</h2>
                  <span>{strap}</span>
                </div>
                <div className="swatches">
                  {straps.map((s, i) => (
                    <button
                      key={s}
                      className={s === strap ? "chosen" : ""}
                      title={s}
                      aria-label={s}
                      aria-pressed={s === strap}
                      onClick={() => change(s)}
                    >
                      <img alt="" src={fabrics[i]} />
                      {s === strap && (
                        <i>
                          <Check />
                        </i>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <button className="cta" onClick={() => setMode("Movement")}>
                <Cog />
                Explore movement
                <ArrowRight />
              </button>
            </div>
          ) : (
            <div className="inspector">
              <button className="return" onClick={() => setMode("Assembled")}>
                <ChevronLeft />
                Back to watch
              </button>
              <div className="eyebrow">
                {watch.brand} · {watch.name}
              </div>
              <h1 className="long">
                {inner
                  ? watch.caliber
                    ? (watch.caliber.match(/^\d+$/) ? "Calibre " : "") +
                      watch.caliber
                    : unknown
                      ? "Movement unknown"
                      : driveLabel(watch) + " movement"
                  : "Exploded view"}
              </h1>
              <p>
                {inner
                  ? unknown
                    ? "This source does not identify a movement. The plate shows the position of the mechanism inside the case."
                    : driveLabel(watch) +
                      " · Select a component to learn how it works. Use the eye to remove or refit it."
                  : "Rotate the separated layers or select one below. Use the eye to remove or refit a part."}
              </p>
              {inner && unknown && (
                <button className="create" onClick={() => show("edit")}>
                  Set movement <ArrowRight />
                </button>
              )}
              {!running && (
                <p className="warning">
                  Movement stopped. Reinstall the missing drive components to
                  restart it.
                </p>
              )}
              {inner && !unknown && (
                <div className="speed">
                  <button onClick={() => pause(!paused)} disabled={!running}>
                    {paused ? <Play /> : <Pause />}
                    {paused ? "Resume" : "Pause"}
                  </button>
                  {[0.25, 1, 4].map((n) => (
                    <button
                      key={n}
                      className={speed === n ? "speedon" : ""}
                      onClick={() => rate(n)}
                    >
                      {n}×
                    </button>
                  ))}
                </div>
              )}
              <div className="partlist">
                {parts.map((p, i) => (
                  <div key={p.id} className={selected === p.id ? "open" : ""}>
                    <div className="part">
                      <button
                        onClick={() => partSelect(p.id)}
                        aria-expanded={selected === p.id}
                      >
                        <span>0{i + 1}</span>
                        {p.name}
                        <ChevronRight />
                      </button>
                      <button
                        title={removed.includes(p.id) ? "Reinstall" : "Remove"}
                        aria-label={
                          (removed.includes(p.id) ? "Reinstall " : "Remove ") +
                          p.name
                        }
                        onClick={() => toggle(p.id)}
                      >
                        {removed.includes(p.id) ? (
                          <EyeOff color="#ff814c" />
                        ) : (
                          <Eye />
                        )}
                      </button>
                    </div>
                    {selected === p.id && (
                      <div className="explanation">
                        {p.info}
                        {p.id === "engine" && (
                          <button onClick={() => setMode("Movement")}>
                            Explore movement <ArrowRight />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {current && (
                <button
                  className="next"
                  onClick={() =>
                    pick(parts[(parts.indexOf(current) + 1) % parts.length].id)
                  }
                >
                  Next component <ArrowRight />
                </button>
              )}
              <small className="estimate">
                {inner
                  ? "Illustrative layout. Gear positions and speeds are simplified."
                  : "Layer spacing is expanded for inspection."}
              </small>
              <button
                className="cta"
                onClick={() => {
                  hide([]);
                  pause(false);
                  rate(1);
                  setMode("Assembled");
                }}
              >
                <Box />
                Assemble all
                <ArrowRight />
              </button>
            </div>
          )}
        </aside>
      </main>
      {["saved", "help", "details", "create", "edit"].includes(panel) && (
        <div className="overlay" onClick={() => show("")}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={panel}
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              className="close"
              aria-label="Close"
              onClick={() => show("")}
            >
              <X />
            </button>
            {panel === "create" || panel === "edit" ? (
              <Customize
                query={query}
                watch={panel === "edit" ? { ...watch, strap } : undefined}
                load={load}
              />
            ) : panel === "saved" ? (
              <>
                <h2>Saved watches</h2>
                {saved.length ? (
                  saved.map(({ watch: w, strap: s }, i) => (
                    <div className="saved" key={i}>
                      <button className="row" onClick={() => load(w, s)}>
                        <img src={fabrics[straps.indexOf(s)]} alt="" />
                        <span>
                          <b>
                            {w.brand} {w.name}
                          </b>
                          <small>
                            {w.ref} · {s}
                          </small>
                        </span>
                      </button>
                      <button
                        aria-label="Remove saved watch"
                        onClick={() => remember(i)}
                      >
                        <X />
                      </button>
                    </div>
                  ))
                ) : (
                  <p>
                    Use the bookmark next to a watch to save it with your chosen
                    strap on this device.
                  </p>
                )}
              </>
            ) : panel === "details" ? (
              <>
                <div className="eyebrow">{brand}</div>
                <h2>{watch.name}</h2>
                {expandSpec()}
                {watch.ref && (
                  <div className="spec">
                    <ScanLine />
                    Reference<strong>{watch.ref}</strong>
                  </div>
                )}
                <div className="spec">
                  <Settings2 />
                  Display
                  <strong>
                    {watch.style === "digital"
                      ? "Digital LCD"
                      : watch.style === "chrono"
                        ? "Chronograph"
                        : brand === "Maxima"
                          ? "Analog-digital"
                          : "Analog"}
                  </strong>
                </div>
                <p>
                  These 3D models illustrate design and operation. Dimensions,
                  internal layouts and replacement straps are visual
                  approximations. “Not listed” means the specification is
                  unavailable.
                </p>
                <button className="create" onClick={() => show("edit")}>
                  <Settings2 />
                  Customize model
                  <ChevronRight />
                </button>
                {watch.source && (
                  <a href={watch.source} target="_blank" rel="noreferrer">
                    View {watch.online || "manufacturer"} page <ArrowUpRight />
                  </a>
                )}
              </>
            ) : (
              <>
                <h2>Using Kronos</h2>
                <p>
                  <b>Find a watch</b>
                  <br />
                  Press / to search the built-in collection and online
                  catalogues. Add the reference for more precise results. Online
                  designs are inferred from product descriptions. If a reference
                  is missing, choose “Model a watch manually” at the bottom of
                  search.
                </p>
                <p>
                  <b>Inspect the model</b>
                  <br />
                  Drag to rotate, pinch or scroll to zoom, and use two fingers
                  or Shift-drag to pan. Press 0 to reset. Escape closes a panel
                  or leaves a view.
                </p>
                <p>
                  <b>Look inside</b>
                  <br />
                  Exploded separates the case layers. Movement shows a
                  simplified working diagram. Select a part to learn about it,
                  or use its eye icon to test what happens without it.
                </p>
                <p>
                  <b>Customize</b>
                  <br />
                  Try any of the six straps and bookmark the combinations you
                  like. They stay in this browser.
                </p>
              </>
            )}
          </section>
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  );
}
export default App;
