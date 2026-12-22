import type { LevelConfig, ModuleManifest } from '@/core/types';

// Transformer and power transmission module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until
// a physics reviewer has checked the physics and the wording. All AC values are RMS; the line has power factor 1. Numbers in
// the lessons come from core/physics/transformer.ts and match the rounding on screen. All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'ns',
  scene: () => import('./scenes/ideal'),
  sliders: [
    { id: 'vp', label: 'Tegangan primer (Vₚ)', kind: 'range', unit: 'V', min: 50, max: 240, step: 10, default: 220 },
    { id: 'np', label: 'Lilitan primer (Nₚ)', kind: 'range', unit: 'lilitan', min: 100, max: 1000, step: 100, default: 500 },
    { id: 'ns', label: 'Lilitan sekunder (Nₛ)', kind: 'range', unit: 'lilitan', min: 100, max: 2000, step: 100, default: 100 },
    { id: 'resistance', label: 'Hambatan beban (R)', kind: 'range', unit: 'Ω', min: 10, max: 100, step: 10, default: 10 },
  ],
  lesson: [
    {
      heading: 'Apa itu transformator?',
      body: [
        'Transformator (trafo) terdiri dari dua kumparan kawat yang dililitkan pada satu inti besi. Kumparan primer dihubungkan ke sumber tegangan bolak-balik, dan kumparan sekunder dihubungkan ke beban, di sini sebuah resistor. Kedua kumparan tidak tersambung oleh kawat.',
        'Arus bolak-balik di kumparan primer membuat medan magnet di inti besi yang terus berubah. Inti besi menyalurkan fluks magnet itu ke kumparan sekunder, dan fluks yang berubah menimbulkan tegangan induksi di sana (lihat modul Medan Magnet dan Induksi). Energi berpindah dari primer ke sekunder lewat medan magnet.',
        'Semua tegangan dan arus di modul ini adalah nilai efektif (RMS), seperti di modul Arus Bolak-Balik.',
      ],
    },
    {
      heading: 'Butuh arus yang berubah, seperti arus bolak-balik',
      body: [
        'Tegangan induksi muncul hanya bila fluks magnet berubah. Arus searah yang tetap, misalnya dari baterai, membuat fluks yang tetap, sehingga kumparan sekunder tidak mendapat tegangan (kecuali sesaat ketika arus dinyalakan atau dimatikan). Karena itu trafo dipakai pada listrik bolak-balik.',
      ],
    },
    {
      heading: 'Perbandingan tegangan sama dengan perbandingan lilitan',
      body: [
        'Pada trafo ideal, setiap lilitan dilalui fluks yang sama, sehingga tegangan tiap lilitan sama di kedua kumparan. Tegangan seluruh kumparan sebanding dengan jumlah lilitannya.',
        'Bila kumparan sekunder punya lilitan lebih sedikit (Nₛ < Nₚ), tegangan sekunder lebih kecil: trafo penurun tegangan. Bila lilitannya lebih banyak (Nₛ > Nₚ), tegangannya lebih besar: trafo penaik tegangan.',
      ],
      formulas: ['V<sub>s</sub> / V<sub>p</sub> = N<sub>s</sub> / N<sub>p</sub>', 'V<sub>s</sub> = V<sub>p</sub> N<sub>s</sub> / N<sub>p</sub>'],
    },
    {
      heading: 'Daya masuk sama dengan daya keluar',
      body: [
        'Trafo ideal tidak kehilangan energi, jadi daya yang masuk di primer sama dengan daya yang keluar di sekunder. Daya listrik adalah tegangan kali arus.',
        'Akibatnya, bila tegangan dinaikkan sekian kali, arus turun sekian kali. Trafo tidak menambah daya: ia hanya menukar tegangan dengan arus.',
        'Arus sekunder ditentukan oleh beban, yaitu Iₛ = Vₛ / R. Arus primer menyesuaikan diri agar dayanya sama. Beban yang menarik arus lebih besar membuat arus primer ikut lebih besar.',
      ],
      formulas: [
        'V<sub>p</sub> I<sub>p</sub> = V<sub>s</sub> I<sub>s</sub>',
        'I<sub>p</sub> / I<sub>s</sub> = N<sub>s</sub> / N<sub>p</sub>',
        'I<sub>p</sub> = I<sub>s</sub> N<sub>s</sub> / N<sub>p</sub>',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: Vₚ = 220 V, Nₚ = 500, Nₛ = 100, dan R = 10 Ω.'],
      steps: [
        { text: 'Tegangan sekunder:', formula: 'V<sub>s</sub> = 220 × 100 / 500 = 44 V' },
        { text: 'Arus beban:', formula: 'I<sub>s</sub> = 44 / 10 = 4,4 A' },
        { text: 'Arus primer:', formula: 'I<sub>p</sub> = 4,4 × 100 / 500 = 0,88 A' },
        { text: 'Daya di kedua sisi:', formula: '220 × 0,88 = 193,6 W dan 44 × 4,4 = 193,6 W' },
        { text: 'Tegangan turun 5 kali (220 V menjadi 44 V) dan arus naik 5 kali (0,88 A menjadi 4,4 A). Dayanya tetap.' },
        { text: 'Sekarang Nₛ = 1.000 dan R = 100 Ω: Vₛ = 440 V, Iₛ = 4,4 A, Iₚ = 8,8 A, dan daya 1.936 W (layar: 1,936 kW). Ini trafo penaik: tegangan sekunder dua kali tegangan primer, dan arus primer dua kali arus sekunder.' },
      ],
    },
    {
      heading: 'Tentang gambar dan batas model',
      body: [
        'Gambar memakai satu lilitan gambar untuk 100 lilitan sungguhan, jadi Nₚ = 500 digambar 5 lilitan. Panjang batang daya di bawah selalu sama karena pada trafo ideal daya masuk sama dengan daya keluar.',
        'Trafo ideal tidak punya batas daya, sehingga beberapa pengaturan memberi angka besar (misalnya Vₚ = 240 V, Nₚ = 100, Nₛ = 2.000, dan R = 10 Ω memberi 2,304 MW). Trafo sungguhan punya batas daya dan kehilangan sebagian daya sebagai panas; itu dibahas di tingkat Menengah.',
      ],
    },
  ],
  tryThis: [
    'Atur Vₚ = 220 V, Nₚ = 500, dan Nₛ = 1.000. Trafo ini penaik atau penurun tegangan? Berapa Vₛ?',
    'Pada pengaturan awal, ubah R dari 10 Ω ke 20 Ω. Berapa Iₛ dan Iₚ sekarang? Mengapa arus primer ikut berubah?',
    'Cari pengaturan yang membuat Vₛ sama dengan Vₚ. Apa syaratnya?',
    'Atur Vₚ = 120 V, Nₚ = 100, Nₛ = 200, dan R = 40 Ω. Hitung Vₛ, Iₛ, Iₚ, dan daya, lalu periksa di layar.',
    'Periksa daya masuk dan daya keluar pada tiga pengaturan berbeda. Pernahkah keduanya berbeda?',
    'Mengapa trafo tidak bisa menaikkan tegangan baterai yang memberi arus searah tetap?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/real'),
  sliders: [
    {
      id: 'ratio',
      label: 'Rasio lilitan (Nₛ / Nₚ)',
      kind: 'choice',
      options: [
        { value: '0.1', label: '0,1 (penurun)' },
        { value: '0.2', label: '0,2 (penurun)' },
        { value: '0.5', label: '0,5 (penurun)' },
        { value: '2', label: '2 (penaik)' },
        { value: '5', label: '5 (penaik)' },
        { value: '10', label: '10 (penaik)' },
      ],
      default: '0.1',
    },
    { id: 'power', label: 'Daya keluar (Pₛ)', kind: 'range', unit: 'W', min: 10, max: 200, step: 10, default: 100 },
    { id: 'efficiency', label: 'Efisiensi (η)', kind: 'range', unit: '%', min: 70, max: 100, step: 5, default: 90 },
  ],
  lesson: [
    {
      heading: 'Trafo sungguhan menjadi hangat',
      body: [
        'Trafo ideal tidak kehilangan daya. Trafo sungguhan kehilangan sebagian daya sebagai panas: kawat kumparan punya hambatan, dan inti besi juga ikut memanas karena medan magnetnya terus berubah. Itulah sebabnya trafo menjadi hangat ketika dipakai.',
        'Seberapa baik trafo menyalurkan daya dinyatakan dengan efisiensi η (dibaca eta): perbandingan daya keluar dan daya masuk. Efisiensi selalu kurang dari 100 persen pada trafo sungguhan; nilai 100 persen berarti trafo ideal.',
      ],
      formulas: ['η = P<sub>s</sub> / P<sub>p</sub>'],
    },
    {
      heading: 'Daya masuk dan daya yang hilang',
      body: [
        'Beban memerlukan daya keluar Pₛ tertentu. Karena sebagian daya hilang, sumber harus memberi daya masuk yang lebih besar. Selisihnya menjadi panas.',
      ],
      formulas: ['P<sub>p</sub> = P<sub>s</sub> / η', 'P<sub>panas</sub> = P<sub>p</sub> − P<sub>s</sub>'],
    },
    {
      heading: 'Tegangan dan arus',
      body: [
        'Tegangan primer dibuat tetap 220 V. Simulasi menganggap tegangan sekunder tetap mengikuti perbandingan lilitan, dan semua kerugian dimasukkan ke dalam efisiensi.',
        'Arus di tiap sisi adalah daya dibagi tegangan di sisi itu. Arus primer dihitung dari daya masuk, bukan daya keluar, jadi lebih besar (1/η kali arus trafo ideal).',
      ],
      formulas: [
        'V<sub>s</sub> = V<sub>p</sub> × (N<sub>s</sub> / N<sub>p</sub>)',
        'I<sub>s</sub> = P<sub>s</sub> / V<sub>s</sub>',
        'I<sub>p</sub> = P<sub>p</sub> / V<sub>p</sub>',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: rasio 0,1, daya keluar 100 W, dan efisiensi 90 persen.'],
      steps: [
        { text: 'Tegangan sekunder:', formula: 'V<sub>s</sub> = 220 × 0,1 = 22 V' },
        { text: 'Daya masuk:', formula: 'P<sub>p</sub> = 100 / 0,9 = 111,1 W' },
        { text: 'Daya yang menjadi panas:', formula: 'P<sub>panas</sub> = 111,1 − 100 = 11,1 W' },
        { text: 'Arus sekunder:', formula: 'I<sub>s</sub> = 100 / 22 = 4,55 A' },
        { text: 'Arus primer:', formula: 'I<sub>p</sub> = 111,1 / 220 = 0,505 A' },
        { text: 'Bandingkan dengan efisiensi 100 persen: daya masuk 100 W, tidak ada panas, dan arus primer 0,455 A. Karena ada panas, arus primer lebih besar (0,505 A dibanding 0,455 A).' },
      ],
    },
    {
      heading: 'Contoh penaik tegangan',
      steps: [
        { text: 'Pilih rasio 10, daya keluar 200 W, dan efisiensi 70 persen. Tegangan sekunder 220 × 10 = 2.200 V.' },
        { text: 'Daya masuk:', formula: 'P<sub>p</sub> = 200 / 0,7 = 285,7 W' },
        { text: 'Panas:', formula: 'P<sub>panas</sub> = 285,7 − 200 = 85,7 W' },
        { text: 'Arus sekunder hanya 200 / 2.200 = 0,0909 A (layar: 90,9 mA), sedangkan arus primer 285,7 / 220 = 1,30 A.' },
        { text: 'Ini pengaturan dengan panas terbesar di simulasi: daya besar dan efisiensi paling rendah.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Batang di bawah dibagi dua: hijau untuk daya yang sampai ke beban, merah untuk daya yang menjadi panas. Panjang seluruh batang adalah daya masuk, dengan skala yang sama untuk semua pengaturan. Garis panas di tengah inti makin terang bila panasnya makin besar.',
        'Efisiensi trafo sungguhan berbeda-beda menurut ukuran dan rancangannya. Rentang 70 sampai 100 persen di sini dipilih untuk latihan, bukan data trafo tertentu.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, ubah efisiensi dari 90 ke 100 persen. Berapa daya panas sekarang, dan berapa arus primer?',
    'Pada daya keluar 100 W, bandingkan daya panas pada efisiensi 80 dan 90 persen.',
    'Pilih rasio 0,5, daya keluar 50 W, dan efisiensi 80 persen. Hitung Vₛ, daya masuk, dan daya panas, lalu periksa di layar.',
    'Dengan daya dan efisiensi yang sama, bandingkan rasio 0,1 dan 10. Arus mana yang berubah, dan mana yang tetap? Mengapa?',
    'Pada efisiensi tetap, apa yang terjadi pada daya panas bila daya keluar dinaikkan dua kali?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'voltage',
  scene: () => import('./scenes/grid'),
  sliders: [
    {
      id: 'power',
      label: 'Daya dikirim (P)',
      kind: 'choice',
      options: [
        { value: '1', label: '1 MW' },
        { value: '5', label: '5 MW' },
        { value: '10', label: '10 MW' },
      ],
      default: '10',
    },
    {
      id: 'voltage',
      label: 'Tegangan saluran (V)',
      kind: 'choice',
      options: [
        { value: '50', label: '50 kV' },
        { value: '100', label: '100 kV' },
        { value: '220', label: '220 kV' },
        { value: '500', label: '500 kV' },
      ],
      default: '100',
    },
    { id: 'resistance', label: 'Hambatan total saluran (R)', kind: 'range', unit: 'Ω', min: 5, max: 50, step: 5, default: 10 },
  ],
  lesson: [
    {
      heading: 'Mengirim daya lewat kawat panjang',
      body: [
        'Pembangkit listrik sering jauh dari kota. Daya dikirim lewat kawat saluran yang panjangnya bisa puluhan sampai ratusan kilometer, sehingga hambatan kawat tidak lagi bisa diabaikan. Di sini R adalah hambatan total kedua kawat (pergi dan kembali).',
        'Model ini memakai nilai efektif (RMS) dan faktor daya 1, sehingga daya yang dikirim adalah tegangan saluran kali arus. Daya reaktif dan sistem tiga fase tidak dibahas.',
      ],
      formulas: ['P = V I', 'I = P / V'],
    },
    {
      heading: 'Rugi daya di kawat',
      body: [
        'Arus yang mengalir di kawat berhambatan R mengubah sebagian daya menjadi panas di kawat. Rugi ini sebanding dengan kuadrat arus.',
        'Untuk daya P yang sama, arus berbanding terbalik dengan tegangan, jadi rugi berbanding terbalik dengan kuadrat tegangan: tegangan dua kali membuat rugi seperempatnya.',
      ],
      formulas: ['P<sub>rugi</sub> = I² R', 'P<sub>rugi</sub> = (P / V)² R = P² R / V²', 'P<sub>sampai</sub> = P − P<sub>rugi</sub>'],
    },
    {
      heading: 'Penurunan tegangan',
      body: [
        'Arus yang melewati hambatan saluran juga menurunkan tegangan sebesar I R, jadi tegangan di ujung penerima sedikit lebih rendah dari tegangan di pembangkit. Dengan faktor daya 1 dan saluran dianggap hambatan murni (induktansi saluran diabaikan), penurunannya bisa dikurangkan langsung.',
      ],
      formulas: ['ΔV = I R', 'V<sub>ujung</sub> = V − I R'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: P = 10 MW, V = 100 kV, dan R = 10 Ω.'],
      steps: [
        { text: 'Arus saluran:', formula: 'I = 10.000.000 / 100.000 = 100 A' },
        { text: 'Rugi di saluran:', formula: 'P<sub>rugi</sub> = 100² × 10 = 100.000 W = 100 kW' },
        { text: 'Persen rugi:', formula: '100 kW / 10 MW = 0,0100 = 1,00 %' },
        { text: 'Daya yang sampai:', formula: '10 MW − 0,1 MW = 9,9 MW' },
        { text: 'Penurunan tegangan:', formula: 'ΔV = 100 × 10 = 1.000 V = 1,00 kV, jadi tegangan di ujung 99 kV' },
      ],
    },
    {
      heading: 'Tegangan lebih tinggi, rugi jauh lebih kecil',
      body: ['Daya dan hambatan tetap (10 MW dan 10 Ω); hanya tegangan saluran yang diganti. Grafik batang di layar menampilkan perbandingan ini untuk keempat pilihan tegangan.'],
      steps: [
        { text: '50 kV: arus 200 A dan rugi 200² × 10 = 400 kW (4,00 %).' },
        { text: '100 kV: arus 100 A dan rugi 100 kW (1,00 %). Tegangan dua kali, arus setengahnya, rugi seperempatnya.' },
        { text: '220 kV: arus 45,5 A dan rugi 20,7 kW (0,207 %).' },
        { text: '500 kV: arus 20 A dan rugi 4,00 kW (0,0400 %), seperseratus rugi pada 50 kV, karena tegangannya 10 kali.' },
        { text: 'Pengaturan terburuk di simulasi (10 MW, 50 kV, 50 Ω) memberi arus 200 A dan rugi 2 MW, yaitu 20,0 % daya yang dikirim.' },
      ],
    },
    {
      heading: 'Dua salah paham',
      body: [
        'Salah paham pertama: tegangan saluran tinggi berarti arusnya besar. Untuk daya yang sama, justru sebaliknya. Pada 500 kV arusnya hanya 20 A untuk 10 MW, sedangkan pada 50 kV arusnya 200 A.',
        'Salah paham kedua: menghitung rugi dengan V² / R memakai tegangan saluran. Pada pengaturan awal itu memberi (100 kV)² / 10 Ω = 1.000 MW, jauh lebih besar dari daya yang dikirim, jadi jelas salah. Tegangan yang bekerja pada hambatan kawat bukan V, melainkan penurunan tegangan ΔV = I R = 1 kV. Rumus yang benar memberi hasil yang sama dengan I² R: (1 kV)² / 10 Ω = 100 kW.',
      ],
      formulas: ['P<sub>rugi</sub> = (ΔV)² / R = I² R'],
    },
    {
      heading: 'Peran trafo',
      body: [
        'Generator di pembangkit menghasilkan tegangan yang jauh lebih rendah dari tegangan saluran. Trafo penaik menaikkan tegangannya sebelum dikirim, sehingga arus saluran kecil dan rugi I² R kecil. Di dekat pemakai, trafo penurun menurunkan tegangannya lagi secara bertahap. Inilah salah satu alasan utama jaringan listrik umumnya memakai arus bolak-balik: tegangannya mudah diubah dengan trafo.',
        'Pilihan tegangan saluran yang sebenarnya juga bergantung pada banyak pertimbangan teknik lain yang tidak dibahas di sini.',
      ],
    },
  ],
  tryThis: [
    'Pada 10 MW dan 10 Ω, ubah tegangan dari 100 kV ke 50 kV. Berapa kali arus berubah? Berapa kali rugi berubah?',
    'Cari pengaturan dengan persen rugi terbesar. Berapa persennya?',
    'Pada 100 kV dan 10 Ω, ubah daya dari 10 MW ke 5 MW. Berapa rugi sekarang, dan berapa persen dari daya yang dikirim?',
    'Pada 10 MW dan 100 kV, ubah R dari 10 Ω ke 20 Ω. Apakah rugi naik dua kali atau empat kali?',
    'Bandingkan batang 220 kV dan 500 kV. Kira-kira berapa kali rugi pada 220 kV dibanding 500 kV? Periksa dengan (500 / 220)².',
    'Seorang teman menghitung rugi sebagai (100 kV)² / 10 Ω. Jelaskan di mana salahnya.',
  ],
};

const manifest: ModuleManifest = {
  id: 'transformer',
  title: 'Transformator dan Transmisi Daya',
  summary:
    'Trafo ideal dan nyata: perbandingan lilitan, tegangan, arus, dan efisiensi, serta mengapa listrik dikirim pada tegangan tinggi agar rugi I²R di saluran kecil.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
