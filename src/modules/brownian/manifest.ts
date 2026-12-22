import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Brownian motion module manifest: 60 particles spreading from one point, the mean-square displacement of one walk against the
// average of many, and the spreading Gaussian profile with the time to diffuse a distance L.
// Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the
// wording. Formulas come from core/physics/brownian.ts; see docs/specs/2026-12-23-brownian-design.md. Numbers in the lessons
// match the screen. Dasar is a finite animated run (Mulai/Ulang); Menengah and Lanjut are static.

const radius: Slider = { id: 'radius', label: 'Jari-jari partikel (r)', kind: 'range', unit: 'µm', min: 0.1, max: 2, step: 0.1, default: 0.5 };
const fluid: Slider = {
  id: 'fluid',
  label: 'Cairan (viskositas η)',
  kind: 'choice',
  options: [
    { value: 'water', label: 'Air (1,0 mPa·s)' },
    { value: 'oil', label: 'Minyak zaitun (0,081 Pa·s)' },
    { value: 'glycerol', label: 'Gliserol (1,41 Pa·s)' },
  ],
  default: 'water',
};
const totalTime: Slider = { id: 'time', label: 'Lama pengamatan (T)', kind: 'range', unit: 's', min: 1, max: 300, step: 1, default: 10 };
const size: Slider = {
  id: 'size',
  label: 'Benda yang berdifusi di air (jari-jari)',
  kind: 'choice',
  options: [
    { value: 'molecule', label: 'Molekul kecil (0,5 nm)' },
    { value: 'protein', label: 'Protein (5 nm)' },
    { value: 'virus', label: 'Virus (50 nm)' },
    { value: 'bacterium', label: 'Bakteri (1 µm)' },
  ],
  default: 'protein',
};
const spreadTime: Slider = { id: 'time', label: 'Waktu sejak dilepas (t)', kind: 'range', unit: 's', min: 1, max: 3600, step: 1, default: 10 };
const distance: Slider = {
  id: 'distance',
  label: 'Jarak (L)',
  kind: 'choice',
  options: [
    { value: '1e-5', label: '10 µm' },
    { value: '1e-4', label: '100 µm' },
    { value: '1e-3', label: '1 mm' },
    { value: '1e-2', label: '1 cm' },
  ],
  default: '1e-4',
};

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/ensemble'),
  sliders: [radius, fluid, totalTime],
  lesson: [
    {
      heading: 'Partikel yang tidak pernah diam',
      body: [
        'Partikel yang sangat kecil di dalam cairan terus bergerak ke sana kemari, walaupun cairannya tampak diam. Gerak acak ini disebut gerak Brown, dari nama ahli botani Robert Brown. Pada tahun 1827 ia mengamati dengan mikroskop butiran kecil dari serbuk sari yang bergerak terus di dalam air.',
        'Tekan Mulai. Enam puluh partikel dilepas dari satu titik. Ikuti partikel merah muda dan jejaknya: arahnya berubah terus dan tidak bisa ditebak.',
      ],
    },
    {
      heading: 'Siapa yang mendorong?',
      body: [
        'Cairan terdiri dari molekul yang selalu bergerak acak. Molekul-molekul ini menumbuk partikel dari segala arah, tak terhitung banyaknya. Pada setiap saat dorongan dari satu sisi sedikit lebih besar daripada dorongan dari sisi lain, dan sisi mana yang menang selalu berganti.',
        'Molekulnya terlalu kecil untuk dilihat dengan mikroskop biasa, tetapi akibatnya pada partikel yang jauh lebih besar dapat dilihat. Karena itu gerak Brown menjadi petunjuk penting bahwa zat tersusun dari molekul yang bergerak.',
      ],
    },
    {
      heading: 'Satu partikel acak, kumpulannya teratur',
      body: [
        'Tidak ada yang tahu ke mana satu partikel akan pergi. Namun kumpulan partikel menyebar dengan cara yang dapat dihitung. Ukuran sebarannya adalah jari-jari rms (akar dari rata-rata kuadrat jarak ke titik awal), digambar sebagai lingkaran putus-putus.',
        'Jari-jari ini sebanding dengan akar waktu. Untuk menyebar dua kali lebih jauh diperlukan waktu empat kali lebih lama, sebab partikel sering berbalik arah. Pada grafik, garisnya naik cepat di awal lalu makin landai.',
        'Lingkaran bukan batas: sebagian partikel berada di dalamnya dan sebagian di luarnya. Jari-jari dari 60 partikel contoh bisa berbeda beberapa persen dari teori, kadang lebih dari 10%, karena 60 partikel masih sedikit.',
        'Dalam rumus di bawah, D adalah koefisien difusi, dijelaskan di bagian berikut.',
      ],
      formulas: ['jari-jari rms (dua dimensi) = √(4 D t)'],
    },
    {
      heading: 'Koefisien difusi: seberapa cepat menyebar',
      body: [
        'Huruf D adalah koefisien difusi. Makin besar D, makin cepat partikel menyebar. Menurut rumus Stokes–Einstein, D sama dengan energi termal (tetapan Boltzmann kali suhu mutlak) dibagi koefisien hambatan (6πηr) bola di dalam cairan.',
        'Partikel yang lebih besar dan cairan yang lebih kental memberi koefisien hambatan lebih besar, jadi D lebih kecil dan partikel menyebar lebih lambat. Dalam simulasi suhunya tetap 20 °C, yaitu 293,15 K.',
      ],
      formulas: [
        'D = k<sub>B</sub> T / (6π η r)',
        'k<sub>B</sub> = 1,380649 × 10<sup>−23</sup> J/K,  T = suhu mutlak (K),  η = viskositas (Pa·s),  r = jari-jari partikel (m)',
      ],
    },
    {
      heading: 'Contoh hitungan: partikel 0,5 µm di air',
      body: ['Pakai pengaturan awal: r = 0,5 µm = 0,5 × 10⁻⁶ m, air dengan η = 0,001 Pa·s, T = 10 s.'],
      steps: [
        { text: 'Energi termal:', formula: 'k<sub>B</sub> T = 1,3806 × 10<sup>−23</sup> × 293,15 = 4,047 × 10<sup>−21</sup> J' },
        { text: 'Koefisien hambatan (6πηr):', formula: '6π η r = 6π × 0,001 × 0,5 × 10<sup>−6</sup> = 9,425 × 10<sup>−9</sup> kg/s' },
        { text: 'Koefisien difusi:', formula: 'D = 4,047 × 10<sup>−21</sup> / 9,425 × 10<sup>−9</sup> = 4,294 × 10<sup>−13</sup> m²/s = <b>0,4294 µm²/s</b>' },
        { text: 'Jari-jari sebaran setelah 1 s:', formula: '√(4 × 0,4294 × 1) = <b>1,311 µm</b>' },
        { text: 'Jari-jari sebaran setelah 10 s:', formula: '√(4 × 0,4294 × 10) = <b>4,145 µm</b>' },
        { text: 'Waktunya 10 kali lebih lama, tetapi sebarannya hanya √10, sekitar 3,16 kali lebih lebar.' },
      ],
    },
    {
      heading: 'Yang disederhanakan',
      body: [
        'Gambar menunjukkan dua dimensi, partikel tidak saling bertumbukan, dan tidak ada dinding atau aliran. Titik di layar menandai pusat partikel dan ukurannya tidak berskala. Viskositas adalah nilai buku teks yang dibulatkan pada sekitar 20 °C.',
        'Skala gambar mengikuti jari-jari sebaran di akhir, sehingga bentuk sebaran tampak sama untuk setiap pengaturan. Bacalah batang skala dan angka jari-jari untuk membandingkan.',
        'Undian komputernya juga selalu sama, sehingga gerak tiap partikel terulang persis setiap kali Mulai ditekan dan pada setiap pengaturan. Pada partikel sungguhan geraknya tidak pernah terulang.',
      ],
    },
  ],
  tryThis: [
    'Jalankan pengaturan awal sampai selesai. Bandingkan jari-jari teori (4,145 µm) dengan jari-jari contoh 60 partikel. Seberapa dekat keduanya?',
    'Ubah T dari 10 s menjadi 40 s. Berapa kali jari-jari teori di akhir bertambah? (Petunjuk: akar dari 4.)',
    'Kembalikan T ke 10 s, lalu ubah jari-jari partikel dari 0,5 µm menjadi 2,0 µm. D menjadi 0,1074 µm²/s. Berapa kali lebih kecil, dan berapa jari-jari teori di akhir?',
    'Pilih gliserol dengan r = 0,5 µm dan T = 10 s. Jari-jari teori di akhir hanya 0,1104 µm, lebih kecil daripada partikelnya sendiri. Mengapa?',
    'Amati partikel merah muda. Apakah jaraknya dari titik awal selalu bertambah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/msd'),
  sliders: [radius, fluid, totalTime],
  lesson: [
    {
      heading: 'Mengapa memakai kuadrat simpangan?',
      body: [
        'Partikel sama mungkinnya bergerak ke kiri atau ke kanan, jadi rata-rata simpangannya nol. Angka nol ini tidak memberi tahu seberapa jauh partikel menyebar. Karena itu yang dirata-ratakan adalah kuadrat jaraknya, yang tidak pernah negatif. Hasilnya disebut simpangan kuadrat rata-rata, atau MSD (mean-square displacement), ditulis ⟨r²⟩.',
        'MSD bertambah sebanding dengan waktu, bukan dengan kuadrat waktu seperti pada benda yang bergerak lurus dengan kecepatan tetap. Itulah ciri gerak acak. D adalah koefisien difusi: makin besar D, makin cepat partikel menyebar.',
      ],
      formulas: ['⟨r²⟩ = 2 × dim × D t', '1 dimensi: 2Dt,  2 dimensi: 4Dt,  3 dimensi: 6Dt'],
    },
    {
      heading: 'Mengapa ada faktor 2, 4, dan 6?',
      body: [
        'Gerak ke arah x, y, dan z saling bebas dan masing-masing menyumbang 2Dt. Menurut teorema Pythagoras r² = x² + y² + z², jadi sumbangannya dijumlahkan. Mikroskop memperlihatkan gerak pada bidang gambar saja, sehingga dipakai rumus dua dimensi, 4Dt.',
      ],
    },
    {
      heading: 'Satu lintasan dan rata-rata banyak lintasan',
      body: [
        'Gambar kiri menunjukkan jejak satu partikel. Kurva kuning di kanan adalah kuadrat jaraknya dari titik awal: bergerigi, dan turun setiap kali partikel mendekati titik awal lagi. Satu lintasan bisa jauh di atas atau di bawah garis teori.',
        'Kurva hijau adalah rata-rata 40 lintasan. Kurva ini jauh lebih halus dan dekat dengan garis teori, tetapi belum tepat sama. Rumus 4Dt berlaku untuk rata-rata lintasan yang sangat banyak.',
        'Lintasan kuning adalah lintasan pertama dari 40 lintasan itu. Undian komputernya selalu sama, sehingga bentuk jejak tidak berubah ketika slider digeser; yang berubah adalah skala dan angkanya.',
      ],
    },
    {
      heading: 'Membaca D dari kemiringan',
      body: ['Garis teori MSD terhadap waktu adalah garis lurus melalui titik nol dengan kemiringan 4D. Jadi D dapat diperoleh dari pengukuran: ukur MSD, cari kemiringannya, lalu bagi dengan 4.'],
      steps: [
        { text: 'Pengaturan awal (air, r = 0,5 µm, T = 10 s): D = 0,4294 µm²/s, jadi kemiringan garisnya', formula: '4 D = 4 × 0,4294 = <b>1,718 µm²/s</b>' },
        { text: 'MSD teori pada 10 s untuk 1, 2, dan 3 dimensi:', formula: '2DT = <b>8,589 µm²</b>,  4DT = <b>17,18 µm²</b>,  6DT = <b>25,77 µm²</b>' },
        { text: 'Rata-rata 40 lintasan contoh pada 10 s adalah 18,69 µm². Taksiran D dari contoh ini:', formula: 'D ≈ 18,69 / (4 × 10) = <b>0,4673 µm²/s</b>' },
        { text: 'Taksiran itu sekitar 9% di atas nilai rumus. Satu lintasan saja (28,28 µm²) akan memberi taksiran yang jauh lebih meleset.' },
      ],
    },
    {
      heading: 'Gagasan Einstein: menghitung molekul dari gerak acak',
      body: [
        'Pada tahun 1905 Albert Einstein menghubungkan D dengan suhu, viskositas, dan ukuran partikel. Semua besaran itu dapat diukur, sehingga tetapan Boltzmann dapat dihitung dari MSD. Bersama tetapan gas R, diperoleh juga bilangan Avogadro N_A, yaitu banyaknya partikel dalam satu mol.',
        'Jean Perrin kemudian melakukan pengukuran seperti ini. Hasilnya menjadi bukti kuat bahwa atom dan molekul benar-benar ada.',
      ],
      formulas: ['k<sub>B</sub> = 6π η r D / T', 'N<sub>A</sub> = R / k<sub>B</sub>'],
      steps: [
        { text: 'Misalkan hasil ukur D = 0,4294 µm²/s untuk bola 0,5 µm di air pada 293,15 K:', formula: 'k<sub>B</sub> = 9,425 × 10<sup>−9</sup> × 4,294 × 10<sup>−13</sup> / 293,15 = <b>1,381 × 10<sup>−23</sup> J/K</b>' },
        { text: 'Dengan R = 8,314 J/(mol·K):', formula: 'N<sub>A</sub> = 8,314 / (1,381 × 10<sup>−23</sup>) = <b>6,02 × 10<sup>23</sup> per mol</b>' },
        { text: 'Hitungan ini hanya menunjukkan caranya: D di sini berasal dari rumus yang sama, bukan dari pengukuran sungguhan.' },
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, bandingkan r² satu lintasan (28,28 µm²) dan rata-rata 40 lintasan (18,69 µm²) dengan teori (17,18 µm²). Mana yang lebih dekat?',
    'Ubah T menjadi 20 s. Berapa kali MSD teori dua dimensi bertambah? Apakah kemiringan 4D berubah?',
    'Ubah jari-jari partikel dari 0,5 µm menjadi 1,0 µm. Apa yang terjadi pada D dan kemiringan garis? (D menjadi 0,2147 µm²/s.)',
    'Bandingkan MSD teori 1, 2, dan 3 dimensi. Periksa bahwa perbandingannya 1 : 2 : 3.',
    'Pilih minyak zaitun dengan r = 0,5 µm. Bagi D di air dengan D di minyak zaitun. Mengapa hasilnya sekitar 81?',
    'Cari bagian kurva kuning yang menurun. Apa yang sedang dilakukan partikel saat itu?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/profile'),
  sliders: [size, spreadTime, distance],
  lesson: [
    {
      heading: 'Dari satu partikel ke setetes zat',
      body: [
        'Setetes zat berisi sangat banyak partikel yang semuanya bergerak Brown. Walaupun tiap partikel bergerak acak, lebih banyak partikel berpindah dari tempat yang padat ke tempat yang renggang daripada sebaliknya, hanya karena di tempat padat ada lebih banyak partikel. Akibatnya konsentrasi c makin merata. Peristiwa ini disebut difusi.',
        'Dalam satu dimensi, perubahan konsentrasi mengikuti persamaan difusi. Bila semua zat mulai di x = 0, penyelesaiannya adalah kurva Gauss yang makin lebar dan makin rendah. Luas di bawah kurva tetap, karena jumlah zat tidak berubah. D adalah koefisien difusi: makin besar D, makin cepat partikel menyebar.',
      ],
      formulas: ['∂c/∂t = D ∂²c/∂x²', 'c(x, t) = exp(−x² / (4 D t)) / √(4π D t)'],
    },
    {
      heading: 'Lebar profil',
      body: [
        'Lebar kurva dinyatakan dengan simpangan baku σ. Sekitar 68% partikel berada di antara −σ dan +σ. Karena σ sebanding dengan akar waktu, kurva pada saat t dua kali lebih lebar dan tingginya setengah dari kurva pada saat t/4 (garis putus-putus).',
      ],
      formulas: ['σ = √(2 D t)'],
      steps: [
        { text: 'Protein (r = 5 nm) di air:', formula: 'D = k<sub>B</sub> T / (6π η r) = <b>4,294 × 10<sup>−11</sup> m²/s</b> = 42,94 µm²/s' },
        { text: 'Lebar setelah 1 s dan 10 s:', formula: 'σ(1 s) = <b>9,268 µm</b>,  σ(10 s) = √10 × σ(1 s) = <b>29,31 µm</b>' },
      ],
    },
    {
      heading: 'Bagian yang lebih jauh dari L',
      body: [
        'Bagian partikel yang jaraknya dari titik awal lebih dari L, ke kiri maupun ke kanan, adalah luas kedua ekor kurva. Luas ini dihitung dengan fungsi galat komplementer, erfc.',
      ],
      formulas: ['bagian lebih jauh dari L = erfc(L / (2√(D t)))'],
      steps: [
        { text: 'Protein, t = 10 s, L = 10 µm:', formula: 'erfc(10 / (2√(42,94 × 10))) = <b>0,7329</b>' },
        { text: 'Protein, t = 10 s, L = 100 µm:', formula: 'erfc(100 / (2√(42,94 × 10))) = <b>0,0006444</b>' },
        { text: 'Setelah 10 s sekitar 73% protein sudah lebih jauh dari 10 µm, tetapi hanya sekitar 6 dari 10.000 yang lebih jauh dari 100 µm.' },
      ],
    },
    {
      heading: 'Waktu naik sebagai kuadrat jarak',
      body: [
        'Berapa lama difusi menempuh jarak L? Ukuran kasarnya adalah waktu ketika σ sama dengan L. Pada saat itu sekitar 32% partikel sudah lebih jauh dari L. Jarak 10 kali lebih jauh membutuhkan waktu 100 kali lebih lama.',
      ],
      formulas: ['t = L² / (2 D)'],
      steps: [
        { text: 'Protein, 10 µm (kira-kira seukuran satu sel):', formula: 't = (10<sup>−5</sup>)² / (2 × 4,294 × 10<sup>−11</sup>) = <b>1,164 detik</b>' },
        { text: 'Protein, 1 mm:', formula: 't = 1,164 × 10<sup>4</sup> s = <b>3,234 jam</b>' },
        { text: 'Protein, 1 cm:', formula: 't = 1,164 × 10<sup>6</sup> s = <b>13,48 hari</b>' },
        { text: 'Molekul kecil (0,5 nm) sepuluh kali lebih cepat: 0,1164 detik untuk 10 µm, 19,41 menit untuk 1 mm, dan 32,34 jam untuk 1 cm.' },
        { text: 'Jadi difusi cepat pada jarak seukuran sel, tetapi sangat lambat pada jarak milimeter dan sentimeter. Pada jarak yang jauh, zat tercampur terutama karena pengadukan atau aliran. Di dalam sel yang padat, difusi lebih lambat daripada di air.' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus Stokes–Einstein menganggap cairan sebagai zat yang sinambung dan bendanya sebagai bola yang jauh lebih besar daripada molekul cairan. Untuk molekul kecil dan protein anggapan ini tidak sepenuhnya terpenuhi, jadi angka D di sini hanya perkiraan. Jari-jari protein, virus, dan bakteri juga nilai khas yang dibulatkan; ukuran sebenarnya beragam.',
        'Bakteri di sini dianggap bola yang tidak berenang. Simulasi juga tidak memodelkan dinding, aliran, dan pengadukan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (protein, 10 s, 100 µm), berapa σ dan berapa bagian yang lebih jauh dari L? (29,31 µm dan 0,0006444.)',
    'Ubah t menjadi 40 s. Berapa kali σ bertambah lebar?',
    'Atur t = 116 s untuk protein dengan L = 100 µm. Mengapa σ hampir sama dengan L, dan mengapa bagian yang lebih jauh dari L sekitar 0,32?',
    'Bandingkan kotak waktu untuk 1 mm dan 1 cm. Periksa bahwa perbandingannya 100. (Samakan dulu satuannya.)',
    'Pilih bakteri dan L = 1 cm. Waktu difusinya 7,379 tahun. Apa yang membuat bakteri tersebar jauh lebih cepat di dalam gelas yang diaduk?',
    'Jari-jari virus 10 kali jari-jari protein. Berapa kali lebih lama waktu difusinya untuk jarak yang sama?',
  ],
};

const manifest: ModuleManifest = {
  id: 'brownian',
  title: 'Gerak Brown dan Difusi: Partikel Acak yang Menyebar Teratur',
  summary:
    'Lepaskan 60 partikel di air, minyak, atau gliserol, bandingkan satu lintasan acak dengan rata-rata banyak lintasan, dan hitung berapa lama difusi menempuh jarak seukuran sel sampai satu sentimeter.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
