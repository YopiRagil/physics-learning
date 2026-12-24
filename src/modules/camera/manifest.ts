import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-camera-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/frame'),
  sliders: [
    range('f', 'Panjang fokus lensa', 'mm', 10, 200, 1, 50),
    {
      id: 'sensor',
      label: 'Sensor',
      kind: 'choice',
      options: [
        { value: 'full', label: '36 × 24 mm' },
        { value: 'apsc', label: 'APS-C' },
        { value: 'phone', label: 'Ponsel' },
      ],
      default: 'full',
    },
    range('distance', 'Jarak orang', 'm', 1.5, 10, 0.5, 4),
  ],
  lesson: [
    {
      heading: 'Kamera mirip mata',
      body: [
        'Lensa membentuk bayangan terbalik di sensor, seperti lensa mata membentuk bayangan di retina. Sensor mengubah cahaya itu menjadi sinyal listrik.',
        'Tekan Mulai untuk melihat cahaya dari orang masuk ke lensa.',
      ],
    },
    {
      heading: 'Sudut pandang',
      body: [
        'Lensa dengan panjang fokus pendek melihat lebar. Lensa panjang, atau lensa tele, melihat sempit.',
      ],
      formulas: ['sudut = 2 arctan(lebar sensor / 2f)'],
      steps: [
        { text: 'Sensor 36 mm, lensa 50 mm:', formula: '2 arctan(36 / 100) = 39,6°' },
      ],
    },
    {
      heading: 'Besar bayangan',
      body: [
        'Makin panjang fokusnya atau makin dekat bendanya, makin besar bayangannya.',
      ],
      formulas: ['tinggi bayangan ≈ tinggi benda × f / jarak'],
      steps: [
        { text: 'Orang 1,7 m, jarak 4 m, lensa 50 mm:', formula: 'sekitar 21,5 mm, atau 90% tinggi sensor' },
      ],
    },
    {
      heading: 'Sensor kecil memotong gambar',
      body: [
        'Sensor ponsel jauh lebih kecil. Dengan lensa yang sama ia hanya menangkap bagian tengahnya. Karena itu lensa ponsel panjang fokusnya hanya beberapa milimeter.',
      ],
    },
    {
      heading: 'Tele membuat latar tampak dekat',
      body: [
        'Mundurlah sambil memakai lensa yang lebih panjang. Orangnya bisa tetap sama besar, tetapi pohon di belakangnya menjadi lebih besar di foto. Yang mengubahnya adalah jarak kita berdiri.',
      ],
    },
  ],
  tryThis: [
    'Lensa 50 mm dan jarak 4 m, lalu ganti ke 100 mm dan 8 m. Apa yang terjadi pada pohonnya?',
    'Pakai sensor ponsel. Panjang fokus berapa yang sudutnya mirip lensa 50 mm pada sensor 36 × 24 mm?',
    'Berapa jarak paling dekat agar orang 1,7 m muat utuh dengan lensa 50 mm?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/exposure'),
  sliders: [
    {
      id: 'place',
      label: 'Tempat',
      kind: 'choice',
      options: [
        { value: 'sun', label: 'Siang cerah' },
        { value: 'cloudy', label: 'Mendung' },
        { value: 'home', label: 'Dalam rumah' },
        { value: 'street', label: 'Jalan, malam' },
      ],
      default: 'cloudy',
    },
    {
      id: 'stop',
      label: 'Bukaan',
      kind: 'choice',
      options: [
        { value: '1.4', label: 'f/1,4' },
        { value: '2.8', label: 'f/2,8' },
        { value: '5.6', label: 'f/5,6' },
        { value: '11', label: 'f/11' },
        { value: '16', label: 'f/16' },
      ],
      default: '5.6',
    },
    range('shutter', 'Rana 1/…', 's', 5, 1000, 5, 125),
    {
      id: 'iso',
      label: 'ISO',
      kind: 'choice',
      options: [
        { value: '100', label: '100' },
        { value: '400', label: '400' },
        { value: '1600', label: '1600' },
        { value: '6400', label: '6400' },
      ],
      default: '100',
    },
  ],
  lesson: [
    {
      heading: 'Tiga pengatur terang',
      body: [
        'Bukaan mengatur seberapa lebar lubangnya. Rana mengatur berapa lama cahaya masuk. ISO mengatur seberapa kuat sinyal sensor diperbesar.',
        'Tekan Mulai untuk melihat cahaya melewati bukaan dan rana.',
      ],
    },
    {
      heading: 'Angka f',
      body: [
        'Angka f adalah panjang fokus dibagi diameter lubang, jadi angka besar berarti lubang kecil. Cahaya yang masuk sebanding dengan luas lubangnya.',
      ],
      formulas: ['N = f / D', 'cahaya ∝ t / N²'],
      steps: [
        { text: 'Dari f/5,6 ke f/2,8:', formula: 'lubang dua kali lebih lebar, cahaya empat kali lebih banyak' },
      ],
    },
    {
      heading: 'Nilai pajanan (EV)',
      body: [
        'Bukaan dan rana digabung menjadi satu angka. Selisih 1 EV, disebut satu stop, berarti cahaya dua kali atau setengahnya.',
      ],
      formulas: ['EV = log<sub>2</sub>(N² / t)'],
      steps: [
        { text: 'f/5,6 dan 1/125 s:', formula: 'log<sub>2</sub>(31,4 × 125) = 11,9' },
        { text: 'Hari mendung butuh sekitar 12:', formula: 'pas' },
      ],
    },
    {
      heading: 'Aturan f/16 di hari cerah',
      body: [
        'Di bawah sinar matahari, pakai f/16 dan rana 1/ISO detik. Untuk ISO 100 itu sekitar 1/100 detik.',
      ],
      steps: [
        { text: 'EV:', formula: 'log<sub>2</sub>(256 × 100) = 14,6, dekat dengan 15' },
      ],
    },
    {
      heading: 'Setiap pilihan ada harganya',
      body: [
        'Rana lambat membuat benda bergerak menjadi kabur. ISO tinggi berarti fotonya dibuat dari cahaya yang lebih sedikit, sehingga tampak berbintik. Bukaan lebar membuat daerah tajam menipis, seperti di tingkat Lanjut.',
      ],
    },
    {
      heading: 'Mengapa berbintik?',
      body: [
        'Cahaya datang sebagai foton secara acak. Bila rata-rata N foton tiba, goyangannya sekitar √N. Makin sedikit fotonya, makin besar goyangan itu dibanding sinyalnya.',
      ],
      steps: [
        { text: '100 foton:', formula: 'goyangan 10, atau 10%' },
        { text: '10.000 foton:', formula: 'goyangan 100, atau 1%' },
      ],
    },
  ],
  tryThis: [
    'Dalam rumah, cari setelan yang terangnya pas dan bolanya bergeser kurang dari 3 cm.',
    'Mulai dari setelan awal, ubah ke f/11. Rana berapa yang membuat terangnya kembali sama?',
    'Siang cerah dengan f/1,4 dan ISO 100. Mengapa rana 1/1000 s masih belum cukup?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/focus'),
  sliders: [
    range('f', 'Panjang fokus lensa', 'mm', 24, 135, 1, 50),
    {
      id: 'stop',
      label: 'Bukaan',
      kind: 'choice',
      options: [
        { value: '1.8', label: 'f/1,8' },
        { value: '4', label: 'f/4' },
        { value: '8', label: 'f/8' },
        { value: '16', label: 'f/16' },
        { value: '22', label: 'f/22' },
      ],
      default: '1.8',
    },
    range('distance', 'Jarak fokus', 'm', 0.5, 10, 0.1, 3),
  ],
  lesson: [
    {
      heading: 'Hanya satu jarak yang benar-benar tajam',
      body: [
        'Titik pada jarak fokus menjadi titik di sensor. Titik yang lebih dekat atau lebih jauh menjadi lingkaran kabur.',
        'Tekan Mulai untuk melihat cahaya dari jarak fokus.',
      ],
    },
    {
      heading: 'Besar lingkaran kabur',
      body: [
        'Untuk lensa tipis yang difokuskan pada jarak s, titik pada jarak x menjadi lingkaran dengan diameter:',
      ],
      formulas: ['c = (|x − s| / x) × f² / [N (s − f)]'],
      steps: [
        { text: '50 mm, f/1,8, fokus 3 m, benda sangat jauh:', formula: '2.500 / (1,8 × 2.950) = 0,47 mm' },
      ],
    },
    {
      heading: 'Kedalaman bidang tajam',
      body: [
        'Lingkaran yang lebih kecil dari sekitar 0,029 mm masih tampak seperti titik pada foto dari sensor 36 × 24 mm. Semua jarak yang memenuhi syarat itu membentuk daerah tajam.',
      ],
      steps: [
        { text: 'Fokus 3 m, 50 mm, f/1,8:', formula: 'tajam dari 2,83 m sampai 3,20 m' },
        { text: 'Ganti ke f/8:', formula: 'tajam dari 2,36 m sampai 4,13 m' },
      ],
    },
    {
      heading: 'Jarak hiperfokal',
      body: [
        'Bila fokus diletakkan di jarak hiperfokal, semua benda dari setengah jarak itu sampai tak terhingga tampak tajam.',
      ],
      formulas: ['H = f² / (N c) + f'],
      steps: [
        { text: '50 mm, f/8:', formula: '2.500 / (8 × 0,029) + 50 = 10.826 mm = 10,8 m' },
      ],
    },
    {
      heading: 'Jangan terlalu kecil',
      body: [
        'Lubang yang sangat kecil membuat cahaya melentur. Titik menjadi piringan Airy.',
      ],
      formulas: ['d = 2,44 λ N'],
      steps: [
        { text: 'f/22, cahaya 550 nm:', formula: '2,44 × 0,55 µm × 22 = 29,5 µm, sudah sebesar batas tajam' },
      ],
    },
  ],
  tryThis: [
    'Bandingkan 24 mm dan 85 mm pada f/4 dan fokus 3 m. Mana yang latarnya lebih kabur?',
    'Pakai 24 mm dan f/8. Fokus di jarak berapa agar benda sangat jauh ikut tajam?',
    'Mengapa f/22 tidak selalu memberi foto yang paling tajam?',
  ],
};

const manifest: ModuleManifest = {
  id: 'camera',
  title: 'Kamera: Lensa, Pajanan, dan Fokus',
  summary: 'Ganti lensa dan sensor, seimbangkan bukaan, rana, dan ISO, lalu atur seberapa tebal daerah yang tajam.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
