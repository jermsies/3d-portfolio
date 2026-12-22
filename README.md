# Jermaine Tang — Portfolio

A responsive portfolio for Jermaine Tang's games and animation. Its visual direction takes cues from restrained PSX horror interfaces: black panels, pixel type, screen texture and small red signal accents. Featured games cycle automatically and can be changed manually; the work archive can be filtered by medium.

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
- Project artwork is in `public/work/`. The media comes from Jermaine's published portfolio and video thumbnails.
- Page structure and interaction are in `src/App.jsx`.
- Colors, type and layout are in `src/index.css` and `src/App.css`.

No contact address is displayed yet. The footer links to Jermaine's itch.io profile and older portfolio.
