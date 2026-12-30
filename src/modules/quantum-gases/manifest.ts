import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-30-quantum-gases-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/seats'),
  sliders: [
    choice('kind', 'Jenis partikel', [['fermion', 'Fermion'], ['boson', 'Boson'], ['classical', 'Partikel biasa']]),
    range('count', 'Banyak partikel', '', 1, 15, 1, 10),
    range('heat', 'Panas (dibanding jarak antarbaris)', 'kali', 0, 8, 0.5, 0),
  ],
  lesson: [
    {
      heading: 'Dua macam penonton',
      body: [
        'Bayangkan gedung pertunjukan. Tiap kursi adalah satu keadaan yang boleh ditempati partikel. Baris depan berenergi paling rendah, baris belakang makin tinggi.',
        'Partikel di alam terbagi menjadi dua keluarga. Fermion tidak pernah berbagi kursi. Boson boleh duduk bersama sebanyak apa pun di kursi yang sama.',
        'Elektron, proton, dan neutron adalah fermion. Foton, yaitu partikel cahaya, adalah boson.',
      ],
    },
    {
      heading: 'Tanpa panas',
      body: [
        'Tanpa panas semua partikel mencari energi terendah. Baris 1 punya 1 kursi, baris 2 punya 2 kursi, dan seterusnya.',
        'Sepuluh boson semuanya duduk di satu kursi terdepan. Sepuluh fermion harus mengisi baris demi baris.',
      ],
      steps: [
        { text: 'Kursi di empat baris pertama:', formula: '1 + 2 + 3 + 4 = 10' },
        { text: 'Jadi 10 fermion tepat mengisi empat baris. Fermion ke-11 harus naik ke baris 5.' },
      ],
    },
    {
      heading: 'Bila panas',
      body: [
        'Panas membuat partikel melompat ke baris atas. Bila panasnya besar dan partikelnya sedikit, dua partikel jarang memilih kursi yang sama. Aturan berbagi jadi hampir tidak terasa.',
        'Itu sebabnya udara di kamar bersikap seperti kumpulan partikel biasa. Perbedaan fermion dan boson baru terlihat saat partikel sangat dingin atau sangat padat.',
      ],
    },
    {
      heading: 'Mengapa benda terasa padat?',
      body: [
        'Aturan satu kursi satu fermion disebut larangan Pauli. Karena aturan ini, elektron di dalam atom mengisi kulit demi kulit. Tanpa itu, semua elektron akan turun ke tingkat terendah dan tidak ada kimia seperti yang kita kenal.',
        'Bila dua benda ditekan, elektronnya tidak bisa menempati keadaan yang sama. Sebagian harus naik ke energi yang lebih tinggi, dan itu membutuhkan kerja. Bersama gaya listrik, inilah yang membuat meja tidak bisa ditembus tangan.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Gedung ini hanya punya 8 baris. Pada partikel sungguhan tingkat energinya tidak ada habisnya. Partikel juga dianggap tidak saling menarik atau menolak.',
        '"Tidak mau" dan "suka" hanya kiasan. Partikel tidak punya keinginan; begitulah aturan alamnya.',
      ],
    },
  ],
  tryThis: [
    'Tanpa panas, naikkan fermion dari 10 menjadi 11. Baris berapa yang mulai terisi? (Baris 5.)',
    'Tanpa panas, berapa fermion yang tepat mengisi lima baris? (15.)',
    'Ganti ke boson tanpa panas. Berapa kursi yang terpakai untuk 10 boson? (Hanya satu.)',
    'Dengan 10 partikel dan panas 1 kali, bandingkan rata-rata baris ketiganya. (Fermion 3,58, partikel biasa 2,15, boson 1,35.)',
    'Dengan 10 fermion, mulai panas berapa sikapnya hampir sama dengan partikel biasa? (6,5 kali.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/filling'),
  sliders: [
    choice('topic', 'Yang ditampilkan', [['metal', 'Elektron di logam'], ['rules', 'Tiga aturan pengisian']]),
    choice('metal', 'Logam', [['copper', 'Tembaga'], ['sodium', 'Natrium'], ['aluminium', 'Aluminium']]),
    range('temperature', 'Logam: suhu', 'K', 100, 3000, 100, 300),
    range('crowding', 'Aturan: kepadatan kuantum', '', 0.1, 2.5, 0.1, 1.5),
  ],
  lesson: [
    {
      heading: 'Lautan elektron di dalam logam',
      body: [
        'Di logam, sebagian elektron bebas bergerak ke seluruh benda. Elektron adalah fermion, jadi mereka mengisi keadaan dari energi nol ke atas. Tiap keadaan gerak memuat dua elektron dengan spin berlawanan.',
        'Energi keadaan teratas yang terisi pada suhu nol mutlak disebut energi Fermi. Nilainya hanya bergantung pada n, yaitu banyaknya elektron bebas tiap meter kubik.',
      ],
      formulas: ['E<sub>F</sub> = (ħ² / 2m) (3π² n)<sup>2/3</sup>'],
      steps: [
        { text: 'Tembaga, n = 8,47 × 10²⁸ per m³:', formula: 'E<sub>F</sub> = 7,03 eV' },
        { text: 'Natrium, n = 2,65 × 10²⁸ per m³:', formula: 'E<sub>F</sub> = 3,24 eV' },
        { text: 'Aluminium, n = 18,1 × 10²⁸ per m³:', formula: 'E<sub>F</sub> = 11,67 eV' },
      ],
    },
    {
      heading: 'Panas hanya menyentuh permukaan lautan',
      body: [
        'Pada 300 K energi panas kT hanya 0,026 eV. Elektron di kedalaman tidak bisa menerima energi sekecil itu, karena semua keadaan di dekatnya sudah terisi. Hanya elektron di dekat E_F yang punya tempat kosong untuk dituju.',
        'Di tembaga pada 300 K hanya 0,38% elektron yang berada di atas E_F. Karena itu kapasitas kalor elektronnya hanya 1,2% dari gas biasa. Pada awal abad ke-20 kapasitas kalor yang kecil ini membingungkan para fisikawan.',
        'Suhu Fermi adalah suhu yang membuat kT sebesar E_F. Untuk tembaga nilainya 81.600 K, jauh di atas suhu leburnya. Jadi elektron logam selalu "dingin".',
      ],
      formulas: ['T<sub>F</sub> = E<sub>F</sub> / k', 'C<sub>elektron</sub> / C<sub>gas biasa</sub> = (π²/3) T / T<sub>F</sub>'],
      steps: [{ text: 'Tembaga pada 300 K:', formula: '(9,87 / 3) × 300 / 81.600 = 1,2%' }],
    },
    {
      heading: 'Tiga aturan pengisian',
      body: [
        'Rata-rata isi satu keadaan bergantung pada energinya E, suhunya T, dan potensial kimia μ. Bedanya hanya satu angka di penyebut.',
        'Untuk fermion penyebutnya selalu lebih dari 1, jadi isinya tidak pernah melebihi 1. Untuk boson penyebutnya bisa mendekati nol, jadi isinya bisa sangat besar.',
      ],
      formulas: [
        'fermion (Fermi–Dirac): n = 1 / (e<sup>(E − μ)/kT</sup> + 1)',
        'boson (Bose–Einstein): n = 1 / (e<sup>(E − μ)/kT</sup> − 1)',
        'partikel biasa (Maxwell–Boltzmann): n = e<sup>−(E − μ)/kT</sup>',
      ],
    },
    {
      heading: 'Kapan ketiganya sama?',
      body: [
        'Bila isi tiap keadaan jauh di bawah 1, bilangan eksponennya besar dan angka +1 atau −1 tidak berarti. Ketiga rumus menjadi sama. Itu terjadi pada gas yang renggang atau panas.',
        'Ukurannya adalah kepadatan kuantum n λ³. Di sini λ adalah panjang gelombang termal, yang dibahas di tingkat Lanjut. Pada tiap langkah, μ dihitung ulang supaya jumlah partikelnya tetap.',
      ],
      steps: [
        { text: 'n λ³ = 0,1, isi keadaan terendah:', formula: 'fermion 0,09; biasa 0,10; boson 0,11' },
        { text: 'n λ³ = 1,5:', formula: 'fermion 0,72; biasa 1,50; boson 6,84' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Elektron dianggap bebas, padahal ion logam membentuk pita energi. Energi Fermi tembaga di sini 7,03 eV, sedangkan tabel yang memakai pembulatan lain menulis 7,00 eV.',
        'Kapasitas kalor memakai rumus untuk suhu jauh di bawah T_F. Di atas titik lebur, angka untuk logam hanya hitungan.',
      ],
    },
  ],
  tryThis: [
    'Logam mana yang energi Ferminya paling besar, dan mengapa? (Aluminium, 11,67 eV, karena elektron bebasnya paling rapat.)',
    'Naikkan suhu tembaga dari 300 ke 1.000 K. Berapa elektron yang naik? (Dari 0,38% menjadi 1,3%.)',
    'Bandingkan natrium dan aluminium pada 300 K. Mana yang lebih banyak elektronnya naik? (Natrium, 0,83% lawan 0,23%.)',
    'Pada "Tiga aturan pengisian", atur kepadatan 0,1 lalu 2,5. Berapa isi keadaan terendah untuk boson? (0,11 menjadi 968.)',
    'Pada kepadatan 2,5, berapa isi keadaan terendah untuk fermion? (0,85, tetap di bawah 1.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/condense'),
  sliders: [
    choice('topic', 'Yang ditampilkan', [['waves', 'Gelombang bertumpang tindih'], ['trap', 'Awan kecepatan di perangkap']]),
    range('temperature', 'Suhu akhir', 'nK', 20, 500, 10, 150),
    range('density', 'Gelombang: kerapatan', '× 10¹² atom/cm³', 5, 100, 5, 40),
    range('atoms', 'Perangkap: banyak atom', 'ribu', 10, 1000, 10, 100),
    range('frequency', 'Perangkap: frekuensi', 'Hz', 20, 200, 10, 100),
  ],
  lesson: [
    {
      heading: 'Atom yang menjadi gelombang panjang',
      body: [
        'Setiap atom punya panjang gelombang de Broglie. Dalam gas, panjang khasnya disebut panjang gelombang termal λ. Makin dingin, makin lambat atomnya, dan makin panjang gelombangnya.',
        'Bila λ mendekati jarak antaratom, gelombang mereka bertumpang tindih. Boson yang identik lalu mulai berkumpul di keadaan energi terendah. Inilah kondensasi Bose–Einstein.',
      ],
      formulas: ['λ = h / √(2π m k T)', 'syarat gas rata: n λ³ = 2,612'],
      steps: [
        { text: 'Rubidium-87 pada 150 nK:', formula: 'λ = 484 nm' },
        { text: 'Kerapatan 40 × 10¹² atom/cm³, jarak antaratom:', formula: 'n<sup>−1/3</sup> = 292 nm' },
        { text: 'Kepadatan kuantumnya:', formula: 'n λ³ = 40 × 10<sup>18</sup> × (4,835 × 10<sup>−7</sup>)³ = 4,52, sudah mengembun' },
      ],
    },
    {
      heading: 'Mengapa ada suhu kritis?',
      body: [
        'Pada suhu tertentu, keadaan di atas tingkat terendah hanya sanggup menampung boson dalam jumlah terbatas, yaitu 2,612 / λ³ tiap satuan volume. Angka 2,612 adalah nilai fungsi zeta ζ(3/2). Kelebihannya harus masuk ke tingkat terendah.',
        'Kapasitas itu sebanding dengan pangkat 3/2 dari T, jadi bagian yang mengembun bertambah saat suhu turun.',
      ],
      formulas: ['T<sub>c</sub> = (h² / 2π m k) (n / 2,612)<sup>2/3</sup>', 'N<sub>0</sub>/N = 1 − (T/T<sub>c</sub>)<sup>3/2</sup>'],
      steps: [
        { text: 'Untuk 40 × 10¹² atom/cm³:', formula: 'T<sub>c</sub> = 216 nK' },
        { text: 'Pada 150 nK:', formula: '1 − (150 / 216)<sup>3/2</sup> = 42%' },
      ],
    },
    {
      heading: 'Di dalam perangkap',
      body: [
        'Atom dingin ditahan dalam perangkap magnet atau cahaya yang bekerja seperti mangkuk. Di sana atom terkumpul di tengah, sehingga rumusnya berubah. ω adalah 2π kali frekuensi ayunan atom di mangkuk itu, dan N banyak atomnya.',
        'Perangkap yang lebih rapat atau atom yang lebih banyak menaikkan suhu kritis.',
      ],
      formulas: ['k T<sub>c</sub> = 0,94 ħ ω N<sup>1/3</sup>', 'N<sub>0</sub>/N = 1 − (T/T<sub>c</sub>)³'],
      steps: [
        { text: '100.000 atom, 100 Hz:', formula: 'T<sub>c</sub> = 210 nK' },
        { text: 'Pada 150 nK:', formula: '1 − (150 / 210)³ = 63%' },
      ],
    },
    {
      heading: 'Puncak di tengah awan',
      body: [
        'Peneliti mematikan perangkap, membiarkan awan mengembang, lalu memotret bayangannya. Atom yang cepat pergi jauh, jadi foto itu menjadi peta kecepatan.',
        'Atom biasa membentuk awan lebar. Atom kondensat hampir diam semua, jadi tampak sebagai puncak sempit di tengah. Pada 1995 kelompok di Boulder melihatnya pada rubidium-87 di bawah 200 nK, dengan sekitar 2.000 atom dalam kondensat.',
        'Cara mendinginkan atom sampai sedingin itu dibahas di modul pendinginan atom dengan laser.',
      ],
    },
    {
      heading: 'Bagaimana dengan fermion?',
      body: [
        'Fermion yang sama tidak bisa mengembun seperti ini, karena tidak boleh berbagi keadaan. Tetapi dua fermion yang berpasangan bisa bersikap seperti boson. Pasangan elektron di superkonduktor adalah contohnya.',
        'Rubidium-87 berisi 37 proton, 50 neutron, dan 37 elektron. Jumlahnya 124 fermion, bilangan genap, sehingga atomnya secara utuh adalah boson.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Atom dianggap tidak saling menolak. Dalam percobaan, tolakan melebarkan puncaknya dan menggeser suhu kritis beberapa persen. Jumlah atom yang terbatas juga menurunkan suhu kritis sedikit.',
        'Puncak di gambar dibuat lebih lebar daripada keadaan dasar perangkap, dan tingginya memakai akar supaya awan panasnya tetap terlihat. Kerapatan, jumlah atom, dan frekuensi awal adalah contoh, bukan data percobaan 1995.',
      ],
    },
  ],
  tryThis: [
    'Pada "Gelombang bertumpang tindih" dengan nilai awal, berapa suhu tertinggi di slider yang masih punya kondensat? (210 nK; suhu kritisnya 216 nK.)',
    'Turunkan suhu dari 200 ke 50 nK. Berapa kali λ memanjang? (2 kali, dari 419 menjadi 837 nm.)',
    'Pada 150 nK, kerapatan terkecil berapa di slider yang mengembun? (25 × 10¹² atom/cm³.)',
    'Pada "Awan kecepatan di perangkap", ubah frekuensi dari 100 menjadi 200 Hz. Suhu kritisnya menjadi berapa? (Dari 210 menjadi 419 nK, 2 kali.)',
    'Naikkan atom dari 100 ribu menjadi 800 ribu. Berapa kali suhu kritisnya? (2 kali, karena akar pangkat tiga dari 8.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'quantum-gases',
  title: 'Fermion dan Boson: Penyendiri dan Penyuka Keramaian',
  summary: 'Dudukkan partikel di kursi energi, lihat mengapa elektron logam bertumpuk tinggi, lalu dinginkan atom sampai ribuan di antaranya berbagi satu keadaan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
