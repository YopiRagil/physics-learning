import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-phase-diagram-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/cooker'),
  sliders: [
    range('gauge', 'Tekanan tambahan di panci', 'kPa', 0, 100, 5, 100),
    range('altitude', 'Ketinggian tempat', 'm', 0, 5000, 100, 0),
    range('minutes', 'Lama masak di 100 °C', 'menit', 10, 120, 5, 40),
  ],
  lesson: [
    {
      heading: 'Mengapa panci presto cepat',
      body: [
        'Dalam panci terbuka, air mendidih pada 100 °C. Api sebesar apa pun tidak membuatnya lebih panas; airnya hanya lebih cepat habis. Dalam panci tertutup rapat, uapnya menekan air sehingga air baru mendidih pada suhu yang lebih tinggi.',
        'Tekan Mulai untuk melihat makanannya matang.',
      ],
    },
    {
      heading: 'Suhu sedikit naik, waktu jauh berkurang',
      body: [
        'Proses yang membuat makanan empuk kira-kira dua kali lebih cepat setiap suhunya naik 10 °C.',
      ],
      formulas: ['lama = lama di 100 °C × 2<sup>(100 − T) / 10</sup>'],
      steps: [
        { text: 'Tekanan tambahan 100 kPa:', formula: 'air mendidih pada 120,5 °C' },
        { text: 'Masakan 40 menit menjadi:', formula: '40 × 0,24 = 10 menit' },
      ],
    },
    {
      heading: 'Di gunung kebalikannya',
      body: [
        'Makin tinggi tempatnya, makin tipis udaranya dan makin rendah titik didihnya. Di ketinggian 3.000 m air mendidih pada 90 °C. Memasak di sana memakan waktu sekitar dua kali lebih lama. Karena itu panci presto sangat berguna di gunung.',
      ],
    },
    {
      heading: 'Mengapa tekanannya dibatasi',
      body: [
        'Katup pemberat membuka saat tekanannya cukup. Tanpa katup, tekanan akan terus naik sampai pancinya meledak. Itulah sebabnya lubang katup harus selalu bersih.',
      ],
    },
    {
      heading: 'Buka dengan aman',
      body: [
        'Matikan api dan tunggu sampai tekanannya habis sebelum membuka tutup. Air di dalamnya lebih panas dari 100 °C, jadi begitu tekanannya hilang sebagian air langsung mendidih menjadi uap.',
      ],
    },
  ],
  tryThis: [
    'Setel tekanan 0 dan ketinggian 3.000 m. Berapa menit masakan 40 menit itu sekarang?',
    'Berapa titik didih pada tekanan tambahan 50 kPa di permukaan laut?',
    'Di 5.000 m, tekanan tambahan berapa yang membuat air mendidih pada sekitar 100 °C lagi?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/valve'),
  sliders: [
    range('strong', 'Daya sebelum mendesis', 'W', 500, 2500, 100, 1500),
    range('weak', 'Daya setelah mendesis', 'W', 100, 2500, 50, 400),
    range('gauge', 'Tekanan pembukaan katup', 'kPa', 40, 100, 5, 80),
    range('water', 'Isi air', 'liter', 1, 4, 0.5, 2),
  ],
  lesson: [
    {
      heading: 'Tiga babak',
      body: [
        'Mula-mula semua kalor menaikkan suhu. Setelah tekanannya cukup, katup terbuka dan suhu berhenti naik. Sejak itu kelebihan kalor hanya mengubah air menjadi uap yang terbuang.',
        'Tekan Mulai untuk memutar 40 menit dalam 12 detik.',
      ],
    },
    {
      heading: 'Kapan api boleh dikecilkan',
      body: [
        'Untuk mempertahankan suhu, api cukup mengganti kalor yang bocor lewat dinding panci. Dayanya jauh lebih kecil daripada saat memanaskan.',
      ],
      formulas: ['P<sub>bertahan</sub> = K (T − T<sub>ruang</sub>)'],
      steps: [
        { text: 'Katup 80 kPa, T = 117 °C:', formula: '2,5 × 89 = 223 W' },
      ],
    },
    {
      heading: 'Uap yang terbuang',
      body: [
        'Setiap kilogram air membawa pergi sekitar 2,2 juta joule saat menguap.',
      ],
      formulas: ['laju uap = (P − P<sub>bertahan</sub>) / L'],
      steps: [
        { text: 'Api 400 W:', formula: '(400 − 223) / 2,2 × 10<sup>6</sup> → 4,8 g/menit' },
        { text: 'Api 1.500 W:', formula: '35 g/menit, tujuh kali lebih boros' },
      ],
    },
    {
      heading: 'Suhunya sama saja',
      body: [
        'Selama katup terbuka, api 400 W dan 1.500 W memberi suhu yang sama. Jadi makanannya matang sama cepat. Yang berbeda hanya gas atau listrik yang terpakai dan air yang hilang.',
      ],
    },
    {
      heading: 'Jangan sampai kering',
      body: [
        'Bila airnya habis, tidak ada lagi yang menahan suhu. Makanan gosong dan panci bisa rusak.',
      ],
    },
  ],
  tryThis: [
    'Setel api setelah mendesis menjadi 1.500 W. Berapa liter air hilang dalam 40 menit?',
    'Kecilkan menjadi 100 W. Apa yang terjadi dengan suhunya, dan mengapa?',
    'Isi 4 liter dengan daya awal 500 W. Apakah katupnya sempat mendesis?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/diagram'),
  sliders: [
    {
      id: 'substance',
      label: 'Zat',
      kind: 'choice',
      options: [
        { value: 'water', label: 'Air' },
        { value: 'co2', label: 'CO₂' },
      ],
      default: 'water',
    },
    {
      id: 'pressure',
      label: 'Tekanan',
      kind: 'choice',
      options: [
        { value: '300', label: '300 Pa' },
        { value: '101325', label: '1 atm' },
        { value: '1000000', label: '1 MPa' },
        { value: '10000000', label: '10 MPa' },
        { value: '30000000', label: '30 MPa' },
      ],
      default: '101325',
    },
    range('temperature', 'Suhu saat diam', '°C', -100, 400, 5, 25),
  ],
  lesson: [
    {
      heading: 'Peta wujud zat',
      body: [
        'Diagram fase menunjukkan wujud yang stabil pada setiap pasangan suhu dan tekanan. Pada garisnya, dua wujud berada dalam keseimbangan.',
        'Tekan Mulai untuk memanaskan zat pada tekanan tetap.',
      ],
    },
    {
      heading: 'Titik tripel',
      body: [
        'Di satu titik, ketiga garis bertemu dan ketiga wujud hadir bersama. Untuk air: 0,01 °C dan 612 Pa. Untuk karbon dioksida: −56,6 °C dan 517 kPa. Tekanan itu lima kali tekanan udara, sehingga es kering di udara langsung menjadi gas.',
      ],
    },
    {
      heading: 'Kemiringan garisnya',
      body: [
        'Persamaan Clapeyron menghubungkan kemiringan garis dengan kalor laten dan perubahan volume.',
      ],
      formulas: ['dp/dT = L / (T ΔV)'],
      steps: [
        { text: 'Es mencair, L = 3,34 × 10<sup>5</sup> J/kg, ΔV = −9,05 × 10<sup>−5</sup> m³/kg:', formula: '3,34 × 10<sup>5</sup> / (273 × −9,05 × 10<sup>−5</sup>) = −13,5 MPa/K' },
      ],
    },
    {
      heading: 'Air itu istimewa',
      body: [
        'Es lebih renggang daripada air cair, jadi ΔV negatif dan garis lelehnya miring ke kiri. Tekanan 30 MPa menurunkan titik leleh hanya sekitar 2 °C. Karena itu tekanan sepatu seluncur saja tidak cukup untuk menjelaskan licinnya es.',
      ],
    },
    {
      heading: 'Melewati titik kritis',
      body: [
        'Garis cair–gas berakhir di titik kritis: 374 °C dan 22,1 MPa untuk air. Di atasnya, zat berubah dari padat seperti cairan menjadi renggang seperti gas tanpa mendidih. CO₂ superkritis dipakai untuk mengambil kafein dari biji kopi.',
      ],
      formulas: ['ln(p<sub>2</sub>/p<sub>1</sub>) = (L/R)(1/T<sub>1</sub> − 1/T<sub>2</sub>)'],
    },
  ],
  tryThis: [
    'Pilih CO₂ pada 1 atm. Pada suhu berapa es kering menjadi gas?',
    'Pilih air pada 300 Pa. Mengapa tidak pernah ada air cair?',
    'Pada tekanan mana saja CO₂ bisa berwujud cair?',
  ],
};

const manifest: ModuleManifest = {
  id: 'phase-diagram',
  title: 'Panci Presto dan Diagram Fase',
  summary: 'Masak lebih cepat dengan tekanan, atur api setelah katup mendesis, dan jelajahi peta padat, cair, dan gas.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
