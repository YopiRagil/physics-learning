import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-radar-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/echo'),
  sliders: [
    range('distance', 'Jarak pesawat pertama', 'km', 10, 90, 1, 60),
    range('gap', 'Jarak antara kedua pesawat', 'km', 0.1, 3, 0.1, 1),
    range('pulse', 'Panjang pulsa', 'µs', 0.5, 10, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Mendengar gema radio',
      body: [
        'Radar memancarkan pulsa gelombang radio lalu menunggu gemanya. Caranya mirip sonar, tetapi memakai gelombang radio yang melaju secepat cahaya.',
        'Tekan Mulai untuk mengirim satu pulsa.',
      ],
    },
    {
      heading: 'Menghitung jarak',
      body: [
        'Pulsa menempuh jarak pergi dan pulang, jadi hasilnya dibagi dua.',
      ],
      formulas: ['R = c t / 2'],
      steps: [
        { text: 'Gema tiba setelah 400 µs:', formula: '300.000 km/s × 0,0004 s / 2 = 60 km' },
      ],
    },
    {
      heading: 'Memisahkan dua pesawat',
      body: [
        'Bila pulsanya panjang, gema pesawat kedua mulai sebelum gema pertama selesai. Keduanya menyatu.',
      ],
      formulas: ['ΔR = c τ / 2'],
      steps: [
        { text: 'Pulsa 2 µs:', formula: '300 m/µs × 2 / 2 = 300 m' },
        { text: 'Pulsa 10 µs:', formula: '1.500 m' },
      ],
    },
    {
      heading: 'Dipakai di mana saja',
      body: [
        'Radar dipakai untuk memandu pesawat, memantau hujan, mengukur laju kendaraan, dan membantu mobil menjaga jarak. Radar cuaca menangkap gema dari butir hujan.',
      ],
    },
  ],
  tryThis: [
    'Setel jarak antara kedua pesawat 0,5 km. Berapa panjang pulsa terpanjang yang masih memisahkan gemanya?',
    'Berapa lama gema dari jarak 90 km?',
    'Mengapa radar lebih cocok daripada sonar untuk pesawat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/dish'),
  sliders: [
    range('diameter', 'Diameter antena', 'm', 1, 10, 0.5, 5),
    range('frequency', 'Frekuensi', 'GHz', 1, 12, 0.5, 3),
  ],
  lesson: [
    {
      heading: 'Mengapa berbentuk parabola?',
      body: [
        'Gelombang yang keluar dari titik fokus dipantulkan menjadi berkas sejajar. Panjang semua jalannya sama, sehingga gelombangnya keluar serempak dan saling menguatkan.',
        'Tekan Mulai untuk melihat gelombang keluar dari pengumpan.',
      ],
    },
    {
      heading: 'Lebar berkas',
      body: [
        'Berkas tidak pernah sejajar sempurna karena difraksi. Makin besar antena dibanding panjang gelombangnya, makin sempit berkasnya.',
      ],
      formulas: ['θ ≈ 70° × λ / d'],
      steps: [
        { text: '3 GHz:', formula: 'λ = 0,3 / 3 = 0,1 m' },
        { text: 'Antena 5 m:', formula: '70° × 0,1 / 5 = 1,4°' },
      ],
    },
    {
      heading: 'Penguatan',
      body: [
        'Penguatan menyatakan berapa kali lebih kuat berkasnya dibanding antena yang memancar rata ke segala arah.',
      ],
      formulas: ['G = η (π d / λ)<sup>2</sup>', 'G dalam dB = 10 log G'],
      steps: [
        { text: 'Antena 5 m, 3 GHz:', formula: '0,6 × (157)<sup>2</sup> = 14.800, atau 41,7 dB' },
      ],
    },
    {
      heading: 'Bekerja dua arah',
      body: [
        'Antena yang sama juga mengumpulkan gelombang yang datang ke titik fokus. Karena itu parabola dipakai untuk menerima siaran satelit yang sangat lemah.',
      ],
    },
  ],
  tryThis: [
    'Gandakan diameternya. Berapa dB penguatannya bertambah?',
    'Cari dua setelan berbeda yang lebar berkasnya sama. Apa yang sama pada keduanya?',
    'Pada 50 km, berapa lebar berkas antena 5 m pada 10 GHz?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/detect'),
  sliders: [
    {
      id: 'target',
      label: 'Sasaran',
      kind: 'choice',
      options: [
        { value: 'bird', label: 'Burung' },
        { value: 'stealth', label: 'Pesawat siluman' },
        { value: 'fighter', label: 'Pesawat kecil' },
        { value: 'cargo', label: 'Pesawat kargo' },
      ],
      default: 'fighter',
    },
    range('power', 'Daya puncak', 'kW', 25, 1500, 25, 1300),
    range('distance', 'Jarak sasaran', 'km', 5, 300, 5, 100),
    range('height', 'Tinggi sasaran', 'm', 100, 10000, 100, 3000),
  ],
  lesson: [
    {
      heading: 'Gema yang sangat lemah',
      body: [
        'Gelombang menyebar saat pergi, lalu menyebar lagi saat kembali. Masing-masing melemah seperti 1/R², jadi gemanya melemah seperti 1/R⁴.',
        'Tekan Mulai untuk melihat pulsa dan gemanya.',
      ],
      formulas: ['P = P<sub>t</sub> G² λ² σ / [(4π)³ R<sup>4</sup>]'],
    },
    {
      heading: 'Luas pantul radar',
      body: [
        'σ menyatakan seberapa besar benda itu tampak bagi radar, dan tidak sama dengan luas sebenarnya. Contoh kasarnya: burung 0,01 m², pesawat kecil 3 m², pesawat kargo 100 m². Pesawat siluman bisa sekitar 0,001 m² karena bentuk dan lapisannya membuang gelombang ke arah lain.',
      ],
    },
    {
      heading: 'Pangkat empat',
      body: [
        'Karena pangkat empat, menambah jangkauan itu mahal.',
      ],
      formulas: ['R<sub>maks</sub> ∝ (P<sub>t</sub> σ)<sup>1/4</sup>'],
      steps: [
        { text: 'Daya 16 kali lebih besar:', formula: 'jangkauan hanya 2 kali' },
        { text: 'σ dari 3 menjadi 0,001 m²:', formula: 'jangkauan dari 173 km menjadi 23 km' },
      ],
    },
    {
      heading: 'Lengkung Bumi',
      body: [
        'Gelombang radar hampir lurus, sehingga benda yang rendah dan jauh tersembunyi di balik cakrawala. Udara membelokkan gelombang sedikit ke bawah. Efek itu dihitung dengan membesarkan jari-jari Bumi 4/3 kali.',
      ],
      formulas: ['d = 4,12 (√h<sub>1</sub> + √h<sub>2</sub>), d dalam km dan h dalam m'],
      steps: [
        { text: 'Menara 20 m, pesawat 3.000 m:', formula: '4,12 × (4,5 + 54,8) = 244 km' },
        { text: 'Pesawat 100 m:', formula: '4,12 × (4,5 + 10) = 60 km' },
      ],
    },
  ],
  tryThis: [
    'Pesawat kecil terbang 100 m di atas tanah pada jarak 100 km. Mengapa tidak terdeteksi?',
    'Turunkan daya dari 1.300 menjadi 650 kW. Berapa persen jangkauannya berkurang?',
    'Untuk pesawat kargo setinggi 3.000 m, apa yang membatasi jangkauannya: kuat gema atau lengkung Bumi?',
  ],
};

const manifest: ModuleManifest = {
  id: 'radar',
  title: 'Radar dan Antena',
  summary: 'Ukur jarak pesawat dari gema gelombang radio, sempitkan berkas antena parabola, dan cari pesawat yang tersembunyi di balik cakrawala.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
