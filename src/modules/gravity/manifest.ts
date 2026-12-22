import type { LevelConfig, ModuleManifest } from '@/core/types';

// Gravity module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level
// until a physics reviewer has checked the physics and the wording.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/free-fall'),
  sliders: [
    {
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
    },
    { id: 'height', label: 'Ketinggian', kind: 'range', unit: 'm', min: 1, max: 100, step: 1, default: 20 },
  ],
  explanation: [
    'Benda di dekat permukaan sebuah planet ditarik ke bawah oleh gravitasi. Tarikan ini membuat benda yang dilepas bergerak makin lama makin cepat. Seberapa cepat kecepatannya bertambah disebut percepatan gravitasi, ditulis g.',
    'Nilai g berbeda di setiap benda langit. Di Bumi g sekitar 9,8 m/s², sedangkan di Bulan hanya sekitar 1,6 m/s². Karena itu benda jatuh lebih lambat di Bulan.',
    'Menariknya, g tidak bergantung pada massa benda yang jatuh. Bola berat dan bola ringan mendarat bersamaan, selama tidak ada hambatan udara.',
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan: bola berat atau bola ringan yang mendarat lebih dulu?',
    'Ganti benda langit ke Bulan lalu jatuhkan lagi. Bandingkan waktu jatuhnya dengan di Bumi.',
    'Naikkan ketinggian menjadi dua kali lipat. Apakah waktu jatuhnya ikut menjadi dua kali lipat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'r',
  scene: () => import('./scenes/force-pair'),
  sliders: [
    { id: 'm1', label: 'Massa 1', kind: 'range', unit: '× 10²⁴ kg', min: 1, max: 100, step: 1, default: 6 },
    { id: 'm2', label: 'Massa 2', kind: 'range', unit: '× 10²⁴ kg', min: 1, max: 100, step: 1, default: 6 },
    { id: 'r', label: 'Jarak antar pusat', kind: 'range', unit: '× 10⁸ m', min: 1, max: 10, step: 0.5, default: 4 },
  ],
  explanation: [
    'Dua benda yang punya massa saling menarik dengan gaya yang sama besar. Besarnya dihitung dengan hukum gravitasi Newton: F = G · m₁ · m₂ / r², dengan G konstanta gravitasi, m₁ dan m₂ massa kedua benda, dan r jarak antara pusat keduanya.',
    'Makin besar massa, makin besar gaya tariknya. Gaya sebanding dengan hasil kali kedua massa, jadi menggandakan salah satu massa menggandakan gaya.',
    'Makin jauh jaraknya, gaya makin kecil, dan penurunannya cepat. Karena r dikuadratkan, menggandakan jarak membuat gaya menjadi seperempatnya.',
  ],
  tryThis: [
    'Gandakan massa 1 dan perhatikan tebal panah serta nilai F. Apa yang terjadi pada F?',
    'Gandakan jarak r. Apakah F menjadi setengah atau seperempat dari semula?',
    'Geser jarak ke yang paling dekat dan paling jauh. Di bagian mana kurva grafik paling curam?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/orbit'),
  sliders: [
    { id: 'M', label: 'Massa pusat', kind: 'range', unit: '× 10²⁴ kg', min: 1, max: 100, step: 1, default: 6 },
    { id: 'r0', label: 'Jarak awal', kind: 'range', unit: '× 10⁶ m', min: 8, max: 100, step: 1, default: 10 },
    { id: 'v0', label: 'Kecepatan awal', kind: 'range', unit: 'km/s', min: 0, max: 30, step: 0.1, default: 6.3 },
  ],
  explanation: [
    'Gravitasi adalah gaya konservatif, sehingga benda dalam medan gravitasi punya energi potensial U = −G · M · m / r, dengan nol dipilih di jarak tak hingga. Nilainya selalu negatif dan makin negatif saat benda makin dekat ke pusat.',
    'Energi mekanik total per kilogram, ε = v²/2 − G · M / r, menentukan jenis lintasan. Jika ε < 0 benda terikat dan bergerak pada lintasan elips (lingkaran adalah kasus khusus). Jika ε ≥ 0 benda lepas dan tidak kembali. Batasnya adalah kecepatan lepas v = √(2 · G · M / r).',
    'Untuk lintasan terikat, hukum ketiga Kepler menyatakan T² = 4π² · a³ / (G · M), dengan a setengah sumbu panjang elips. Periode hanya bergantung pada a dan massa pusat M, bukan pada massa benda yang mengorbit.',
  ],
  tryThis: [
    'Setel kecepatan awal mendekati kecepatan melingkar yang tertera di panel. Seperti apa bentuk lintasannya?',
    'Naikkan kecepatan awal sedikit demi sedikit sampai melewati kecepatan lepas. Apa yang terjadi pada lintasan?',
    'Setel kecepatan awal 0. Mengapa benda jatuh lurus ke pusat?',
    'Gandakan jarak awal pada orbit melingkar. Apakah periodenya ikut menjadi dua kali lipat? (Petunjuk: T² sebanding dengan a³.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'gravity',
  title: 'Hukum Gravitasi',
  summary: 'Lihat bagaimana massa dan jarak mengubah gaya tarik gravitasi, dari benda jatuh sampai orbit.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
