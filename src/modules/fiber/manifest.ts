import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Optical fibre module manifest: guiding by total internal reflection, power loss in decibels, and pulse spreading by modal
// dispersion. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics
// and the wording. Formulas come from core/physics/fiber.ts (ray model, step-index multimode fibre) and the refraction helper in
// core/physics/optics.ts; see docs/specs/2026-12-22-fiber-design.md. Numbers in the lessons match the screen.

const angle: Slider = { id: 'angle', label: 'Sudut masuk di udara (θ)', kind: 'range', unit: '°', min: 0, max: 40, step: 1, default: 10 };
const core: Slider = { id: 'core', label: 'Indeks bias inti (n₁)', kind: 'range', unit: '', min: 1.46, max: 1.6, step: 0.01, default: 1.48 };
const cladding: Slider = {
  id: 'cladding',
  label: 'Indeks bias selubung (n₂)',
  kind: 'choice',
  options: [
    { value: '1.40', label: '1,40' },
    { value: '1.44', label: '1,44' },
    { value: '1.46', label: '1,46' },
  ],
  default: '1.46',
};
const windowChoice: Slider = {
  id: 'window',
  label: 'Panjang gelombang dan redaman (α)',
  kind: 'choice',
  options: [
    { value: '2.5', label: '850 nm (2,5 dB/km)' },
    { value: '0.35', label: '1310 nm (0,35 dB/km)' },
    { value: '0.2', label: '1550 nm (0,2 dB/km)' },
  ],
  default: '0.2',
};
const lossLength: Slider = { id: 'length', label: 'Panjang serat (L)', kind: 'range', unit: 'km', min: 1, max: 100, step: 1, default: 50 };
const power: Slider = { id: 'power', label: 'Daya masuk (P₀)', kind: 'range', unit: 'mW', min: 0.5, max: 10, step: 0.5, default: 1 };
const claddingFine: Slider = {
  id: 'cladding',
  label: 'Indeks bias selubung (n₂), dengan inti n₁ = 1,48',
  kind: 'choice',
  options: [
    { value: '1.46', label: '1,46' },
    { value: '1.47', label: '1,47' },
    { value: '1.478', label: '1,478' },
  ],
  default: '1.46',
};
const pulseLength: Slider = { id: 'length', label: 'Panjang serat (L)', kind: 'range', unit: 'km', min: 0.1, max: 10, step: 0.1, default: 1 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/ray'),
  sliders: [angle, core, cladding],
  lesson: [
    {
      heading: 'Pipa cahaya dari kaca',
      body: [
        'Serat optik adalah benang tipis dari kaca atau plastik bening. Bagian tengahnya disebut inti, dan lapisan di sekelilingnya disebut selubung. Cahaya yang masuk ke inti dapat berjalan jauh sampai ke ujung lain, sehingga kedip cahaya bisa dipakai untuk mengirim data.',
        'Tekan Mulai dan ikuti titik cahaya. Pada pengaturan awal, titik itu bergerak zig-zag dan tetap berada di dalam inti.',
      ],
    },
    {
      heading: 'Mengapa cahaya tidak keluar?',
      body: [
        'Indeks bias inti sedikit lebih besar daripada indeks bias selubung. Bila sinar di inti mengenai batas dengan sangat landai, sinar tidak dapat menembus ke selubung dan seluruhnya dipantulkan kembali. Peristiwa ini disebut pemantulan sempurna.',
        'Sudut datang diukur dari garis normal, yaitu garis yang tegak lurus batas. Pemantulan sempurna terjadi bila sudut datang lebih besar dari sudut kritis. Garis ungu putus-putus pada gambar bawah menunjukkan arah sudut kritis itu.',
      ],
      formulas: ['sin θ<sub>c</sub> = n₂ / n₁  (berlaku bila n₁ &gt; n₂)'],
    },
    {
      heading: 'Mengikuti sinar langkah demi langkah',
      body: ['Saat masuk dari udara ke inti, sinar dibelokkan mendekati sumbu serat menurut hukum Snell. Setelah itu sinar menuju batas inti dan selubung.'],
      formulas: ['sin θ = n₁ sin θ<sub>dalam</sub>', 'sudut datang di batas = 90° − θ<sub>dalam</sub>'],
      steps: [
        { text: 'Pengaturan awal: θ = 10°, n₁ = 1,48, dan n₂ = 1,46. Sudut di dalam inti:', formula: 'sin θ<sub>dalam</sub> = sin 10° / 1,48 → θ<sub>dalam</sub> = 6,74°' },
        { text: 'Sudut datang di batas:', formula: '90° − 6,74° = 83,26°' },
        { text: 'Sudut kritis:', formula: 'sin θ<sub>c</sub> = 1,46 / 1,48 → θ<sub>c</sub> = 80,57°' },
        { text: 'Karena 83,26° lebih besar dari 80,57°, sinar terpantul sempurna dan tetap terpandu.' },
        { text: 'Bila θ dinaikkan menjadi 15°, sudut datang di batas menjadi 79,93°. Nilai ini lebih kecil dari sudut kritis, jadi sinar bocor ke selubung.' },
      ],
    },
    {
      heading: 'Sudut terima',
      body: [
        'Makin miring sinar masuk, makin kecil sudut datangnya di batas. Jadi ada sudut masuk terbesar yang masih terpandu, yaitu sudut terima. Daerah ungu di depan serat menunjukkan semua arah yang masih diterima (kemiringannya juga diperbesar 3 kali).',
        'Makin besar beda indeks bias inti dan selubung, makin besar sudut terimanya. Dengan n₁ = 1,48, sudut terima adalah 14,03° untuk n₂ = 1,46, lalu 19,98° untuk n₂ = 1,44, dan 28,69° untuk n₂ = 1,40.',
      ],
      formulas: ['sin θ<sub>terima</sub> = √(n₁² − n₂²)'],
    },
    {
      heading: 'Bila indeks biasnya sama',
      body: ['Bila n₁ = n₂ = 1,46, cahaya tidak merasakan adanya batas antara inti dan selubung. Tidak ada pemantulan sempurna, sehingga serat tidak memandu cahaya.'],
    },
    {
      heading: 'Catatan gambar dan model',
      body: [
        'Pada gambar serat, kemiringan semua sinar diperbesar 3 kali supaya zig-zag mudah dilihat. Gambar batas di bagian bawah memakai sudut yang sebenarnya. Serat dianggap lurus, dan cahaya digambarkan sebagai sinar.',
      ],
    },
  ],
  tryThis: [
    'Naikkan sudut masuk dari 10° sedikit demi sedikit. Pada sudut bulat berapa sinar mulai bocor? (Jawaban: 15°, karena sudut terimanya 14,03°.)',
    'Atur sudut masuk 25° dengan n₁ = 1,48. Selubung mana yang masih memandu sinar? (Jawaban: hanya n₂ = 1,40, dengan sudut terima 28,69°.)',
    'Atur sudut masuk 0°. Berapa kali sinar memantul? (Jawaban: tidak pernah, karena sinar sejajar sumbu.)',
    'Pilih n₂ = 1,46 dan geser n₁ ke 1,46. Apa yang terjadi, dan mengapa? (Jawaban: serat tidak memandu, karena kedua indeks bias sama.)',
    'Atur sudut masuk 40° dan n₂ = 1,46, lalu geser n₁ ke 1,60. Apakah sinar terpandu? (Jawaban: ya, sudut terimanya 40,88°.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/loss'),
  sliders: [windowChoice, lossLength, power],
  lesson: [
    {
      heading: 'Cahaya makin redup di sepanjang serat',
      body: [
        'Kaca yang sangat bening pun masih menyerap dan menghamburkan sedikit cahaya. Akibatnya daya cahaya berkurang di sepanjang serat. Pengurangan ini disebut redaman.',
        'Setiap kilometer menyisakan bagian yang sama dari daya yang masuk ke kilometer itu, bukan mengurangi jumlah yang sama. Karena itu grafiknya melengkung turun, curam di awal lalu makin landai.',
      ],
    },
    {
      heading: 'Desibel',
      body: [
        'Rugi daya dinyatakan dalam desibel (dB). Rugi 10 dB berarti daya tinggal sepersepuluh, dan rugi 20 dB berarti tinggal seperseratus. Keuntungannya, rugi dalam dB cukup dijumlahkan: rugi total sama dengan redaman per kilometer dikali panjang serat.',
      ],
      formulas: ['rugi total (dB) = α L', 'P = P₀ × 10<sup>−αL/10</sup>'],
      steps: [
        { text: 'Pengaturan awal: α = 0,2 dB/km, L = 50 km, dan P₀ = 1 mW.', formula: 'rugi = 0,2 × 50 = 10 dB' },
        { text: 'Daya keluar:', formula: 'P = 1 mW × 10<sup>−1</sup> = 0,1 mW = 100 µW' },
        { text: 'Bila panjangnya digandakan menjadi 100 km, ruginya menjadi 20 dB dan daya keluar tinggal 10 µW, yaitu 1% dari daya masuk.' },
      ],
    },
    {
      heading: 'Panjang setengah daya',
      body: ['Panjang setengah daya adalah panjang serat yang membuat daya tinggal separuh. Nilainya hanya bergantung pada redaman, tidak pada daya masuk. Titik ungu pada grafik menandainya.'],
      formulas: ['L<sub>½</sub> = 10 log 2 / α ≈ 3,01 / α'],
      steps: [
        { text: '1550 nm, α = 0,2 dB/km:', formula: 'L<sub>½</sub> = 15,05 km' },
        { text: '1310 nm, α = 0,35 dB/km:', formula: 'L<sub>½</sub> = 8,60 km' },
        { text: '850 nm, α = 2,5 dB/km:', formula: 'L<sub>½</sub> = 1,20 km' },
      ],
    },
    {
      heading: 'Memilih panjang gelombang',
      body: [
        'Redaman serat kaca bergantung pada panjang gelombang. Ketiga pilihan di sini adalah cahaya inframerah yang tidak terlihat mata. Untuk jarak jauh, 1550 nm menguntungkan karena redamannya paling kecil di antara ketiganya.',
        'Bandingkan pada 10 km dengan daya masuk 1 mW: pada 1550 nm daya keluar 631 µW, pada 1310 nm 446,7 µW, dan pada 850 nm hanya 3,162 µW.',
      ],
    },
    {
      heading: 'Catatan model',
      body: ['Redaman 2,5, 0,35, dan 0,2 dB/km adalah nilai buku teks yang dibulatkan; serat yang nyata bisa sedikit berbeda. Nilai 850 nm khas untuk serat multimode, sedangkan nilai 1310 dan 1550 nm khas untuk serat mode tunggal. Rugi di sambungan dan lekukan serat diabaikan.'],
    },
  ],
  tryThis: [
    'Pada 1550 nm dan 1 mW, atur panjang 15 km. Berapa daya keluarnya? (Jawaban: 501,2 µW, hampir tepat separuh.)',
    'Pada pengaturan awal, gandakan daya masuk menjadi 2 mW. Apakah panjang setengah daya berubah? (Jawaban: tidak, tetap 15,05 km; daya keluar menjadi 200 µW.)',
    'Pilih 1310 nm dengan panjang 100 km. Berapa rugi totalnya? (Jawaban: 35 dB.)',
    'Pilih 850 nm dengan panjang 10 km dan daya 1 mW. Berapa daya keluarnya? (Jawaban: 3,162 µW, karena ruginya 25 dB.)',
    'Pada 1550 nm, berapa panjang serat supaya daya keluar tinggal 1% dari daya masuk? (Jawaban: 100 km, karena 1% sama dengan rugi 20 dB.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/dispersion'),
  sliders: [claddingFine, pulseLength],
  lesson: [
    {
      heading: 'Pulsa yang melebar',
      body: [
        'Data digital dikirim sebagai deretan pulsa cahaya. Pada serat multimode indeks-tangga, satu pulsa dibawa oleh banyak sinar dengan kemiringan berbeda. Sinar yang lurus menempuh jalan terpendek, sedangkan sinar yang zig-zag menempuh jalan lebih panjang dengan laju yang sama.',
        'Semua sinar berangkat bersamaan, tetapi tibanya tidak bersamaan. Pulsa yang pendek di awal menjadi lebar di ujung serat. Gejala ini disebut dispersi modal.',
        'Tekan Mulai untuk mengikuti dua pulsa. Tiap pulsa terdiri dari tujuh sinar dengan kemiringan berbeda. Selisih waktu di dalam serat digambar jauh lebih besar daripada sebenarnya; pelebaran di grafik bawah sesuai hitungan.',
      ],
    },
    {
      heading: 'Menghitung pelebaran',
      body: [
        'Laju cahaya di inti adalah c/n₁, jadi sinar lurus menempuh panjang L dalam waktu n₁L/c. Sinar terpandu yang paling miring mengenai batas tepat pada sudut kritis. Panjang jalannya L/sin θc, dan karena sin θc = n₂/n₁, jalannya n₁/n₂ kali lebih panjang.',
      ],
      formulas: ['t<sub>lurus</sub> = n₁ L / c', 't<sub>termiring</sub> = t<sub>lurus</sub> × n₁ / n₂', 'Δt = t<sub>lurus</sub> (n₁ / n₂ − 1)'],
      steps: [
        { text: 'Pengaturan awal: n₁ = 1,48, n₂ = 1,46, dan L = 1 km.', formula: 't<sub>lurus</sub> = 1,48 × 1000 / 299.792.458 = 4,937 µs' },
        { text: 'Pelebaran pulsa:', formula: 'Δt = 4,937 µs × (1,48 / 1,46 − 1) = 67,63 ns' },
      ],
    },
    {
      heading: 'Batas laju data',
      body: [
        'Bila pulsa berikutnya dikirim terlalu cepat, pulsa yang sudah melebar akan saling tumpang tindih dan sulit dibedakan. Sebagai perkiraan kasar, jarak antarpulsa diambil 2Δt. Pada gambar, jarak ini menyisakan celah selebar Δt di antara dua pulsa yang keluar.',
      ],
      formulas: ['laju bit maksimum ≈ 1 / (2Δt)'],
      steps: [
        { text: 'Untuk Δt = 67,63 ns (dihitung dengan nilai Δt yang belum dibulatkan):', formula: '1 / (2 × 67,63 ns) ≈ 7,394 Mbit/s' },
        { text: 'Pada 10 km, Δt menjadi 676,3 ns dan laju bit turun menjadi 0,7394 Mbit/s. Hasil kali laju bit dan panjang serat tetap.' },
      ],
    },
    {
      heading: 'Tingkap numerik: kompromi',
      body: [
        'Tingkap numerik atau apertur numerik (NA, numerical aperture) menyatakan seberapa lebar serat menerima cahaya. NA besar memudahkan cahaya masuk, tetapi sinar yang lebih miring ikut terpandu sehingga pelebaran pulsa juga lebih besar.',
      ],
      formulas: ['NA = √(n₁² − n₂²) = sin θ<sub>terima</sub>'],
      steps: [
        { text: 'n₂ = 1,46:', formula: 'NA = 0,2425, sudut terima 14,03°, Δt = 67,63 ns per km' },
        { text: 'n₂ = 1,47:', formula: 'NA = 0,1718, sudut terima 9,89°, Δt = 33,58 ns per km' },
        { text: 'n₂ = 1,478:', formula: 'NA = 0,0769, sudut terima 4,41°, Δt = 6,68 ns per km' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Model sinar ini cocok untuk serat multimode, yang intinya jauh lebih lebar daripada panjang gelombang cahaya. Serat mode tunggal berinti sangat kecil sehingga hanya satu pola gelombang yang merambat. Dispersi modalnya tidak ada, tetapi penjelasannya memerlukan optik gelombang.',
        'Pelebaran karena sebab lain, misalnya karena indeks bias bergantung pada panjang gelombang, tidak dihitung di sini. Batas 1/(2Δt) hanya perkiraan kasar.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, ubah panjang serat menjadi 2 km. Berapa Δt sekarang? (Jawaban: 135,3 ns, dua kali semula.)',
    'Dengan panjang 1 km, pilih n₂ = 1,478. Berapa laju bit maksimumnya? (Jawaban: kira-kira 74,85 Mbit/s.)',
    'Bandingkan sudut terima untuk n₂ = 1,46 dan 1,478. Serat mana yang lebih mudah dimasuki cahaya? (Jawaban: n₂ = 1,46, yaitu 14,03° dibanding 4,41°.)',
    'Dengan n₂ = 1,46, kalikan laju bit dengan panjang serat untuk 1 km dan 10 km. Apa yang kamu temukan? (Jawaban: keduanya sekitar 7,394 Mbit/s·km.)',
    'Dengan n₂ = 1,47, berapa panjang serat terbesar supaya laju bit masih di atas 10 Mbit/s? (Jawaban: 1,4 km, dengan laju sekitar 10,63 Mbit/s.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'fiber',
  title: 'Serat Optik: Cahaya yang Membawa Data',
  summary: 'Pandu cahaya di dalam benang kaca: sudut terima, rugi daya di sepanjang serat, dan pelebaran pulsa yang membatasi laju data.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
