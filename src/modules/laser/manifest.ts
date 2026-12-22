import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Laser module manifest: the three photon processes on two-level atoms, population inversion in a three-level (ruby) and a
// four-level (Nd:YAG) medium, and the threshold and output of a simple laser cavity. Learner-facing text is a DRAFT: `reviewed`
// stays false per level until a physics reviewer has checked the physics and the wording. Formulas come from
// core/physics/laser.ts; media data are rounded and illustrative (see docs/specs/2026-12-21-laser-design.md). Numbers in the
// lessons match the screen. Dasar and Lanjut are animated; Menengah is a static scene. No laser safety advice or claims anywhere (spec non-goal).

const upper: Slider = { id: 'upper', label: 'Atom di tingkat atas (f₂)', kind: 'range', unit: '%', min: 0, max: 100, step: 5, default: 20 };
const photons: Slider = { id: 'photons', label: 'Foton masuk', kind: 'range', unit: '', min: 1, max: 10, step: 1, default: 5 };
const mediumOptions = [
  { value: 'ruby', label: 'Rubi (tiga tingkat, 694,3 nm)' },
  { value: 'yag', label: 'Nd:YAG (empat tingkat, 1064 nm)' },
];
const mediumRuby: Slider = { id: 'medium', label: 'Medium laser', kind: 'choice', options: mediumOptions, default: 'ruby' };
const mediumYag: Slider = { id: 'medium', label: 'Medium laser', kind: 'choice', options: mediumOptions, default: 'yag' };
const pumpX: Slider = { id: 'pump', label: 'Parameter pompa (x = Wτ)', kind: 'range', unit: '', min: 0.1, max: 5, step: 0.1, default: 0.5 };
const temperature: Slider = { id: 'temperature', label: 'Suhu untuk perbandingan termal (T)', kind: 'range', unit: 'K', min: 300, max: 6000, step: 100, default: 300 };
const reflectivity: Slider = { id: 'reflectivity', label: 'Pantulan cermin keluaran (R₂)', kind: 'range', unit: '%', min: 50, max: 99, step: 1, default: 90 };
const length: Slider = { id: 'length', label: 'Panjang batang (L)', kind: 'range', unit: 'cm', min: 5, max: 20, step: 1, default: 10 };
const pumpPct: Slider = { id: 'pump', label: 'Laju pompa (persen dari ambang rongga acuan)', kind: 'range', unit: '%', min: 0, max: 300, step: 10, default: 200 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/processes'),
  sliders: [upper, photons],
  lesson: [
    {
      heading: 'Atom dua tingkat dan foton',
      body: [
        'Bayangkan atom yang hanya punya dua tingkat energi: tingkat bawah E₁ dan tingkat atas E₂. Atom bisa berpindah dari satu tingkat ke tingkat lain dengan menyerap atau memancarkan foton yang energinya tepat sama dengan selisih kedua tingkat (lihat modul fisika kuantum dan atom Bohr).',
        'Kata laser adalah singkatan dari light amplification by stimulated emission of radiation: penguatan cahaya oleh emisi terstimulasi. Untuk memahaminya, kita perlu tiga proses berikut.',
        'Tekan Mulai untuk melihat ketiga proses berulang. Pada deretan 20 atom, foton mengenai atom yang dipilih acak, jadi hasil tiap putaran naik turun; rata-ratanya makin dekat ke angka hitungan.',
      ],
      formulas: ['E<sub>foton</sub> = h f = E<sub>2</sub> − E<sub>1</sub>'],
    },
    {
      heading: 'Tiga proses foton',
      body: [
        'Absorpsi: atom di tingkat bawah menyerap foton yang lewat dan naik ke tingkat atas. Fotonnya hilang.',
        'Emisi spontan: atom di tingkat atas turun sendiri setelah beberapa saat dan memancarkan satu foton. Arah dan fase foton ini acak. Cahaya lampu biasa terutama berasal dari emisi spontan.',
        'Emisi terstimulasi: foton yang lewat memicu atom di tingkat atas untuk turun lebih awal. Atom memancarkan foton kedua yang identik dengan foton pemicu: arahnya sama, fasenya sama, dan panjang gelombangnya sama. Satu foton masuk, dua foton identik keluar. Inilah dasar penguatan cahaya pada laser.',
      ],
    },
    {
      heading: 'Meredam atau menguatkan',
      body: [
        'Di layar, tiap foton bertemu satu atom. Bila atomnya di tingkat bawah, foton diserap (0 foton keluar). Bila atomnya di tingkat atas, terjadi emisi terstimulasi (2 foton keluar). Jika f₂ adalah bagian atom yang berada di tingkat atas, rata-rata foton keluar untuk tiap foton masuk adalah 2 f₂.',
        'Bila f₂ kurang dari 1/2, cahaya diredam. Bila f₂ tepat 1/2, cahaya tidak diredam dan tidak dikuatkan. Hanya bila f₂ lebih dari 1/2, yaitu lebih banyak atom di atas daripada di bawah, cahaya dikuatkan.',
      ],
      formulas: ['foton keluar per foton masuk = 2 f<sub>2</sub>'],
      steps: [
        { text: 'Pengaturan awal, f₂ = 20 % dengan 5 foton masuk:', formula: '2 × 0,20 = 0,4 foton per foton masuk,  5 × 0,4 = 2 foton keluar' },
        { text: 'f₂ = 50 %:', formula: '2 × 0,50 = 1, jadi 5 foton masuk memberi 5 foton keluar' },
        { text: 'f₂ = 80 %:', formula: '2 × 0,80 = 1,6, jadi 5 foton masuk memberi 8 foton keluar' },
        { text: 'f₂ = 100 % dengan 10 foton masuk memberi 20 foton keluar, dua kali lipat.' },
      ],
    },
    {
      heading: 'Mengapa dua tingkat saja tidak cukup',
      body: [
        'Biasanya hampir semua atom ada di tingkat bawah, jadi cahaya diredam. Kita bisa mencoba memompa atom ke atas dengan menyinarinya. Namun cahaya pompa itu sendiri juga memicu emisi terstimulasi pada atom yang sudah di atas. Makin banyak atom di atas, makin sering atom itu dipaksa turun lagi.',
        'Hasilnya, pemompaan dengan cahaya pada atom dua tingkat paling jauh hanya menyamakan populasi: f₂ mendekati 1/2, tidak pernah melewatinya. Maka atom dua tingkat tidak bisa menguatkan cahaya. Laser nyata memakai medium dengan tiga atau empat tingkat energi; itu dibahas di tingkat Menengah.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model ini sangat sederhana: tiap foton bertemu tepat satu atom, emisi spontan tidak dihitung, dan foton keluar adalah nilai rata-rata, jadi boleh tidak bulat. Warna kuning foton di gambar hanya penanda, bukan warna cahaya tertentu.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (f₂ = 20 %, 5 foton masuk), berapa foton keluar rata-rata? Apakah atom-atom meredam atau menguatkan?',
    'Naikkan f₂ ke 50 %. Berapa foton keluar rata-rata dari 5 foton masuk?',
    'Atur f₂ ke 80 %. Berapa foton keluar per foton masuk, dan berapa dari 5 foton masuk?',
    'Atur f₂ ke 0 %. Ke mana perginya semua foton?',
    'Atur f₂ ke 100 % dan foton masuk 10. Berapa foton keluar rata-rata?',
    'Mengapa memompa atom dua tingkat dengan cahaya tidak bisa membuat f₂ lebih dari 50 %?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/inversion'),
  sliders: [mediumRuby, pumpX, temperature],
  lesson: [
    {
      heading: 'Inversi populasi',
      body: [
        'Medium menguatkan cahaya bila atom di tingkat atas laser (N₂ per meter kubik) lebih banyak daripada atom di tingkat bawah laser (N₁). Keadaan ini disebut inversi populasi, karena urutan normalnya terbalik.',
        'Seberapa kuat penguatannya dinyatakan oleh koefisien penguatan g. Bila g positif, intensitas cahaya bertambah sepanjang medium; bila negatif, cahaya diredam. Di sini σ adalah penampang emisi terstimulasi dan N = n, kerapatan semua atom aktif, dan ΔN/N adalah inversi sebagai bagian dari semua atom aktif.',
      ],
      formulas: ['g = σ (N<sub>2</sub> − N<sub>1</sub>) = σ n (ΔN/N)', 'rubi: σ n = 2,5 × 10<sup>−24</sup> × 1,58 × 10<sup>25</sup> = 39,5 m<sup>−1</sup>', 'Nd:YAG: σ n = 2,8 × 10<sup>−23</sup> × 1,38 × 10<sup>26</sup> = 3.864 m<sup>−1</sup>'],
    },
    {
      heading: 'Kesetimbangan termal tidak pernah membalik populasi',
      body: [
        'Tanpa pemompaan, atom berada dalam kesetimbangan termal. Perbandingan populasi dua tingkat mengikuti faktor Boltzmann. Hasilnya selalu kurang dari 1 pada suhu berapa pun, jadi kesetimbangan termal tidak pernah memberi inversi.',
        'Selisih energi tingkat laser rubi 1,786 eV dan Nd:YAG 1,165 eV. Pada 300 K perbandingannya 1,00 × 10⁻³⁰ untuk rubi dan 2,66 × 10⁻²⁰ untuk Nd:YAG: tingkat atas praktis kosong. Bahkan pada 6000 K (hanya sebagai eksperimen pikiran), perbandingannya baru 0,0316 untuk rubi dan 0,105 untuk Nd:YAG.',
      ],
      formulas: ['N<sub>2</sub>/N<sub>1</sub> = exp(−ΔE / kT)'],
    },
    {
      heading: 'Memompa medium',
      body: [
        'Inversi dibuat dengan memompa: energi dari luar (misalnya lampu kilat) menaikkan atom ke pita pompa yang tinggi. Dari sana atom turun sangat cepat ke tingkat atas laser E₂, yang berumur relatif panjang (τ). W adalah laju pompa tiap atom, dan x = Wτ menyatakan seberapa kuat pompa dibanding peluruhan spontan.',
        'Pada keadaan tunak, bagian atom di tingkat atas adalah f₂ = x/(1 + x). Pada rubi τ = 3 ms, jadi x = 1 berarti W = 333 s⁻¹. Pada Nd:YAG τ = 230 μs, jadi x = 1 berarti W = 4.348 s⁻¹.',
      ],
      formulas: ['x = W τ', 'f<sub>2</sub> = x / (1 + x)'],
    },
    {
      heading: 'Tiga tingkat: rubi',
      body: [
        'Pada rubi, tingkat bawah laser adalah tingkat dasar itu sendiri. Inversi baru terjadi bila lebih dari separuh atom berada di tingkat atas, yaitu f₂ > 1/2 atau x > 1. Sebelum itu medium justru meredam cahaya laser. Bobot statistik tingkat dianggap sama, baik untuk perbandingan termal maupun syarat inversi rubi.',
      ],
      formulas: ['ΔN/N = (N<sub>2</sub> − N<sub>1</sub>)/N = 2 f<sub>2</sub> − 1'],
      steps: [
        { text: 'x = 0,5 (pengaturan awal):', formula: 'f<sub>2</sub> = 0,333,  ΔN/N = −0,333,  g = −13,2 m<sup>−1</sup> (meredam)' },
        { text: 'x = 1:', formula: 'f<sub>2</sub> = 0,500,  ΔN/N = 0,  g = 0 (transparan)' },
        { text: 'x = 2:', formula: 'f<sub>2</sub> = 2/3 = 0,667,  ΔN/N = 2 × 2/3 − 1 = 0,333,  g = 39,5 × 0,333 = 13,2 m<sup>−1</sup>' },
        { text: 'x = 5:', formula: 'f<sub>2</sub> = 0,833,  ΔN/N = 0,667,  g = 26,3 m<sup>−1</sup>' },
      ],
    },
    {
      heading: 'Empat tingkat: Nd:YAG',
      body: [
        'Pada Nd:YAG, tingkat bawah laser E₁ berada di atas tingkat dasar dan atom di sana segera turun ke dasar. Akibatnya E₁ praktis kosong, sehingga setiap atom yang sampai di E₂ langsung menambah inversi. Pompa sekecil apa pun (x > 0) sudah memberi g > 0, walau belum tentu cukup untuk melewati rugi rongga; itu dibahas di tingkat Lanjut.',
        'Inilah alasan laser empat tingkat jauh lebih mudah dibuat bekerja daripada laser tiga tingkat.',
      ],
      formulas: ['ΔN/N = N<sub>2</sub>/N = f<sub>2</sub>'],
      steps: [
        { text: 'x = 0,1:', formula: 'f<sub>2</sub> = ΔN/N = 0,0909,  g = 3.864 × 0,0909 = 351 m<sup>−1</sup>' },
        { text: 'x = 0,5:', formula: 'ΔN/N = 0,333,  g = 1.288 m<sup>−1</sup>' },
        { text: 'x = 1:', formula: 'ΔN/N = 0,500,  g = 1.932 m<sup>−1</sup>' },
        { text: 'x = 5:', formula: 'ΔN/N = 0,833,  g = 3.220 m<sup>−1</sup>' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Data medium adalah nilai buku teks yang dibulatkan, ilustratif, bukan data satu alat. Model tunak dengan pompa seragam dan medan cahaya lemah. Pada Nd:YAG nyata tingkat bawah laser E₁ cukup jauh di atas tingkat dasar dan atom di sana cepat turun ke dasar, jadi E₁ praktis kosong, tetapi tidak benar-benar kosong. Perbandingan termal dihitung untuk dua tingkat laser. Bobot statistik tingkat dianggap sama, baik untuk perbandingan termal maupun syarat inversi rubi. Garis laser rubi 694,3 nm berwarna merah tampak; garis Nd:YAG 1064 nm adalah inframerah yang tidak tampak, jadi digambar abu-abu putus-putus.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (rubi, x = 0,5), berapa f₂, ΔN/N, dan g? Apakah rubi menguatkan cahaya?',
    'Pada rubi, cari x yang membuat g tepat 0. Berapa laju pompa W-nya?',
    'Pada rubi, atur x = 5. Berapa g?',
    'Ganti ke Nd:YAG dan atur x = 0,1. Berapa ΔN/N dan g? Mengapa sudah positif?',
    'Naikkan suhu ke 6000 K. Berapa perbandingan termal N₂/N₁ untuk rubi dan untuk Nd:YAG? Apakah ada inversi?',
    'Pada x = 1, bandingkan laju pompa W untuk rubi dan Nd:YAG. Mengapa Nd:YAG butuh W lebih besar untuk x yang sama?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/cavity'),
  sliders: [mediumYag, reflectivity, length, pumpPct],
  lesson: [
    {
      heading: 'Rongga resonator',
      body: [
        'Penguatan satu kali lewat batang biasanya kecil. Karena itu batang medium diletakkan di antara dua cermin: cermin R₁ memantulkan semua cahaya (R₁ = 100 %), dan cermin keluaran memantulkan sebagian (R₂) serta meneruskan sisanya sebagai berkas laser.',
        'Cahaya bolak-balik melewati batang. Dalam satu putaran cahaya melewati batang dua kali, dikuatkan dengan faktor exp(2gL), dilemahkan oleh rugi dalam α (serapan dan hamburan, di sini α = 1 m⁻¹, ilustratif), dan sebagian keluar lewat cermin.',
        'Tekan Mulai untuk melihat cahaya bolak-balik di antara cermin dan sebagian keluar lewat R₂. Di bawah ambang, batang hanya bersinar lemah ke segala arah (emisi spontan) dan tidak ada berkas.',
      ],
      formulas: ['G = R<sub>1</sub> R<sub>2</sub> exp(2 (g − α) L)'],
    },
    {
      heading: 'Syarat ambang',
      body: [
        'Laser mulai bekerja bila penguatan satu putaran G mencapai 1: penguatan tepat menutup semua rugi. Penguatan yang diperlukan disebut penguatan ambang g_th. Dari g_th diperoleh inversi ambang, lalu parameter pompa dan laju pompa ambang.',
      ],
      formulas: [
        'g<sub>th</sub> = α + ln(1/(R<sub>1</sub>R<sub>2</sub>)) / (2L)',
        'ΔN<sub>th</sub>/N = g<sub>th</sub> / (σ n)',
        'rubi: x<sub>th</sub> = (1 + ΔN<sub>th</sub>/N)/(1 − ΔN<sub>th</sub>/N);  Nd:YAG: x<sub>th</sub> = (ΔN<sub>th</sub>/N)/(1 − ΔN<sub>th</sub>/N)',
        'W<sub>th</sub> = x<sub>th</sub> / τ',
      ],
      steps: [
        { text: 'R₂ = 90 %, L = 10 cm:', formula: 'g<sub>th</sub> = 1 + ln(1/0,9)/(2 × 0,1) = 1 + 0,1054/0,2 = 1,527 m<sup>−1</sup>' },
        { text: 'Nd:YAG (σ n = 3.864 m⁻¹):', formula: 'ΔN<sub>th</sub>/N = 1,527/3.864 = 3,951 × 10<sup>−4</sup>,  x<sub>th</sub> = 3,953 × 10<sup>−4</sup>,  W<sub>th</sub> = 1,719 s<sup>−1</sup>' },
        { text: 'Rubi (σ n = 39,5 m⁻¹):', formula: 'ΔN<sub>th</sub>/N = 1,527/39,5 = 0,03865,  x<sub>th</sub> = 1,080,  W<sub>th</sub> = 360,1 s<sup>−1</sup>' },
        { text: 'Rubi butuh laju pompa ambang sekitar 210 kali lebih besar, karena lebih dari separuh atomnya harus diangkat dulu ke tingkat atas.' },
      ],
    },
    {
      heading: 'Di atas ambang: penguatan terkunci',
      body: [
        'Bila dipompa di atas ambang, penguatan tanpa jenuh G₀ lebih dari 1, sehingga cahaya di dalam rongga terus bertambah. Namun cahaya yang kuat memicu emisi terstimulasi yang menguras tingkat atas. Inversi turun sampai penguatan tepat kembali ke g_th. Penguatan satu putaran yang sebenarnya terkunci di 1.',
        'Akibatnya N₂ tetap pada nilai ambangnya. Setiap atom tambahan yang dipompa di atas laju ambang memancarkan satu foton terstimulasi. Pada Nd:YAG dengan pompa 200 %, G₀ = 1,357; pada rubi dengan pompa 200 %, G₀ = 13,41. Pada keduanya penguatan aktualnya 1.',
      ],
    },
    {
      heading: 'Daya keluar',
      body: [
        'Banyaknya foton terstimulasi tiap detik adalah S = (W − W_th)(n − N₂,th) V, dengan V volume batang (jari-jari 3 mm). Hanya sebagian foton yang keluar lewat cermin R₂; sisanya hilang oleh rugi dalam. Bagian yang keluar adalah kopling keluaran.',
      ],
      formulas: ['S = (W − W<sub>th</sub>)(n − N<sub>2,th</sub>) V', 'P = S h ν × ln(1/R<sub>2</sub>) / (ln(1/R<sub>2</sub>) + 2αL)'],
      steps: [
        { text: 'Nd:YAG, R₂ = 90 %, L = 10 cm, pompa 200 % (W = 3,437 s⁻¹):', formula: 'S = 1,719 s<sup>−1</sup> × 1,379 × 10<sup>26</sup> m<sup>−3</sup> × 2,827 × 10<sup>−6</sup> m<sup>3</sup> = 6,703 × 10<sup>20</sup> foton/s' },
        { text: 'Energi foton 1,867 × 10⁻¹⁹ J:', formula: 'S h ν = 125,1 W' },
        { text: 'Kopling keluaran:', formula: '0,1054 / (0,1054 + 0,2) = 0,3450,  P = 125,1 W × 0,3450 = 43,18 W' },
        { text: 'Pada pompa 300 %, kelebihan pompa di atas ambang dua kali lipat, jadi P = 86,36 W. Rubi dengan rongga yang sama memberi 763,4 W pada 200 % dan 1,527 kW pada 300 %.' },
      ],
    },
    {
      heading: 'Batang pendek dan cermin bocor menaikkan ambang',
      body: [
        'Rugi cermin ln(1/R₂) dibagi 2L. Bila R₂ kecil atau batang pendek, rugi per meter batang besar, sehingga g_th dan laju pompa ambang naik. Pada Nd:YAG dengan R₂ = 50 % dan L = 5 cm, g_th = 7,931 m⁻¹ dan W_th = 8,943 s⁻¹. Pompa 200 % hanya 3,437 s⁻¹, di bawah ambang, jadi tidak ada berkas sama sekali (P = 0).',
        'Sebaliknya, R₂ = 99 % dan L = 20 cm menurunkan ambang ke W_th = 1,154 s⁻¹, tetapi pada pompa 200 % daya keluarnya hanya 8,152 W. Cermin yang hampir penuh hanya meneruskan sedikit cahaya (kopling keluaran 0,02451), dan sisanya habis oleh rugi dalam. Pada Nd:YAG ada R₂ terbaik di antara kedua ujung: dengan L = 20 cm dan pompa 200 %, R₂ = 74 % memberi 91,57 W, lebih besar daripada R₂ = 50 % (33,24 W) maupun R₂ = 99 % (8,152 W). Pada rongga awal (L = 10 cm, pompa 200 %) R₂ terbaik sekitar 86 % dengan 45,79 W.',
      ],
    },
    {
      heading: 'Koherensi',
      body: [
        'Emisi terstimulasi menyalin arah, fase, dan panjang gelombang foton pemicu, dan rongga cermin hanya terus menguatkan cahaya yang sejajar sumbunya; karena itu berkas laser sangat searah dan koheren. Koherensi ini hanya disebut di sini dan tidak dimodelkan, begitu pula mode rongga dan lebar garis.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model tunak yang sangat disederhanakan: pompa dan medan seragam, tanpa efisiensi pompa, tanpa serapan jenuh, tanpa lebar garis. Data medium adalah nilai buku teks yang dibulatkan, ilustratif, dan rugi dalam α = 1 m⁻¹ juga ilustratif. Laser rubi nyata umumnya dioperasikan berdenyut, jadi daya ratusan watt sampai beberapa kilowatt untuk rubi adalah daya sesaat model, bukan daya rata-rata alat nyata. Pompa 100 % adalah laju pompa ambang rongga acuan (R₂ = 90 %, L = 10 cm) untuk medium yang dipilih. Berkas Nd:YAG 1064 nm adalah inframerah yang tidak tampak, jadi digambar abu-abu putus-putus.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (Nd:YAG, R₂ = 90 %, L = 10 cm, pompa 200 %), berapa g_th, W_th, dan daya keluar?',
    'Turunkan pompa ke 100 %. Berapa penguatan satu putaran dan daya keluar? Mengapa belum ada berkas?',
    'Naikkan pompa ke 300 %. Berapa daya keluar, dan mengapa tepat dua kali daya pada 200 %?',
    'Atur R₂ = 50 % dan L = 5 cm dengan pompa 200 %. Berapa W_th? Mengapa tidak ada berkas?',
    'Atur R₂ = 99 % dan L = 20 cm dengan pompa 200 %. Berapa W_th dan daya keluar? Mengapa daya lebih kecil walaupun ambangnya lebih rendah?',
    'Pada Nd:YAG dengan L = 20 cm dan pompa 200 %, geser R₂ dari 50 % sampai 99 %. Pada R₂ berapa daya keluar paling besar?',
    'Kembali ke pengaturan awal, lalu ganti medium ke rubi. Berapa W_th, G₀, dan daya keluar?',
  ],
};

const manifest: ModuleManifest = {
  id: 'laser',
  title: 'Laser dan Emisi Terstimulasi: Inversi Populasi dan Ambang Laser',
  summary:
    'Atur populasi atom, kuat pompa, cermin, dan panjang batang untuk melihat emisi terstimulasi, inversi populasi pada rubi dan Nd:YAG, serta ambang dan daya keluar laser.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
