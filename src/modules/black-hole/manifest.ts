import type { LevelConfig, ModuleManifest } from '@/core/types';

// Black hole module manifest: squeezing a body to its Schwarzschild radius, clocks held at rest near the horizon, and the radii,
// tides, Hawking temperature and light bending of a non-rotating black hole. Learner-facing text is a DRAFT: `reviewed` stays
// false per level until a physics reviewer has checked the physics and the wording. Formulas come from core/physics/blackhole.ts;
// see docs/specs/2026-12-22-black-hole-design.md. Numbers in the lessons match the screen.

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'shrink',
  scene: () => import('./scenes/squeeze'),
  sliders: [
    {
      id: 'body',
      label: 'Benda',
      kind: 'choice',
      options: [
        { value: 'earth', label: 'Bumi' },
        { value: 'sun', label: 'Matahari' },
        { value: 'star10', label: 'Bintang 10 massa Matahari' },
      ],
      default: 'sun',
    },
    {
      id: 'shrink',
      label: 'Dimampatkan sampai radius',
      kind: 'choice',
      options: [
        { value: 'asli', label: 'Ukuran asli' },
        { value: '1000', label: '1.000 rₛ' },
        { value: '10', label: '10 rₛ' },
        { value: '2', label: '2 rₛ' },
        { value: '1', label: '1 rₛ' },
      ],
      default: 'asli',
    },
  ],
  lesson: [
    {
      heading: 'Laju lepas',
      body: [
        'Bola yang dilempar ke atas akan jatuh lagi. Makin cepat dilempar, makin tinggi bola naik. Bila lajunya cukup besar, bola tidak pernah kembali. Laju terkecil untuk lolos seperti itu disebut laju lepas.',
        'Laju lepas bergantung pada massa benda langit (M) dan jarak titik peluncuran dari pusatnya (R). Dari permukaan Bumi laju lepasnya 11,19 km/s, bila gesekan udara diabaikan. G adalah tetapan gravitasi, 6,674 × 10⁻¹¹ N m²/kg².',
      ],
      formulas: ['v<sub>lepas</sub> = √(2GM / R)'],
    },
    {
      heading: 'Radius Schwarzschild',
      body: [
        'Ada satu ukuran ketika laju lepas menurut rumus ini tepat sama dengan laju cahaya. Ukuran itu disebut radius Schwarzschild, ditulis rₛ. Rumus Newton hanya memberi petunjuk; relativitas umumlah yang menunjukkan bahwa dari batas ini ke dalam tidak ada yang bisa keluar, termasuk cahaya dan roket yang mesinnya terus menyala. Batasnya disebut cakrawala peristiwa, dan benda seperti ini disebut lubang hitam.',
        'Radius Schwarzschild sebanding dengan massa: massa sepuluh kali lipat memberi radius sepuluh kali lipat. Dalam rumus di bawah, c adalah laju cahaya.',
      ],
      formulas: ['r<sub>s</sub> = 2GM / c²'],
      steps: [
        { text: 'Bumi (5,972 × 10²⁴ kg):', formula: 'r<sub>s</sub> = 8,870 mm' },
        { text: 'Matahari (1,988 × 10³⁰ kg):', formula: 'r<sub>s</sub> = 2,953 km' },
        { text: 'Bintang 10 massa Matahari:', formula: 'r<sub>s</sub> = 29,53 km' },
      ],
    },
    {
      heading: 'Massa tetap, ukuran mengecil',
      body: [
        'Bayangkan Matahari dimampatkan tanpa mengurangi massanya. Permukaannya makin dekat ke pusat, sehingga gravitasi di permukaan makin kuat dan laju lepasnya naik. Bila radius menjadi seperempat, laju lepas menjadi dua kali lipat.',
        'Di gambar ada dua hal yang mencoba pergi: roket khayal yang diluncurkan sekali dengan laju 0,01 c (2.998 km/s), dan cahaya dengan laju c (299.792 km/s).',
      ],
      steps: [
        { text: 'Matahari pada ukuran asli, R = 696.000 km. Roket dan cahaya lolos:', formula: 'v<sub>lepas</sub> = 617,5 km/s' },
        { text: 'Dimampatkan sampai 1.000 rₛ = 2.953 km. Roket jatuh kembali, cahaya lolos:', formula: 'v<sub>lepas</sub> = 9.480 km/s = 3,162 % c' },
        { text: 'Dimampatkan sampai 2 rₛ = 5,907 km. Cahaya masih lolos:', formula: 'v<sub>lepas</sub> = 211.985 km/s = 70,71 % c' },
      ],
    },
    {
      heading: 'Lubang hitam bukan penyedot',
      body: [
        'Jauh dari lubang hitam, gravitasinya sama seperti gravitasi benda biasa dengan massa yang sama. Andaikan Matahari diganti lubang hitam bermassa sama, Bumi tetap mengorbit seperti sekarang. Yang istimewa adalah daerah yang sangat dekat, karena seluruh massanya berada dalam ukuran yang sangat kecil.',
        'Bumi dan Matahari tidak akan menjadi lubang hitam dengan sendirinya; pemampatan di sini hanya percobaan khayal. Lubang hitam dapat terbentuk ketika inti bintang yang sangat besar runtuh pada akhir hidupnya.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Rumus laju lepas berasal dari teori gravitasi Newton. Rumus ini kebetulan memberi radius yang sama dengan relativitas umum, teori yang sebenarnya menjelaskan lubang hitam. Menurut relativitas umum, di dalam cakrawala semua arah gerak ke masa depan menuju ke pusat; jadi cahaya bukan naik lalu jatuh kembali seperti bola.',
        'Radius dan massa benda adalah nilai buku teks yang dibulatkan, dan radius bintang 10 massa Matahari (4 × 10⁶ km) adalah nilai anggapan. Ukuran di gambar memakai skala logaritmik, karena ukuran asli Matahari 235.673 kali rₛ-nya dan tidak mungkin digambar dengan skala biasa.',
      ],
    },
  ],
  tryThis: [
    'Pilih Bumi dengan ukuran asli. Berapa laju lepasnya? (Jawaban: 11,19 km/s.)',
    'Pilih Bumi dan 1 rₛ. Sekecil apa Bumi harus dimampatkan supaya menjadi lubang hitam? (Jawaban: radius 8,870 mm.)',
    'Pilih Matahari, lalu ubah radius dari ukuran asli ke 1.000 rₛ. Apa yang terjadi pada roket 0,01 c? (Jawaban: roket jatuh kembali, karena laju lepas naik menjadi 9.480 km/s.)',
    'Pada 10 rₛ, bandingkan laju lepas Bumi, Matahari, dan bintang. (Jawaban: semuanya 94.803 km/s, karena laju lepas pada kelipatan rₛ yang sama tidak bergantung pada massa.)',
    'Bandingkan rₛ Matahari dan bintang 10 massa Matahari. (Jawaban: 2,953 km dan 29,53 km, sepuluh kali lipat seperti massanya.)',
    'Pada kelipatan rₛ berapa cahaya mulai tidak lolos? (Jawaban: pada 1 rₛ; di sana laju lepas mencapai c, dan menurut relativitas umum cahaya pun tidak lolos.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/clocks'),
  sliders: [{ id: 'x', label: 'Jarak jam dekat (r)', kind: 'range', unit: 'rₛ', min: 1.01, max: 10, step: 0.01, default: 2 }],
  lesson: [
    {
      heading: 'Gravitasi memperlambat jam',
      body: [
        'Menurut relativitas umum, jam yang berada lebih dekat ke benda bermassa berjalan lebih lambat daripada jam yang jauh. Di dekat Bumi pengaruhnya sangat kecil. Di dekat lubang hitam pengaruhnya besar.',
        'Tekan Mulai. Kedua jam berangkat dari nol bersama-sama. Jam jauh maju satu satuan setiap detik animasi, sedangkan jam dekat tertinggal.',
      ],
    },
    {
      heading: 'Rumus faktor waktu',
      body: [
        'Jam dekat ditahan diam pada jarak r dari pusat lubang hitam yang tidak berputar. Perbandingan waktunya hanya bergantung pada r / rₛ, tidak pada massa lubang hitam secara terpisah.',
      ],
      formulas: ['Δt<sub>dekat</sub> = Δt<sub>jauh</sub> √(1 − r<sub>s</sub>/r)'],
      steps: [
        { text: 'Pengaturan awal, r = 2 rₛ:', formula: '√(1 − 1/2) = 0,7071' },
        { text: 'Setelah jam jauh mencatat 10 satuan, jam dekat mencatat:', formula: '10 × 0,7071 = 7,07 satuan' },
        { text: 'Untuk satu satuan di jam dekat, jam jauh mencatat:', formula: '1 / 0,7071 = 1,414 satuan' },
      ],
    },
    {
      heading: 'Makin dekat ke cakrawala',
      body: ['Pengaruhnya tidak bertambah merata. Dari 10 rₛ ke 3 rₛ faktornya turun sedikit, tetapi di dekat cakrawala turun tajam.'],
      steps: [
        { text: 'r = 10 rₛ:', formula: 'faktor = 0,9487' },
        { text: 'r = 3 rₛ:', formula: 'faktor = 0,8165' },
        { text: 'r = 1,5 rₛ:', formula: 'faktor = 0,5774' },
        { text: 'r = 1,01 rₛ. Satu satuan di jam dekat setara dengan 10,050 satuan di jam jauh:', formula: 'faktor = 0,0995' },
        { text: 'Bila r mendekati rₛ, faktornya mendekati nol. Tepat di cakrawala tidak ada jam yang bisa ditahan diam, jadi penggeser berhenti di 1,01 rₛ.' },
      ],
    },
    {
      heading: 'Apa yang dirasakan orang di dekat jam?',
      body: [
        'Orang yang berada di samping jam dekat tidak merasakan jamnya lambat. Baginya satu detik tetap satu detik. Perbedaan baru terlihat ketika kedua jam dibandingkan, misalnya lewat sinyal cahaya.',
        'Berbeda dari dilatasi waktu karena gerak lurus, di sini keduanya sepakat: jam dekat memang yang tertinggal, dan pengamat dekat melihat jam jauh berjalan lebih cepat.',
        'Cahaya yang dikirim dari dekat lubang hitam juga diterima di tempat jauh dengan frekuensi yang lebih rendah, dengan faktor yang sama. Gejala ini disebut pergeseran merah gravitasi.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Rumus ini untuk jam yang ditahan diam, misalnya oleh roket yang terus menyala. Jam yang mengorbit atau jatuh bebas juga bergerak, sehingga faktornya berbeda. Lubang hitam dianggap tidak berputar dan tidak bermuatan (model Schwarzschild), sedangkan lubang hitam nyata umumnya berputar.',
        'Satuan waktu di layar boleh dianggap detik, jam, atau tahun; perbandingannya sama. Jarak pada gambar atas sesuai skala, tetapi jam jauh berada jauh di luar gambar.',
      ],
    },
  ],
  tryThis: [
    'Atur r = 2 rₛ dan tekan Mulai. Saat jam jauh mendekati 10 satuan, berapa kira-kira jam dekat? (Jawaban: sekitar 7,07 satuan.)',
    'Atur r = 1,01 rₛ. Berapa faktor waktunya, dan berapa waktu jauh untuk satu satuan jam dekat? (Jawaban: 0,0995 dan 10,050 satuan.)',
    'Cari jarak yang membuat jam dekat berjalan tepat setengah kali jam jauh. (Jawaban: r = 4/3 rₛ; pada 1,33 rₛ layar menunjukkan 0,4981.)',
    'Bandingkan faktor pada 10 rₛ dan 3 rₛ. (Jawaban: 0,9487 dan 0,8165.)',
    'Hitung faktor untuk r = 5 rₛ dengan kalkulator, lalu cocokkan dengan layar. (Jawaban: √0,8 = 0,8944.)',
    'Apakah orang di dekat jam dekat merasakan jamnya lambat? (Jawaban: tidak; perbedaan hanya terlihat bila dibandingkan dengan jam jauh.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'x',
  scene: () => import('./scenes/anatomy'),
  sliders: [
    {
      id: 'mass',
      label: 'Massa lubang hitam',
      kind: 'choice',
      options: [
        { value: '10', label: '10 massa Matahari' },
        { value: '1000', label: '1.000 massa Matahari' },
        { value: '4300000', label: 'Sgr A* (4,3 juta massa Matahari)' },
        { value: '6500000000', label: 'M87* (6,5 miliar massa Matahari)' },
      ],
      default: '10',
    },
    { id: 'x', label: 'Jarak pengamat (r)', kind: 'range', unit: 'rₛ', min: 1.5, max: 20, step: 0.5, default: 3 },
  ],
  lesson: [
    {
      heading: 'Tiga radius penting',
      body: [
        'Untuk lubang hitam yang tidak berputar, semua jarak penting adalah kelipatan radius Schwarzschild rₛ. Karena rₛ sebanding dengan massa, gambarnya sama untuk semua massa; hanya skalanya yang berubah.',
        'Cakrawala peristiwa berada di rₛ. Di 1,5 rₛ ada bola foton, tempat cahaya dapat mengorbit melingkar, tetapi tidak stabil. Di 3 rₛ ada orbit melingkar stabil terdalam untuk benda bermassa. Di antara 1,5 rₛ dan 3 rₛ orbit melingkar masih ada, tetapi tidak stabil.',
      ],
      formulas: ['r<sub>s</sub> = 2GM / c²,  r<sub>foton</sub> = 1,5 r<sub>s</sub>,  r<sub>orbit</sub> = 3 r<sub>s</sub>'],
      steps: [
        { text: '10 massa Matahari:', formula: 'r<sub>s</sub> = 29,53 km,  r<sub>foton</sub> = 44,30 km,  r<sub>orbit</sub> = 88,60 km' },
        { text: 'Sgr A*, di pusat galaksi Bima Sakti:', formula: 'r<sub>s</sub> = 1,27 × 10⁷ km,  r<sub>foton</sub> = 1,905 × 10⁷ km,  r<sub>orbit</sub> = 3,81 × 10⁷ km' },
        { text: 'M87*, di pusat galaksi M87:', formula: 'r<sub>s</sub> = 1,92 × 10¹⁰ km' },
      ],
    },
    {
      heading: 'Pasang surut',
      body: [
        'Gravitasi di titik yang lebih dekat lebih kuat daripada di titik yang lebih jauh. Selisih percepatannya di antara dua titik yang terpisah h searah radius meregangkan benda. Perhitungan di sini memakai h = 2 m dan rumus Newton, yang berlaku bila h jauh lebih kecil daripada r.',
      ],
      formulas: ['Δg = 2GMh / r³', 'di cakrawala: Δg = h c⁶ / (4G²M²)'],
      steps: [
        { text: '10 massa Matahari, di 3 rₛ:', formula: 'Δg = 7,633 × 10⁶ m/s²' },
        { text: '10 massa Matahari, di cakrawala:', formula: 'Δg = 2,061 × 10⁸ m/s²' },
        { text: 'Sgr A*, di cakrawala:', formula: 'Δg = 0,001115 m/s²' },
        { text: 'Pada kelipatan rₛ yang sama, Δg sebanding dengan 1/M². Jadi pasang surut di cakrawala lubang hitam raksasa justru sangat lemah, sedangkan pada lubang hitam bermassa bintang sangat kuat.' },
      ],
    },
    {
      heading: 'Pembelokan cahaya',
      body: [
        'Cahaya yang lewat pada jarak b dari pusat massa dibelokkan. Bila b jauh lebih besar daripada rₛ, sudutnya mengikuti rumus medan lemah.',
      ],
      formulas: ['α = 4GM / (c² b) = 2 r<sub>s</sub> / b'],
      steps: [
        { text: 'Pada b = 10 rₛ, untuk semua massa:', formula: 'α = 2 / 10 = 0,2 rad' },
        { text: 'Pada jarak ini hampiran medan lemah mulai kurang teliti: perhitungan relativitas umum yang lengkap memberi sekitar 0,236 rad.' },
        { text: 'Untuk cahaya bintang yang menyinggung tepi Matahari, rumus yang sama memberi sekitar 1,75 detik busur. Pembelokan ini sudah diamati, pertama kali saat gerhana Matahari 1919.' },
      ],
    },
    {
      heading: 'Suhu Hawking',
      body: [
        'Pada 1974 Stephen Hawking menghitung bahwa, bila efek kuantum diperhitungkan, lubang hitam memancarkan radiasi seperti benda bersuhu T. Makin besar massanya, makin rendah suhunya.',
      ],
      formulas: ['T = h c³ / (16 π² G M k)  (h = tetapan Planck, k = tetapan Boltzmann)'],
      steps: [
        { text: '10 massa Matahari:', formula: 'T = 6,17 × 10⁻⁹ K' },
        { text: 'Sgr A*:', formula: 'T = 1,435 × 10⁻¹⁴ K' },
        { text: 'Suhu ini jauh lebih rendah daripada suhu radiasi latar kosmik, sekitar 2,7 K. Radiasi Hawking dari lubang hitam di langit belum pernah diamati.' },
      ],
    },
    {
      heading: 'Pengamat yang diam',
      body: [
        'Faktor waktu di layar memakai rumus tingkat Menengah, untuk pengamat yang ditahan diam di r. Di 3 rₛ faktornya 0,8165 dan di 20 rₛ faktornya 0,9747, untuk massa berapa pun.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Semua angka memakai model Schwarzschild: lubang hitam tidak berputar dan tidak bermuatan. Lubang hitam nyata umumnya berputar, sehingga cakrawala, orbit foton, dan orbit stabil terdalamnya berada di radius yang berbeda.',
        'Rumus pasang surut adalah perkiraan Newton. Massa Sgr A* dan M87* adalah hasil pengamatan yang dibulatkan. Gambar cahaya yang lewat memakai sudut belok yang dihitung, tetapi lintasannya disederhanakan menjadi dua garis lurus.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (10 massa Matahari, 3 rₛ), berapa radius cakrawala dan jarak pengamat? (Jawaban: 29,53 km dan 88,60 km.)',
    'Ganti massa dari 10 ke 1.000 massa Matahari. Berapa kali rₛ berubah? (Jawaban: 100 kali, menjadi 2.953 km.)',
    'Bandingkan pasang surut di cakrawala untuk 10 massa Matahari dan Sgr A*. (Jawaban: 2,061 × 10⁸ m/s² dan 0,001115 m/s².)',
    'Dengan 10 massa Matahari, pindahkan pengamat dari 3 rₛ ke 6 rₛ. Berapa kali pasang surut mengecil? (Jawaban: 8 kali, dari 7,633 × 10⁶ menjadi 954.151 m/s².)',
    'Atur jarak 2 rₛ. Apakah orbit melingkar di sana stabil? (Jawaban: tidak, karena masih di dalam 3 rₛ.)',
    'Mana yang suhu Hawking-nya lebih tinggi, lubang hitam 10 massa Matahari atau 1.000 massa Matahari? (Jawaban: 10 massa Matahari, 6,17 × 10⁻⁹ K dibanding 6,17 × 10⁻¹¹ K.)',
    'Ganti-ganti massa dan lihat pembelokan cahaya di b = 10 rₛ. Mengapa tetap 0,2 rad? (Jawaban: karena sudutnya hanya bergantung pada rₛ / b.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'black-hole',
  title: 'Lubang Hitam: Cakrawala, Waktu yang Melambat, dan Orbit',
  summary:
    'Mampatkan Bumi atau Matahari sampai cahaya tidak bisa lolos, bandingkan jam di dekat lubang hitam dengan jam yang jauh, dan jelajahi bola foton, orbit stabil terdalam, pasang surut, serta suhu Hawking.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
