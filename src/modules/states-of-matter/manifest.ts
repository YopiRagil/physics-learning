import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-states-of-matter-design.md.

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
  scene: () => import('./scenes/particles'),
  sliders: [range('celsius', 'Suhu air', '°C', -50, 150, 5, 25)],
  lesson: [
    {
      heading: 'Semua zat tersusun dari partikel',
      body: [
        'Zat terdiri atas partikel yang sangat kecil dan selalu bergerak. Wujud zat ditentukan oleh susunan dan gerak partikelnya.',
        'Padat: partikel rapat, teratur, dan hanya bergetar. Cair: partikel tetap berdekatan tetapi bisa berpindah, sehingga bentuknya mengikuti wadah. Gas: partikel berjauhan dan bergerak bebas, sehingga mengisi seluruh ruang.',
      ],
    },
    {
      heading: 'Perubahan wujud',
      body: [
        'Melebur: padat menjadi cair. Membeku: cair menjadi padat. Menguap: cair menjadi gas. Mengembun: gas menjadi cair. Menyublim: padat langsung menjadi gas, dan kebalikannya mengkristal.',
        'Air juga bisa menguap di bawah 100 °C dari permukaannya. Pada 100 °C (tekanan 1 atm) air mendidih: gelembung uap terbentuk di seluruh bagian cairan.',
      ],
    },
  ],
  tryThis: [
    'Geser suhu dari −50 °C sampai −5 °C. Apa yang berubah pada getaran partikel?',
    'Bandingkan jarak antarpartikel pada 25 °C dan 120 °C.',
    'Mengapa gas mudah dimampatkan, tetapi zat cair tidak?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/heating'),
  sliders: [range('heat', 'Kalor yang diberikan per kg', 'kJ/kg', 0, 3100, 10, 1500), range('mass', 'Massa air (m)', 'kg', 0.1, 2, 0.1, 1)],
  lesson: [
    {
      heading: 'Kurva pemanasan',
      body: [
        'Selama air hanya memanas, suhunya naik. Saat melebur atau mendidih, suhunya tetap: energi dipakai untuk melonggarkan ikatan antarpartikel, bukan untuk menaikkan suhu.',
      ],
      formulas: [
        'Q = m c ΔT',
        'Q = m L',
      ],
    },
    {
      heading: 'Angka yang dipakai',
      body: [
        'Kalor jenis es 2100, air 4186, dan uap 2010 J/(kg·K). Kalor lebur 334 kJ/kg dan kalor uap 2256 kJ/kg.',
        'Mulai dari es −20 °C: es habis melebur setelah 376 kJ/kg, air mencapai 100 °C setelah sekitar 795 kJ/kg, dan seluruhnya menjadi uap setelah sekitar 3051 kJ/kg.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan amati dua bagian datar. Mana yang lebih panjang, melebur atau mendidih?',
    'Berapa kalor untuk melebur 0,5 kg es yang sudah bersuhu 0 °C?',
    'Mengapa luka terkena uap 100 °C lebih parah daripada terkena air 100 °C?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/boiling'),
  sliders: [range('pressure', 'Tekanan (p)', 'kPa', 30, 200, 1, 101)],
  lesson: [
    {
      heading: 'Titik didih bergantung pada tekanan',
      body: [
        'Air mendidih ketika tekanan uapnya sama dengan tekanan di sekitarnya. Di pegunungan tekanan udara lebih rendah, sehingga air mendidih di bawah 100 °C. Di panci presto tekanan lebih tinggi, sehingga air mendidih di atas 100 °C.',
      ],
      formulas: [
        'ln(p/p₀) = −(L M / R)(1/T − 1/T₀)',
      ],
    },
    {
      heading: 'Contoh',
      body: [
        'Pada 70 kPa, kira-kira tekanan udara di ketinggian 3 km, titik didihnya sekitar 90 °C. Pada 200 kPa sekitar 120 °C.',
      ],
    },
  ],
  tryThis: [
    'Turunkan tekanan ke 70 kPa. Mengapa memasak di gunung lebih lama?',
    'Berapa titik didih di dalam panci bertekanan 180 kPa?',
  ],
};

const manifest: ModuleManifest = {
  id: 'states-of-matter',
  title: 'Wujud Zat dan Model Partikel',
  summary: 'Lihat partikel air saat padat, cair, dan gas, ikuti kurva pemanasan, dan ubah titik didih dengan tekanan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
