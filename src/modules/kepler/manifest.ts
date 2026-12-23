import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-kepler-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/areas'),
  sliders: [
    range('a', 'Setengah sumbu panjang', 'au', 0.4, 5, 0.1, 1),
    range('e', 'Eksentrisitas (kelonjongan)', '', 0, 0.8, 0.01, 0.5),
    range('place', 'Waktu sejak titik terdekat', '% periode', 0, 100, 1, 15),
  ],
  lesson: [
    {
      heading: 'Orbit planet bukan lingkaran',
      body: [
        'Johannes Kepler mempelajari catatan posisi Mars selama bertahun-tahun dan menemukan bahwa orbitnya elips. Matahari tidak berada di tengah, tetapi di salah satu dari dua titik fokusnya. Inilah hukum pertama Kepler.',
        'Tekan Mulai untuk mengikuti satu putaran.',
      ],
    },
    {
      heading: 'Hukum kedua: luas yang sama',
      body: [
        'Tarik garis dari Matahari ke planet. Dalam waktu yang sama, garis itu selalu menyapu luas yang sama. Juring jingga pendek tetapi lebar, juring ungu panjang tetapi sempit. Luasnya sama.',
      ],
      formulas: ['luas elips = π a b, dengan b = a √(1 − e<sup>2</sup>)'],
      steps: [
        { text: 'Untuk a = 1 au dan e = 0,5:', formula: 'b = √(1 − 0,25) = 0,866 au' },
        { text: 'Luas satu juring, 1/12 periode:', formula: 'π × 1 × 0,866 / 12 = 0,227 au<sup>2</sup>' },
      ],
    },
    {
      heading: 'Akibatnya: cepat saat dekat',
      body: [
        'Supaya luasnya sama, planet harus bergerak lebih cepat saat dekat dengan Matahari. Pada contoh ini, jarak terjauhnya 3 kali jarak terdekat, dan lajunya di titik terdekat 3 kali laju di titik terjauh.',
      ],
      steps: [
        { text: 'Di titik terdekat, 0,5 au:', formula: '51,6 km/s' },
        { text: 'Di titik terjauh, 1,5 au:', formula: '17,2 km/s' },
      ],
    },
    {
      heading: 'Orbit Bumi hampir bundar',
      body: [
        'Eksentrisitas orbit Bumi hanya 0,017. Jaraknya ke Matahari berubah sekitar 3% dalam setahun. Jadi musim bukan disebabkan oleh jarak, melainkan oleh kemiringan sumbu Bumi.',
      ],
    },
  ],
  tryThis: [
    'Setel eksentrisitas ke 0. Apa yang terjadi pada grafik laju?',
    'Setel eksentrisitas ke 0,8. Berapa kali laju terdekat lebih besar daripada laju terjauh?',
    'Pada e = 0,5, geser waktu ke 25%. Apakah planet sudah menempuh seperempat jalan orbitnya, atau lebih?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/periods'),
  sliders: [
    {
      id: 'planet',
      label: 'Planet',
      kind: 'choice',
      options: [
        { value: 'mercury', label: 'Merkurius' },
        { value: 'venus', label: 'Venus' },
        { value: 'earth', label: 'Bumi' },
        { value: 'mars', label: 'Mars' },
        { value: 'jupiter', label: 'Jupiter' },
        { value: 'saturn', label: 'Saturnus' },
        { value: 'uranus', label: 'Uranus' },
        { value: 'neptune', label: 'Neptunus' },
      ],
      default: 'mars',
    },
    range('mass', 'Massa bintang', 'massa Matahari', 0.2, 3, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Makin jauh, makin lama',
      body: [
        'Planet yang jauh menempuh lintasan yang lebih panjang dan bergerak lebih lambat. Karena itu periodenya bertambah jauh lebih cepat daripada jaraknya.',
        'Tekan Mulai untuk melihat planet berputar. Planet pilihanmu berputar sekali dalam 8 detik.',
      ],
    },
    {
      heading: 'Hukum ketiga Kepler',
      body: [
        'Kuadrat periode sebanding dengan pangkat tiga setengah sumbu panjang. Bila jarak dalam au dan waktu dalam tahun, untuk Matahari kedua sisinya sama.',
      ],
      formulas: ['T<sup>2</sup> = a<sup>3</sup>'],
      steps: [
        { text: 'Mars, a = 1,524 au:', formula: 'a<sup>3</sup> = 3,54' },
        { text: 'Periodenya:', formula: '√3,54 = 1,88 tahun = 687 hari' },
      ],
    },
    {
      heading: 'Dari mana asalnya',
      body: [
        'Newton menjelaskannya dengan gravitasi. Untuk orbit bundar, tarikan Matahari menjadi gaya sentripetal.',
      ],
      formulas: ['G M m / r<sup>2</sup> = m (2π / T)<sup>2</sup> r', 'T<sup>2</sup> = (4π<sup>2</sup> / G M) r<sup>3</sup>'],
    },
    {
      heading: 'Menimbang bintang',
      body: [
        'Rumus Newton memuat massa benda di pusat. Jadi dengan mengukur jarak dan periode satelit, kita bisa menghitung massa planet. Dengan mengukur planetnya, kita bisa menghitung massa bintang.',
      ],
      formulas: ['M = a<sup>3</sup> / T<sup>2</sup>, dalam massa Matahari'],
    },
    {
      heading: 'Garis lurus pada skala logaritma',
      body: [
        'Pada grafik ini, tiap langkah berarti dikali sepuluh. Hukum pangkat menjadi garis lurus, dan kedelapan planet berada pada garis yang sama.',
      ],
    },
  ],
  tryThis: [
    'Berapa periode Jupiter? Bandingkan dengan umurmu.',
    'Planet mana yang periodenya paling dekat dengan 30 tahun?',
    'Pilih Bumi, lalu gandakan massa bintang menjadi 2. Berapa panjang satu tahun sekarang?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/potential'),
  sliders: [
    range('ratio', 'Laju awal', '× laju orbit bundar', 0.6, 1.6, 0.01, 1.2),
    range('angle', 'Arah lemparan ke luar', '°', 0, 60, 1, 0),
  ],
  lesson: [
    {
      heading: 'Dua hal yang tidak berubah',
      body: [
        'Selama mengorbit, laju dan jarak terus berubah, tetapi energi dan momentum sudut tetap. Hukum kedua Kepler sebenarnya adalah kekekalan momentum sudut.',
        'Tekan Mulai untuk melempar benda dari jarak 1 au.',
      ],
      formulas: ['E = ½ m v<sup>2</sup> − G M m / r', 'L = m r v<sub>tegak lurus</sub>', 'dA/dt = L / 2m'],
    },
    {
      heading: 'Potensial efektif',
      body: [
        'Dengan L tetap, gerak maju mundur terhadap Matahari bisa dihitung seolah satu dimensi. Suku pertama adalah penghalang sentrifugal yang mencegah benda jatuh ke Matahari.',
      ],
      formulas: ['U<sub>ef</sub>(r) = L<sup>2</sup> / (2 m r<sup>2</sup>) − G M m / r', 'E = ½ m (dr/dt)<sup>2</sup> + U<sub>ef</sub>(r)'],
    },
    {
      heading: 'Membaca grafiknya',
      body: [
        'Benda hanya bisa berada di tempat garis energi kuning berada di atas kurva biru. Perpotongan keduanya adalah jarak terdekat dan terjauh. Tepat di dasar kurva hanya ada satu jarak: orbit bundar.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Benda dilempar menyamping dengan 1,2 kali laju orbit bundar.',
      ],
      steps: [
        { text: 'Laju awal:', formula: '1,2 × 29,8 = 35,7 km/s' },
        { text: 'Energi tiap kilogram:', formula: '639 − 887 = −248 MJ/kg' },
        { text: 'Eksentrisitas:', formula: '1,2<sup>2</sup> − 1 = 0,44' },
        { text: 'Jarak terjauh:', formula: '(1 + 0,44) / (1 − 0,44) = 2,57 au' },
      ],
    },
    {
      heading: 'Lepas dari Matahari',
      body: [
        'Bila energi total nol atau lebih, benda tidak pernah kembali. Itu terjadi pada √2 = 1,414 kali laju orbit bundar, yaitu 42,1 km/s, ke arah mana pun benda dilempar.',
      ],
    },
  ],
  tryThis: [
    'Cari laju yang membuat orbitnya tepat bundar. Di mana titik putih pada kurva?',
    'Setel laju 0,7. Apakah tempat melempar menjadi titik terdekat atau terjauh?',
    'Pada laju 1,45, ubah arah lemparan. Apakah benda pernah kembali?',
  ],
};

const manifest: ModuleManifest = {
  id: 'kepler',
  title: 'Hukum Kepler',
  summary: 'Ikuti planet yang ngebut di dekat Matahari, bandingkan periode delapan planet, dan cari tahu apa yang menentukan bentuk orbit.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
