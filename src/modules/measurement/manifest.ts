import { formatNumber } from '@/core/format';
import { INSTRUMENTS } from '@/core/physics/measurement';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Measurement, vectors and uncertainty module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level
// until a physics reviewer has checked the physics and the wording. Numbers in the lessons come from
// core/physics/measurement.ts through the scenes' compute functions (vector, uncertainty and propagation). All levels are
// static scenes. The simulated readings use a fixed scatter of 0.3 mm and a seed fixed by the true length.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'angleB',
  scene: () => import('./scenes/vector'),
  sliders: [
    { id: 'a', label: 'Besar A', kind: 'range', unit: 'N', min: 1, max: 10, step: 1, default: 3 },
    { id: 'angleA', label: 'Arah A (θA)', kind: 'range', unit: '°', min: 0, max: 345, step: 15, default: 0 },
    { id: 'b', label: 'Besar B', kind: 'range', unit: 'N', min: 1, max: 10, step: 1, default: 4 },
    { id: 'angleB', label: 'Arah B (θB)', kind: 'range', unit: '°', min: 0, max: 345, step: 15, default: 90 },
  ],
  lesson: [
    {
      heading: 'Besaran skalar dan besaran vektor',
      body: [
        'Sebagian besaran cukup ditulis dengan satu angka dan satuannya, misalnya massa 2 kg atau suhu 30 °C. Besaran seperti ini disebut skalar.',
        'Besaran lain baru lengkap bila arahnya juga disebut: gaya, perpindahan, dan kecepatan. Besaran ini disebut vektor. Gaya 4 N ke kanan dan gaya 4 N ke atas sama besar, tetapi pengaruhnya berbeda.',
        'Di simulasi ini A dan B adalah dua gaya, dalam newton (N), yang bekerja pada titik yang sama. Arah diukur sebagai sudut θ berlawanan arah jarum jam dari sumbu x positif: 0° ke kanan, 90° ke atas, 180° ke kiri, 270° ke bawah.',
      ],
    },
    {
      heading: 'Menjumlahkan dengan gambar',
      body: [
        'Ada dua cara menggambar jumlah dua vektor yang hasilnya sama. Cara ujung-ke-pangkal: geser B (tanpa memutarnya) sehingga pangkalnya di ujung A; resultan R ditarik dari pangkal A ke ujung B. Cara jajaran genjang: gambar A dan B dari titik yang sama, lengkapi jajaran genjangnya, dan R adalah diagonal dari titik itu.',
        'Di layar, garis jingga putus-putus adalah B yang digeser ke ujung A, jadi cara jajaran genjang dan cara ujung-ke-pangkal terlihat sekaligus. Garis hijau putus-putus adalah proyeksi R pada sumbu x dan y (komponennya).',
      ],
    },
    {
      heading: 'Menguraikan vektor menjadi komponen',
      body: [
        'Setiap vektor bisa diuraikan menjadi komponen x (ke kanan atau kiri) dan komponen y (ke atas atau bawah). Komponen bisa negatif: komponen x negatif berarti ke kiri, komponen y negatif berarti ke bawah.',
      ],
      formulas: ['A<sub>x</sub> = A cos θ<sub>A</sub>', 'A<sub>y</sub> = A sin θ<sub>A</sub>'],
    },
    {
      heading: 'Menjumlahkan dengan komponen',
      body: [
        'Komponen x dijumlahkan dengan komponen x, komponen y dengan komponen y. Besar resultan didapat dari teorema Pythagoras, dan arahnya dari perbandingan komponen. Hati-hati dengan arah: tan θ = Ry / Rx memberi dua sudut yang berselisih 180°, jadi lihat tanda Rx dan Ry untuk menentukan kuadrannya.',
      ],
      formulas: [
        'R<sub>x</sub> = A<sub>x</sub> + B<sub>x</sub>, R<sub>y</sub> = A<sub>y</sub> + B<sub>y</sub>',
        '|R| = √(R<sub>x</sub>² + R<sub>y</sub>²)',
        'tan θ = R<sub>y</sub> / R<sub>x</sub>',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: A = 3 N pada 0° dan B = 4 N pada 90°.'],
      steps: [
        { text: 'Komponen A dan B:', formula: 'A<sub>x</sub> = 3,00 N, A<sub>y</sub> = 0,00 N; B<sub>x</sub> = 0,00 N, B<sub>y</sub> = 4,00 N' },
        { text: 'Komponen resultan:', formula: 'R<sub>x</sub> = 3,00 N, R<sub>y</sub> = 4,00 N' },
        { text: 'Besar dan arah:', formula: '|R| = √(3,00² + 4,00²) = 5,00 N, θ = arctan (4,00 / 3,00) = 53,1°' },
        { text: 'Jumlah besarnya |A| + |B| = 7 N, tetapi resultannya hanya 5,00 N. Besar resultan sama dengan |A| + |B| hanya bila A dan B searah, misalnya A = B = 10 N pada 0° memberi 20,00 N.' },
      ],
    },
    {
      heading: 'Arah bukan rata-rata sudut',
      steps: [
        { text: 'Ambil A = 3 N pada 30° dan B = 4 N pada 120°:', formula: 'A<sub>x</sub> = 2,60 N, A<sub>y</sub> = 1,50 N; B<sub>x</sub> = −2,00 N, B<sub>y</sub> = 3,46 N' },
        { text: 'Jumlahkan komponennya:', formula: 'R<sub>x</sub> = 0,60 N, R<sub>y</sub> = 4,96 N, |R| = 5,00 N, θ = 83,1°' },
        { text: 'Rata-rata kedua sudut adalah 75°, bukan 83,1°. Resultan condong ke vektor yang lebih besar, jadi arahnya harus dihitung dari komponen.' },
        { text: 'Contoh kuadran: A = 8 N pada 120° dan B = 6 N pada 240° memberi Rx = −7,00 N dan Ry = 1,73 N. Kalkulator memberi arctan (1,73 / −7,00) = −13,9°, tetapi Rx negatif dan Ry positif berarti R di kuadran kedua, jadi θ = 180° − 13,9° = 166,1°, dengan |R| = 7,21 N.' },
      ],
    },
    {
      heading: 'Kasus istimewa',
      body: [
        'A = 5 N pada 0° dan B = 5 N pada 180° saling meniadakan: resultannya nol, dan vektor nol tidak punya arah, jadi layar menulis "tidak terdefinisi".',
        'Dua vektor sama besar 4 N yang membentuk sudut 120° (misalnya pada 0° dan 120°) memberi resultan 4,00 N pada 60°: sama besar dengan masing-masing vektor.',
      ],
    },
  ],
  tryThis: [
    'Atur A = 6 N pada 0° dan B = 8 N pada 60°. Berapa Rx, Ry, dan |R|? (Jawaban layar: 10,00 N; 6,93 N; 12,17 N.)',
    'Cari dua arah untuk A = 5 N dan B = 5 N yang membuat resultan nol. Apa yang ditulis layar untuk arahnya?',
    'Dengan A = 3 N dan B = 4 N, berapa |R| terbesar dan terkecil yang bisa kamu dapat? Pada sudut antara berapa?',
    'Atur A = 4 N pada 0° dan B = 4 N pada 120°. Bandingkan |R| dengan |A| dan |B|.',
    'Atur A = 8 N pada 120° dan B = 6 N pada 240°. Di kuadran mana R berada, dan berapa θ di layar?',
    'Tukar A dan B (besar dan arahnya). Apakah R berubah? Apa artinya tentang urutan penjumlahan vektor?',
  ],
};

const instrumentChoice: LevelConfig['sliders'][number] = {
  id: 'instrument',
  label: 'Alat ukur',
  kind: 'choice',
  options: INSTRUMENTS.map((t) => ({ value: t.id, label: `${t.name} (skala terkecil ${formatNumber(t.resolution, 2)} mm)` })),
  default: 'caliper',
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/uncertainty'),
  sliders: [
    instrumentChoice,
    { id: 'length', label: 'Panjang sebenarnya (simulasi)', kind: 'range', unit: 'mm', min: 10, max: 50, step: 0.5, default: 25.5 },
    {
      id: 'count',
      label: 'Jumlah pengukuran (n)',
      kind: 'choice',
      options: ['1', '3', '5', '10', '20'].map((v) => ({ value: v, label: v })),
      default: '10',
    },
  ],
  lesson: [
    {
      heading: 'Tidak ada pengukuran yang sempurna',
      body: [
        'Setiap kali mengukur, kita membandingkan benda dengan skala alat. Dua hal membatasi hasilnya. Pertama, skala alat punya garis terkecil, jadi pembacaan harus dibulatkan. Kedua, pengukuran berulang tidak pernah persis sama: posisi alat, cara membaca, dan benda itu sendiri sedikit berubah. Karena itu hasil pengukuran selalu ditulis bersama ketidakpastiannya: x = x̄ ± u.',
        'Di simulasi ini kamu tahu panjang sebenarnya, sesuatu yang dalam pengukuran nyata tidak pernah diketahui. Tiap pembacaan adalah panjang sebenarnya ditambah hamburan acak sekitar 0,3 mm, lalu dibulatkan ke skala terkecil alat. Hamburan dibuat oleh generator acak dengan benih tetap, jadi pengaturan yang sama selalu memberi pembacaan yang sama, dan menaikkan n menambah pembacaan baru tanpa mengubah yang lama.',
      ],
    },
    {
      heading: 'Tiga alat ukur panjang',
      body: [
        'Mistar biasa punya skala terkecil 1 mm, jangka sorong (dengan nonius) 0,1 mm, dan mikrometer sekrup 0,01 mm. Angka ini nilai khas yang dibulatkan; ada jangka sorong dan mikrometer dengan skala lain.',
        'Untuk satu kali pembacaan, ketidakpastian skala biasanya diambil setengah skala terkecil: 0,5 mm untuk mistar, 0,05 mm untuk jangka sorong, 0,005 mm untuk mikrometer.',
      ],
      formulas: ['u<sub>skala</sub> = ½ × skala terkecil'],
    },
    {
      heading: 'Rata-rata dan simpangan baku',
      body: [
        'Dari n pembacaan, nilai terbaik adalah rata-ratanya. Seberapa jauh pembacaan tersebar diukur dengan simpangan baku sampel s; penyebutnya n − 1, bukan n, karena rata-rata dihitung dari data yang sama. Dengan satu pembacaan s tidak bisa dihitung.',
        'Rata-rata lebih dapat dipercaya daripada satu pembacaan. Ketidakpastian rata-rata karena hamburan acak adalah galat baku s/√n: empat kali lebih banyak pengukuran membuatnya kira-kira setengah.',
      ],
      formulas: ['x̄ = Σx / n', 's = √[Σ(x − x̄)² / (n − 1)]', 'galat baku = s / √n'],
    },
    {
      heading: 'Menggabungkan kedua ketidakpastian',
      body: [
        'Pengukuran berulang mengecilkan galat acak, tetapi tidak mengecilkan ketidakpastian skala: membaca mistar seribu kali tetap tidak memberi ketelitian 0,01 mm. Simulasi ini menggabungkan keduanya secara kuadratur (cara yang dibahas di tingkat Lanjut). Buku yang berbeda kadang memakai aturan lain, misalnya hanya s/√n untuk pengukuran berulang.',
        'Ketidakpastian hasil ditulis dua angka penting, dan rata-rata dibulatkan ke tempat desimal yang sama.',
      ],
      formulas: ['u = √[(s/√n)² + u<sub>skala</sub>²]'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: jangka sorong, panjang sebenarnya 25,5 mm, n = 10.'],
      steps: [
        { text: 'Sepuluh pembacaan (mm): 26,3; 25,8; 24,9; 25,9; 25,6; 25,6; 25,5; 25,3; 25,8; 25,4. Jumlahnya 256,1 mm.', formula: 'x̄ = 256,1 / 10 = 25,610 mm' },
        { text: 'Simpangan baku sampel dan galat baku:', formula: 's = 0,378 mm, s/√n = 0,378 / √10 = 0,120 mm' },
        { text: 'Ketidakpastian skala dan gabungannya:', formula: 'u<sub>skala</sub> = 0,05 mm, u = √(0,120² + 0,05²) = 0,130 mm' },
        { text: 'Hasilnya ditulis:', formula: 'x = (25,61 ± 0,13) mm' },
        { text: 'Nilai sebenarnya 25,5 mm berada di dalam rentang 25,48 sampai 25,74 mm. Dengan n = 20, hasilnya (25,480 ± 0,097) mm; dengan n = 1, hanya satu pembacaan 26,3 mm dengan u = 0,05 mm, dan nilai sebenarnya berada di luar rentangnya.' },
      ],
    },
    {
      heading: 'Teliti tidak sama dengan tepat',
      body: [
        'Skala yang lebih halus berarti resolusi lebih tinggi. Presisi (keterulangan) ditentukan hamburan pembacaan, yang di simulasi ini dibuat sama, 0,3 mm, untuk ketiga alat; ketepatan (akurasi) ditentukan galat sistematis seperti galat nol alat, yang tidak disimulasikan. Pada alat nyata hamburan mikrometer biasanya jauh lebih kecil. Pada panjang 25,5 mm dan n = 10, mikrometer memberi (25,61 ± 0,12) mm dan jangka sorong (25,61 ± 0,13) mm: hampir sama, karena hamburan 0,3 mm jauh lebih besar daripada skala keduanya. Mistar memberi (25,60 ± 0,53) mm karena skalanya yang kasar mendominasi.',
        'Pada panjang 10,0 mm dengan mistar dan n = 10, semua pembacaan 10 mm: hamburannya lebih kecil daripada skala, s = 0, dan u = 0,50 mm sepenuhnya dari skala.',
        'Rentang x̄ ± u tidak menjamin memuat nilai sebenarnya. Untuk hamburan acak yang mendekati sebaran normal, rentang selebar satu ketidakpastian baku memuatnya kira-kira dua dari tiga kali, asalkan ketidakpastian itu didominasi s/√n; setengah skala terkecil hanyalah kesepakatan umum di sekolah, bukan ketidakpastian baku. Rata-rata dari sedikit pengukuran pun bisa meleset cukup jauh; layar menunjukkan selisihnya.',
      ],
    },
  ],
  tryThis: [
    'Dengan jangka sorong dan panjang 25,5 mm, ubah n dari 1 ke 20. Catat s/√n dan u. Mana yang terus mengecil, dan ke nilai berapa u mendekat?',
    'Pilih mistar dan n = 20 pada panjang 25,5 mm. Mengapa u hampir tidak berubah dibanding n = 10? (Jawaban layar: 0,526 mm dan 0,512 mm.)',
    'Pilih mistar dan panjang 10,0 mm. Mengapa semua pembacaan sama, dan berapa u?',
    'Bandingkan jangka sorong dan mikrometer pada n = 10. Mengapa hasilnya hampir sama padahal skala mikrometer sepuluh kali lebih halus?',
    'Cari pengaturan di mana nilai sebenarnya berada di luar rentang x̄ ± u. Apakah itu berarti pengukurannya salah?',
    'Dengan jangka sorong dan n = 1 pada 25,5 mm, berapa u? Mengapa angka sekecil itu menyesatkan?',
  ],
};

const operationChoice: LevelConfig['sliders'][number] = {
  id: 'operation',
  label: 'Operasi',
  kind: 'choice',
  options: [
    { value: 'sum', label: 'Jumlah (p + l)' },
    { value: 'product', label: 'Hasil kali (p × l)' },
    { value: 'square', label: 'Kuadrat (p²)' },
  ],
  default: 'product',
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'dp',
  scene: () => import('./scenes/propagation'),
  sliders: [
    operationChoice,
    { id: 'p', label: 'Panjang p', kind: 'range', unit: 'mm', min: 10, max: 100, step: 5, default: 50 },
    { id: 'dp', label: 'Ketidakpastian Δp', kind: 'range', unit: 'mm', min: 0.1, max: 2, step: 0.1, default: 0.5 },
    { id: 'l', label: 'Lebar l', kind: 'range', unit: 'mm', min: 10, max: 100, step: 5, default: 30 },
    { id: 'dl', label: 'Ketidakpastian Δl', kind: 'range', unit: 'mm', min: 0.1, max: 2, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Ketidakpastian ikut terbawa ke hasil hitungan',
      body: [
        'Panjang p dan lebar l sebuah persegi panjang diukur, masing-masing dengan ketidakpastian Δp dan Δl. Keliling, luas, atau besaran lain yang dihitung dari keduanya juga tidak pasti. Rambat ketidakpastian menjawab: seberapa besar?',
        'Ketidakpastian mutlak punya satuan (misalnya 0,5 mm). Ketidakpastian relatif adalah ketidakpastian mutlak dibagi nilainya, tanpa satuan, sering ditulis dalam persen: 0,5 mm dari 50 mm adalah 1 %.',
      ],
    },
    {
      heading: 'Dua cara menggabungkan',
      body: [
        'Cara kasus terburuk menganggap kedua galat sama-sama mendorong hasil ke arah yang sama, jadi ketidakpastiannya dijumlahkan langsung. Hasilnya batas atas yang aman.',
        'Cara kuadratur menganggap galat p dan l bebas dan acak: kadang searah, kadang saling mengurangi. Ketidakpastiannya digabung seperti sisi miring segitiga siku-siku, jadi hasilnya lebih kecil daripada kasus terburuk, tetapi tidak lebih kecil daripada ketidakpastian terbesar di antara keduanya.',
      ],
    },
    {
      heading: 'Penjumlahan dan pengurangan',
      body: ['Untuk S = p + l (dan juga p − l), ketidakpastian mutlak yang digabung:'],
      formulas: ['ΔS<sub>terburuk</sub> = Δp + Δl', 'ΔS<sub>kuadratur</sub> = √(Δp² + Δl²)'],
      steps: [
        { text: 'Dengan p = 50 ± 0,5 mm dan l = 30 ± 0,5 mm:', formula: 'S = 80 mm, ΔS<sub>terburuk</sub> = 1,00 mm, ΔS<sub>kuadratur</sub> = 0,71 mm' },
        { text: 'Hasilnya ditulis (80,0 ± 1,0) mm menurut kasus terburuk atau (80,00 ± 0,71) mm menurut kuadratur.' },
      ],
    },
    {
      heading: 'Perkalian dan pembagian',
      body: [
        'Untuk A = p × l (dan juga p / l), yang digabung adalah ketidakpastian relatif, bukan mutlak. Menjumlahkan 0,5 mm dan 0,5 mm untuk luas dalam mm² bahkan satuannya tidak cocok.',
      ],
      formulas: [
        'ΔA/A<sub>terburuk</sub> = Δp/p + Δl/l',
        'ΔA/A<sub>kuadratur</sub> = √[(Δp/p)² + (Δl/l)²]',
      ],
      steps: [
        { text: 'Pengaturan awal, p = 50 ± 0,5 mm dan l = 30 ± 0,5 mm:', formula: 'A = 1.500 mm², Δp/p = 1,00 %, Δl/l = 1,67 %' },
        { text: 'Kasus terburuk:', formula: 'ΔA/A = 1,00 % + 1,67 % = 2,67 %, ΔA = 2,67 % × 1.500 = 40,0 mm² (dari Δl/l = 1,667 % tanpa pembulatan)' },
        { text: 'Kuadratur:', formula: 'ΔA/A = √(1,00² + 1,67²) % = 1,94 %, ΔA = 29,2 mm²' },
        { text: 'Hasilnya (1.500 ± 40) mm² atau (1.500 ± 29) mm². Ketidakpastian relatif l lebih besar karena l lebih pendek, padahal Δl sama dengan Δp.' },
      ],
    },
    {
      heading: 'Pangkat: kuadrat',
      body: [
        'Untuk A = p², kedua faktor adalah pengukuran yang sama. Bila p terbaca sedikit terlalu besar, kedua faktornya terlalu besar bersamaan, jadi galatnya tidak bebas dan cara kuadratur untuk dua faktor bebas tidak boleh dipakai. Ketidakpastian relatifnya dua kali ketidakpastian relatif p. Secara umum, untuk pⁿ ketidakpastian relatifnya n kali Δp/p.',
      ],
      formulas: ['ΔA/A = 2 Δp/p'],
      steps: [
        { text: 'Dengan p = 50 ± 0,5 mm:', formula: 'A = 2.500 mm², ΔA/A = 2 × 1,00 % = 2,00 %, ΔA = 50,0 mm²' },
        { text: 'Jika p × p keliru diperlakukan sebagai dua pengukuran bebas, kuadratur memberi √2 × 1,00 % = 1,41 %, terlalu kecil.' },
      ],
    },
    {
      heading: 'Batas aturan ini',
      body: [
        'Aturan relatif di atas adalah pendekatan untuk ketidakpastian relatif yang kecil. Pada p = l = 10 ± 2 mm, aturan kasus terburuk memberi ΔA/A = 40 % (A = 100 ± 40 mm²), padahal luas sebenarnya bisa antara 8 × 8 = 64 mm² dan 12 × 12 = 144 mm²: rentangnya tidak simetris. Suku Δp × Δl yang diabaikan menjadi penting bila ketidakpastiannya besar.',
        'Gambar persegi panjang memakai skala tetap untuk p dan l, tetapi ketidakpastiannya diperbesar dengan faktor yang ditulis di layar supaya terlihat. Daerah ungu adalah rentang luas menurut kasus terburuk dengan faktor yang sama. Batang di kanan membandingkan ketidakpastian dengan skala yang menyesuaikan diri: batang terpanjang selalu penuh, jadi bacalah angkanya.',
      ],
    },
  ],
  tryThis: [
    'Pada Hasil kali, buat Δp/p dan Δl/l sama (misalnya p = l = 50 mm, Δp = Δl = 0,5 mm). Berapa perbandingan ketidakpastian kuadratur dan terburuk? (Jawaban: kuadratur 1,41 %, terburuk 2,00 %.)',
    'Pada Hasil kali, buat Δl/l jauh lebih besar daripada Δp/p. Mengapa hasil kuadratur hampir sama dengan Δl/l saja?',
    'Pilih Jumlah dengan p = 50 ± 0,5 mm dan l = 30 ± 0,5 mm, lalu Hasil kali dengan nilai yang sama. Mana yang lebih kecil ketidakpastian relatifnya?',
    'Pilih Kuadrat dengan p = 50 ± 0,5 mm. Berapa ΔA/A? Mengapa cara kuadratur tidak boleh dipakai untuk p × p?',
    'Atur p = l = 10 mm dan Δp = Δl = 2 mm pada Hasil kali. Hitung sendiri luas terkecil dan terbesar yang mungkin. Apakah rentangnya sama dengan 100 ± 40 mm²?',
    'Ingin luas yang lebih pasti: lebih baik memperkecil Δp atau Δl pada pengaturan awal? Coba keduanya.',
  ],
};

const manifest: ModuleManifest = {
  id: 'measurement',
  title: 'Pengukuran, Vektor, dan Ketidakpastian',
  summary:
    'Penjumlahan dua vektor dengan komponen, pengukuran berulang dengan mistar, jangka sorong, dan mikrometer, serta rambat ketidakpastian pada jumlah, hasil kali, dan kuadrat.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
