# Two Players Game

An emerald-and-gold browser-game portal by Gamerkie Present, built with Next.js App Router and exported as a static site for GitHub Pages. It includes a searchable catalog of 51 game entries, local two-player and AI options, responsive controls, and informational pages.

## Run locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000/Two-Players-Games/](http://localhost:3000/Two-Players-Games/). Run `npm run build` to generate the static site in `out/`, then `npm run typecheck` to check TypeScript.

## Project layout

- `src/games/catalog.ts` contains the 50 catalog entries and category metadata.
- `src/games/ThreeDArena.tsx` provides the Three.js arena and a canvas fallback for browsers without WebGL 2.
- `src/games/ArcadeArena.tsx` renders the real-time arcade arena.
- `src/games/SkylineRunner.tsx` implements Skyline Sprint, an original lane-based endless runner with trains, barriers, coins, and power-ups. Its downloadable courier model is `public/assets/skyline-sprint/nova-courier.glb`.
- `scripts/generate-runner-glb.py` regenerates the original, self-contained Nova courier GLB asset.
- `src/games/TabletopArena.tsx` implements the board and puzzle game state.
- `src/components/ArcadePortal.tsx` contains the catalog, search, filters, controls, and fullscreen arena.
- `app/` contains the homepage, static-export settings, and informational pages.

The browser-game engines are lightweight and share reusable rendering and input code. Not every catalog entry currently has its own complete simulation or full ruleset; in particular, the chess, Ludo, and several 3D/arcade modes are prototypes rather than finished implementations. Do not treat the catalog descriptions as a guarantee that every listed mechanic is implemented.

## GitHub Pages

The deployment workflow builds `output: "export"` and publishes `out/` from `main`. The project path is configured as `/Two-Players-Games`; assets and internal links use that prefix. The repository includes `public/CNAME` for `gamerkie.com`, which also requires a matching Pages custom-domain setting and DNS configuration. Verify the chosen hostname and base path together before relying on the custom domain.

Support: [support@gamerkie.com](mailto:support@gamerkie.com).
