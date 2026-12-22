import type { LevelConfig, ModuleManifest } from '@/core/types';

// Diode and rectifier module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Ideal Shockley diode with an illustrative Is = 1 pA at 300 K and n = 1 (not a
// specific part), Is rising with temperature through the silicon band gap (1.12 eV), no series resistance and no breakdown; the
// rectifier uses a constant 0.7 V drop. Every number in the
// lessons comes from core/physics/diode.ts and matches what the scenes show.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/iv'),
  animated: false,
  sliders: [
    { id: 'voltage', label: 'Tegangan dioda (V)', kind: 'range', unit: 'V', min: -1, max: 0.8, step: 0.05, default: 0.6 },
    { id: 'temperature', label: 'Suhu (T)', kind: 'range', unit: 'K', min: 250, max: 400, step: 10, default: 300 },
  ],
  lesson: [
    {
      heading: 'Apa itu dioda?',
      body: [
        'Dioda adalah komponen dua kaki yang mengalirkan arus dengan mudah ke satu arah saja. Dioda silikon dibuat dari sambungan p-n: bagian silikon tipe p (banyak lubang, yaitu kekosongan elektron yang berperilaku seperti muatan positif) bersambung dengan bagian tipe n (banyak elektron bebas).',
        'Kaki di sisi p disebut anoda dan kaki di sisi n disebut katoda. Bila anoda lebih positif daripada katoda, dioda berada dalam arah maju dan arus mengalir. Bila katoda lebih positif, dioda berada dalam arah balik dan arusnya hampir nol. Di simulasi, V positif berarti arah maju.',
      ],
    },
    {
      heading: 'Persamaan dioda Shockley',
      body: [
        'Hubungan antara arus I dan tegangan V pada dioda ideal diberikan oleh persamaan Shockley. Iₛ adalah arus jenuh balik, arus yang sangat kecil. Simulasi memakai Iₛ = 1 pA (10⁻¹² A) pada 300 K, nilai ilustratif untuk dioda silikon kecil dan bukan data komponen tertentu. Iₛ berubah dengan suhu; lihat bagian "Pengaruh suhu".',
        'V_T adalah tegangan termal. Nilainya ditentukan oleh suhu mutlak T, konstanta Boltzmann k, dan muatan elementer q, keduanya nilai eksak dalam SI. Pada 300 K, V_T = 25,85 mV.',
      ],
      formulas: [
        'I = I<sub>s</sub> (e<sup>V/V<sub>T</sub></sup> − 1)',
        'V<sub>T</sub> = k T / q,  k = 1,380649 × 10<sup>−23</sup> J/K,  q = 1,602176634 × 10<sup>−19</sup> C',
      ],
    },
    {
      heading: 'Arah balik: arus hampir nol',
      body: [
        'Bila V negatif, bahkan hanya beberapa kali V_T, suku e pangkat V/V_T hampir nol, sehingga I hampir sama dengan −Iₛ. Pada 300 K, layar menunjukkan −1,00 pA baik pada V = −0,50 V maupun −1,00 V: arus balik praktis tidak bergantung pada tegangan.',
        'Model ideal ini tidak memuat tembusan (breakdown). Dioda nyata akan tembus bila tegangan baliknya cukup besar, tetapi hal itu di luar cakupan modul ini.',
      ],
    },
    {
      heading: 'Arah maju: arus naik secara eksponensial',
      body: [
        'Untuk V maju yang jauh lebih besar dari V_T, angka 1 dalam kurung dapat diabaikan dan I hampir sama dengan Iₛ e pangkat V/V_T. Setiap tambahan tegangan sebesar V_T ln 10 membuat arus naik 10 kali. Pada 300 K tambahan itu 59,5 mV.',
      ],
      formulas: ['V<sub>T</sub> ln 10 = 25,85 mV × 2,303 = 59,5 mV (pada 300 K)'],
      steps: [
        { text: 'Hitung arus pada 300 K untuk beberapa tegangan:', formula: 'V = 0,30 V: I = 10<sup>−12</sup> A × (e<sup>0,30/0,02585</sup> − 1) = 110 nA' },
        { text: 'Naik 0,30 V lagi, arus naik sekitar lima orde besaran (faktor 10⁵):', formula: 'V = 0,60 V: I = 12,0 mA' },
        { text: 'Naik 0,10 V lagi, arus naik sekitar 48 kali:', formula: 'V = 0,70 V: I = 575 mA,  e<sup>0,10/0,02585</sup> = 47,9' },
        { text: 'Pada skala linear (0 sampai 50 mA), kurva tampak datar lalu menekuk tajam di sekitar 0,6 V. Karena itu orang sering berkata dioda silikon "mulai menghantar" pada sekitar 0,6 sampai 0,7 V. Sebenarnya tidak ada tegangan nyala yang tajam: pada skala logaritmik, bagian maju kurva hampir berupa garis lurus.' },
      ],
    },
    {
      heading: 'Mengapa perlu dua skala?',
      body: [
        'Pada 300 K arus di simulasi berkisar dari sekitar 1 pA (arah balik) sampai 27,5 A (pada 0,80 V), selisih lebih dari 13 orde besaran. Pada skala linear, arus balik dan arus maju yang kecil tampak sama dengan nol. Pada skala logaritmik, tiap garis bantu berarti 1000 kali lebih besar dari garis di bawahnya, sehingga semua arus terlihat sekaligus.',
        'Skala logaritmik menggambar besar arus |I|. Bagian biru (arah balik) sebenarnya bernilai negatif. Tepat di V = 0, arus bernilai nol dan kurva jatuh ke tepi bawah grafik.',
      ],
    },
    {
      heading: 'Pengaruh suhu',
      body: [
        'Suhu memengaruhi dioda lewat dua jalan. Pertama, V_T sebanding dengan suhu mutlak: 21,54 mV pada 250 K, 25,85 mV pada 300 K, dan 34,47 mV pada 400 K. Kedua, arus jenuh balik Iₛ naik sangat tajam bila suhu naik, karena makin banyak elektron di silikon yang mendapat cukup energi untuk melompati celah pita.',
        'Simulasi memakai rumus buku teks untuk Iₛ(T) di bawah ini, dengan celah pita silikon E_g = 1,12 eV (nilai buku teks yang dibulatkan) dan Iₛ = 1 pA tepat pada 300 K. Rumus ini menyederhanakan: E_g dianggap tetap dan pengaruh suhu yang lebih lemah diabaikan, jadi angkanya perkiraan untuk dioda ilustratif, bukan data komponen tertentu.',
        'Kenaikan Iₛ jauh lebih kuat daripada kenaikan V_T. Hasilnya, pada tegangan yang sama arus bertambah bila suhu naik, dan kurva maju bergeser ke kiri: arus yang sama dicapai pada tegangan yang lebih kecil.',
      ],
      formulas: [
        'I<sub>s</sub>(T) = I<sub>s</sub>(300 K) × (T / 300 K)<sup>3</sup> × e<sup>(E<sub>g</sub>/k)(1/300 K − 1/T)</sup>',
        'E<sub>g</sub> = 1,12 eV,  k = 8,617 × 10<sup>−5</sup> eV/K',
      ],
      steps: [
        { text: 'Arus jenuh balik pada tiga suhu:', formula: 'I<sub>s</sub> = 99,9 aA (250 K),  1,00 pA (300 K),  120 nA (400 K)' },
        { text: 'Arus pada V = 0,60 V:', formula: 'I = 124 μA (250 K),  12,0 mA (300 K),  4,35 A (400 K)' },
        { text: 'Tegangan maju yang memberi arus 10 mA:', formula: 'V = 0,695 V (250 K),  0,595 V (300 K),  0,391 V (400 K)' },
        { text: 'Dari 300 K ke 310 K, tegangan untuk 10 mA turun dari 0,595 V ke 0,575 V, sekitar −2,0 mV tiap kelvin. Angka sekitar −2 mV/K ini juga yang biasa dicantumkan buku teks untuk dioda silikon.' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Model ideal tidak punya hambatan seri dan tidak punya batas arus. Dioda nyata punya hambatan pada bahan dan sambungan kakinya, dan arusnya dibatasi oleh panas yang sanggup ditanggungnya. Dioda nyata tidak menghantar arus ratusan miliampere sampai kiloampere pada tegangan seperti di layar: hambatan seri membuat V-nya lebih tinggi untuk arus sebesar itu, dan arusnya dibatasi panas. Angka sebesar itu hanya hasil rumus model ideal; layar memberi peringatan merah bila arus model melebihi 100 mA.',
        'Dalam rangkaian, arus dioda selalu ditentukan juga oleh komponen lain, misalnya resistor. Tingkat Menengah menunjukkan caranya.',
      ],
    },
  ],
  tryThis: [
    'Pada 300 K, atur V = 0,60 V. Hitung I dengan tangan dari I = Iₛ (e^(V/V_T) − 1) dan cocokkan dengan layar (12,0 mA).',
    'Naikkan V dari 0,60 V ke 0,70 V. Berapa kali arus bertambah? Cocokkan dengan e^(0,10/0,02585).',
    'Atur V = −0,50 V lalu −1,00 V. Apakah arus berubah? Mengapa arusnya tetap sekitar −1 pA?',
    'Pada 300 K, berapa tambahan tegangan yang membuat arus maju naik 10 kali? Penggeser bergerak per 0,05 V, jadi bandingkan V = 0,50 V (251 μA) dan V = 0,60 V (12,0 mA): arus naik 47,9 kali. 47,9 = 10^1,68, jadi 10 kali butuh 0,10 V / 1,68 = 59,5 mV.',
    'Dengan V = 0,60 V, ubah suhu dari 250 K ke 400 K. Bagaimana V_T, Iₛ, dan I berubah? Ke arah mana kurva maju bergeser? (I dari 124 μA ke 4,35 A)',
    'Pada 300 K lalu 310 K, baca "Tegangan maju untuk arus 10 mA" (0,595 V dan 0,575 V). Berapa milivolt perubahannya tiap kelvin?',
    'Atur V = 0,80 V pada 300 K. Layar menunjukkan 27,5 A. Mengapa dioda kecil nyata tidak menghantar arus sebesar ini pada 0,80 V?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/series'),
  animated: false,
  sliders: [
    { id: 'source', label: 'Tegangan baterai (E)', kind: 'range', unit: 'V', min: 1, max: 12, step: 1, default: 5 },
    { id: 'resistance', label: 'Hambatan (R)', kind: 'range', unit: 'Ω', min: 100, max: 1000, step: 10, default: 330 },
  ],
  lesson: [
    {
      heading: 'Dioda, resistor, dan baterai dalam satu rangkaian seri',
      body: [
        'Baterai E dipasang seri dengan resistor R dan dioda dalam arah maju. Karena seri, arus I yang lewat resistor sama dengan arus yang lewat dioda. Menurut hukum tegangan Kirchhoff, tegangan baterai terbagi menjadi tegangan dioda V_d dan tegangan resistor V_R = I R.',
        'Masalahnya: arus dioda bergantung pada V_d secara eksponensial, sedangkan arus resistor bergantung pada V_d secara linear. Kita perlu satu pasangan (V_d, I) yang cocok untuk keduanya. Simulasi memakai dioda ideal yang sama dengan tingkat Dasar (Iₛ = 1 pA, 300 K).',
      ],
      formulas: ['E = V<sub>d</sub> + I R'],
    },
    {
      heading: 'Garis beban dan titik kerja',
      body: [
        'Dari E = V_d + I R diperoleh I = (E − V) / R. Pada grafik I terhadap V, persamaan ini berupa garis lurus yang disebut garis beban. Garis itu memotong sumbu I di E / R (arus bila dioda diganti kabel) dan memotong sumbu V di E (bila tidak ada arus, seluruh tegangan baterai ada pada dioda).',
        'Kurva dioda memuat semua pasangan (V, I) yang diizinkan dioda, dan garis beban memuat semua pasangan yang diizinkan baterai dan resistor. Rangkaian bekerja di titik potong keduanya, yang disebut titik kerja.',
        'Persamaan titik kerja tidak dapat diselesaikan dengan aljabar biasa karena V muncul di pangkat e dan juga di luarnya. Simulasi mencarinya secara numerik dengan metode bagi dua: mempersempit selang V berulang kali sampai kedua sisi persamaan sama.',
      ],
      formulas: [
        'Garis beban: I = (E − V) / R',
        'Titik kerja: I<sub>s</sub> (e<sup>V<sub>d</sub>/V<sub>T</sub></sup> − 1) = (E − V<sub>d</sub>) / R',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: E = 5 V dan R = 330 Ω.'],
      steps: [
        { text: 'Simulasi menemukan titik kerja pada tegangan dioda:', formula: 'V<sub>d</sub> = 0,603 V' },
        { text: 'Arus dan tegangan resistor mengikuti dari garis beban:', formula: 'I = (5 − 0,603) / 330 = 13,3 mA,  V<sub>R</sub> = I R = 4,40 V' },
        { text: 'Perkiraan cepat dengan menganggap V_d sekitar 0,6 V memberi hasil hampir sama:', formula: 'I ≈ (5 − 0,6) / 330 = 13,3 mA' },
        { text: 'Periksa: 0,603 V + 4,40 V = 5,00 V, sama dengan tegangan baterai.' },
      ],
    },
    {
      heading: 'Mengapa V_d hampir tetap?',
      body: [
        'Di tingkat Dasar, arus dioda naik 10 kali untuk setiap tambahan 59,5 mV pada 300 K. Jadi perubahan arus yang besar hanya memerlukan sedikit perubahan tegangan dioda. Itulah sebabnya dalam banyak hitungan rangkaian, V_d dianggap tetap sekitar 0,6 sampai 0,7 V.',
      ],
      steps: [
        { text: 'E = 1 V dan R = 1000 Ω:', formula: 'V<sub>d</sub> = 0,517 V,  I = 483 μA' },
        { text: 'E = 12 V dan R = 100 Ω:', formula: 'V<sub>d</sub> = 0,658 V,  I = 113 mA' },
        { text: 'Arus naik sekitar 235 kali, tetapi V_d hanya naik 0,141 V.' },
      ],
    },
    {
      heading: 'Kapan perkiraan 0,6 V meleset?',
      body: [
        'Perkiraan I ≈ (E − 0,6 V) / R bagus bila E jauh lebih besar dari 0,6 V, karena kesalahan kecil pada V_d hanya sedikit mengubah E − V_d. Bila E kecil, kesalahan yang sama menjadi bagian besar dari E − V_d.',
      ],
      steps: [
        { text: 'E = 12 V, R = 1000 Ω: layar 11,4 mA, perkiraan 11,4 mA. Hampir tepat.' },
        { text: 'E = 1 V, R = 1000 Ω: layar 483 μA, perkiraan hanya 400 μA, sekitar 17 persen terlalu kecil, karena V_d sebenarnya 0,517 V, bukan 0,6 V.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Di atas ada rangkaiannya: baterai di kiri, resistor oranye, lalu dioda (segitiga menunjuk ke arah arus maju). Di bawah ada grafik I terhadap tegangan dioda V dari 0 sampai E. Kurva oranye adalah kurva dioda, garis hijau adalah garis beban, dan titik kuning adalah titik kerja dengan garis putus-putus ke kedua sumbu.',
        'Sumbu I selalu diatur sampai sedikit di atas E / R, dan sumbu V sampai E. Bila E besar, bagian kurva dioda yang naik tampak sangat dekat dengan sumbu I karena 0,6 V hanya bagian kecil dari E.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (5 V, 330 Ω), hitung I dari V_d di layar memakai I = (E − V_d) / R, lalu cocokkan dengan 13,3 mA.',
    'Dengan E = 5 V, ubah R dari 100 Ω ke 1000 Ω. Bagaimana V_d dan I berubah? (dari 0,633 V dan 43,7 mA menjadi 0,574 V dan 4,43 mA)',
    'Atur E = 12 V dan R = 1000 Ω. Bandingkan arus di layar dengan perkiraan cepat (E − 0,6 V) / R.',
    'Atur E = 1 V dan R = 1000 Ω. Berapa persen perkiraan cepat meleset? Mengapa meleset lebih jauh daripada pada E = 12 V?',
    'Naikkan E sambil R tetap. Di mana garis beban memotong kedua sumbu, dan ke arah mana titik kerja bergeser?',
    'Untuk pengaturan apa pun, jumlahkan V_d dan V_R di layar. Mengapa jumlahnya selalu sama dengan E?',
  ],
};

const capacitanceOptions = [
  { value: '0', label: '0 (tanpa kapasitor)' },
  { value: '100', label: '100 μF' },
  { value: '470', label: '470 μF' },
  { value: '1000', label: '1000 μF' },
  { value: '2200', label: '2200 μF' },
];

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rectifier'),
  animated: true,
  sliders: [
    { id: 'peak', label: 'Tegangan puncak sumber (V puncak)', kind: 'range', unit: 'V', min: 5, max: 20, step: 1, default: 10 },
    { id: 'capacitance', label: 'Kapasitor penyaring (C)', kind: 'choice', options: capacitanceOptions, default: '470' },
    { id: 'load', label: 'Hambatan beban (R)', kind: 'range', unit: 'Ω', min: 100, max: 1000, step: 50, default: 500 },
  ],
  lesson: [
    {
      heading: 'Penyearah setengah gelombang',
      body: [
        'Sumber tegangan bolak-balik (AC) dengan frekuensi 50 Hz menjalani 50 siklus tiap sekon dan berganti arah 100 kali tiap sekon, sedangkan banyak rangkaian elektronik memerlukan tegangan searah (DC). Penyearah mengubah AC menjadi tegangan yang selalu satu arah. Yang paling sederhana adalah penyearah setengah gelombang: satu dioda di antara sumber dan beban.',
        'Selama setengah periode positif, dioda menghantar dan beban menerima tegangan sumber dikurangi penurunan tegangan dioda. Selama setengah periode negatif, dioda berada dalam arah balik dan tidak menghantar, sehingga tanpa kapasitor tegangan beban nol.',
      ],
      formulas: ['V<sub>maks</sub> = V<sub>puncak</sub> − 0,7 V'],
    },
    {
      heading: 'Model penurunan tegangan tetap 0,7 V',
      body: [
        'Di tingkat ini dioda dimodelkan sebagai sakelar dengan penurunan tegangan tetap 0,7 V: menghantar bila tegangan sumber lebih dari 0,7 V di atas tegangan keluaran, dan tidak menghantar bila tidak. Ini sebuah pendekatan. Tingkat Menengah menunjukkan bahwa tegangan dioda sebenarnya sedikit berubah dengan arus, tetapi perubahannya kecil dibanding tegangan sumber di sini.',
        'Tanpa kapasitor, keluaran berupa denyut setengah gelombang. Dengan sumber 10 V dan beban 500 Ω, V maks = 9,30 V, tetapi rata-ratanya hanya 2,84 V karena selama lebih dari separuh periode tegangan keluaran nol.',
      ],
    },
    {
      heading: 'Kapasitor penyaring dan riak',
      body: [
        'Kapasitor yang dipasang paralel dengan beban diisi oleh sumber sampai V maks di dekat puncak gelombang. Setelah puncak, tegangan sumber turun lebih cepat daripada tegangan kapasitor, sehingga dioda berhenti menghantar. Kapasitor lalu melepas muatan lewat beban, dan tegangannya turun secara eksponensial dengan konstanta waktu τ = R C, sampai sumber naik lagi dan mengisinya kembali pada periode berikutnya.',
        'Akibatnya tegangan keluaran naik turun sedikit di bawah V maks. Selisih tertinggi dan terendahnya disebut riak (puncak ke puncak). Riak kecil bila τ = R C jauh lebih lama daripada periode sumber, 20 ms pada 50 Hz.',
      ],
      formulas: ['Saat dioda tidak menghantar: V(t) = V<sub>maks</sub> e<sup>−t/(R C)</sup>', 'riak = V<sub>maks</sub> − V<sub>min</sub>'],
    },
    {
      heading: 'Perkiraan riak untuk riak kecil',
      body: [
        'Bila riak kecil, arus beban hampir tetap I ≈ V maks / R, dan kapasitor melepas muatan hampir selama satu periode penuh T = 1 / f. Muatan yang hilang I T menurunkan tegangan kapasitor sebesar I T / C. Inilah perkiraan riak yang banyak dipakai.',
        'Perkiraan ini sedikit terlalu besar, karena kapasitor sebenarnya diisi kembali sebelum satu periode penuh berlalu dan arusnya ikut turun bersama tegangan. Bila hasilnya tidak jauh lebih kecil dari V maks, perkiraan ini tidak berlaku sama sekali. Simulasi hanya menampilkannya bila hasilnya di bawah 20 persen V maks; batas 20 persen itu pilihan modul ini, bukan aturan baku.',
      ],
      formulas: ['ΔV ≈ I / (f C) = V<sub>maks</sub> / (R f C)'],
      steps: [
        { text: 'Pengaturan awal (10 V, 470 μF, 500 Ω):', formula: 'ΔV ≈ 9,30 V / (500 Ω × 50 Hz × 470 × 10<sup>−6</sup> F) = 0,791 V' },
        { text: 'Simulasi memberi riak 0,714 V (V min = 8,59 V): perkiraan sedikit terlalu besar, sesuai alasan di atas.' },
        { text: 'Dengan 2200 μF: perkiraan 0,169 V, simulasi 0,163 V. Makin kecil riak, makin dekat perkiraannya.' },
        { text: 'Dengan 20 V, 100 μF, 100 Ω: perkiraan memberi 38,6 V, lebih besar dari V maks 19,3 V, jadi jelas tidak berlaku. Simulasi memberi riak 15,1 V.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Di atas ada rangkaiannya: sumber AC di kiri, dioda, kapasitor (bila dipilih), dan resistor beban. Grafik menampilkan dua periode dalam keadaan tunak, yaitu setelah rangkaian berjalan cukup lama sehingga bentuk gelombang berulang sama tiap periode. Garis biru adalah tegangan sumber, garis oranye tegangan keluaran pada beban, dan garis kuning putus-putus rata-rata tegangan keluaran.',
        'Perhatikan bagian oranye yang naik mengikuti sumber: hanya pada bagian itu dioda menghantar dan kapasitor diisi. Bagian oranye yang turun pelan adalah kapasitor yang melepas muatan lewat beban.',
        'Tekan Mulai untuk menjalankan rangkaian dalam gerak lambat (satu periode 20 ms menjadi 5 detik). Titik kuning adalah arus dari sumber lewat dioda; titik oranye adalah arus dari kapasitor saat dioda menutup.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (10 V, 470 μF, 500 Ω), hitung V maks dan perkiraan riak dengan tangan. Bandingkan dengan riak hasil simulasi (0,714 V).',
    'Pilih tanpa kapasitor. Berapa V min dan rata-ratanya? Mengapa rata-ratanya (2,84 V) jauh di bawah V maks?',
    'Dengan R = 500 Ω, ganti C dari 100 μF ke 2200 μF. Bagaimana riak berubah? (dari 2,75 V ke 0,163 V)',
    'Dengan 470 μF, ganti R dari 500 Ω ke 1000 Ω. Berapa riaknya sekarang? Jelaskan memakai τ = R C.',
    'Atur 20 V, 100 μF, dan 100 Ω. Mengapa layar menyatakan perkiraan riak tidak berlaku?',
    'Turunkan V puncak dari 10 V ke 5 V dengan C dan R awal. Hitung riak dibagi V maks untuk keduanya. Apa yang Anda temukan?',
  ],
};

const manifest: ModuleManifest = {
  id: 'diode',
  title: 'Dioda dan Penyearah',
  summary: 'Lihat kurva arus-tegangan dioda silikon pada skala linear dan logaritmik, temukan titik kerja dioda dengan garis beban, dan amati bagaimana dioda dan kapasitor mengubah tegangan bolak-balik menjadi tegangan searah.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
