import type { ChoiceSlider, LevelConfig, ModuleManifest } from '@/core/types';

// Charged particles in electric and magnetic fields: velocity selector, mass spectrometer and cyclotron. Learner-facing text is
// a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the wording. Uniform fields,
// no collisions; non-relativistic formulas, and at the Lanjut level also relativistic values from the momentum p = qBR. Numbers in the lessons come from
// core/physics/charged-particle.ts.

const particleChoice: ChoiceSlider = {
  id: 'particle',
  label: 'Partikel',
  kind: 'choice',
  options: [
    { value: 'proton', label: 'Proton (q = e)' },
    { value: 'deuteron', label: 'Deuteron (q = e)' },
    { value: 'alpha', label: 'Partikel alfa (q = 2e)' },
  ],
  default: 'proton',
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/selector'),
  animated: true,
  sliders: [
    { id: 'electric', label: 'Kuat medan listrik (E)', kind: 'range', unit: 'kV/m', min: 2, max: 20, step: 2, default: 10 },
    { id: 'speed', label: 'Laju proton (v)', kind: 'range', unit: 'km/s', min: 4, max: 40, step: 2, default: 20 },
  ],
  lesson: [
    {
      heading: 'Dua gaya pada partikel bermuatan',
      body: [
        'Partikel bermuatan di dalam medan listrik E mendapat gaya listrik qE. Untuk muatan positif, arahnya searah medan listrik, dan besarnya tidak bergantung pada laju partikel.',
        'Bila partikel itu bergerak di dalam medan magnet B yang tegak lurus arah geraknya, ia juga mendapat gaya magnet qvB. Gaya ini tegak lurus terhadap kecepatan dan terhadap medan, dan besarnya sebanding dengan laju v.',
      ],
      formulas: ['F<sub>listrik</sub> = q E', 'F<sub>magnet</sub> = q v B'],
    },
    {
      heading: 'Penyaring kecepatan',
      body: [
        'Pada penyaring kecepatan, dua pelat sejajar membuat medan listrik yang mengarah ke bawah, dari pelat + ke pelat −. Medan magnet mengarah menjauhi kita, ke belakang gambar. Proton bergerak ke kanan di antara keduanya.',
        'Gaya listrik pada proton mengarah ke bawah. Menurut kaidah tangan kanan, gaya magnetnya mengarah ke atas. Kedua gaya berlawanan arah, jadi yang menentukan lintasan adalah selisihnya.',
        'Bila kedua gaya sama besar, qE = qvB, partikel bergerak lurus dan lolos melalui celah di ujung. Muatan q ada di kedua ruas sehingga saling meniadakan: laju yang lolos hanya bergantung pada E dan B, tidak pada muatan atau massa partikel.',
        'Partikel yang lebih cepat mendapat gaya magnet lebih besar dan membelok ke atas. Partikel yang lebih lambat kalah oleh gaya listrik dan membelok ke bawah. Keduanya tertahan dinding, jadi alat ini hanya meloloskan satu laju.',
      ],
      formulas: ['Lurus bila q E = q v B, jadi v<sub>lolos</sub> = E / B', 'Gaya bersih per muatan: F / q = v B − E'],
    },
    {
      heading: 'Satuan',
      body: [
        'Gaya per muatan diukur dalam newton per coulomb (N/C), sama dengan satuan kuat medan listrik volt per meter (V/m). Jadi 1 kV/m = 1 kN/C. Hasil kali v B juga bersatuan N/C, karena 1 T = 1 N/(A·m) dan 1 A = 1 C/s.',
        'Di simulasi B tetap 0,50 T dan partikelnya proton. Tanda + pada gaya bersih berarti gaya magnet (ke atas) menang, tanda − berarti gaya listrik (ke bawah) menang.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: E = 10 kV/m = 10000 V/m dan B = 0,50 T.'],
      steps: [
        { text: 'Laju yang lolos lurus:', formula: 'v<sub>lolos</sub> = E / B = 10000 / 0,50 = 20000 m/s = 20,0 km/s' },
        { text: 'Dengan v = 20 km/s, gaya magnet per muatan vB = 20000 × 0,50 = 10,0 kN/C, sama dengan E. Gaya bersihnya nol dan proton lolos lurus.' },
        { text: 'Naikkan laju menjadi v = 30 km/s:', formula: 'v B − E = 30000 × 0,50 − 10000 = +5000 N/C = +5,00 kN/C' },
        { text: 'Gaya magnet menang, proton membelok ke atas. Gaya bersih pada proton sendiri hanya q × 5000 N/C = 8,01 × 10⁻¹⁶ N, tetapi massanya juga sangat kecil.' },
        { text: 'Turunkan laju menjadi v = 10 km/s: vB = 5,00 kN/C, jadi vB − E = −5,00 kN/C. Gaya listrik menang dan proton membelok ke bawah.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Pelat merah bermuatan +, pelat biru bermuatan −. Panah kuning kecil menunjukkan arah medan listrik E, dan panah biru yang menjauhi kita menunjukkan medan magnet B. Gambarnya tiga dimensi: geser untuk melihatnya dari arah lain, dan tekan Mulai untuk mengalirkan proton.',
        'Pada proton, panah merah muda adalah gaya magnet (ke atas) dan panah kuning adalah gaya listrik (ke bawah). Panjang kedua panah digambar dengan skala yang sama, jadi panah yang lebih panjang menunjukkan gaya yang menang. Panah hijau v menunjukkan arah gerak.',
        'Lintasan hijau lurus bila kedua gaya seimbang. Bila tidak, lintasan melengkung ke arah gaya yang lebih besar; besar lengkungan itu hanya skema. Medan dianggap seragam di antara pelat.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (E = 10 kV/m, v = 20 km/s), hitung E/B dengan tangan dan cocokkan dengan layar (20,0 km/s). Apakah proton lolos?',
    'Ubah v menjadi 30 km/s. Berapa gaya bersih per muatan, dan ke mana proton membelok?',
    'Ubah v menjadi 10 km/s. Berapa gaya bersih per muatan sekarang, dan gaya mana yang menang?',
    'Atur E = 16 kV/m. Berapa laju yang lolos? Atur v ke nilai itu dan periksa bahwa lintasannya lurus.',
    'Atur E = 20 kV/m dan v = 4 km/s. Berapa gaya bersih per muatan?',
    'Bila partikelnya deuteron (massa sekitar dua kali proton, muatan sama) dengan laju 20 km/s pada pengaturan awal, apakah ia lolos lurus? (Tidak bisa diatur di simulasi; pakai rumus v = E/B.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spectrometer'),
  animated: true,
  sliders: [
    particleChoice,
    { id: 'voltage', label: 'Tegangan pemercepat (V)', kind: 'range', unit: 'V', min: 500, max: 5000, step: 500, default: 2000 },
    { id: 'field', label: 'Kuat medan magnet (B)', kind: 'range', unit: 'T', min: 0.1, max: 0.5, step: 0.05, default: 0.2 },
  ],
  lesson: [
    {
      heading: 'Spektrometer massa',
      body: [
        'Spektrometer massa memilah partikel bermuatan menurut perbandingan massa dan muatannya (m/q). Alat ini bekerja dalam dua tahap: partikel dipercepat oleh tegangan listrik, lalu dibelokkan oleh medan magnet.',
        'Di simulasi ada tiga partikel: proton (muatan e), deuteron (inti hidrogen berat, satu proton dan satu neutron, muatan e), dan partikel alfa (inti helium, dua proton dan dua neutron, muatan 2e). Massanya memakai nilai CODATA 2018.',
      ],
    },
    {
      heading: 'Tahap 1: dipercepat tegangan V',
      body: [
        'Partikel mulai dari diam lalu melewati celah bertegangan V. Medan listrik di celah melakukan usaha qV pada partikel, dan usaha itu menjadi energi kinetik.',
      ],
      formulas: ['q V = ½ m v²', 'v = √(2 q V / m)'],
    },
    {
      heading: 'Tahap 2: dibelokkan medan magnet B',
      body: [
        'Setelah masuk ke medan magnet yang tegak lurus kecepatannya, partikel mendapat gaya qvB yang selalu tegak lurus arah gerak. Gaya ini tidak mengubah laju, hanya arah, sehingga lintasannya berupa lingkaran. Gaya magnet berperan sebagai gaya sentripetal.',
        'Partikel menempuh setengah lingkaran lalu menumbuk detektor pada jarak 2r dari celah masuk. Bila rumus v dimasukkan ke rumus r, terlihat bahwa jari-jari hanya bergantung pada V, B, dan perbandingan m/q.',
      ],
      formulas: ['q v B = m v² / r', 'r = m v / (q B)', 'r = (1/B) √(2 V m / q)', 'Jarak detektor = 2r'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: proton, V = 2000 V, B = 0,20 T. Massa proton 1,673 × 10⁻²⁷ kg dan muatannya 1,602 × 10⁻¹⁹ C (nilai dibulatkan).'],
      steps: [
        { text: 'Laju setelah dipercepat:', formula: 'v = √(2 × 1,602 × 10<sup>−19</sup> × 2000 / 1,673 × 10<sup>−27</sup>) = 6,19 × 10<sup>5</sup> m/s = 619 km/s' },
        { text: 'Jari-jari lintasan:', formula: 'r = 1,673 × 10<sup>−27</sup> × 6,19 × 10<sup>5</sup> / (1,602 × 10<sup>−19</sup> × 0,20) = 0,0323 m = 3,23 cm' },
        { text: 'Proton menumbuk detektor pada jarak 2r = 6,46 cm dari celah.' },
        { text: 'Deuteron pada V dan B yang sama: v = 438 km/s, r = 4,57 cm, jarak detektor 9,14 cm. Perbandingan m/q-nya dua kali proton, jadi jaraknya √2 ≈ 1,41 kali.' },
        { text: 'Partikel alfa: v = 439 km/s, r = 4,55 cm, jarak detektor 9,11 cm. Massanya sekitar empat kali proton tetapi muatannya dua kali, jadi m/q-nya hampir sama dengan deuteron. Kedua titik jatuh hanya berselisih 0,291 mm.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Partikel keluar dari sumber di bawah, dipercepat ke atas melewati celah antara pelat merah (+V) dan pelat biru (0 V), lalu masuk ke daerah medan magnet melalui celah pada pelat detektor. Panah biru menunjukkan medan magnet yang mengarah ke kita; dengan arah ini partikel bermuatan positif membelok ke kanan.',
        'Setengah lingkaran dan jarak detektor digambar dengan skala. Skala gambar berubah supaya ketiga titik jatuh muat di panggung, jadi baca jaraknya dari penggaris cm di bawah detektor.',
        'Garis tipis di detektor menandai titik jatuh proton (p), deuteron (d), dan alfa (α) pada V dan B yang sama. Titik deuteron dan alfa hampir berimpit sehingga diberi satu label "d ≈ α". Medan dianggap seragam dan rumus yang dipakai non-relativistik; laju di sini kurang dari 0,4 persen laju cahaya.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (proton, 2000 V, 0,20 T), hitung v dan r dengan tangan dan cocokkan dengan layar (619 km/s dan 3,23 cm).',
    'Ganti partikel menjadi deuteron. Berapa jarak detektornya, dan berapa kali jarak detektor proton?',
    'Ganti partikel menjadi alfa. Berapa jarak detektornya? Mengapa hampir sama dengan deuteron?',
    'Kembali ke proton dan ubah V menjadi 500 V (B tetap 0,20 T). Berapa jarak detektor sekarang? Mengapa tepat setengahnya?',
    'Dengan proton dan V = 2000 V, ubah B menjadi 0,40 T. Berapa jarak detektornya?',
    'Cari pengaturan V dan B yang membuat selisih titik jatuh deuteron dan alfa paling besar. Berapa selisihnya dalam mm?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cyclotron'),
  animated: true,
  sliders: [
    particleChoice,
    { id: 'field', label: 'Kuat medan magnet (B)', kind: 'range', unit: 'T', min: 0.5, max: 2, step: 0.1, default: 1 },
    { id: 'radius', label: 'Jari-jari dee (R)', kind: 'range', unit: 'm', min: 0.1, max: 1, step: 0.05, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Cara kerja siklotron',
      body: [
        'Siklotron mempercepat partikel bermuatan berkali-kali dengan tegangan yang tidak terlalu besar. Alat ini terdiri dari dua elektroda logam berongga berbentuk huruf D (disebut dee) di dalam medan magnet seragam B. Di celah antara kedua dee dipasang tegangan bolak-balik.',
        'Polaritas tegangan dibalik tiap setengah putaran, sehingga medan di celah selalu searah gerak partikel saat ia menyeberang.',
        'Di dalam dee tidak ada medan listrik, jadi partikel hanya dibelokkan medan magnet dan menempuh setengah lingkaran dengan laju tetap. Setiap kali melewati celah, partikel didorong medan listrik sehingga lajunya naik. Karena lajunya naik, jari-jari setengah lingkaran berikutnya lebih besar, dan lintasannya membentuk spiral.',
        'Setelah mencapai tepi dee (jari-jari R), partikel dikeluarkan sebagai berkas.',
      ],
    },
    {
      heading: 'Frekuensi siklotron',
      body: [
        'Waktu untuk setengah putaran adalah keliling setengah lingkaran dibagi laju: πr/v. Karena r = mv/(qB), waktu itu menjadi πm/(qB), yang tidak bergantung pada laju maupun jari-jari (selama v ≪ c).',
        'Jadi partikel selalu tiba di celah dengan selang waktu yang sama, dan tegangan bolak-balik cukup memakai satu frekuensi tetap, yaitu frekuensi siklotron f.',
      ],
      formulas: ['f = q B / (2π m)'],
    },
    {
      heading: 'Laju dan energi keluar',
      body: [
        'Pada tepi dee, jari-jari lintasan sama dengan R. Dari r = mv/(qB) didapat laju keluar. Energi kinetiknya mula-mula dihitung dengan rumus non-relativistik dan ditampilkan dalam megaelektronvolt (1 MeV = 1,602 × 10⁻¹³ J).',
        'Energi keluar sebanding dengan B² dan R²: menggandakan medan atau jari-jari membuat energinya empat kali.',
      ],
      formulas: ['v = q B R / m', 'E = ½ m v² = q² B² R² / (2m)'],
    },
    {
      heading: 'Batas rumus non-relativistik',
      body: [
        'Rumus di atas menganggap laju jauh di bawah laju cahaya c. Hubungan antara momentum dan jari-jari, p = qBR, tetap berlaku pada laju berapa pun. Menurut relativitas khusus, momentum menjadi γmv dengan γ faktor Lorentz, sehingga v = qBR/m terlalu besar dan frekuensi edar f = qB/(2πγm) turun. Partikel lalu makin tertinggal dari tegangan bolak-balik yang frekuensinya tetap.',
        'Karena itu simulasi juga menghitung nilai yang lebih tepat dari momentum p = qBR: faktor Lorentz γ, v/c, energi kinetik relativistik (γ − 1)mc², dan frekuensi edar relativistik. Peringatan muncul bila v/c lebih dari 0,1; batas ini patokan modul ini sendiri. Siklotron sederhana dalam simulasi ini tidak mengoreksi turunnya frekuensi.',
      ],
      formulas: ['p = q B R', 'γ = √(1 + (p / (m c))²)', 'v / c = p / (γ m c)', 'E<sub>k</sub> = (γ − 1) m c²', 'f = q B / (2π γ m)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: proton, B = 1,0 T, R = 0,50 m.'],
      steps: [
        { text: 'Frekuensi siklotron:', formula: 'f = 1,602 × 10<sup>−19</sup> × 1,0 / (2π × 1,673 × 10<sup>−27</sup>) = 1,52 × 10<sup>7</sup> Hz = 15,2 MHz' },
        { text: 'Laju keluar:', formula: 'v = 1,602 × 10<sup>−19</sup> × 1,0 × 0,50 / 1,673 × 10<sup>−27</sup> = 4,79 × 10<sup>7</sup> m/s = 47,9 Mm/s' },
        { text: 'Energi kinetik (non-relativistik):', formula: 'E = ½ × 1,673 × 10<sup>−27</sup> × (4,79 × 10<sup>7</sup>)² = 1,92 × 10<sup>−12</sup> J = 12,0 MeV' },
        { text: 'Dari momentum p = qBR, nilai yang lebih tepat:', formula: 'γ = 1,013, v/c = 0,158, E<sub>k</sub> = (γ − 1) m c² = 11,9 MeV, f = 15,1 MHz' },
        { text: 'v/c = 0,158 lebih dari 0,1, jadi layar memberi peringatan. Laju non-relativistik 47,9 Mm/s terlalu besar sedikit, dan energinya 12,0 MeV, bukan 11,9 MeV.' },
        { text: 'Deuteron pada pengaturan yang sama: f = 7,63 MHz, v = 24,0 Mm/s, v/c = 0,080 (tanpa peringatan), E = 5,99 MeV non-relativistik dan 5,98 MeV relativistik. Partikel alfa: f = 7,68 MHz, v = 24,1 Mm/s, E = 12,1 MeV non-relativistik dan 12,0 MeV relativistik.' },
        { text: 'Alfa pada 2,0 T dan 1,00 m: rumus non-relativistik memberi v = 96,4 Mm/s dan E = 193 MeV, tetapi dari momentum v/c = 0,306, γ = 1,050, dan E = 188 MeV. Proton pada 2,0 T dan 1,00 m: v = 192 Mm/s dan E = 192 MeV non-relativistik, tetapi v/c = 0,538, γ = 1,187, dan E = 175 MeV. Frekuensi edarnya turun dari 30,5 MHz menjadi 25,7 MHz.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Dua bentuk D abu-abu adalah dee, dilihat miring dari atas. Medan magnet B mengarah ke bawah, sehingga dilihat dari atas partikel bermuatan positif berputar berlawanan arah jarum jam. Lingkaran bertanda ~ di bawah adalah sumber tegangan bolak-balik yang terhubung ke kedua dee.',
        'Spiral hanya skema dengan beberapa putaran; siklotron nyata membuat partikel berputar ratusan kali. Ukuran dee ikut membesar bila R dinaikkan, tetapi tidak digambar dengan skala. Kolom kanan menampilkan f, v, dan E menurut rumus non-relativistik, lalu v/c, γ, E, dan f yang dihitung dari momentum, serta kotak peringatan bila v/c lebih dari 0,1. Medan dianggap seragam dan tumbukan dengan sisa gas diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (proton, 1,0 T, 0,50 m), cocokkan f, v, dan E non-relativistik di layar dengan hitungan (15,2 MHz, 47,9 Mm/s, 12,0 MeV). Berapa v/c dan E dari momentum, dan mengapa muncul peringatan?',
    'Ubah R dari 0,50 m menjadi 0,30 m. Apakah f berubah? Berapa E relativistik sekarang (4,30 MeV), dan apakah peringatannya hilang (v/c = 0,095)?',
    'Ganti partikel menjadi deuteron (1,0 T, 0,50 m). Berapa f dan E? Berapa v/c-nya?',
    'Ganti partikel menjadi alfa. Energi non-relativistiknya 12,1 MeV, hampir sama dengan proton. Jelaskan dengan rumus E = q²B²R²/(2m).',
    'Untuk proton dengan R = 0,50 m, gandakan B dari 1,0 T menjadi 2,0 T. Berapa kali f dan E non-relativistik berubah? Mengapa E relativistik (46,7 MeV) kurang dari empat kali 11,9 MeV?',
    'Untuk proton dengan B = 1,0 T, berapa R terbesar di slider yang masih memberi v/c ≤ 0,1? (Jawaban: 0,30 m; pada 0,35 m v/c = 0,111.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'charged-particle',
  title: 'Partikel Bermuatan di Medan Listrik dan Magnet',
  summary: 'Pelajari penyaring kecepatan, spektrometer massa, dan siklotron: bagaimana medan listrik dan medan magnet memilah dan mempercepat partikel bermuatan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
