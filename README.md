# Jermaine Tang — Portfolio

A responsive portfolio for Jermaine Tang's games, 3D work, animation and illustration. Its visual direction takes cues from restrained PSX horror interfaces: black panels, pixel type, screen texture and small red signal accents. Featured work cycles automatically and can be changed manually. The archive is arranged as four chapters with varied card sizes and can be filtered by medium.

The archive uses a machine-style directory console. Selecting a directory updates the path and file count; a persistent status bar shows the current section. Project views display their file path and include a direct return to the archive.

Each work opens an in-site project file with a shareable `#project/id` URL. The files contain image galleries, a 19-image comic reader, embedded YouTube films, and official itch.io players for the two browser games. Office Vices has a gameplay gallery and an itch.io download link. Links to the original published work sit inside each project file.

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
- Page structure and interaction are in `src/App.jsx`.
- Colors, type and layout are in `src/index.css` and `src/App.css`.

No contact address is displayed yet. The footer links to Jermaine's itch.io profile and older portfolio.
