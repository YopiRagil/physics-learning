import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Tunneling module manifest: an electron in an infinitely deep box, in a well of finite depth, and at a rectangular barrier.
// Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the
// wording. Formulas come from core/physics/tunneling.ts (see docs/specs/2026-12-23-tunneling-design.md). Numbers in the lessons
// match the screen. Dasar and Menengah are static; Lanjut animates the stationary scattering state.

const boxWidth: Slider = { id: 'width', label: 'Lebar kotak (L)', kind: 'range', unit: 'nm', min: 0.2, max: 2, step: 0.1, default: 1 };
const level: Slider = { id: 'n', label: 'Tingkat (n)', kind: 'range', unit: '', min: 1, max: 5, step: 1, default: 1 };
const depth: Slider = { id: 'depth', label: 'Kedalaman sumur (V₀)', kind: 'range', unit: 'eV', min: 1, max: 20, step: 1, default: 10 };
const wellWidth: Slider = { id: 'width', label: 'Lebar sumur (L)', kind: 'range', unit: 'nm', min: 0.2, max: 2, step: 0.1, default: 1 };
const state: Slider = { id: 'state', label: 'Tingkat yang ditampilkan', kind: 'range', unit: '', min: 1, max: 8, step: 1, default: 1 };
const energy: Slider = { id: 'energy', label: 'Energi elektron (E)', kind: 'range', unit: 'eV', min: 0.5, max: 10, step: 0.5, default: 2 };
const height: Slider = { id: 'height', label: 'Tinggi penghalang (V₀)', kind: 'range', unit: 'eV', min: 1, max: 10, step: 0.5, default: 5 };
const barrierWidth: Slider = { id: 'width', label: 'Lebar penghalang (a)', kind: 'range', unit: 'nm', min: 0.1, max: 1, step: 0.05, default: 0.3 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/box'),
  sliders: [boxWidth, level],
  lesson: [
    {
      heading: 'Elektron yang terkurung',
      body: [
        'Elektron bersifat seperti gelombang. Bayangkan elektron terkurung di antara dua dinding yang berjarak L dan tidak bisa ditembus. Di luar kotak elektron tidak mungkin ditemukan, jadi gelombangnya harus nol di kedua dinding.',
        'Keadaannya mirip senar gitar yang kedua ujungnya diikat. Senar hanya bisa membentuk gelombang berdiri yang pas di antara kedua ujungnya: setengah gelombang, dua kali setengah gelombang, tiga kali, dan seterusnya. Gelombang elektron dalam kotak juga begitu.',
      ],
      formulas: ['L = n × λ/2,  jadi λ = 2L / n,  n = 1, 2, 3, …'],
    },
    {
      heading: 'Mengapa energinya bertingkat',
      body: [
        'Panjang gelombang elektron menentukan momentumnya, p = h/λ, dan momentum menentukan energi geraknya. Karena hanya panjang gelombang tertentu yang pas di dalam kotak, hanya energi tertentu yang mungkin. Inilah arti energi yang terkuantisasi.',
      ],
      steps: [
        { text: 'Momentum elektron dengan λ = 2L/n:', formula: 'p = h / λ = n h / (2L)' },
        { text: 'Di dalam kotak seluruh energinya adalah energi gerak:', formula: 'E<sub>n</sub> = p² / (2m) = n² h² / (8 m L²)' },
        { text: 'Energi sebanding dengan n², jadi jarak antartingkat makin lebar ke atas. Energi juga sebanding dengan 1/L²: kotak dua kali lebih sempit membuat semua energi empat kali lebih besar.' },
        { text: 'Tingkat paling rendah pun energinya tidak nol. Elektron yang terkurung tidak pernah benar-benar diam.' },
      ],
    },
    {
      heading: 'Contoh hitungan: kotak 1,0 nm',
      body: [
        'Pakai h = 6,626 × 10⁻³⁴ J s, massa elektron m = 9,109 × 10⁻³¹ kg, dan 1 eV = 1,602 × 10⁻¹⁹ J. Satu nanometer (nm) adalah sepersemiliar meter.',
        'Angka di layar dihitung dengan konstanta lengkap, jadi angka terakhirnya bisa sedikit berbeda dari hitungan tangan dengan konstanta yang dibulatkan.',
      ],
      steps: [
        { text: 'Tingkat dasar, n = 1 dan L = 1,0 nm:', formula: 'E<sub>1</sub> = (6,626 × 10<sup>−34</sup>)² / (8 × 9,109 × 10<sup>−31</sup> × (10<sup>−9</sup>)²) = 6,025 × 10<sup>−20</sup> J = 0,3760 eV' },
        { text: 'Tingkat berikutnya tinggal dikalikan n²:', formula: 'E<sub>2</sub> = 4 × 0,3760 = 1,504 eV,  E<sub>3</sub> = 3,384 eV,  E<sub>4</sub> = 6,016 eV,  E<sub>5</sub> = 9,401 eV' },
        { text: 'Kotak lima kali lebih sempit, L = 0,2 nm, memberi energi 25 kali lebih besar:', formula: 'E<sub>1</sub> = 9,401 eV' },
        { text: 'Kotak dua kali lebih lebar, L = 2,0 nm, memberi energi seperempatnya:', formula: 'E<sub>1</sub> = 0,09401 eV' },
      ],
    },
    {
      heading: 'Simpul dan peluang',
      body: [
        'Gelombang elektron ditulis ψ (dibaca psi). Yang bermakna fisik adalah |ψ|², yaitu rapat peluang: di tempat |ψ|² besar, elektron lebih mungkin ditemukan. Luas seluruh daerah di bawah kurva |ψ|² selalu 1, karena elektron pasti ada di suatu tempat di dalam kotak.',
        'Simpul adalah titik di dalam kotak tempat ψ selalu nol, sehingga rapat peluangnya juga nol. Tingkat ke-n mempunyai n − 1 simpul.',
        'Bola klasik yang memantul bolak-balik dengan laju tetap berpeluang sama di semua tempat, jadi peluangnya di separuh tengah kotak adalah 0,5. Elektron pada n = 1 berbeda: peluangnya di separuh tengah 0,8183. Pada n = 2 peluangnya tepat 0,5000, dan pada n = 3 hanya 0,3939.',
      ],
      formulas: ['ψ<sub>n</sub>(x) = √(2/L) sin(n π x / L)'],
    },
    {
      heading: 'Turun tingkat dan memancarkan foton',
      body: [
        'Elektron yang turun ke tingkat lebih rendah melepaskan selisih energinya, misalnya sebagai satu foton. Dari selisih energi itu panjang gelombang fotonnya bisa dihitung.',
      ],
      formulas: ['λ<sub>foton</sub> = h c / (E<sub>n</sub> − E<sub>n−1</sub>)'],
      steps: [
        { text: 'L = 1,0 nm, dari n = 2 ke n = 1:', formula: 'E<sub>2</sub> − E<sub>1</sub> = 1,504 − 0,3760 = 1,128 eV,  λ<sub>foton</sub> = 1.099 nm (inframerah)' },
        { text: 'L = 0,5 nm, dari n = 3 ke n = 2:', formula: 'E<sub>3</sub> − E<sub>2</sub> = 13,54 − 6,016 = 7,52 eV,  λ<sub>foton</sub> = 164,9 nm (ultraungu)' },
        { text: 'Jangan tertukar: λ = 2L/n adalah panjang gelombang elektron di dalam kotak, sedangkan λ foton adalah panjang gelombang cahaya yang dipancarkan.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Kotak dengan dinding tak hingga tinggi adalah penyederhanaan: satu dimensi, satu elektron, dan tidak ada gaya di dalam kotak. Dinding nyata tingginya terbatas; itu dibahas di tingkat Menengah.',
      ],
    },
  ],
  tryThis: [
    'Pada L = 1,0 nm, geser n dari 1 sampai 5. Periksa bahwa energinya 1, 4, 9, 16, dan 25 kali 0,3760 eV.',
    'Dengan n = 1, ubah L dari 1,0 nm ke 0,5 nm. Berapa kali E₁ membesar? (Dari 0,3760 eV menjadi 1,504 eV.)',
    'Pilih n = 4 dan hitung titik kuningnya. Berapa simpulnya, dan berapa panjang gelombang elektron pada L = 1,0 nm?',
    'Bandingkan peluang di separuh tengah untuk n = 1, 2, dan 3. Pada n berapa hasilnya sama dengan peluang klasik?',
    'Atur L = 0,5 nm dan n = 3. Berapa panjang gelombang foton saat elektron turun ke n = 2? (Layar: 164,9 nm.)',
    'Atur n = 2, lalu lebarkan kotak dari 1,0 nm ke 2,0 nm. Apakah panjang gelombang fotonnya memanjang atau memendek? Mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'width',
  scene: () => import('./scenes/well'),
  sliders: [depth, wellWidth, state],
  lesson: [
    {
      heading: 'Sumur dengan dinding yang terbatas',
      body: [
        'Sekarang dinding kotak tidak lagi tak hingga tinggi. Di dalam sumur energi potensialnya 0, dan di luar sumur energi potensialnya V₀. Elektron dengan energi E lebih kecil dari V₀ terikat di sumur.',
        'Menurut fisika klasik elektron itu tidak mungkin berada di luar sumur, karena energi geraknya E − V₀ akan negatif. Menurut fisika kuantum gelombangnya tidak berhenti mendadak di dinding, tetapi masuk sedikit ke dalam dinding sambil mengecil.',
      ],
    },
    {
      heading: 'Jarak tembus 1/κ',
      body: [
        'Di luar sumur ψ meluruh secara eksponensial. Tetapan peluruhannya κ (kappa) bergantung pada kekurangan energi V₀ − E. Pada jarak 1/κ dari dinding, ψ tinggal 1/e atau sekitar 37% dari nilainya di dinding. Jarak itu disebut jarak tembus.',
      ],
      formulas: ['ψ ∝ e<sup>−κx</sup> di luar sumur (x diukur dari dinding)', 'κ = √(2m(V<sub>0</sub> − E)) / ħ,  dengan ħ = h / 2π'],
      steps: [
        { text: 'Untuk elektron, bila energi ditulis dalam eV:', formula: 'κ = 5,123 nm<sup>−1</sup> × √(V<sub>0</sub> − E)' },
        { text: 'Sumur V₀ = 10 eV dan L = 1,0 nm, tingkat 1 dengan E = 0,2976 eV:', formula: 'κ = 5,123 × √9,7024 = 15,958 nm<sup>−1</sup>,  1/κ = 0,063 nm' },
        { text: 'Tingkat 6 pada sumur yang sama, E = 9,769 eV, hampir di bibir sumur:', formula: 'κ = 2,461 nm<sup>−1</sup>,  1/κ = 0,406 nm' },
        { text: 'Makin dekat E ke V₀, makin jauh gelombangnya masuk ke dinding.' },
      ],
    },
    {
      heading: 'Mencari tingkat energi',
      body: [
        'Gelombang di dalam sumur (sinus atau kosinus) harus bersambung mulus dengan ekor yang meluruh di luar. Nilai dan kemiringannya harus sama di kedua dinding. Syarat ini hanya terpenuhi pada energi tertentu.',
        'Karena sumurnya simetris, gelombangnya selalu genap (sama di kiri dan kanan pusat) atau ganjil (berlawanan tanda). Persamaannya tidak bisa diselesaikan dengan aljabar biasa, jadi simulasi ini mencari jawabannya secara numerik.',
      ],
      formulas: [
        'z = kL / 2,  z<sub>0</sub> = (L / 2) √(2mV<sub>0</sub>) / ħ',
        'genap: z tan z = √(z<sub>0</sub>² − z²)',
        'ganjil: −z cot z = √(z<sub>0</sub>² − z²)',
        'E = V<sub>0</sub> (z / z<sub>0</sub>)²',
      ],
    },
    {
      heading: 'Berapa banyak tingkat terikat?',
      body: [
        'Jumlah tingkat terikat N terbatas. Sumur yang lebih dalam atau lebih lebar menampung lebih banyak tingkat. Dalam model satu dimensi ini selalu ada paling sedikit satu tingkat, sedangkal apa pun sumurnya.',
      ],
      formulas: ['N = 2z<sub>0</sub> / π dibulatkan ke atas'],
      steps: [
        { text: 'V₀ = 10 eV dan L = 1,0 nm:', formula: 'z<sub>0</sub> = 8,100,  2z<sub>0</sub> / π = 5,157 → N = 6' },
        { text: 'Energi keenam tingkat itu:', formula: '0,2976;  1,186;  2,652;  4,663;  7,145;  9,769 eV' },
        { text: 'V₀ = 1 eV dan L = 1,0 nm:', formula: 'z<sub>0</sub> = 2,562,  2z<sub>0</sub> / π = 1,631 → N = 2 (0,1908 eV dan 0,7028 eV)' },
      ],
    },
    {
      heading: 'Dibandingkan dengan kotak tak hingga',
      body: [
        'Pada L = 1,0 nm, kotak berdinding tak hingga memberi E₁ = 0,3760 eV, sedangkan sumur 10 eV memberi 0,2976 eV. Energinya lebih rendah karena gelombang mendapat ruang tambahan di dalam dinding, sehingga panjang gelombangnya sedikit lebih besar.',
        'Pada sumur sempit dan dangkal, V₀ = 1 eV dan L = 0,2 nm, bedanya sangat besar. Hanya ada satu tingkat, E₁ = 0,8035 eV, jarak tembusnya 0,440 nm, dan peluang elektron berada di luar sumur 0,6548. Elektronnya terikat, tetapi lebih sering ditemukan di luar sumur daripada di dalamnya.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Sumurnya satu dimensi, simetris, dan bertepi tajam. Elektron dianggap satu partikel nonrelativistik, dan spin diabaikan. Yang ditampilkan hanya keadaan stasioner dengan E lebih kecil dari V₀.',
        'Slider hanya menampilkan tingkat 1 sampai 8, tetapi sumur yang dalam dan lebar bisa mempunyai lebih dari 8 tingkat. Semua tingkat terikat tetap digambar sebagai garis.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, geser tingkat dari 1 sampai 6. Bagaimana jarak tembus dan peluang di luar sumur berubah? (Peluangnya dari 0,0033 menjadi 0,4380.)',
    'Atur V₀ = 1 eV dan L = 1,0 nm. Ada berapa tingkat terikat? Apa yang terjadi bila tingkat 5 diminta?',
    'Dengan L = 1,0 nm dan tingkat 1, naikkan V₀ dari 1 eV sampai 20 eV. Apakah E₁ mendekati nilai dinding tak hingga, 0,3760 eV? (Layar: dari 0,1908 eV menjadi 0,3179 eV, makin dekat tetapi belum sama.)',
    'Atur V₀ = 1 eV dan L = 0,2 nm. Berapa peluang elektron berada di luar sumur? (Layar: 0,6548.)',
    'Atur V₀ = 5 eV dan L = 0,5 nm. Bandingkan bentuk gelombang tingkat 1 dan tingkat 2. Mana yang genap dan mana yang ganjil?',
    'Atur V₀ = 20 eV dan L = 2,0 nm. Ada berapa tingkat terikat? (Layar: 15.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/barrier'),
  sliders: [energy, height, barrierWidth],
  lesson: [
    {
      heading: 'Menembus tanpa melompat',
      body: [
        'Bola yang menggelinding ke bukit hanya bisa lewat bila energinya cukup untuk mencapai puncak. Gelombang elektron berbeda. Di dalam penghalang gelombangnya meluruh, tetapi bila penghalangnya tipis, di sisi seberang masih ada sisa gelombang. Artinya ada peluang elektron ditemukan di seberang, walaupun E lebih kecil dari V₀. Peristiwa ini disebut efek terowongan atau tunnelling.',
        'Elektron yang menembus tidak kehilangan energi dalam model ini. Panjang gelombangnya di kanan sama dengan di kiri; yang mengecil hanya amplitudonya.',
      ],
    },
    {
      heading: 'Rumus peluang menembus',
      body: [
        'T adalah bagian arus elektron yang menembus dan R bagian yang dipantulkan. Keduanya berjumlah 1. Rumus berikut diperoleh dengan menyambung gelombang secara mulus di kedua tepi penghalang.',
        'Angka di layar dihitung dengan konstanta lengkap, jadi angka terakhirnya bisa sedikit berbeda dari hitungan tangan dengan konstanta yang dibulatkan.',
      ],
      formulas: [
        'κ = √(2m(V<sub>0</sub> − E)) / ħ',
        'T = [1 + V<sub>0</sub>² sinh²(κa) / (4E(V<sub>0</sub> − E))]<sup>−1</sup> &nbsp; (E &lt; V<sub>0</sub>)',
        'T ≈ [16E(V<sub>0</sub> − E) / V<sub>0</sub>²] e<sup>−2κa</sup> &nbsp; (penghalang tebal, κa lebih dari 2)',
        'R = 1 − T',
      ],
      steps: [
        { text: 'Pengaturan awal: E = 2 eV, V₀ = 5 eV, a = 0,3 nm. Tetapan peluruhannya:', formula: 'κ = 5,123 × √3 = 8,874 nm<sup>−1</sup>,  κa = 2,662' },
        { text: 'Peluang menembus dengan rumus lengkap:', formula: 'T = [1 + 25 × sinh²(2,662) / 24]<sup>−1</sup> = 1,854 × 10<sup>−2</sup>' },
        { text: 'Jadi sekitar 1 dari 54 elektron menembus. Karena κa lebih dari 2, rumus hampiran boleh dipakai dan memberi nilai yang dekat:', formula: 'T ≈ 3,84 × e<sup>−5,324</sup> = 1,871 × 10<sup>−2</sup>' },
      ],
    },
    {
      heading: 'Sangat peka terhadap tebal penghalang',
      body: [
        'Karena lebar penghalang ada di dalam eksponen, sedikit penambahan lebar membuat T turun tajam. Angka berikut memakai E = 2 eV dan V₀ = 5 eV.',
      ],
      steps: [
        { text: 'a = 0,3 nm:', formula: 'T = 1,854 × 10<sup>−2</sup>' },
        { text: 'a = 0,5 nm, sekitar 34 kali lebih kecil:', formula: 'T = 5,376 × 10<sup>−4</sup>' },
        { text: 'a = 1,0 nm:', formula: 'T = 7,531 × 10<sup>−8</sup>' },
        { text: 'Energi juga berpengaruh. Pada V₀ = 5 eV dan a = 0,5 nm, menurunkan E dari 2 eV ke 1 eV membuat T turun dari 5,376 × 10⁻⁴ menjadi 9,085 × 10⁻⁵, sedangkan menaikkannya ke 4,5 eV membuat T menjadi 3,902 × 10⁻².' },
      ],
    },
    {
      heading: 'Bila E sama dengan atau lebih besar dari V₀',
      body: [
        'Bola klasik dengan E lebih besar dari V₀ pasti lewat. Gelombang elektron umumnya tetap dipantulkan sebagian, seperti cahaya yang sebagian memantul di permukaan kaca walaupun kaca itu bening.',
      ],
      formulas: [
        'q = √(2m(E − V<sub>0</sub>)) / ħ',
        'T = [1 + V<sub>0</sub>² sin²(qa) / (4E(E − V<sub>0</sub>))]<sup>−1</sup> &nbsp; (E > V<sub>0</sub>)',
      ],
      steps: [
        { text: 'V₀ = 5 eV dan a = 0,5 nm, dengan E = 6 eV:', formula: 'T = 0,7617,  R = 0,2383' },
        { text: 'Tepat di puncak, E = 5 eV:', formula: 'T = 0,1087' },
        { text: 'Dengan E = 6,5 eV hasil kali qa = 3,137, sangat dekat dengan π. Pantulan dari kedua tepi penghalang hampir saling menghapus, sehingga hampir semua elektron lewat.' },
      ],
    },
    {
      heading: 'Contoh: mikroskop terowong (STM)',
      body: [
        'Pada mikroskop terowong, ujung jarum yang sangat runcing didekatkan ke permukaan logam tanpa menyentuhnya. Celah di antaranya menjadi penghalang, dan elektron yang menembus celah menghasilkan arus listrik kecil. Arus itu dipakai untuk memetakan tinggi rendah permukaan.',
        'Tinggi penghalang terhadap energi elektron kira-kira sama dengan fungsi kerja logam. Di sini dipakai φ = 4,5 eV, nilai buku teks yang dibulatkan.',
      ],
      steps: [
        { text: 'Tetapan peluruhan di celah:', formula: 'κ = √(2mφ) / ħ = 5,123 × √4,5 = 10,868 nm<sup>−1</sup>' },
        { text: 'Bila celah bertambah 0,1 nm, arus dikalikan:', formula: 'e<sup>−2κ × 0,1 nm</sup> = e<sup>−2,174</sup> = 0,1138' },
        { text: 'Arusnya tinggal sekitar 11%. Karena sepeka itu, perubahan tinggi yang jauh lebih kecil dari 0,1 nm pun mengubah arus dengan jelas.' },
        { text: 'Efek terowongan juga menjelaskan peluruhan alfa, yaitu partikel alfa keluar dari inti, dan membantu inti-inti atom bergabung pada reaksi fusi.' },
      ],
    },
    {
      heading: 'Catatan jujur tentang gambar',
      body: [
        'Gambar ini adalah keadaan stasioner, yaitu aliran elektron yang tetap, bukan satu elektron yang bergerak lalu menabrak penghalang. T adalah perbandingan arus yang menembus dengan arus yang datang, dan untuk satu elektron dibaca sebagai peluang.',
        'Kurva yang bergerak adalah bagian riil dari ψ, yang tidak bisa diukur langsung. Yang bermakna fisik adalah |ψ|². Garis titik-titik menunjukkan ±|ψ|. Di kiri garis itu bergelombang karena gelombang datang dan gelombang pantul bertumpuk; di kanan garis itu rata.',
        'Frekuensi geraknya dipilih agar enak dilihat dan sama untuk semua pengaturan. Bila gelombang yang menembus terlalu kecil, amplitudo di bagian kanan diperbesar dan pengalinya ditulis di layar. Pengali itu berlaku untuk ψ; |ψ|² membesar sebanyak kuadratnya. Model ini memakai penghalang persegi bertepi tajam dan elektron nonrelativistik tanpa spin.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai pada pengaturan awal. Apakah panjang gelombang di kanan sama dengan di kiri? Berapa pengali amplitudo di kanan? (Layar: ×5.)',
    'Dengan E = 2 eV dan V₀ = 5 eV, ubah lebar dari 0,3 nm ke 0,5 nm, lalu ke 1,0 nm. Berapa T masing-masing?',
    'Atur V₀ = 5 eV dan a = 0,5 nm, lalu naikkan E dari 1 eV sampai 4,5 eV. Apa yang terjadi pada κ dan T?',
    'Atur E = 6 eV, V₀ = 5 eV, a = 0,5 nm. Energinya cukup, tetapi berapa bagian yang masih dipantulkan? (Layar: R = 0,2383.)',
    'Atur V₀ = 5 eV dan a = 0,5 nm, lalu naikkan E dari 6 eV ke 6,5 eV. Berapa qa pada 6,5 eV, dan mengapa pantulannya hampir hilang?',
    'Atur a = 0,1 nm dengan E = 2 eV dan V₀ = 5 eV. Mengapa T hampiran tidak dipakai? (κa = 0,887, tidak lebih dari 2.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'tunneling',
  title: 'Sumur Potensial dan Terowongan Kuantum',
  summary:
    'Kurung elektron dalam kotak dan sumur untuk melihat tingkat energinya, lalu ubah energi, tinggi, dan lebar penghalang untuk melihat gelombang elektron menembusnya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
