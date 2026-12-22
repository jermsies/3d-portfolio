# Jermaine Tang — Portfolio

A portfolio presented as a retro archive terminal. On desktop, the complete machine UI is drawn into a Canvas2D signal and processed by a WebGL CRT shader. The switch toggles the actual pixel treatment: phosphor mask, scanlines, RGB separation, glow, curvature, and moving grain. Project images, YouTube embeds, and playable games sit above that canvas as unfiltered media. The three-column archive scrolls inside the display, and thumbnails fit without cropping.

The archive contains 18 project files across games, 3D work, animation, and art. Project views display their file path and include a direct return to the selected directory.

Each work opens an in-site project file with a shareable `#project/id` URL. The files contain image galleries, a 19-image comic reader, embedded YouTube films, and official itch.io players for the two browser games. The Unity players are fitted from their native 960 × 540 canvas. Their expand control uses browser fullscreen when available and an in-page expanded view otherwise. Office Vices has a gameplay gallery and an itch.io download link. Original publication links sit inside each project file.

At widths below 960px, or when WebGL is unavailable, the site uses its responsive HTML interface. The earlier `#crt-proof` screen remains available for comparing the shader against the original calibration preview.

## Run locally

```sh
npm install
npm run dev
```

Open the URL printed by Vite. The site uses the `/3d-portfolio/` base path for GitHub Pages, so local links may use that prefix.

```sh
npm run lint
npm run build
npm run preview
```

## Edit content

- Project titles, copy, external links and image filenames are in `src/content.js`.
- Project galleries and embedded player IDs are in `src/projectMedia.js`. The responsive project popup, gallery, and media player are in `src/ProjectDetail.jsx`.
- Project artwork is in `public/work/`. The new 3D and illustration cards mostly use Jermaine's local working files. FPS Shooting Animation and Contrast currently load thumbnails from his WordPress portfolio; earlier game and animation thumbnails came from his published work.
- Routes and directory behavior are in `src/App.jsx`. The desktop machine is in `src/CRTMachine.jsx`; its project view is in `src/CRTProjectDetail.jsx`. Both use the shared source-texture shader in `src/crtCore.js`. The responsive HTML interface and styles are in `src/App.jsx`, `src/Machine.css`, and `src/App.css`.

No contact address is displayed yet. Links mode connects to Jermaine's itch.io profile and older portfolio.
