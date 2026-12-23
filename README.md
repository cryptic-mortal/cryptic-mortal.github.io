# Manthan Bagade: portfolio

Five screens, five comic universes. The menu switches between them: About, Resume, Projects, Blog, Contact. React 18, TypeScript and Vite, with CSS and the Web Animations API.

## Run

```bash
npm install
npm run dev       # local server
npm run build     # type check, then build into dist/
npm run preview   # serve dist/
```

## Edit

| What | Where |
|---|---|
| Copy and links | `src/data/` |
| Resume link, "Play against it" | `src/config.ts` |
| Colour tokens and fonts | `src/styles/tokens.css`, `index.html` |
| Artwork (optimised SVG) | `src/assets/art/` |

- **Resume:** `public/Manthan-Bagade-Resume.pdf`, set in `src/config.ts`. The phone number has been removed; keep it out of any new version. If `resumeUrl` is `null` the button reads "Resume coming soon".
- **Play against it:** in `src/config.ts`, set `loadNashCore: () => import('./features/nashcore')` and `showPlayAgainst: true`. The game opens in a dialog and is only downloaded then. Its default export receives `onClose`.
- **Hero and onnxcc cover:** file names are in `src/data/artwork.ts`. The hero is two 1440x820 layers.
- **Blog:** posts show "Coming soon". Add dates and links in `src/data/blog.ts` and `Blog.tsx` when they are written.
- **Resume layout:** from 1200px the text sits on the drawn panels, at the positions in `src/data/resume.ts`. Below that the panels are CSS. Check both if you add a line.

## GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`. In the repository, set Settings > Pages > Source to "GitHub Actions" once. `base` is `'./'`, so it works at any path.
