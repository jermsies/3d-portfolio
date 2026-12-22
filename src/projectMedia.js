const frame = (src, alt, caption) => ({ src, alt, caption })

export const projectMedia = {
  escape: {
    playUrl: 'https://itch.io/embed-upload/11935584',
    gallery: [1, 2, 3].map(number => frame(`escape-gameplay-${number}.gif`, `Gameplay capture ${number} from Escape from Pacman`, `GAMEPLAY CAPTURE / 0${number}`)),
  },
  office: {
    gallery: [
      frame('office-cover.gif', 'Retro computer monitor showing the Office Vices title', 'TITLE SCREEN'),
      ...[1, 2, 3].map(number => frame(`office-gameplay-${number}.gif`, `Gameplay capture ${number} from Office Vices`, `GAMEPLAY CAPTURE / 0${number}`)),
    ],
  },
  moosh: {
    playUrl: 'https://itch.io/embed-upload/11624456',
    gallery: [1, 2, 3, 4].map(number => frame(`moosh-gameplay-${number}.jpg`, `Gameplay screenshot ${number} from Moosh Shroom`, `GAMEPLAY SCREENSHOT / 0${number}`)),
  },
  fps: { youtubeId: 'DbBGDtubSzE' },
  transit: {
    youtubeId: 'tjIpdET6t7U',
    gallery: [
      frame('in-transit.jpg', 'A figure seen from behind on a late-night train', 'RENDER / 01'),
      frame('in-transit-B.jpg', 'Second render from In Transit', 'RENDER / 02'),
      frame('in-transit-C.jpg', 'Third render from In Transit', 'RENDER / 03'),
    ],
  },
  duck: {
    gallery: [
      frame('murder-duck.jpg', 'Front three-quarter render of the duck-shaped vehicle', 'FINAL RENDER / 01'),
      frame('murder-duck-2.jpg', 'Second render of the duck-shaped vehicle', 'FINAL RENDER / 02'),
      frame('murder-duck-3.jpg', 'Third render of the duck-shaped vehicle', 'FINAL RENDER / 03'),
      frame('murder-duck-4.jpg', 'Fourth render of the duck-shaped vehicle', 'FINAL RENDER / 04'),
    ],
  },
  stranger: {
    gallery: [
      frame('stranger-danger.jpg', 'Stranger Danger comic poster', 'COVER'),
      ...Array.from({ length: 18 }, (_, index) => frame(`stranger/page-${String(index + 1).padStart(2, '0')}.jpg`, `Stranger Danger comic page ${index + 1}`, `COMIC PAGE / ${String(index + 1).padStart(2, '0')}`)),
    ],
  },
  cat: {
    gallery: [frame('cat-vices.jpg', 'Two cats on a balcony in a dark illustration', 'FINAL ILLUSTRATION')],
  },
  wunder: {
    gallery: [
      frame('wunder-map.jpg', 'Colorful map and environment design for WUNDER', 'SOMERSET ENVIRONMENT'),
      frame('wunder-basecamp-day.jpg', 'Daytime base camp environment design for WUNDER', 'BASE CAMP / DAY'),
      frame('wunder-basecamp-night.jpg', 'Nighttime base camp environment design for WUNDER', 'BASE CAMP / NIGHT'),
      frame('wunder-robot.jpg', 'Robot character concept for WUNDER', 'CHARACTER CONCEPT'),
    ],
  },
  contrast: {
    gallery: [frame('https://jermainefolio.wordpress.com/wp-content/uploads/2025/07/creativeproject.png', 'A small skeleton facing an enormous skeletal creature', 'FINAL ILLUSTRATION')],
  },
  study: {
    gallery: [frame('leyendecker-study.jpg', 'Self-portrait in the style of J.C. Leyendecker', 'FINAL PAINTING')],
  },
}
