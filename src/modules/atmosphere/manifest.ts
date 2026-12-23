import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-atmosphere-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({
  id,
  label,
  kind: 'range',
  unit,
  min,
  max,
  step,
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/layers'),
  sliders: [
    range('height', 'Ketinggian', 'km', 0, 100, 1, 20),
    {
      id: 'show',
      label: 'Grafik',
      kind: 'choice',
      options: [
        { value: 'temperature', label: 'Suhu' },
        { value: 'pressure', label: 'Tekanan' },
      ],
      default: 'temperature',
    },
  ],
  lesson: [
    {
      heading: 'Lautan udara',
      body: [
        'Kita hidup di dasar lautan udara. Makin tinggi, udaranya makin tipis. Ruang angkasa biasanya dianggap mulai pada 100 km, tetapi udara tidak berhenti tiba-tiba di sana.',
        'Tekan Mulai untuk naik dengan roket sampai 100 km.',
      ],
    },
    {
      heading: 'Lapisan dibedakan dari suhunya',
      body: [
        'Troposfer (0–12 km): makin tinggi makin dingin, tempat awan dan hujan. Stratosfer (12–50 km): makin tinggi makin hangat karena ozon menyerap sinar ultraungu. Mesosfer (50–85 km): makin tinggi makin dingin, sampai sekitar −86 °C. Termosfer: suhunya naik lagi, tetapi udaranya sangat tipis.',
        'Batas-batas ini dibulatkan. Di daerah khatulistiwa, troposfer lebih tebal, sekitar 16–18 km.',
      ],
    },
    {
      heading: 'Udara cepat menipis',
      body: [
        'Tekanan udara berasal dari berat udara di atas kita. Pada 5,5 km, tinggal separuh udara yang masih ada di atas. Di puncak gunung setinggi 8,8 km tinggal sekitar sepertiga.',
      ],
      steps: [
        { text: 'Di permukaan laut:', formula: '101.325 Pa = 100%' },
        { text: 'Pada 11 km, tinggi pesawat:', formula: '22.700 Pa = 22%' },
        { text: 'Pada 30 km, tinggi balon cuaca:', formula: '1.200 Pa = 1,2%' },
      ],
    },
    {
      heading: 'Perisai kita',
      body: [
        'Ozon di stratosfer menahan sebagian besar sinar ultraungu. Batu kecil dari antariksa terbakar terutama di mesosfer dan terlihat sebagai meteor. Aurora menyala di termosfer.',
      ],
    },
  ],
  tryThis: [
    'Di ketinggian berapa suhu paling rendah? Lapisan apa itu?',
    'Pilih grafik tekanan. Di ketinggian berapa tekanannya tinggal 10%?',
    'Mengapa kabin pesawat harus diberi tekanan udara?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balloon'),
  sliders: [
    range('start', 'Diameter di permukaan', 'm', 1, 2.5, 0.1, 2),
    range('largest', 'Diameter saat pecah', 'm', 6, 12, 0.5, 8),
    range('height', 'Ketinggian', 'km', 0, 45, 0.5, 10),
  ],
  lesson: [
    {
      heading: 'Balon yang membawa alat cuaca',
      body: [
        'Setiap hari, stasiun cuaca di seluruh dunia melepas balon berisi helium atau hidrogen. Alat kecil di bawahnya mengirim suhu, kelembapan, dan tekanan lewat radio.',
        'Tekan Mulai untuk melepas balon.',
      ],
    },
    {
      heading: 'Mengapa balonnya membesar',
      body: [
        'Makin tinggi, tekanan udara di luar makin kecil, jadi gas di dalam mendesak karetnya keluar. Suhu yang turun mengurangi pengaruh itu sedikit.',
      ],
      formulas: ['p V / T = tetap', 'V / V<sub>0</sub> = (p<sub>0</sub> / p) × (T / T<sub>0</sub>)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Balon berdiameter 2 m di permukaan naik ke 10 km. Di sana tekanannya 26,2% dan suhunya −50 °C.',
      ],
      steps: [
        { text: 'Dari tekanan:', formula: '1 / 0,262 = 3,8 kali' },
        { text: 'Dari suhu:', formula: '223 / 288 = 0,78 kali' },
        { text: 'Volume:', formula: '3,8 × 0,78 = 3,0 kali' },
        { text: 'Diameter:', formula: '2 × ∛3,0 = 2,9 m' },
      ],
    },
    {
      heading: 'Sampai pecah',
      body: [
        'Balon ini mencapai 8 m pada 29,7 km, lalu pecah. Alatnya turun dengan parasut kecil. Balon yang karetnya kuat naik lebih tinggi, tetapi tambahan tingginya makin sedikit karena tekanan turun berlipat, bukan berkurang tetap.',
      ],
    },
    {
      heading: 'Turun berlipat',
      body: [
        'Kira-kira tiap naik 5,5 km, tekanan menjadi separuhnya. Ini mirip peluruhan radioaktif: yang tetap adalah perbandingannya, bukan selisihnya.',
      ],
    },
  ],
  tryThis: [
    'Di ketinggian berapa balon 1,5 m pecah bila karetnya kuat sampai 8 m?',
    'Apakah balon yang diisi lebih penuh di permukaan naik lebih tinggi atau lebih rendah sebelum pecah?',
    'Pada 5 m/s, berapa menit balon mencapai 10 km?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/parcel'),
  sliders: [
    range('lapse', 'Pendinginan udara sekitar', '°C/km', -5, 12, 0.5, 6.5),
    range('push', 'Dorongan awal ke atas', 'm', 50, 300, 10, 200),
    {
      id: 'air',
      label: 'Gumpalan udara',
      kind: 'choice',
      options: [
        { value: 'dry', label: 'Kering' },
        { value: 'wet', label: 'Jenuh uap air' },
      ],
      default: 'dry',
    },
  ],
  lesson: [
    {
      heading: 'Udara yang naik menjadi dingin',
      body: [
        'Saat gumpalan udara naik, tekanannya turun, jadi udaranya mengembang. Untuk mengembang ia memakai energinya sendiri, sehingga suhunya turun. Udara kering mendingin 9,8 °C tiap kilometer.',
        'Tekan Mulai untuk melepas gumpalan yang sudah didorong ke atas.',
      ],
      formulas: ['Γ = g / c<sub>p</sub> = 9,81 / 1.004 = 9,8 °C/km'],
    },
    {
      heading: 'Kembali atau terus naik?',
      body: [
        'Bila udara sekitar mendingin lebih lambat daripada gumpalan, gumpalan menjadi lebih dingin dan lebih berat, lalu turun kembali: udara stabil. Bila udara sekitar mendingin lebih cepat, gumpalan tetap lebih hangat dan terus naik: udara tidak stabil. Dari sinilah awan badai tumbuh.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Udara sekitar mendingin 6,5 °C/km, dan gumpalan kering didorong naik 200 m.',
      ],
      steps: [
        { text: 'Selisih suhu:', formula: '(6,5 − 9,8) × 0,2 = −0,7 °C, gumpalan lebih dingin' },
        { text: 'Frekuensi sudut kuadrat:', formula: 'N<sup>2</sup> = (9,81 / 288) × (9,8 − 6,5) / 1.000 = 1,1 × 10<sup>−4</sup> s<sup>−2</sup>' },
        { text: 'Lama satu ayunan:', formula: '2π / N = 596 s = 9,9 menit' },
      ],
    },
    {
      heading: 'Uap air mengubah segalanya',
      body: [
        'Bila gumpalan jenuh, uap airnya mengembun dan melepas panas. Pendinginannya menjadi lebih lambat, misalnya 6 °C/km. Pada udara sekitar yang sama, 6,5 °C/km, gumpalan kering kembali turun, tetapi gumpalan jenuh terus naik.',
      ],
    },
    {
      heading: 'Mengapa stratosfer tenang',
      body: [
        'Di stratosfer, udara makin hangat ke atas. Gumpalan yang terdorong segera kembali, jadi hampir tidak ada udara yang naik turun. Lapisan terbalik seperti ini, disebut inversi, juga bisa terjadi di dekat tanah dan menahan asap di atas kota.',
      ],
    },
  ],
  tryThis: [
    'Pada 6,5 °C/km, ganti gumpalan kering dengan gumpalan jenuh. Apa yang terjadi?',
    'Cari nilai pendinginan yang membuat gumpalan kering hampir tidak bergerak.',
    'Setel −5 °C/km. Apakah ayunannya lebih cepat atau lebih lambat daripada pada 6,5 °C/km?',
  ],
};

const manifest: ModuleManifest = {
  id: 'atmosphere',
  title: 'Lapisan Atmosfer',
  summary: 'Terbang dari troposfer ke termosfer, lepaskan balon cuaca, dan lihat mengapa udara bisa tenang atau bergolak.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
