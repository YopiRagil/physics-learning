// Projectile motion module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level
// until a physics reviewer has checked the physics and the wording.
const angle = () => ({ id: 'angle', label: 'Sudut tendangan', kind: 'range', unit: '°', min: 5, max: 85, step: 1, default: 40 });
const speed = () => ({ id: 'speed', label: 'Kecepatan awal', kind: 'range', unit: 'm/s', min: 5, max: 30, step: 1, default: 20 });

const height = () => ({ id: 'h0', label: 'Ketinggian awal', kind: 'range', unit: 'm', min: 0, max: 50, step: 1, default: 10 });
const body = () => ({
  id: 'body',
  label: 'Benda langit',
  kind: 'choice',
  options: [
    { value: 'bumi', label: 'Bumi' },
    { value: 'bulan', label: 'Bulan' },
    { value: 'mars', label: 'Mars' },
    { value: 'jupiter', label: 'Jupiter' },
  ],
  default: 'bumi',
});

const level = (sliders) => ({
  reviewed: false,
  scene: './scenes/kick.js',
  timeline: true,
  sliders,
  explanation: [
    'Bola yang ditendang bergerak dalam dua gerak sekaligus. Ke samping, bola melaju dengan kecepatan tetap. Ke atas dan bawah, gravitasi terus memperlambat bola saat naik dan mempercepatnya saat turun.',
    'Gabungan kedua gerak itu membentuk lintasan melengkung yang disebut parabola.',
  ],
  tryThis: [
    'Tekan Mulai dan bandingkan jarak antar tanda di strip horizontal dengan di strip vertikal.',
    'Ubah sudut tendangan. Sudut berapa membuat bola terbang paling jauh?',
  ],
});

export default {
  id: 'projectile',
  title: 'Gerak Parabola',
  summary: 'Tendang bola dan lihat gerak vertikal dan horizontalnya terpisah, lalu bersatu menjadi parabola.',
  levels: {
    dasar: level([angle(), speed()]),
    menengah: level([body(), angle(), speed()]),
    lanjut: level([body(), angle(), speed(), height()]),
  },
};
