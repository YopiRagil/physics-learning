import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-interferometer-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/michelson'),
  sliders: [
    {
      id: 'color',
      label: 'Warna laser',
      kind: 'choice',
      options: [
        { value: 'red', label: 'Merah' },
        { value: 'green', label: 'Hijau' },
        { value: 'blue', label: 'Biru' },
      ],
      default: 'green',
    },
    range('shift', 'Geseran cermin', 'nm', 0, 2000, 10, 1330),
  ],
  lesson: [
    {
      heading: 'Satu cahaya, dua jalan',
      body: [
        'Pembagi berkas adalah kaca yang memantulkan separuh cahaya dan meneruskan separuhnya. Setiap bagian pergi ke sebuah cermin, memantul, lalu keduanya bertemu lagi di layar.',
        'Tekan Mulai untuk menggeser salah satu cermin perlahan.',
      ],
    },
    {
      heading: 'Seirama atau berlawanan',
      body: [
        'Bila puncak gelombang bertemu puncak, cahayanya saling menguatkan dan pusat pola terang. Bila puncak bertemu lembah, keduanya saling menghapus dan pusatnya gelap. Peristiwa ini disebut interferensi.',
      ],
    },
    {
      heading: 'Menghitung cincin',
      body: [
        'Cahaya menempuh jarak ke cermin dua kali, pergi dan pulang. Jadi menggeser cermin setengah panjang gelombang sudah cukup untuk melewatkan satu cincin.',
      ],
      formulas: ['m = 2 d / λ'],
      steps: [
        { text: 'Cahaya hijau 532 nm, satu cincin:', formula: 'd = 532 / 2 = 266 nm' },
        { text: 'Cermin digeser 1.330 nm:', formula: '2 × 1.330 / 532 = 5 cincin' },
      ],
    },
    {
      heading: 'Penggaris yang sangat halus',
      body: [
        'Kartu setebal 1 mm masih hampir 3.800 kali lebih tebal daripada 266 nm. Alat biasa tidak bisa mengukur geseran sekecil itu, tetapi mata bisa menghitung cincin yang lewat.',
      ],
    },
    {
      heading: 'Ke mana cahayanya saat gelap?',
      body: [
        'Cahayanya tidak lenyap. Saat pusat layar gelap, energinya pergi ke bagian pola yang lain dan kembali ke arah laser. Jumlah energinya selalu tetap.',
      ],
    },
    {
      heading: 'Interferometer Michelson',
      body: [
        'Susunan ini dibuat Albert Michelson pada abad ke-19. Detektor gelombang gravitasi memakai gagasan yang sama dengan lengan sepanjang beberapa kilometer.',
      ],
    },
  ],
  tryThis: [
    'Pakai cahaya hijau dan mulai dari 0 nm. Pada geseran berapa pusatnya pertama kali gelap?',
    'Setel geseran 1.000 nm, lalu ganti warnanya. Warna mana yang melewatkan cincin paling banyak?',
    'Berapa geseran cermin agar tepat 5 cincin lewat dengan cahaya merah 632,8 nm?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gas'),
  sliders: [
    {
      id: 'gas',
      label: 'Gas',
      kind: 'choice',
      options: [
        { value: 'helium', label: 'Helium' },
        { value: 'air', label: 'Udara' },
        { value: 'co2', label: 'Karbon dioksida' },
      ],
      default: 'air',
    },
    {
      id: 'lamp',
      label: 'Lampu',
      kind: 'choice',
      options: [
        { value: 'laser', label: 'Laser merah' },
        { value: 'sodium', label: 'Lampu natrium' },
        { value: 'led', label: 'LED kuning' },
      ],
      default: 'laser',
    },
    range('length', 'Panjang tabung', 'cm', 0.5, 5, 0.5, 2),
    range('pressure', 'Tekanan akhir', 'atm', 0, 1, 0.05, 1),
  ],
  lesson: [
    {
      heading: 'Gas memperlambat cahaya',
      body: [
        'Di dalam gas, cahaya sedikit lebih lambat daripada di ruang hampa. Panjang gelombangnya memendek, sehingga lebih banyak gelombang muat di tabung yang sama. Akibatnya cincin di layar bergeser, meskipun tidak ada cermin yang digerakkan.',
        'Tekan Mulai untuk mengisi tabung hampa dengan gas.',
      ],
    },
    {
      heading: 'Dari cincin ke indeks bias',
      body: [
        'Hitung cincin yang lewat sejak tabung hampa sampai terisi. Cahaya melewati tabung dua kali.',
      ],
      formulas: ['m = 2 (n − 1) L / λ', 'n − 1 = m λ / (2 L)'],
      steps: [
        { text: 'Udara 1 atm, tabung 2 cm, laser 632,8 nm:', formula: '2 × 0,000293 × 0,02 / (632,8 × 10<sup>−9</sup>) = 18,5 cincin' },
        { text: 'Hitung balik:', formula: '18,5 × 632,8 × 10<sup>−9</sup> / 0,04 = 0,000293' },
      ],
    },
    {
      heading: 'Setiap gas berbeda',
      body: [
        'Pada tabung dan tekanan yang sama, helium hanya melewatkan 2,3 cincin, sedangkan karbon dioksida 28,4 cincin. Karena itu cara ini juga bisa dipakai untuk memeriksa jenis atau kerapatan gas.',
      ],
    },
    {
      heading: 'Mengapa lampunya penting?',
      body: [
        'Lampu biasa memancarkan rentetan gelombang yang pendek. Bila satu jalan terlalu terlambat, rentetan itu sudah lewat dan tidak bertemu pasangannya. Jarak terjauh yang masih memberi pola jelas disebut panjang koherensi.',
      ],
      formulas: ['L<sub>k</sub> ≈ λ² / Δλ'],
      steps: [
        { text: 'LED 589 nm, lebar spektrum 15 nm:', formula: '589² / 15 = 23.100 nm = 23,1 µm' },
        { text: 'Satu garis lampu natrium:', formula: 'sekitar 67 mm' },
      ],
    },
    {
      heading: 'LED cepat kehilangan pola',
      body: [
        'Udara di tabung 2 cm menambah beda jalan 11,7 µm. Dengan LED, kejelasan cincinnya tinggal 77%. Pada tabung 5 cm bedanya 29,3 µm dan kejelasannya tinggal 20%.',
        'Kelemahan ini justru berguna: karena polanya hanya muncul saat kedua jalan hampir sama panjang, cahaya seperti ini dipakai untuk memindai lapisan retina mata.',
      ],
    },
  ],
  tryThis: [
    'Ganti gas menjadi helium. Mengapa cincin yang lewat jauh lebih sedikit?',
    'Turunkan tekanan udara menjadi 0,5 atm. Berapa cincin yang lewat sekarang?',
    'Pilih LED, karbon dioksida, dan tabung 5 cm. Apa yang terjadi pada polanya, dan lampu mana yang bisa memperbaikinya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/hologram'),
  sliders: [
    {
      id: 'stage',
      label: 'Tahap',
      kind: 'choice',
      options: [
        { value: 'record', label: 'Merekam' },
        { value: 'view', label: 'Melihat' },
      ],
      default: 'record',
    },
    {
      id: 'plate',
      label: 'Pelat',
      kind: 'choice',
      options: [
        { value: 'whole', label: 'Utuh' },
        { value: 'half', label: 'Setengah' },
      ],
      default: 'whole',
    },
    range('angle', 'Sudut berkas acuan', '°', 5, 60, 1, 30),
    range('distance', 'Jarak benda ke pelat', 'cm', 5, 30, 1, 15),
    range('eye', 'Mata bergeser ke samping', 'cm', -15, 15, 1, 5),
  ],
  lesson: [
    {
      heading: 'Foto kehilangan separuh keterangannya',
      body: [
        'Foto hanya mencatat seberapa terang cahaya di setiap titik. Fase, yaitu irama gelombangnya, hilang, dan bersamanya hilang pula kedalaman gambarnya.',
        'Tekan Mulai untuk melihat polanya terbentuk di pelat.',
      ],
    },
    {
      heading: 'Berkas acuan menyimpan fase',
      body: [
        'Pada hologram, cahaya dari benda ditumpuk dengan berkas acuan dari laser yang sama. Di tempat keduanya seirama, pelat menjadi terang; di tempat berlawanan, gelap. Fase kini tercatat sebagai pola garis yang sangat rapat.',
      ],
    },
    {
      heading: 'Serapat apa polanya?',
      body: [
        'Bila cahaya benda datang tegak lurus dan berkas acuan miring dengan sudut θ, jarak antargarisnya:',
      ],
      formulas: ['Λ = λ / sin θ'],
      steps: [
        { text: '632,8 nm, 30°:', formula: '632,8 / 0,5 = 1.266 nm = 1,27 µm' },
        { text: 'Kerapatan:', formula: '1 mm / 1,27 µm = 790 garis tiap mm' },
      ],
    },
    {
      heading: 'Tidak boleh bergetar',
      body: [
        'Bila benda atau pelat bergeser sekitar seperempat panjang gelombang saat direkam, kira-kira 0,16 µm, polanya sudah kabur. Karena itu hologram direkam di meja yang diredam atau dengan kilatan laser yang sangat singkat. Panjang koherensi lasernya juga harus melebihi beda kedua jalan.',
      ],
    },
    {
      heading: 'Pelat menjadi kisi',
      body: [
        'Saat berkas acuan yang sama disinarkan lagi, pola di pelat bekerja seperti kisi difraksi. Pola itu membelokkan cahaya menjadi gelombang yang sama dengan gelombang benda semula. Mata melihat bayangan di tempat bendanya dahulu.',
      ],
    },
    {
      heading: 'Melihat dari sisi lain',
      body: [
        'Karena seluruh gelombangnya terbentuk lagi, menggeser kepala memperlihatkan sisi benda yang lain, seperti melihat lewat jendela.',
      ],
      formulas: ['tan α = geseran mata / (jarak benda + jarak mata)'],
      steps: [
        { text: 'Benda 15 cm, mata 30 cm di belakang pelat dan bergeser 10 cm:', formula: 'α = arctan(10 / 45) = 12,5°' },
      ],
    },
    {
      heading: 'Setengah pelat, benda tetap utuh',
      body: [
        'Setiap bagian pelat menerima cahaya dari seluruh benda. Pelat yang dipotong setengah masih menampilkan benda utuh, tetapi jendelanya lebih sempit dan gambarnya lebih kasar. Dennis Gabor menemukan cara ini pada tahun 1948 dan menerima Nobel Fisika 1971.',
      ],
    },
  ],
  tryThis: [
    'Pada sudut berapa kerapatan polanya kira-kira 1.000 garis tiap mm?',
    'Pilih Melihat dan Setengah, lalu geser mata dari −15 sampai 15 cm. Kapan bayangannya menghilang?',
    'Pilih Melihat, lalu geser mata dari 0 ke 15 cm untuk benda 5 cm dan 30 cm dari pelat. Mana yang arah pandangnya berubah lebih banyak?',
  ],
};

const manifest: ModuleManifest = {
  id: 'interferometer',
  title: 'Interferometer dan Hologram',
  summary: 'Geser cermin sepersekian mikrometer dan lihat cincin cahaya berubah, ukur gas dengan menghitung cincin, lalu simpan benda tiga dimensi di pelat datar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
