// All modules shown on the home page. Add one entry per module.
// Paths are relative to the site root (where index.html lives).
export const MODULES = [
  {
    id: 'gravity',
    title: 'Hukum Gravitasi',
    summary: 'Lihat bagaimana massa dan jarak mengubah gaya tarik gravitasi, dari benda jatuh sampai orbit.',
    manifestPath: './modules/gravity/manifest.js',
    href: './modules/gravity/',
  },
  {
    id: 'projectile',
    title: 'Gerak Parabola',
    summary: 'Tendang bola dan lihat gerak vertikal dan horizontalnya terpisah, lalu bersatu menjadi parabola.',
    manifestPath: './modules/projectile/manifest.js',
    href: './modules/projectile/',
  },
  {
    id: 'fluid-statics',
    title: 'Fluida Statis',
    summary: 'Celupkan benda ke dalam cairan, lihat apakah terapung atau tenggelam, dan pelajari tekanan cairan serta asal gaya apung.',
    manifestPath: './modules/fluid-statics/manifest.js',
    href: './modules/fluid-statics/',
  },
];
