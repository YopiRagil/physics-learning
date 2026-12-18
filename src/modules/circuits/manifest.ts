import type { LevelConfig, ModuleManifest } from '@/core/types';

// DC circuits module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked the physics and the wording. Ideal batteries, wires without resistance, resistors with a fixed resistance
// (no temperature dependence); the Lanjut level has two batteries solved with Kirchhoff's laws. The charge dots in the
// scenes are a visual cue for the direction and the relative size of the current, not a count of electrons.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/ohm'),
  sliders: [
    { id: 'voltage', label: 'Tegangan baterai (V)', kind: 'range', unit: 'V', min: 1, max: 12, step: 1, default: 6 },
    { id: 'resistance', label: 'Hambatan lampu (R)', kind: 'range', unit: 'Ω', min: 1, max: 100, step: 1, default: 12 },
  ],
  lesson: [
    {
      heading: 'Arus listrik',
      body: [
        'Arus listrik adalah aliran muatan listrik. Dalam kabel logam, muatan yang mengalir adalah elektron. Besarnya arus (I, satuan ampere, A) adalah banyaknya muatan (Q, satuan coulomb, C) yang melewati suatu titik tiap detik.',
        'Menurut kesepakatan, arah arus digambar dari kutub positif baterai, lewat rangkaian, kembali ke kutub negatifnya (arus konvensional), seolah-olah yang bergerak adalah muatan positif. Elektron sebenarnya bergerak berlawanan arah, dari kutub negatif ke kutub positif. Kedua cara menggambarkan itu setara; semua gambar dan hitungan di sini memakai arah arus konvensional, jadi titik-titik di simulasi mengalir dari kutub + baterai.',
      ],
      formulas: ['I = Q / t'],
      steps: [{ text: 'Contoh: 3 C melewati suatu titik dalam 2 s.', formula: 'I = 3 C / 2 s = 1,5 A' }],
    },
    {
      heading: 'Tegangan: energi untuk tiap muatan',
      body: [
        'Baterai tidak "menyimpan arus". Ia memberi energi kepada muatan yang melewatinya. Tegangan (V, satuan volt) adalah energi yang diberikan untuk tiap satuan muatan: 1 volt = 1 joule per coulomb.',
        'Baterai 6 V memberi 6 J energi kepada setiap 1 C muatan yang melewatinya. Tegangan inilah "dorongan" yang membuat muatan mengalir; tanpa tegangan tidak ada arus. Sebagai perumpamaan: tegangan mirip dorongan pompa pada pipa air, dan arus mirip banyaknya air yang mengalir tiap detik (hanya perumpamaan, tidak persis sama).',
      ],
      formulas: ['V = W / Q'],
    },
    {
      heading: 'Hambatan',
      body: [
        'Hambatan (R, satuan ohm, Ω) menyatakan seberapa sulit arus melewati suatu benda. Pada tegangan yang sama, hambatan yang lebih besar menghasilkan arus yang lebih kecil. Hambatan bergantung pada bahan dan ukuran penghantar; kabel yang panjang dan tipis lebih sulit dilalui arus daripada kabel yang pendek dan tebal.',
        'Di simulasi ini baterai dianggap ideal, kabel dianggap tanpa hambatan, dan hambatan lampu dianggap tetap.',
      ],
    },
    {
      heading: 'Hukum Ohm',
      body: [
        'Untuk benda yang hambatannya tetap, arus sebanding dengan tegangan dan berbanding terbalik dengan hambatan. Ini hukum Ohm.',
      ],
      formulas: ['I = V / R', 'V = I · R', 'R = V / I'],
      steps: [
        { text: 'Contoh: baterai 6 V dan lampu 12 Ω.', formula: 'I = 6 / 12 = 0,5 A' },
        { text: 'Gandakan tegangan menjadi 12 V (hambatan tetap): arus ikut menjadi dua kali.', formula: 'I = 12 / 12 = 1 A' },
        { text: 'Kembali ke 6 V, gandakan hambatan menjadi 24 Ω: arus menjadi setengahnya.', formula: 'I = 6 / 24 = 0,25 A' },
      ],
    },
    {
      heading: 'Daya listrik dan kecerahan lampu',
      body: [
        'Daya (P, satuan watt, W) adalah energi listrik yang diubah tiap detik, di lampu menjadi cahaya dan panas. Satu watt sama dengan satu joule per detik. Karena tiap coulomb membawa V joule dan tiap detik ada I coulomb yang lewat, dayanya adalah:',
      ],
      formulas: ['P = V · I', 'P = I² R', 'P = V² / R'],
      steps: [
        { text: 'Contoh: 6 V dan 12 Ω memberi I = 0,5 A. Daya dengan ketiga rumus sama:', formula: 'P = 6 × 0,5 = 3 W,  I² R = 0,5² × 12 = 3 W,  V² / R = 6² / 12 = 3 W' },
        { text: 'Energi yang berubah dalam 60 s:', formula: 'E = P · t = 3 × 60 = 180 J' },
        { text: 'Pada tegangan yang sama, hambatan yang lebih kecil membuat lampu lebih terang. Ganti lampu menjadi 6 Ω di baterai 6 V:', formula: 'I = 6 / 6 = 1 A,  P = 6 × 1 = 6 W (dua kali lebih besar)' },
      ],
    },
    {
      heading: 'Lampu yang lebih terang bukan berarti hambatan lebih besar',
      body: [
        'Kecerahan lampu mengikuti dayanya. Pada satu baterai dengan tegangan tetap, hambatan yang lebih kecil memberi arus dan daya yang lebih besar, jadi lampunya lebih terang. Hubungan "lebih terang berarti hambatan lebih besar" tidak berlaku umum; di tingkat Menengah kamu akan melihat bahwa pada susunan seri benar, tetapi pada susunan paralel justru sebaliknya.',
        'Contoh dua pengaturan yang arusnya sama, 0,5 A: 6 V dengan 12 Ω memberi 3 W, sedangkan 9 V dengan 18 Ω memberi 4,5 W. Arusnya sama, tetapi lampu kedua lebih terang karena tiap muatan membawa energi lebih besar.',
      ],
    },
    {
      heading: 'Arus tidak "habis" di lampu',
      body: [
        'Salah kaprah yang umum: lampu "memakai" arus, sehingga arus yang kembali ke baterai lebih kecil. Padahal arus di kedua sisi lampu sama besar: titik di sebelum dan sesudah lampu bergerak sama cepat. Muatan tidak hilang di lampu.',
        'Yang berkurang di lampu adalah energi tiap muatan. Pada contoh 6 V dan 12 Ω, tiap coulomb meninggalkan baterai dengan 6 J dan melepaskan 6 J itu di lampu sebagai cahaya dan panas, lalu kembali ke baterai untuk diberi energi lagi.',
      ],
      steps: [
        { text: 'Cek dengan hitungan: arus 0,5 A berarti 0,5 C lewat tiap detik, masing-masing membawa 6 J.', formula: '0,5 C/s × 6 J/C = 3 J/s = 3 W,  sama dengan P = V · I' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Titik kuning menunjukkan arah arus konvensional (dari kutub + baterai) dan besar arus secara relatif; titik bukan jumlah elektron. Titik bergerak makin cepat bila arus makin besar, tetapi tidak sebanding: kecepatannya mengikuti akar arus, dengan batas bawah supaya arus yang sangat kecil tetap terlihat dan batas atas supaya arus yang sangat besar tidak terlalu cepat. Karena itu bandingkan arus dari angkanya, bukan hanya dari titik.',
        'Kecerahan lampu sebanding dengan daya sampai 24 W; di atas itu lampu digambar pada kecerahan penuh, dan daya yang sangat kecil digambar sebagai cahaya samar saja, jadi bandingkan dayanya dari angka dalam watt dan persen kecerahan di bawah gambar. Tekan Mulai agar titik bergerak. Semua angka dihitung dari rumus, bukan dari gerakan titik.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal (6 V, 12 Ω). Berapa arus dan dayanya? Cocokkah dengan I = V / R dan P = V · I?',
    'Naikkan tegangan dari 6 V menjadi 12 V dengan hambatan tetap. Arus menjadi berapa kali? Daya menjadi berapa kali, dan mengapa tidak sama?',
    'Gandakan hambatan dari 12 Ω menjadi 24 Ω pada 6 V. Apa yang terjadi pada arus, kecepatan titik, dan kecerahan lampu?',
    'Cari dua pengaturan (V dan R) yang memberi arus sama persis, misalnya 0,5 A. Apa yang berbeda pada daya dan kecerahan lampunya?',
    'Perhatikan titik di kedua sisi lampu. Apakah kecepatannya berbeda? Apa artinya bagi anggapan bahwa arus "habis" di lampu?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/network'),
  sliders: [
    {
      id: 'layout',
      label: 'Susunan resistor',
      kind: 'choice',
      options: [
        { value: 'seri', label: 'Seri' },
        { value: 'paralel', label: 'Paralel' },
        { value: 'campuran', label: 'Campuran (R₁ seri dengan R₂ ∥ R₃)' },
      ],
      default: 'campuran',
    },
    { id: 'voltage', label: 'Tegangan baterai (V)', kind: 'range', unit: 'V', min: 1, max: 24, step: 1, default: 12 },
    { id: 'r1', label: 'Hambatan R₁', kind: 'range', unit: 'Ω', min: 1, max: 100, step: 1, default: 10 },
    { id: 'r2', label: 'Hambatan R₂', kind: 'range', unit: 'Ω', min: 1, max: 100, step: 1, default: 20 },
    { id: 'r3', label: 'Hambatan R₃', kind: 'range', unit: 'Ω', min: 1, max: 100, step: 1, default: 30 },
  ],
  lesson: [
    {
      heading: 'Dua aturan yang menentukan segalanya',
      body: [
        'Pada rangkaian dengan beberapa resistor, hukum Ohm (V = I R) tetap berlaku untuk setiap resistor. Yang menentukan hasil susunan hanyalah dua hal: arus yang sama berlaku bila tidak ada percabangan (seri), dan tegangan yang sama berlaku bila dua ujung resistor tersambung ke titik yang sama (paralel). Pilih susunan di simulasi lalu bandingkan.',
      ],
    },
    {
      heading: 'Susunan seri',
      body: [
        'Pada susunan seri resistor disambung berurutan dalam satu jalur, tanpa percabangan, jadi arus yang sama melewati semua resistor. Tegangan baterai terbagi di antara resistor menurut hambatannya.',
      ],
      formulas: ['I = I₁ = I₂ = I₃', 'V = V₁ + V₂ + V₃'],
      steps: [
        { text: 'Hukum Ohm pada tiap resistor, dengan arus I yang sama:', formula: 'V₁ = I R₁,  V₂ = I R₂,  V₃ = I R₃' },
        { text: 'Jumlahkan tegangannya:', formula: 'V = I R₁ + I R₂ + I R₃ = I (R₁ + R₂ + R₃)' },
        { text: 'Satu resistor pengganti R yang memberi arus sama harus memenuhi V = I R, jadi:', formula: 'R = R₁ + R₂ + R₃' },
        { text: 'Contoh: V = 12 V, R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 30 Ω.', formula: 'R = 10 + 20 + 30 = 60 Ω,  I = 12 / 60 = 0,2 A' },
        { text: 'Tegangan tiap resistor:', formula: 'V₁ = 0,2 × 10 = 2 V,  V₂ = 0,2 × 20 = 4 V,  V₃ = 0,2 × 30 = 6 V  (jumlah 12 V)' },
      ],
    },
    {
      heading: 'Susunan paralel',
      body: [
        'Pada susunan paralel tiap resistor disambung langsung ke dua titik yang sama (kutub baterai). Karena itu setiap resistor mendapat tegangan baterai penuh, dan arus total terbagi ke cabang-cabangnya.',
      ],
      formulas: ['V = V₁ = V₂ = V₃', 'I = I₁ + I₂ + I₃'],
      steps: [
        { text: 'Hukum Ohm pada tiap cabang, dengan tegangan V yang sama:', formula: 'I₁ = V / R₁,  I₂ = V / R₂,  I₃ = V / R₃' },
        { text: 'Jumlahkan arusnya:', formula: 'I = V (1 / R₁ + 1 / R₂ + 1 / R₃)' },
        { text: 'Bandingkan dengan I = V / R untuk resistor pengganti R:', formula: '1 / R = 1 / R₁ + 1 / R₂ + 1 / R₃' },
        { text: 'Contoh: V = 12 V, R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 30 Ω.', formula: '1 / R = 0,1 + 0,05 + 0,0333 = 0,1833 Ω⁻¹,  R = 5,45 Ω' },
        { text: 'Arus tiap cabang:', formula: 'I₁ = 12 / 10 = 1,2 A,  I₂ = 12 / 20 = 0,6 A,  I₃ = 12 / 30 = 0,4 A' },
        { text: 'Jumlahnya sama dengan arus total dari rumus hambatan pengganti:', formula: 'I = 1,2 + 0,6 + 0,4 = 2,2 A = 12 / 5,45' },
      ],
    },
    {
      heading: 'Paralel tidak menambah hambatan',
      body: [
        'Hambatan total paralel selalu lebih kecil dari hambatan terkecil di antara resistor (di contoh: 5,45 Ω, lebih kecil dari 10 Ω). Masuk akal: setiap resistor yang ditambahkan menyediakan jalur baru bagi arus, jadi arus total naik dan hambatan totalnya turun, bukan naik. Tiga resistor 10 Ω yang diparalel menghasilkan 10 / 3 = 3,33 Ω.',
        'Untuk tepat dua resistor ada jalan pintas R = R₁ R₂ / (R₁ + R₂), tetapi rumus itu tidak berlaku untuk tiga resistor atau lebih.',
      ],
      formulas: ['R = R₁ R₂ / (R₁ + R₂)  (hanya untuk dua resistor)'],
    },
    {
      heading: 'Susunan campuran',
      body: [
        'Di simulasi, R₁ seri dengan pasangan paralel R₂ dan R₃. Selesaikan dari bagian dalam ke luar: sederhanakan yang paralel dulu, lalu jumlahkan dengan yang seri, kemudian kembali dari arus total ke tegangan dan arus tiap resistor.',
      ],
      formulas: ['R = R₁ + R₂ R₃ / (R₂ + R₃)'],
      steps: [
        { text: 'Pasangan paralel (V = 12 V, R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 30 Ω):', formula: 'R₂₃ = 20 × 30 / (20 + 30) = 12 Ω' },
        { text: 'Seri dengan R₁:', formula: 'R = 10 + 12 = 22 Ω' },
        { text: 'Arus total, yang juga seluruhnya melewati R₁:', formula: 'I = 12 / 22 = 0,545 A' },
        { text: 'Tegangan di R₁ dan sisanya untuk pasangan paralel:', formula: 'V₁ = 0,545 × 10 = 5,45 V,  V₂ = V₃ = 12 − 5,45 = 6,55 V  (juga 0,545 × 12 = 6,55 V)' },
        { text: 'Arus terbagi ke dua cabang paralel:', formula: 'I₂ = 6,55 / 20 = 0,327 A,  I₃ = 6,55 / 30 = 0,218 A,  I₂ + I₃ = 0,545 A = I' },
      ],
    },
    {
      heading: 'Daya dan kekekalan energi',
      body: [
        'Tiap resistor mengubah energi listrik menjadi panas dengan daya P = V I = I² R = V² / R. Jumlah daya semua resistor sama dengan daya yang diberikan baterai, V I. Energi tidak hilang dan tidak muncul begitu saja.',
      ],
      formulas: ['P total = P₁ + P₂ + P₃ = V · I'],
      steps: [
        { text: 'Seri (contoh di atas, I = 0,2 A):', formula: 'P₁ = 0,2² × 10 = 0,4 W,  P₂ = 0,8 W,  P₃ = 1,2 W;  jumlah 2,4 W = 12 × 0,2' },
        { text: 'Paralel (contoh di atas, V = 12 V):', formula: 'P₁ = 12² / 10 = 14,4 W,  P₂ = 7,2 W,  P₃ = 4,8 W;  jumlah 26,4 W = 12 × 2,2' },
        { text: 'Pada seri, resistor dengan hambatan terbesar (30 Ω) menyerap daya terbesar (1,2 W). Pada paralel, resistor dengan hambatan terkecil (10 Ω) menyerap daya terbesar (14,4 W). Jadi "lebih terang berarti hambatan lebih besar" hanya benar pada susunan seri.' },
      ],
    },
    {
      heading: 'Kesalahan yang sering terjadi',
      body: [
        'Pada susunan seri, tiap resistor TIDAK mendapat tegangan baterai penuh. Tegangannya terbagi (2 V + 4 V + 6 V = 12 V pada contoh). Yang sama pada seri adalah arusnya.',
        'Pada susunan paralel, tiap resistor TIDAK mendapat arus yang sama. Yang sama adalah tegangannya (12 V untuk semua cabang pada contoh); arusnya terbagi menurut hambatan, makin kecil hambatan makin besar arusnya.',
        'Resistor paralel tidak menambah hambatan total, melainkan menurunkannya.',
        'Arus tidak "habis" di resistor. Di titik percabangan arus terbagi, tetapi jumlahnya tetap: pada rangkaian campuran, 0,327 A + 0,218 A = 0,545 A, sama dengan arus yang masuk ke percabangan dan yang kembali ke baterai. Yang berkurang sepanjang rangkaian adalah energi tiap muatan, yaitu tegangan.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Pilih susunan, lalu atur tegangan dan hambatan. Tiap resistor diberi label hambatan, tegangan, dan arusnya; di bawah gambar ada hambatan, arus, dan daya total. Titik kuning menunjukkan arah arus dari kutub + dan arus relatif di tiap kabel: di kabel utama kecepatannya sesuai arus total, di tiap cabang sesuai arus cabang itu. Titik makin cepat bila arus makin besar (kecepatannya mengikuti akar arus, dengan batas bawah dan atas supaya tetap terlihat dan tidak terlalu cepat), jadi bandingkan arus dari angkanya.',
        'Baterai dan kabel dianggap ideal, dan hambatan dianggap tetap. Pada hambatan sangat kecil di susunan paralel, arus total bisa sangat besar; itu hanya hasil hitungan model ideal.',
      ],
    },
  ],
  tryThis: [
    'Pilih Seri dengan pengaturan awal (12 V; 10, 20, 30 Ω). Berapa arus di tiap resistor? Berapa jumlah V₁ + V₂ + V₃?',
    'Pilih Paralel dengan pengaturan yang sama. Bandingkan hambatan total dengan hambatan terkecil. Mengapa hasilnya lebih kecil?',
    'Pada Paralel, turunkan R₁ menjadi 1 Ω. Bagaimana hambatan total dan arus total berubah? Resistor mana yang dayanya terbesar sekarang?',
    'Pilih Campuran lalu gandakan R₁ (10 Ω menjadi 20 Ω). Bagaimana V₁, V₂, dan V₃ berubah, dan mengapa V₂ dan V₃ turun?',
    'Pada Campuran, atur R₂ = R₃. Apa yang terjadi pada I₂ dan I₃? Mengapa? Berapa hambatan pasangan paralel itu terhadap R₂?',
    'Di setiap susunan, periksa apakah P₁ + P₂ + P₃ sama dengan daya total.',
    'Resistor mana yang dayanya paling besar di Seri, dan mana di Paralel? Apakah hambatan terbesar selalu menyerap daya terbesar?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/kirchhoff'),
  sliders: [
    { id: 'e1', label: 'Tegangan baterai 1 (E₁)', kind: 'range', unit: 'V', min: -12, max: 12, step: 1, default: 12 },
    { id: 'e2', label: 'Tegangan baterai 2 (E₂)', kind: 'range', unit: 'V', min: -12, max: 12, step: 1, default: 6 },
    { id: 'r1', label: 'Hambatan R₁', kind: 'range', unit: 'Ω', min: 1, max: 20, step: 1, default: 2 },
    { id: 'r2', label: 'Hambatan R₂', kind: 'range', unit: 'Ω', min: 1, max: 20, step: 1, default: 3 },
    { id: 'r3', label: 'Hambatan R₃ (tengah)', kind: 'range', unit: 'Ω', min: 1, max: 50, step: 1, default: 6 },
  ],
  lesson: [
    {
      heading: 'Mengapa perlu hukum Kirchhoff?',
      body: [
        'Bila ada dua baterai di cabang yang berbeda, rangkaian tidak bisa langsung disederhanakan dengan aturan seri dan paralel saja. Untuk rangkaian seperti ini dipakai dua hukum Kirchhoff. Keduanya hanyalah kekekalan muatan dan kekekalan energi yang ditulis untuk rangkaian.',
        'Istilah yang dipakai: titik cabang adalah tempat tiga kabel atau lebih bertemu (A dan B di gambar), cabang adalah jalur di antara dua titik cabang (tiga cabang: kiri, tengah, kanan), dan simpal adalah jalur tertutup di dalam rangkaian.',
      ],
    },
    {
      heading: 'Hukum Kirchhoff I (titik cabang)',
      body: [
        'Jumlah arus yang masuk ke suatu titik cabang sama dengan jumlah arus yang keluar. Muatan tidak menumpuk dan tidak hilang di titik itu.',
        'Pada gambar, panah acuan I₁ dan I₂ menuju titik A, dan I₃ meninggalkan A lewat R₃.',
      ],
      formulas: ['Σ I masuk = Σ I keluar', 'I₁ + I₂ = I₃'],
    },
    {
      heading: 'Hukum Kirchhoff II (simpal)',
      body: [
        'Bila kita berkeliling satu simpal tertutup dan menjumlahkan semua kenaikan dan penurunan tegangan, hasilnya nol. Ini kekekalan energi: muatan yang kembali ke titik awal punya energi yang sama seperti semula.',
      ],
      formulas: ['Σ ΔV = 0  (sekeliling simpal tertutup)'],
      steps: [
        { text: 'Pilih arah berkeliling simpal dan arah acuan arus di tiap cabang (di gambar: panah kosong).' },
        { text: 'Melewati baterai dari kutub − ke kutub +, tegangan naik: tulis +E. Dari kutub + ke kutub −, turun: tulis −E.' },
        { text: 'Melewati resistor searah dengan arah acuan arusnya, tegangan turun: tulis −I R. Berlawanan dengan arah acuan, naik: tulis +I R.' },
        { text: 'Jumlahkan semuanya sama dengan nol. Simpal kiri (berkeliling ke atas lewat baterai 1 dan R₁, lalu ke bawah lewat R₃) dan simpal kanan:', formula: 'E₁ − I₁ R₁ − I₃ R₃ = 0,   E₂ − I₂ R₂ − I₃ R₃ = 0' },
      ],
    },
    {
      heading: 'Menyelesaikan dengan tangan',
      body: ['Pakai pengaturan awal: E₁ = 12 V, E₂ = 6 V, R₁ = 2 Ω, R₂ = 3 Ω, R₃ = 6 Ω. Ada tiga yang dicari (I₁, I₂, I₃) dan tiga persamaan (satu titik cabang, dua simpal).'],
      steps: [
        { text: 'Masukkan I₃ = I₁ + I₂ ke kedua persamaan simpal. Simpal kiri:', formula: '12 − 2 I₁ − 6 (I₁ + I₂) = 0  →  8 I₁ + 6 I₂ = 12' },
        { text: 'Simpal kanan:', formula: '6 − 3 I₂ − 6 (I₁ + I₂) = 0  →  6 I₁ + 9 I₂ = 6' },
        { text: 'Kalikan persamaan pertama dengan 3 dan yang kedua dengan 2, lalu kurangkan:', formula: '24 I₁ + 18 I₂ = 36  dan  12 I₁ + 18 I₂ = 12,  sehingga 12 I₁ = 24 dan I₁ = 2 A' },
        { text: 'Masukkan ke persamaan kedua:', formula: '6 (2) + 9 I₂ = 6  →  I₂ = −6 / 9 = −0,667 A' },
        { text: 'Dari hukum titik cabang, lalu tegangan titik A terhadap B:', formula: 'I₃ = 2 + (−0,667) = 1,333 A,  V<sub>A</sub> = I₃ R₃ = 1,333 × 6 = 8 V' },
      ],
    },
    {
      heading: 'Cara cepat: tegangan titik cabang',
      body: [
        'Bila yang dicari semua arus, ada jalan pintas. Misalkan tegangan titik A terhadap B adalah V_A. Tiap cabang baterai punya arus I = (E − V_A) / R, dan arus lewat R₃ adalah V_A / R₃. Masukkan ke hukum titik cabang, lalu selesaikan untuk V_A:',
      ],
      formulas: ['(E₁ − V<sub>A</sub>) / R₁ + (E₂ − V<sub>A</sub>) / R₂ = V<sub>A</sub> / R₃', 'V<sub>A</sub> = (E₁/R₁ + E₂/R₂) / (1/R₁ + 1/R₂ + 1/R₃)'],
      steps: [
        { text: 'Data awal:', formula: 'V<sub>A</sub> = (12/2 + 6/3) / (1/2 + 1/3 + 1/6) = (6 + 2) / 1 = 8 V' },
        { text: 'Lalu tiap arus:', formula: 'I₁ = (12 − 8) / 2 = 2 A,  I₂ = (6 − 8) / 3 = −0,667 A,  I₃ = 8 / 6 = 1,333 A' },
      ],
    },
    {
      heading: 'Arus negatif bukan kesalahan',
      body: [
        'I₂ = −0,667 A. Tanda minus hanya berarti arus sebenarnya di cabang 2 mengalir ke bawah, berlawanan dengan panah acuan yang kita pilih (ke atas). Di simulasi, panah penuh dan titik arus di cabang itu mengarah ke bawah, sedangkan panah kosong tetap menunjukkan acuan.',
        'Bila panah acuan I₂ dibalik (ke bawah), hasilnya menjadi +0,667 A dan semua hitungan tetap benar. Fisikanya tidak berubah; hanya arah acuannya yang berbeda. Jadi arus negatif jangan dianggap salah hitung. Kesalahan yang sebenarnya adalah bila persamaan ditulis tidak sesuai dengan arah acuan yang dipilih.',
        'Di pengaturan ini V_A = 8 V lebih tinggi daripada E₂ = 6 V, sehingga arus masuk lewat kutub + baterai 2. Baterai 2 sedang diisi: P₂ = E₂ I₂ = 6 × (−0,667) = −4 W. Daya negatif berarti baterai menerima energi, bukan memberi.',
      ],
    },
    {
      heading: 'Keseimbangan energi',
      body: ['Daya yang diberikan baterai sama dengan daya panas di semua resistor.'],
      steps: [
        { text: 'Daya baterai (E I), dengan baterai 2 yang sedang diisi bernilai negatif:', formula: 'P₁ = 12 × 2 = 24 W,  P₂ = 6 × (−0,667) = −4 W,  jumlah 20 W' },
        { text: 'Daya panas di resistor (I² R):', formula: 'I₁² R₁ = 4 × 2 = 8 W,  I₂² R₂ = 0,444 × 3 = 1,333 W,  I₃² R₃ = 1,778 × 6 = 10,667 W,  jumlah 20 W' },
      ],
    },
    {
      heading: 'Kasus khusus untuk dicoba',
      body: [
        'E₂ = 0 V (dengan data lain tetap): baterai 2 tidak memberi energi, tetapi cabangnya tetap menghantarkan arus lewat R₂, seperti kabel berhambatan. Hasilnya V_A = 6 V, I₁ = 3 A, I₂ = −2 A (mengalir ke bawah), I₃ = 1 A. Daya baterai 1 = 36 W dan baterai 2 = 0 W; panasnya 3² × 2 + 2² × 3 + 1² × 6 = 18 + 12 + 6 = 36 W.',
        'E₂ negatif (misalnya E₁ = 12 V dan E₂ = −12 V): polaritas baterai 2 terbalik, kutub + di bawah. Kedua baterai kini mendorong arus searah di sekeliling simpal luar. Hasilnya I₁ = 5 A, I₂ = −4,667 A, I₃ = 0,333 A, V_A = 2 V, dan kedua baterai memberi daya (60 W dan 56 W; jumlah 116 W sama dengan panas di resistor).',
        'E₁ = E₂ = 0: tidak ada sumber, jadi semua arus nol dan titik arus tidak bergerak.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Panah kosong adalah arah acuan, panah penuh dan titik kuning adalah arah arus yang sebenarnya, jadi bila arus negatif keduanya berbalik arah dari acuan. Titik makin cepat bila arus makin besar (kecepatannya mengikuti akar arus, dengan batas bawah dan atas), jadi bandingkan arus dari angkanya. Baterai dengan E negatif digambar dengan polaritas terbalik, dan baterai 0 V digambar pudar.',
        'Persamaan Kirchhoff di bawah gambar memakai angka dari pengaturanmu; sisi kirinya harus 0 (bisa selisih pembulatan sangat kecil). Baterai dianggap ideal; R₁ dan R₂ boleh dipandang sebagai hambatan dalam baterai atau resistor tambahan.',
      ],
    },
  ],
  tryThis: [
    'Mulai dengan pengaturan awal. Cocokkan I₁, I₂, I₃, dan V_A dengan hitungan tangan di atas. Apakah I₁ + I₂ = I₃?',
    'I₂ bertanda negatif pada pengaturan awal. Ke mana panah penuh dan titik di cabang 2 mengarah? Baterai mana yang sedang diisi, dan bagaimana tandanya terlihat pada dayanya?',
    'Naikkan E₂ perlahan dari 6 V. Pada E₂ berapa I₂ menjadi nol? (Petunjuk: bila I₂ = 0, cabang 2 seolah terputus, jadi V_A = E₁ R₃ / (R₁ + R₃); E₂ harus sama dengan nilai itu.) Setelah itu apa yang terjadi pada tanda I₂?',
    'Atur E₂ = 0 V. Mengapa masih ada arus di cabang 2 padahal baterainya 0 V?',
    'Atur E₂ menjadi −12 V. Perhatikan polaritas baterai 2 pada gambar dan tanda I₂. Berapa daya kedua baterai, dan apakah jumlahnya sama dengan daya panas?',
    'Atur E₁ = E₂ dan R₁ = R₂. Apa yang kamu lihat pada I₁ dan I₂? Mengapa?',
    'Hitung dulu dengan tangan untuk E₁ = 6 V, E₂ = 12 V, R₁ = 2 Ω, R₂ = 3 Ω, R₃ = 6 Ω, lalu cocokkan dengan simulasi.',
  ],
};

const manifest: ModuleManifest = {
  id: 'circuits',
  title: 'Rangkaian Listrik DC',
  summary: 'Lihat arus mengalir di rangkaian: hukum Ohm pada satu lampu, resistor seri dan paralel, sampai hukum Kirchhoff pada dua baterai.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
