# Playfield — Creative Archive

A responsive creative portfolio with a restrained retro-horror interface. The opening scene is a low-poly, pixel-rendered forest environment built with React Three Fiber and Three.js.

## Run locally

~~~sh
npm install
npm run dev
~~~

Open the URL printed by Vite. The project is configured for the `/3d-portfolio/` base path.

~~~sh
npm run build
npm run preview
npm run lint
~~~

## Customize

- Edit `src/content.js` to change the portfolio name, contact email and project descriptions.
- Edit the profile copy in `src/App.jsx`.
- The interactive scene lives in `src/EnvironmentStage.jsx`. Drag the viewport or use the controls beneath it to change the view.
- Project illustrations are in `src/ProjectArt.jsx`.
- Colors and typography are defined in `src/index.css` and `src/App.css`.

The included projects, name and email are placeholders. Replace them with your own work and contact details before publishing. A static illustration is shown when WebGL is unavailable.
