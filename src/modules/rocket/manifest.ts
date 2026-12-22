import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-22-rocket-design.md.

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
  scene: () => import('./scenes/thrust'),
  sliders: [range('flow', 'Laju gas disemburkan (ṁ)', 'kg/s', 20, 500, 10, 100), range('exhaust', 'Kecepatan semburan (vₑ)', 'm/s', 1000, 4500, 100, 3000), range('mass', 'Massa roket (m)', 't', 5, 100, 1, 20)],
  lesson: [
    {
      heading: 'Aksi dan reaksi',
      body: [
        'Roket menyemburkan gas ke belakang dengan cepat. Gas itu mendorong roket ke arah sebaliknya. Roket tidak perlu udara untuk mendorong, sehingga bisa bekerja di ruang hampa.',
        'Gaya dorong sebanding dengan banyaknya gas tiap detik dan kecepatan semburannya.',
      ],
      formulas: [
        'F = ṁ × vₑ',
        'a = (F − m g) / m',
      ],
    },
    {
      heading: 'Contoh',
      body: [
        '100 kg/s disemburkan pada 3000 m/s memberi dorongan 300 kN. Roket 20 ton beratnya sekitar 196 kN, sehingga percepatannya sekitar 5,19 m/s².',
      ],
    },
  ],
  tryThis: [
    'Kecilkan laju gas sampai roket tidak terangkat. Berapa batasnya?',
    'Apa yang terjadi pada percepatan bila massa berkurang?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/launch'),
  sliders: [range('dry', 'Massa kering', 't', 2, 20, 1, 5), range('fuel', 'Massa bahan bakar', 't', 5, 60, 1, 15), range('flow', 'Laju bakar (ṁ)', 'kg/s', 50, 500, 10, 100), range('exhaust', 'Kecepatan semburan (vₑ)', 'm/s', 1500, 4500, 100, 3000)],
  lesson: [
    {
      heading: 'Massa terus berkurang',
      body: [
        'Saat bahan bakar terbakar, massa roket mengecil, padahal dorongannya tetap. Akibatnya percepatan makin besar.',
      ],
      formulas: [
        'v = vₑ ln(m₀/m) − g t',
      ],
    },
    {
      heading: 'Contoh',
      body: [
        'Pengaturan awal: bakar 150 s. Saat habis, kecepatan sekitar 2688 m/s dan ketinggian sekitar 132 km pada model ini.',
      ],
    },
  ],
  tryThis: [
    'Tambah bahan bakar. Apakah roket selalu lebih tinggi? Perhatikan juga saat ia terlalu berat.',
    'Naikkan laju bakar. Mengapa hasil akhirnya berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/tsiolkovsky'),
  sliders: [range('ratio', 'Rasio massa awal/akhir', '', 1.5, 20, 0.5, 4), range('exhaust', 'Kecepatan semburan (vₑ)', 'm/s', 1500, 4500, 100, 3000)],
  lesson: [
    {
      heading: 'Persamaan roket',
      body: [
        'Tambahan kecepatan bergantung pada kecepatan semburan dan logaritma perbandingan massa. Menambah bahan bakar memberi hasil yang makin lama makin kecil.',
      ],
      formulas: [
        'Δv = vₑ × ln(m₀/m)',
      ],
    },
    {
      heading: 'Roket bertingkat',
      body: [
        'Untuk mencapai orbit dibutuhkan Δv yang besar. Dengan membuang tangki dan mesin kosong di tengah jalan, sisa roket menjadi ringan. Itu sebabnya roket dibuat bertingkat.',
      ],
    },
  ],
  tryThis: [
    'Berapa rasio massa agar Δv mencapai 7,8 km/s pada vₑ = 3000 m/s?',
    'Bandingkan menaikkan vₑ dengan menaikkan rasio massa.',
  ],
};

const manifest: ModuleManifest = {
  id: 'rocket',
  title: 'Roket dan Gaya Dorong',
  summary: 'Lihat roket terangkat oleh semburan gas, luncurkan sampai bahan bakar habis, dan pahami mengapa roket dibuat bertingkat.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
