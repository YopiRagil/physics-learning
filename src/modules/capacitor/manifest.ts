import { DIELECTRICS } from '@/core/physics/capacitor';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Capacitor module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked the physics and the wording. Ideal parallel-plate capacitor (edge effects ignored), ideal resistor and wires, ideal
// battery, no leakage and no breakdown. Dielectric constants are rounded textbook values. Numbers in the lessons come from
// core/physics/capacitor.ts.
const dielectricChoice = (defaultId: string): LevelConfig['sliders'][number] => ({
  id: 'dielectric',
  label: 'Bahan dielektrik',
  kind: 'choice',
  options: DIELECTRICS.map((d) => ({ value: d.id, label: `${d.name} (κ = ${String(d.kappa).replace('.', ',')})` })),
  default: defaultId,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/plates'),
  animated: false,
  play: 'gap',
  sliders: [
    { id: 'area', label: 'Luas keping (A)', kind: 'range', unit: 'cm²', min: 10, max: 200, step: 10, default: 100 },
    { id: 'gap', label: 'Jarak antar keping (d)', kind: 'range', unit: 'mm', min: 0.1, max: 2, step: 0.1, default: 1 },
    dielectricChoice('vacuum'),
    { id: 'voltage', label: 'Tegangan baterai (V)', kind: 'range', unit: 'V', min: 1, max: 100, step: 1, default: 12 },
  ],
  lesson: [
    {
      heading: 'Apa itu kapasitor?',
      body: [
        'Kapasitor adalah komponen yang menyimpan energi listrik di dalam medan listrik. Bentuk paling sederhana adalah dua keping logam sejajar yang dipisahkan celah sempit berisi udara, vakum, atau bahan penyekat. Bahan penyekat itu disebut dielektrik.',
        'Bila kedua keping dihubungkan ke baterai, baterai memindahkan muatan: keping yang terhubung ke kutub + menjadi bermuatan +Q dan keping yang terhubung ke kutub − menjadi bermuatan −Q. Di simulasi, keping atas adalah keping +.',
      ],
    },
    {
      heading: 'Kapasitansi: seberapa mudah kapasitor menampung muatan',
      body: [
        'Kapasitansi (C) menyatakan banyak muatan yang disimpan untuk setiap volt tegangan. Satuannya farad (F). Satu farad sangat besar, jadi kapasitor sehari-hari dinyatakan dalam pF (10⁻¹² F), nF (10⁻⁹ F), atau μF (10⁻⁶ F); simulasi memilih awalan yang pas secara otomatis.',
        'Untuk dua keping sejajar, kapasitansi ditentukan hanya oleh bentuk dan bahan: luas keping A, jarak keping d, dan konstanta dielektrik κ. Konstanta ε₀ = 8,854 × 10⁻¹² F/m adalah permitivitas vakum.',
        'Keping yang lebih luas menampung lebih banyak muatan, sedangkan pada tegangan yang sama keping yang lebih dekat membuat medan V/d lebih kuat, sehingga keping menampung lebih banyak muatan dan C lebih besar. Jadi C sebanding dengan A dan berbanding terbalik dengan d.',
      ],
      formulas: ['C = κ ε<sub>0</sub> A / d'],
    },
    {
      heading: 'Dielektrik dan konstanta κ',
      body: [
        'Konstanta dielektrik κ (tanpa satuan) menyatakan berapa kali C membesar bila celah antar keping diisi bahan itu dibanding vakum. Di simulasi: vakum 1, Teflon 2,1, kertas 3,7, kaca 5, air murni 80. Angka-angka ini nilai buku teks yang dibulatkan; nilai sebenarnya bergantung pada jenis bahan, suhu, dan keadaan lain.',
        'Perhatikan: C hanya berubah bila A, d, atau bahan berubah. C tidak bergantung pada tegangan baterai dan tidak bergantung pada muatan yang sedang tersimpan. Menaikkan V membuat Q naik, tetapi tidak mengubah C.',
      ],
    },
    {
      heading: 'Muatan, medan, dan energi',
      body: [
        'Tegangan V dan muatan Q dihubungkan oleh C. Medan listrik di antara keping hampir seragam, besarnya tegangan dibagi jarak. Energi yang tersimpan dihitung dari C dan V.',
        'Penting: kapasitor tidak "menyimpan muatan total". Keping + berisi +Q dan keping − berisi −Q, jadi muatan totalnya nol. Yang tersimpan adalah energi di medan listrik antar keping, yaitu U.',
      ],
      formulas: ['Q = C V', 'E = V / d', 'U = ½ C V² = ½ Q V'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil keping 100 cm² (= 0,01 m²), jarak 1 mm (= 0,001 m), dan baterai 12 V.'],
      steps: [
        { text: 'Dengan vakum (κ = 1), hitung kapasitansinya:', formula: 'C = 1 × 8,854 × 10<sup>−12</sup> × 0,01 / 0,001 = 8,85 × 10<sup>−11</sup> F = 88,5 pF' },
        { text: 'Muatan, medan, dan energi pada 12 V:', formula: 'Q = 88,5 pF × 12 V = 1,06 nC,  E = 12 / 0,001 = 12.000 V/m = 12 kV/m,  U = ½ × 88,5 pF × 12² = 6,38 nJ' },
        { text: 'Isi celah dengan kaca (κ = 5). C menjadi 5 kali lipat, 443 pF, sehingga Q = 5,31 nC dan U = 31,9 nJ, juga 5 kali lipat. Medan E tetap 12 kV/m karena V dan d tidak berubah.' },
        { text: 'Isi celah dengan air murni (κ = 80): C = 7,08 nF, Q = 85 nC, U = 510 nJ. Kembali ke vakum, gandakan jarak menjadi 2 mm: C turun separuh menjadi 44,3 pF dan E turun menjadi 6 kV/m.' },
        { text: 'Layar menampilkan angka yang sama dengan hitungan ini; baris rumus di atas panel menunjukkan angka yang dimasukkan ke rumus.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Gambar bersifat skematis. Keping digambar lebih panjang bila A lebih besar dan celah lebih lebar bila d lebih besar, tetapi tidak sesuai skala. Jumlah tanda + dan − mengikuti besar Q pada skala logaritmik (Q 10 kali lebih besar belum tentu berarti tanda 10 kali lebih banyak) dan dibatasi oleh panjang keping, bukan jumlah muatan sebenarnya.',
        'Garis medan kuning menunjuk dari keping + ke keping −; jumlahnya tetap dan tidak menunjukkan besar medan (baca angka E). Warna isi celah hanya menandai bahan: celah vakum digambar kosong dengan garis putus-putus. Efek tepi (medan yang melengkung di pinggir keping) diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (vakum, 100 cm², 1,0 mm, 12 V), hitung C dengan tangan dari C = κ ε₀ A / d, lalu cocokkan dengan layar.',
    'Ganti Vakum dengan Kaca. Berapa kali C, Q, dan U berubah? Mengapa E tidak berubah?',
    'Gandakan jarak d dari 1,0 menjadi 2,0 mm. Bagaimana C, Q, E, dan U berubah? Cocokkan dengan rumusnya.',
    'Naikkan V dari 12 menjadi 24 V. Apakah C berubah? Q, E, dan U berubah berapa kali?',
    'Atur A = 200 cm², d = 0,1 mm, air murni, dan V = 100 V. Berapa Q dan E-nya? Bandingkan E dengan nilainya pada pengaturan awal dan jelaskan dari rumus E = V / d.',
    'Atur A = 10 cm², d = 2,0 mm, dan vakum. Ini kapasitansi terkecil di simulasi. Berapa nilainya, dan apa awalan satuannya?',
    'Lihat keping + dan keping −. Berapa muatan total kapasitor (+Q ditambah −Q)? Lalu apa yang sebenarnya disimpan kapasitor?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rc'),
  sliders: [
    { id: 'resistance', label: 'Hambatan (R)', kind: 'range', unit: 'kΩ', min: 1, max: 100, step: 1, default: 10 },
    { id: 'capacitance', label: 'Kapasitansi (C)', kind: 'range', unit: 'μF', min: 10, max: 1000, step: 10, default: 100 },
    { id: 'voltage', label: 'Tegangan sumber (V₀)', kind: 'range', unit: 'V', min: 1, max: 12, step: 1, default: 9 },
    {
      id: 'mode',
      label: 'Proses (Isi atau Kosong)',
      kind: 'choice',
      options: [
        { value: 'charge', label: 'Isi (kapasitor mulai kosong)' },
        { value: 'discharge', label: 'Kosong (kapasitor mulai terisi V₀)' },
      ],
      default: 'charge',
    },
  ],
  lesson: [
    {
      heading: 'Mengisi kapasitor lewat resistor',
      body: [
        'Pada tingkat Dasar tegangan kapasitor langsung sama dengan tegangan baterai. Bila ada resistor di rangkaian, pengisian butuh waktu: muatan harus mengalir lewat resistor.',
        'Saat saklar ditutup, kapasitor masih kosong dan tegangannya 0 V, jadi seluruh tegangan baterai jatuh di resistor. Arus awalnya V₀ / R (hukum Ohm), yaitu yang terbesar. Lalu muatan menumpuk di keping, tegangan kapasitor naik, tegangan di resistor turun, dan arus ikut turun. Arus tidak tetap besar selama pengisian: ia menurun terus, secara eksponensial, dan menuju nol ketika tegangan kapasitor mendekati V₀.',
      ],
    },
    {
      heading: 'Konstanta waktu τ = R C',
      body: [
        'Seberapa cepat proses berjalan ditentukan oleh hasil kali R dan C, yaitu konstanta waktu τ (tau), dalam sekon (Ω × F = s). R besar menghambat aliran muatan; C besar butuh lebih banyak muatan untuk mencapai tegangan yang sama. Keduanya memperlambat proses.',
        'Rumus pengisian dan pengosongan berbentuk eksponensial. Pada t = τ tegangan kapasitor yang mengisi baru mencapai 63,2 persen V₀; pada 3τ 95 persen; pada 5τ 99,3 persen. Jadi mengisi tidak selesai dalam τ: praktis dianggap penuh sekitar 5τ, tetapi secara matematis tidak pernah tepat sampai V₀.',
      ],
      formulas: [
        'Mengisi: V<sub>C</sub>(t) = V<sub>0</sub> (1 − e<sup>−t/τ</sup>)',
        'Mengosongkan: V<sub>C</sub>(t) = V<sub>0</sub> e<sup>−t/τ</sup>',
        'Arus (keduanya): I(t) = (V<sub>0</sub> / R) e<sup>−t/τ</sup>',
        'τ = R C,  Q(t) = C V<sub>C</sub>(t),  U(t) = ½ C V<sub>C</sub>(t)²',
      ],
    },
    {
      heading: 'Contoh hitungan mengisi',
      body: ['Ambil pengaturan awal: R = 10 kΩ, C = 100 μF, V₀ = 9 V, mode Isi.'],
      steps: [
        { text: 'Konstanta waktu:', formula: 'τ = 10.000 Ω × 100 × 10<sup>−6</sup> F = 1,00 s' },
        { text: 'Arus awal dan muatan akhir:', formula: 'I<sub>0</sub> = 9 / 10.000 = 900 μA,  Q<sub>akhir</sub> = C V<sub>0</sub> = 900 μC' },
        { text: 'Pada t = 1τ = 1 s, tegangan baru 5,69 V (63,2 persen) dan arus 331 μA (36,8 persen dari arus awal).', formula: 'V = 9 (1 − e<sup>−1</sup>) = 5,69 V,  I = 900 e<sup>−1</sup> = 331 μA' },
        { text: 'Pada 3τ = 3 s: V = 8,55 V dan I = 44,8 μA. Pada 5τ = 5 s: V = 8,94 V dan I = 6,06 μA. Kapasitor hampir penuh, tetapi masih 0,06 V di bawah 9 V.' },
        { text: 'Pada mode Kosong dengan pengaturan sama, tegangan awal 9 V meluruh: 3,31 V pada 1τ, 0,448 V pada 3τ, dan 0,0606 V pada 5τ. Arus awal dan arus pada tiap saat sama dengan saat mengisi, hanya arahnya berlawanan.' },
      ],
    },
    {
      heading: 'Energi saat mengisi: ke mana perginya?',
      body: [
        'Mengisi kapasitor dari kosong sampai V₀ memerlukan baterai memindahkan muatan Q = C V₀ pada tegangan V₀, jadi baterai memasok energi C V₀². Tetapi energi yang akhirnya tersimpan di kapasitor hanya ½ C V₀². Selisihnya, ½ C V₀², menjadi kalor di resistor (dihitung dari integral I² R terhadap waktu).',
        'Jadi energi yang menjadi kalor sama dengan energi yang tersimpan, tepat setengah dari yang dipasok baterai, dan ini berlaku berapa pun nilai R. R yang lebih besar hanya membuat prosesnya lebih lama dan laju pemanasannya (daya I²R) lebih kecil, tetapi total kalornya sama.',
      ],
      steps: [
        { text: 'Dengan pengaturan awal (C = 100 μF, V₀ = 9 V):', formula: 'dipasok baterai = C V<sub>0</sub>² = 8,10 mJ,  tersimpan = ½ C V<sub>0</sub>² = 4,05 mJ,  kalor = 4,05 mJ' },
        { text: 'Saat mengosongkan, seluruh ½ C V₀² yang semula tersimpan (4,05 mJ) menjadi kalor di resistor. Baris "Kalor di resistor sejauh ini" di layar menunjukkan hal ini dari waktu ke waktu; pada 5τ nilainya sudah 99,995 persen dari nilai akhir.' },
      ],
    },
    {
      heading: 'Kapasitor seri dan paralel',
      body: [
        'Beberapa kapasitor dapat digabung. Pada susunan paralel semuanya memiliki tegangan yang sama dan muatannya dijumlahkan, jadi kapasitansinya dijumlahkan. Pada susunan seri semuanya memiliki muatan yang sama dan tegangannya terbagi, sehingga kapasitansi gabungan lebih kecil daripada yang terkecil.',
      ],
      formulas: ['Paralel: C = C<sub>1</sub> + C<sub>2</sub> + …', 'Seri: 1 / C = 1 / C<sub>1</sub> + 1 / C<sub>2</sub> + …'],
      steps: [
        { text: 'Contoh: C₁ = 4 μF dan C₂ = 6 μF.', formula: 'paralel: C = 4 + 6 = 10 μF,  seri: C = (4 × 6) / (4 + 6) = 2,4 μF' },
        { text: 'Pasang seri ke baterai 12 V. Muatan sama di keduanya: Q = 2,4 μF × 12 V = 28,8 μC. Tegangan terbagi V₁ = 28,8 / 4 = 7,2 V dan V₂ = 28,8 / 6 = 4,8 V; jumlahnya 12 V. Kapasitor yang lebih kecil menanggung tegangan lebih besar.' },
        { text: 'Pasang paralel ke baterai 12 V: Q = 10 μF × 12 V = 120 μC, terbagi 48 μC dan 72 μC. Simulasi ini memakai satu kapasitor; τ untuk gabungan dihitung dengan C gabungan.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Gambar atas adalah rangkaiannya (saklar dianggap ditutup pada t = 0). Pada mode Isi ada baterai; pada mode Kosong baterai tidak ada dan kapasitor yang sudah terisi V₀ melepas muatannya lewat resistor. Titik-titik kuning menunjukkan arah arus (arah muatan positif) dan lajunya mengikuti besar arus pada saat itu: laju terbesar adalah arus awal, lalu makin lambat. Laju terbesar itu sama untuk semua pengaturan, jadi titik membandingkan saat-saat dalam satu proses, bukan pengaturan yang berbeda. Tanda + dan − di dekat kapasitor memudar atau menguat mengikuti V / V₀.',
        'Dua grafik di bawah menunjukkan V dan I terhadap waktu selama 5τ. Kurva putus-putus adalah proses lengkapnya, kurva tebal adalah yang sudah terjadi. Garis tegak putus-putus menandai 1τ, 3τ, dan 5τ beserta waktu sebenarnya. Sumbu tegak grafik I memakai satuan yang sesuai dengan arus awal (A, mA, atau μA).',
        'Nilai τ berkisar dari 10 ms sampai 100 s, jadi waktu pada layar diatur agar satu proses berlangsung sekitar 12 sekon; bila τ berbeda dari sekitar 2,4 s, layar menyebut berapa kali waktunya diperlambat atau dipercepat. Semua angka tetap dalam waktu sebenarnya. Kapasitor dan resistor dianggap ideal (tanpa kebocoran dan tanpa hambatan kawat).',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Pada t = 1τ, berapa persen V₀ yang sudah tercapai? Cocokkan dengan 63,2 persen. Berapa persen pada 3τ dan 5τ?',
    'Perhatikan I(t). Apakah arus tetap atau menurun selama pengisian? Berapa persen arus awal yang tersisa pada 1τ?',
    'Naikkan R dari 10 menjadi 20 kΩ. Bagaimana τ, arus awal, dan lama pengisian berubah? Apakah kapasitor akhirnya terisi lebih sedikit?',
    'Tahan R dan C, naikkan V₀ dari 9 menjadi 12 V. Apakah τ berubah? Bagaimana arus awal dan muatan akhir berubah?',
    'Bandingkan mode Isi dan Kosong pada pengaturan awal: berapa V pada 1τ untuk masing-masing? Jumlahkan kedua nilai itu dan bandingkan dengan V₀.',
    'Pada mode Isi, bandingkan "Kalor di resistor sejauh ini" di akhir proses untuk R = 10 kΩ dan R = 50 kΩ (C = 100 μF, V₀ = 9 V). Berapa nilainya, dan bagaimana kaitannya dengan energi yang tersimpan di kapasitor?',
    'Atur R = 1 kΩ dan C = 10 μF (τ = 10 ms). Bagaimana layar memberi tahu bahwa waktu diperlambat, dan seberapa cepat prosesnya sebenarnya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/dielectric'),
  animated: false,
  play: 'fraction',
  sliders: [
    dielectricChoice('glass'),
    { id: 'fraction', label: 'Lempeng yang sudah masuk', kind: 'range', unit: '%', min: 0, max: 100, step: 10, default: 0 },
    { id: 'voltage', label: 'Tegangan awal (V₀)', kind: 'range', unit: 'V', min: 1, max: 100, step: 1, default: 10 },
    {
      id: 'battery',
      label: 'Baterai',
      kind: 'choice',
      options: [
        { value: 'connected', label: 'Tetap terhubung' },
        { value: 'removed', label: 'Dilepas' },
      ],
      default: 'removed',
    },
  ],
  lesson: [
    {
      heading: 'Keadaan awal dan dua pilihan',
      body: [
        'Keping berukuran 10 cm × 10 cm dengan jarak 1 mm berisi udara (dianggap vakum), dan dimuati sampai tegangan V₀. Kapasitansinya C₀ = 8,854 × 10⁻¹² × 0,01 / 0,001 = 88,5 pF. Lalu sebuah lempeng dielektrik dengan κ tertentu digeser masuk ke celah dari pinggir.',
        'Hasilnya sangat bergantung pada satu hal: apakah baterai tetap terhubung atau sudah dilepas sebelum lempeng masuk. Karena itu dielektrik tidak "selalu menaikkan" atau "selalu menurunkan" energi kapasitor; arahnya ditentukan oleh keadaan baterai.',
      ],
    },
    {
      heading: 'Dielektrik yang masuk sebagian',
      body: [
        'Bila lempeng menutupi bagian x dari panjang keping L (dan seluruh tebal celah), kapasitor dapat dianggap dua kapasitor paralel (efek tepi diabaikan): bagian berdielektrik dengan konstanta κ dan bagian berisi udara. Kapasitansi paralel dijumlahkan, sehingga C naik secara linear terhadap bagian yang tertutup.',
        'Contoh: κ = 5 dan lempeng masuk separuh (x = 0,5 L). Bagian udara punya C₀ / 2 = 44,3 pF dan bagian berlempeng 5 × 44,3 = 221 pF. Jumlahnya C = 266 pF = 3 C₀.',
      ],
      formulas: ['C = ε<sub>0</sub> w [κ x + (L − x)] / d = C<sub>0</sub> [1 + (κ − 1) x / L]'],
    },
    {
      heading: 'Baterai tetap terhubung: V tetap',
      body: [
        'Baterai menahan tegangan kapasitor tetap V₀. Ketika C membesar, Q = C V₀ harus ikut membesar, jadi baterai memasok muatan tambahan lewat kawat. Muatan tidak muncul tanpa sebab: ia datang dari baterai.',
        'Energi U = ½ C V₀² naik. Baterai memasok energi (C − C₀) V₀² (muatan tambahan dikali tegangan), tetapi yang bertambah di kapasitor hanya separuhnya; separuh lainnya menjadi kerja pada lempeng, yang tertarik masuk ke celah bila κ > 1.',
      ],
      steps: [
        { text: 'Contoh: κ = 5, lempeng masuk penuh, V₀ = 10 V, baterai terhubung:', formula: 'C = 5 × 88,5 pF = 443 pF,  Q = C V<sub>0</sub> = 4,43 nC (semula 885 pC)' },
        { text: 'Energi naik dari 4,43 nJ menjadi 22,1 nJ, jadi ΔU = +17,7 nJ. Baterai memasok (4,43 − 0,885) nC × 10 V = 35,4 nJ, dua kali ΔU.' },
        { text: 'Tegangan V tetap 10 V, jadi medan antar keping E = V / d tetap 10 kV/m.' },
      ],
    },
    {
      heading: 'Baterai dilepas: Q tetap',
      body: [
        'Setelah baterai dilepas, muatan di keping tidak punya jalan keluar atau masuk, jadi Q tetap. Bila C membesar, V = Q / C justru turun, dan energi U = Q² / (2C) ikut turun.',
        'Energi yang hilang dari kapasitor tidak lenyap: ia menjadi kerja pada lempeng, yang tertarik masuk ke celah bila κ > 1 (misalnya menjadi energi geraknya bila lempeng dilepas). Perhatikan bahwa keadaan ini kebalikan dari baterai terhubung: energi kapasitor turun, bukan naik.',
      ],
      steps: [
        { text: 'Contoh yang sama (κ = 5, masuk penuh, V₀ = 10 V) tetapi baterai dilepas:', formula: 'Q = 885 pC tetap,  V = Q / C = 885 pC / 443 pF = 2,00 V' },
        { text: 'Energi turun dari 4,43 nJ menjadi 885 pJ, jadi ΔU = −3,54 nJ. Medan antar keping turun dari 10 kV/m menjadi 2,00 kV/m karena V turun.' },
        { text: 'Ekstrem: air murni (κ = 80), masuk penuh, V₀ = 100 V, baterai dilepas. V turun dari 100 V menjadi 1,25 V dan U turun dari 443 nJ menjadi 5,53 nJ.' },
      ],
    },
    {
      heading: 'Medan listrik, kapasitansi, dan keterbatasan model',
      body: [
        'Lempeng mengisi seluruh tebal celah, sehingga beda tegangan V sama untuk bagian udara maupun bagian berlempeng, dan medan E = V / d sama di kedua bagian. Angka E di layar berlaku untuk keduanya. Yang berbeda adalah muatan per luas keping: bagian berlempeng menyimpan lebih banyak muatan (sebesar κ kali).',
        'C hanya berubah karena lempeng masuk (geometri dan bahan), bukan karena V atau Q berubah. Pada baterai dilepas, V berubah karena Q tetap sedangkan C berubah (V = Q / C), bukan karena C bergantung pada V.',
        'Model mengabaikan efek tepi, kebocoran, dan tegangan tembus. Konstanta dielektrik adalah nilai buku teks yang dibulatkan, dan bahan nyata dapat tembus (menjadi penghantar) bila medan terlalu besar.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Gambar menunjukkan keadaan yang dipilih. Lempeng sama panjang dengan keping dan masuk dari kanan; bagian yang belum masuk menjulur di luar keping. Bila baterai dilepas, kawat ke keping berakhir di terminal terbuka. Jarak 1 mm digambar jauh lebih lebar daripada skalanya supaya terlihat, dan tanda + dan − hanya menunjukkan besar Q secara skematis (tanpa sebaran).',
        'Catatan di bawah panel menyebut keadaan baterai yang tidak dipilih (nilai V, Q, dan ΔU-nya), sehingga kedua keadaan dapat dibandingkan tanpa mengganti pilihan. ΔU adalah selisih terhadap U₀ = ½ C₀ V₀², energi sebelum lempeng masuk. Penggeser lempeng bergerak per 10 persen, jadi nilai di antaranya (misalnya 55 persen) tidak tersedia.',
      ],
    },
  ],
  tryThis: [
    'Pilih Kaca, masuk 100 persen, V₀ = 10 V, baterai Dilepas. Berapa V setelah lempeng masuk? Ganti ke Tetap terhubung: apa yang tetap, dan apa yang berubah?',
    'Dengan Kaca dan baterai Dilepas, geser fraksi dari 0 sampai 100 persen. Apakah C naik secara linear? Apakah V turun secara linear? Mengapa berbeda?',
    'Bagaimana tanda ΔU pada baterai Tetap terhubung, dan pada Dilepas? Dari mana energi yang naik itu datang, dan ke mana energi yang turun itu pergi?',
    'Atur air murni (κ = 80), V₀ = 100 V, masuk 100 persen, baterai Dilepas. Berapa V dan E akhir? Bandingkan dengan nilai awal.',
    'Pilih Vakum (κ = 1) dan geser lempeng. Apa yang terjadi pada C, Q, V, dan ΔU? Mengapa?',
    'Pilih Kaca, masuk 50 persen. Hitung C dengan tangan sebagai dua kapasitor paralel dan cocokkan dengan layar (266 pF).',
    'Ganti V₀ dari 10 menjadi 20 V dengan Kaca, masuk 100 persen, baterai Dilepas. Apakah C berubah? Bagaimana dengan V akhir, E, dan ΔU?',
  ],
};

const manifest: ModuleManifest = {
  id: 'capacitor',
  title: 'Kapasitor dan Rangkaian RC',
  summary: 'Pelajari apa yang menentukan kapasitansi, bagaimana kapasitor mengisi dan mengosongkan lewat resistor, dan apa yang terjadi bila dielektrik dimasukkan dengan baterai terhubung atau dilepas.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
