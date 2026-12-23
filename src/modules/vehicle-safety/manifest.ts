import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-vehicle-safety-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/belt'),
  sliders: [
    range('speed', 'Laju mobil', 'km/jam', 10, 100, 5, 50),
    {
      id: 'belt',
      label: 'Sabuk pengaman',
      kind: 'choice',
      options: [
        { value: 'on', label: 'Dipakai' },
        { value: 'off', label: 'Tidak dipakai' },
      ],
      default: 'on',
    },
  ],
  lesson: [
    {
      heading: 'Mobil berhenti, kamu belum',
      body: [
        'Benda yang bergerak akan terus bergerak sampai ada gaya yang menghentikannya. Saat mobil menabrak, gaya itu bekerja pada mobil, bukan pada penumpang. Penumpang tanpa sabuk tetap melaju dengan kelajuan semula.',
        'Tekan Mulai untuk melihat tabrakan yang sama, dengan dan tanpa sabuk.',
      ],
    },
    {
      heading: 'Apa yang dikerjakan sabuk',
      body: [
        'Sabuk mengikat penumpang pada mobil. Penumpang ikut melambat sejak awal, bersama bagian depan mobil yang remuk. Jarak berhentinya menjadi jauh lebih panjang.',
      ],
      formulas: ['a = v<sup>2</sup> / 2d'],
      steps: [
        { text: 'Dengan sabuk, 50 km/jam = 13,9 m/s, d = 0,8 m:', formula: 'a = 121 m/s<sup>2</sup> = 12 g' },
        { text: 'Tanpa sabuk, berhenti dalam 8 cm di dasbor:', formula: 'sekitar 119 g' },
      ],
    },
    {
      heading: 'Tidak bisa ditahan dengan tangan',
      body: [
        'Pada 12 g, tubuh 60 kg perlu ditahan dengan gaya sekitar 7.200 N, setara berat 740 kg. Tidak ada orang yang bisa menahannya dengan tangan. Itu juga sebabnya anak tidak boleh dipangku saat berkendara.',
      ],
    },
    {
      heading: 'Seperti jatuh dari gedung',
      body: [
        'Tabrakan pada 50 km/jam sama kerasnya dengan jatuh dari ketinggian 9,8 m. Bila lajunya dua kali, tingginya empat kali.',
      ],
      formulas: ['h = v<sup>2</sup> / 2g'],
    },
    {
      heading: 'Penumpang belakang juga',
      body: [
        'Penumpang belakang yang tidak memakai sabuk terlempar ke depan dan bisa menimpa orang di depannya. Semua orang di mobil perlu memakai sabuk.',
      ],
    },
  ],
  tryThis: [
    'Lepas sabuknya pada 50 km/jam. Dengan laju berapa penumpang membentur dasbor?',
    'Naikkan laju dari 50 menjadi 100 km/jam. Menjadi berapa kali tinggi jatuhnya?',
    'Perhatikan garis jingga tanpa sabuk. Kapan lajunya mulai berkurang?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/crumple'),
  sliders: [
    range('speed', 'Laju mobil', 'km/jam', 10, 100, 5, 50),
    range('crumple', 'Panjang zona remuk', 'cm', 10, 100, 5, 60),
    range('belt', 'Mulur sabuk', 'cm', 0, 30, 5, 20),
    range('mass', 'Massa penumpang', 'kg', 40, 100, 5, 70),
  ],
  lesson: [
    {
      heading: 'Sengaja dibuat remuk',
      body: [
        'Bagian depan mobil dirancang untuk remuk, sedangkan kabinnya dirancang tetap utuh. Bagian yang remuk menyerap energi dan memperpanjang waktu berhenti.',
        'Tekan Mulai untuk melihat bagian depan mobil memendek.',
      ],
    },
    {
      heading: 'Impuls yang sama, gaya yang berbeda',
      body: [
        'Perubahan momentum penumpang selalu sama: dari m v menjadi nol. Bila waktunya lebih panjang, gayanya lebih kecil.',
      ],
      formulas: ['F Δt = m Δv', 'F = m v<sup>2</sup> / 2d'],
      steps: [
        { text: '70 kg pada 50 km/jam:', formula: 'impuls 70 × 13,9 = 972 N·s' },
        { text: 'Berhenti dalam 80 cm:', formula: '115 ms, gaya 8,4 kN' },
        { text: 'Berhenti dalam 10 cm:', formula: '14 ms, gaya 67,5 kN' },
      ],
    },
    {
      heading: 'Membaca grafiknya',
      body: [
        'Luas di bawah kurva adalah perubahan kecepatan. Kotak hijau rendah dan lebar, kotak merah tinggi dan sempit, tetapi luasnya sama.',
      ],
    },
    {
      heading: 'Laju lebih berbahaya daripada kelihatannya',
      body: [
        'Energi gerak bertambah dengan kuadrat laju. Pada 100 km/jam, zona remuk yang sama harus menyerap energi 4 kali lebih banyak, dan gayanya juga 4 kali.',
      ],
      formulas: ['E = ½ m v<sup>2</sup>'],
    },
    {
      heading: 'Prinsip yang sama di tempat lain',
      body: [
        'Helm, matras, pagar pembatas jalan, dan kemasan telur bekerja dengan cara yang sama: memperpanjang jarak dan waktu berhenti.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan zona remuk ke 10 cm dan mulur sabuk ke 0. Apa yang terjadi pada kedua kurva?',
    'Berapa jarak berhenti yang diperlukan supaya perlambatan pada 50 km/jam di bawah 10 g?',
    'Apakah massa penumpang mengubah perlambatannya, atau hanya gayanya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/head'),
  sliders: [
    range('speed', 'Laju kepala terhadap setir', 'm/s', 3, 12, 0.5, 8),
    range('stiffness', 'Kekakuan bantalan', 'kN/m', 2, 60, 1, 8),
    range('thickness', 'Tebal bantalan', 'cm', 2, 30, 1, 30),
  ],
  lesson: [
    {
      heading: 'Mengapa kepala perlu airbag',
      body: [
        'Sabuk menahan badan, tetapi kepala masih terayun ke depan. Airbag mengembang dalam puluhan milidetik, lalu mengempis lewat lubang saat ditekan. Airbag melengkapi sabuk, bukan menggantikannya.',
        'Tekan Mulai untuk melihat kepala boneka uji menekan bantalan.',
      ],
    },
    {
      heading: 'Bantalan sebagai pegas',
      body: [
        'Selama bantalan belum habis, gerak kepala mengikuti seperempat getaran pegas.',
      ],
      formulas: ['a<sub>maks</sub> = v √(k / m)', 'x<sub>maks</sub> = v √(m / k)'],
      steps: [
        { text: 'v = 8 m/s, k = 8.000 N/m, m = 4,5 kg:', formula: 'a = 337 m/s<sup>2</sup> = 34 g' },
        { text: 'Tertekan:', formula: '8 × √(4,5 / 8.000) = 0,19 m' },
      ],
    },
    {
      heading: 'Terlalu lunak juga berbahaya',
      body: [
        'Bantalan yang lunak memberi gaya kecil, tetapi memerlukan jarak yang panjang. Bila tebalnya habis, kepala membentur setir yang kaku. Pada 8 m/s dan tebal 30 cm, kekakuan terbaik sekitar 4 kN/m.',
      ],
    },
    {
      heading: 'Angka HIC',
      body: [
        'Kriteria cedera kepala (HIC) menggabungkan besar dan lama perlambatan. Pangkat 2,5 membuat puncak yang tajam dihitung jauh lebih berat. Perlambatan a dalam satuan g, waktu dalam detik.',
      ],
      formulas: ['HIC = maks { (t<sub>2</sub> − t<sub>1</sub>) [ 1/(t<sub>2</sub> − t<sub>1</sub>) ∫ a dt ]<sup>2,5</sup> }', 't<sub>2</sub> − t<sub>1</sub> ≤ 15 ms'],
    },
    {
      heading: 'Batas uji 700',
      body: [
        'Aturan airbag di Amerika Serikat memakai batas HIC 700 untuk boneka uji. Satu penelitian memperkirakan peluang cedera berat pada nilai itu sekitar 5%. Jadi di bawah 700 tidak berarti pasti aman, dan HIC tidak dipakai untuk memeriksa orang.',
      ],
    },
  ],
  tryThis: [
    'Kecilkan kekakuan sampai 2 kN/m. Mengapa HIC justru melonjak?',
    'Setel tebal 10 cm. Kekakuan berapa yang memberi HIC terkecil?',
    'Pada laju 12 m/s dan tebal 30 cm, cari kekakuan yang membuat HIC di bawah 300.',
  ],
};

const manifest: ModuleManifest = {
  id: 'vehicle-safety',
  title: 'Keselamatan Kendaraan: Sabuk, Airbag, dan Zona Remuk',
  summary: 'Lihat apa yang terjadi pada penumpang saat mobil menabrak, dan bagaimana jarak berhenti yang lebih panjang mengecilkan gaya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
