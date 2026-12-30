# Kronos

Search for a watch, rotate its 3D model, try on six straps and explore the movement. Kronos includes 34 watch profiles, online catalogue search and a manual model builder.

## Open the downloaded copy

Extract the entire `NN` folder before opening it.

- **Quick offline view** — Open `Kronos.html` in a current browser. The watch profiles, fonts, geometry and textures are bundled. Online search needs the local server below.
- **Full version with live search** — Install Node.js 24.5 or later. Open a terminal in the extracted `NN` folder and run the following command. The ready-made build runs without a dependency install.

```sh
npm start
```

Visit [http://127.0.0.1:3000](http://127.0.0.1:3000). Stop the server with Ctrl+C. Optional environment variables `PORT` and `HOST` change the binding. The default is local to your computer.

Use a WebGL 2 browser with hardware acceleration for the interactive model. When WebGL 2 is unavailable, Kronos offers a simpler 2D preview. Use `Kronos.html` for offline viewing. The root `index.html` is the Vite source entry point.

## Explore

1. Click search or press /. Try **Casio F91W**, **HMT Sona**, **DWC Everest**, **Seamaster**, **Royal Oak**, **PP**, **Titan Edge** or **126610LV**. Use the arrow keys and Enter, or choose a matching row. Local matches appear first. Brand-only searches show a selection of watches.
2. Drag to rotate, scroll or pinch to zoom, and Shift-drag or use two fingers to pan. Press 0 to reset the view. The expand icon fills the app window. Escape returns to the previous view.
3. Choose Silver, Golden, Black leather, Brown leather, Olive NATO or Black NATO. The bookmark saves a watch with its selected strap in this browser. File and server modes can have separate storage.
4. Choose **Exploded** to inspect the case layers. Choose **Movement** to examine the internals. Pick a visible part or its row to read about it. Use the eye icon to remove a part and observe whether the movement stops. **Assemble all** restores all parts and retains the strap.
5. Press the running indicator to pause. In Movement, compare quarter, normal and four-times speed. The clock starts at a demonstration time. It illustrates timekeeping and is not synchronized with your wall clock.
6. Choose **Model a watch manually** at the bottom of search to model a missing watch, or **View all → Customize model** to adjust a result. Enter only the specifications you know. Bookmark the result to keep it.

## What search and modelling can do

Kronos creates procedural Three.js illustrations from watch attributes. It varies case geometry, dial art, markers, hands, bezel, bracelet, finish and movement by model. Public listings can be incomplete or inconsistent. Web matches link to the source and show inferred designs. Unknown specifications stay unlisted. Vintage and multi-variant references can differ. The digital, quartz, solar, hand-wound and automatic assemblies demonstrate operating principles. Their layout, frequency, gear ratios, decorative complications, power storage and strap attachment are illustrative. They are unsuitable for repairs, part fitting or dive safety decisions.

Search works without an API key. The browser sends search terms to the local `/api/watches` endpoint after a short pause. It queries relevant public product listings from Casio Australia, Delhi Watch Company, Titan, Fastrack, Sonata, Maxima, Timex, Teddy Baldassarre and Wrist Aficionado, or searches English Wikipedia. Results are cached in server memory for up to ten minutes. Third-party availability, search coverage and page layouts can change. A query can return no web matches. Wikipedia extracts are shortened and attributed to their linked articles under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Names, marks and product content belong to their respective owners. Kronos is independent of the manufacturers.

## Development

Use Node.js 24.5+ and npm. The supplied TypeScript, React and Vite setup includes live lookup in both development and preview. Run from `NN`.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Test matching, product parsing and movement behavior |
| `npm run build` | Check TypeScript and regenerate both `dist/` and `Kronos.html` |
| `npm run preview` | Serve the built app with the Vite preview server |
| `npm run format` | Format source files and tests |

The packaged server reads the build in `dist/`. Rebuild after editing. Hosting only the static files omits the live lookup endpoint. For an internet-facing deployment, review third-party data terms, limit request rates and add appropriate server protections.

## Source guide

- `src/App.tsx`, `src/Customize.tsx` and `src/style.css` implement the interface.
- `src/model/catalog.ts` holds profiles, aliases and offline matching. `parts.ts` defines components and power dependencies.
- `src/scene/Viewer.tsx` manages rendering, camera movement, selection and the simulation clock.
- `src/scene/watch.ts`, `movement.ts`, `straps.ts`, `art.ts` and `shapes.ts` generate the model in the browser.
- `server/search.ts` queries fixed catalogue domains and parses records. `server/start.ts` serves the packaged build. `server/offline.mjs` creates the standalone HTML.
- `THIRD_PARTY.txt` contains notices for the bundled libraries and fonts.
