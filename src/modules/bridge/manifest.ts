import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-bridge-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/truss'),
  sliders: [
    range('mass', 'Massa truk (m)', 't', 5, 40, 1, 20),
    range('height', 'Tinggi rangka (h)', 'm', 2, 8, 0.5, 4),
    range('position', 'Letak truk dari ujung kiri (x)', 'm', 0, 30, 0.5, 15),
  ],
  lesson: [
    {
      heading: 'Mengapa banyak segitiga?',
      body: [
        'Persegi dari empat batang mudah miring menjadi jajar genjang. Segitiga tidak bisa berubah bentuk selama panjang batangnya tetap. Karena itu jembatan rangka disusun dari segitiga.',
      ],
    },
    {
      heading: 'Ditarik atau ditekan',
      body: [
        'Pada rangka, tiap batang hanya ditarik atau ditekan sepanjang arahnya. Jembatan yang dibebani cenderung melengkung ke bawah: batang atas terdesak, batang bawah tertarik.',
        'Tekan Mulai dan lihat warna batang berubah saat truk lewat.',
      ],
    },
    {
      heading: 'Kedua ujung berbagi beban',
      body: [
        'Makin dekat truk ke satu ujung, makin besar bagian beban di ujung itu.',
      ],
      formulas: ['R<sub>kiri</sub> = W (1 − x / L)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Truk 20 t di tengah jembatan 30 m dengan rangka setinggi 4 m.',
      ],
      steps: [
        { text: 'Berat truk:', formula: '20.000 × 9,81 = 196 kN' },
        { text: 'Tiap tumpuan memikul:', formula: '196 / 2 = 98 kN' },
        { text: 'Tiap rangka memikul setengah beban, jadi tumpuannya:', formula: '49 kN' },
        { text: 'Gaya batang atas tengah:', formula: '49 × 15 / 4 = 184 kN' },
      ],
    },
    {
      heading: 'Rangka tinggi lebih ringan bebannya',
      body: [
        'Batang atas dan bawah bekerja seperti pasangan tangan yang menahan lengkungan. Makin jauh jaraknya, makin kecil gaya yang dibutuhkan.',
      ],
    },
  ],
  tryThis: [
    'Naikkan tinggi rangka dari 4 m ke 8 m. Menjadi berapa gaya di batang atas?',
    'Geser truk ke ujung jembatan (x = 0). Mengapa semua batang menjadi abu-abu?',
    'Batang mana yang bisa diganti kabel: batang atas atau batang bawah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/suspension'),
  sliders: [
    range('span', 'Bentang utama (L)', 'm', 200, 2000, 20, 1280),
    range('sag', 'Lendutan kabel (d)', '% bentang', 5, 20, 0.5, 11),
    range('load', 'Beban tiap meter kabel (w)', 'kN/m', 50, 300, 10, 150),
  ],
  lesson: [
    {
      heading: 'Jalan yang digantung',
      body: [
        'Pada jembatan gantung, jalan digantung pada kabel utama lewat banyak kabel tegak. Kabel utama hanya ditarik, dan baja sangat kuat terhadap tarikan. Karena itu jembatan jenis ini bisa merentang paling jauh.',
        'Tekan Mulai untuk melihat kabel dari hampir lurus sampai melengkung dalam.',
      ],
    },
    {
      heading: 'Bentuk parabola',
      body: [
        'Beban jalan tersebar merata menurut jarak mendatar. Gaya tegak kabel harus bertambah merata ke arah menara, sehingga kemiringannya juga bertambah merata. Kurva seperti itu adalah parabola.',
      ],
      formulas: ['H = w L² / (8 d)', 'T<sub>menara</sub> = √(H² + (w L / 2)²)'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Bentang 1.280 m, lendutan 11% (141 m), beban 150 kN tiap meter.',
      ],
      steps: [
        { text: 'Tarikan di titik terendah:', formula: '150 × 1.280² / (8 × 141) = sekitar 218.000 kN = 218 MN' },
        { text: 'Beban tegak di satu menara:', formula: '150 × 640 = 96 MN' },
        { text: 'Tarikan di puncak menara:', formula: '√(218² + 96²) = 238 MN' },
      ],
    },
    {
      heading: 'Kabel lurus tidak mungkin',
      body: [
        'Bila lendutannya dikecilkan sampai nol, tarikannya menjadi tak terhingga. Itulah sebabnya kabel listrik pun selalu dibiarkan melendut. Sebaliknya, lendutan besar butuh menara yang tinggi dan mahal.',
      ],
    },
  ],
  tryThis: [
    'Turunkan lendutan dari 10% ke 5%. Berapa kali tarikan di titik terendah bertambah?',
    'Gandakan bentang dari 640 m ke 1.280 m dengan lendutan 11%. Mengapa tarikannya menjadi dua kali, bukan empat kali?',
    'Pada lendutan 5%, mengapa tarikan di menara hampir sama dengan tarikan di titik terendah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/wind'),
  sliders: [
    range('wind', 'Laju angin (v)', 'm/s', 1, 25, 0.5, 19),
    range('own', 'Frekuensi ayunan jembatan (f₀)', 'Hz', 0.1, 1, 0.05, 0.2),
    range('depth', 'Tebal dek (D)', 'm', 1, 5, 0.2, 2.4),
    range('damping', 'Redaman (ζ)', '%', 0.2, 3, 0.1, 0.5),
  ],
  lesson: [
    {
      heading: 'Pusaran yang bergantian',
      body: [
        'Angin yang melewati benda tumpul meninggalkan pusaran, bergantian di atas dan di bawah. Tiap pusaran memberi dorongan kecil, sehingga dek didorong naik dan turun bergiliran.',
        'Tekan Mulai untuk menaikkan angin perlahan.',
      ],
      formulas: ['f = St v / D'],
    },
    {
      heading: 'Saat iramanya sama',
      body: [
        'Dorongan kecil menjadi berbahaya bila iramanya sama dengan ayunan alami jembatan. Itulah resonansi. Redaman menentukan seberapa besar ayunannya.',
      ],
      formulas: ['y = (F / k) / √((1 − r²)² + (2 ζ r)²), dengan r = f / f₀'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Dek setebal 2,4 m dengan ayunan alami 0,2 Hz dan bilangan Strouhal contoh 0,11.',
      ],
      steps: [
        { text: 'Angin yang seirama:', formula: '0,2 × 2,4 / 0,11 = 4,4 m/s' },
        { text: 'Pada angin 19 m/s, frekuensi pusarannya:', formula: '0,11 × 19 / 2,4 = 0,87 Hz' },
        { text: 'Dibanding ayunan jembatan:', formula: '0,87 / 0,2 = 4,4 kali terlalu cepat' },
      ],
    },
    {
      heading: 'Pelajaran dari Tacoma Narrows',
      body: [
        'Pada 1940 Jembatan Tacoma Narrows di Amerika Serikat runtuh dalam angin sekitar 64 km/jam (18 m/s). Peristiwa ini sering disebut resonansi, tetapi hitungan di atas menunjukkan bahwa pusarannya jauh terlalu cepat.',
        'Penyebabnya adalah kibaran (flutter): gerak dek mengubah aliran angin, dan aliran itu memperkuat gerak dek. Jembatan sekarang diuji di terowongan angin supaya hal ini tidak terjadi.',
      ],
    },
  ],
  tryThis: [
    'Naikkan redaman dari 0,5% ke 2%. Menjadi berapa bagian simpangan saat seirama?',
    'Gandakan frekuensi ayunan jembatan. Apa yang terjadi pada angin yang seirama?',
    'Pada angin 18 m/s, cari frekuensi jembatan yang seirama untuk dek 2,4 m.',
  ],
};


const manifest: ModuleManifest = {
  id: 'bridge',
  title: 'Jembatan: Rangka, Kabel, dan Angin',
  summary: 'Jalankan truk di atas jembatan rangka, rentangkan kabel jembatan gantung, dan cari angin yang membuat jembatan berayun.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
