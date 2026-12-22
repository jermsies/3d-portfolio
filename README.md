# Jermaine Tang — Portfolio

A portfolio presented as a retro archive terminal. The framed interface has a recessed CRT display, four physical mode keys, five directory keys, an active LCD readout, and a small transport bar. The visual direction combines PSX horror, pixel type, scanlines, a dotted surround, black hardware, and yellow phosphor. The three-column project archive scrolls inside the display using a machine-style scroll rail, and thumbnail images fit inside their cards without cropping. The home screen has four selectable featured transmissions.

The archive contains 18 project files across games, 3D work, animation, and art. Project views display their file path and include a direct return to the selected directory.

Each work opens an in-site project file with a shareable `#project/id` URL. The files contain image galleries, a 19-image comic reader, embedded YouTube films, and official itch.io players for the two browser games. The Unity players are fitted from their native 960 × 540 canvas and have a portfolio fullscreen control. Office Vices has a gameplay gallery and an itch.io download link. Original publication links sit inside each project file.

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
- Project galleries and embedded player IDs are in `src/projectMedia.js`. The project popup and gallery are in `src/ProjectDetail.jsx`.
- Project artwork is in `public/work/`. The new 3D and illustration cards mostly use Jermaine's local working files. FPS Shooting Animation and Contrast currently load thumbnails from his WordPress portfolio; earlier game and animation thumbnails came from his published work.
- Machine layout, modes, and directory behavior are in `src/App.jsx`. Hardware and display styles are in `src/Machine.css`; project popup styles also use `src/App.css`.

No contact address is displayed yet. Links mode connects to Jermaine's itch.io profile and older portfolio.
