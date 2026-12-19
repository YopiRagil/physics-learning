import type { LevelConfig, ModuleManifest } from '@/core/types';

// Diffraction, grating and thin-film module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until
// a physics reviewer has checked the physics and the wording. Numbers in the lessons come from core/physics/diffraction.ts
// (Fraunhofer single slit, ideal grating at normal incidence, thin film in air at normal incidence with two equally strong
// reflected beams). All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/single'),
  sliders: [
    { id: 'wavelength', label: 'Panjang gelombang (λ)', kind: 'range', unit: 'nm', min: 400, max: 700, step: 10, default: 600 },
    { id: 'slit', label: 'Lebar celah (a)', kind: 'range', unit: 'mm', min: 0.05, max: 0.5, step: 0.05, default: 0.2 },
  ],
  lesson: [
    {
      heading: 'Cahaya bisa melentur',
      body: [
        'Gelombang yang melewati celah sempit tidak hanya lurus ke depan, tetapi juga menyebar ke samping. Peristiwa ini disebut difraksi. Gelombang air yang melewati celah di pemecah ombak dan bunyi yang terdengar dari balik pintu terbuka adalah contohnya.',
        'Cahaya juga gelombang, jadi cahaya juga mengalami difraksi. Panjang gelombang cahaya tampak sangat kecil, sekitar 400 sampai 700 nm (1 nm = 10⁻⁹ m), sehingga penyebarannya baru terlihat jelas bila celahnya sangat sempit, misalnya sepersekian milimeter.',
        'Di layar yang jauh, cahaya dari satu celah membentuk pola: pita terang lebar di tengah, diapit pita gelap dan pita terang yang jauh lebih redup.',
      ],
    },
    {
      heading: 'Asal pita gelap',
      body: [
        'Menurut prinsip Huygens, setiap titik di dalam celah memancarkan gelombang kecil. Bayangkan celah dibagi dua bagian sama lebar, atas dan bawah. Untuk arah tertentu, gelombang dari tepi atas menempuh jarak setengah panjang gelombang lebih pendek daripada gelombang dari titik tengah celah.',
        'Pada arah itu setiap titik di bagian atas punya pasangan di bagian bawah yang berlawanan fase, sehingga semuanya saling meniadakan dan terbentuk pita gelap. Ini terjadi ketika a sin θ = λ. Dengan membagi celah menjadi 4, 6, dan seterusnya, didapat pita gelap berikutnya.',
      ],
      formulas: ['a sin θ = m λ,   m = 1, 2, 3, …   (pita gelap)'],
    },
    {
      heading: 'Lebar pita terang pusat',
      body: [
        'Pita terang pusat dibatasi oleh dua minimum pertama (m = 1) di kiri dan kanan. Pada layar berjarak L, minimum pertama berada sejauh y₁ = L tan θ₁ dari pusat, jadi lebar pita pusat adalah 2L tan θ₁. Karena sudutnya sangat kecil, tan θ₁ hampir sama dengan sin θ₁, sehingga lebarnya kira-kira 2λL / a.',
      ],
      formulas: ['lebar pita pusat = 2 L tan θ<sub>1</sub> ≈ 2 λ L / a'],
      steps: [
        { text: 'Pengaturan awal: λ = 600 nm, a = 0,20 mm, L = 2,0 m.', formula: 'sin θ<sub>1</sub> = 600 × 10⁻⁹ m / 0,20 × 10⁻³ m = 0,00300' },
        { text: 'Sudutnya θ₁ = 0,00300 rad, atau 0,172°. Sudut sekecil ini tidak mungkin digambar sesuai skala, jadi gambar susunan di layar tidak berskala.' },
        { text: 'Lebar pita pusat:', formula: '2 × 2,0 m × tan 0,172° = 0,0120 m = 12,0 mm' },
        { text: 'Minimum kedua ada di 12,00 mm dari pusat, jadi pita terang samping pertama selebar 6,00 mm. Pita terang pusat dua kali lebar pita samping.' },
      ],
    },
    {
      heading: 'Celah lebih sempit, pola lebih lebar',
      body: [
        'Rumus 2λL / a menunjukkan bahwa lebar pola berbanding terbalik dengan lebar celah. Banyak orang mengira celah yang lebih sempit membuat pola lebih sempit, padahal yang terjadi sebaliknya: makin sempit celah, makin lebar cahaya menyebar.',
      ],
      steps: [
        { text: 'Celah dipersempit dari 0,20 mm menjadi 0,10 mm (λ tetap 600 nm): lebar pita pusat menjadi 24,0 mm, dua kali semula.' },
        { text: 'Panjang gelombang juga berpengaruh. Dengan a = 0,20 mm, cahaya 400 nm (ungu) memberi lebar 8,0 mm, sedangkan cahaya 700 nm (merah) memberi 14,0 mm.' },
        { text: 'Celah tersempit di simulasi (0,05 mm) dengan cahaya 700 nm memberi lebar 56,0 mm, sudut minimum pertamanya 0,802°.' },
      ],
    },
    {
      heading: 'Pola intensitas',
      body: [
        'Grafik di bawah gambar menunjukkan intensitas relatif I / I₀ terhadap posisi di layar, dengan skala posisi tetap dari −30 mm sampai 30 mm. Intensitas nol tepat di setiap minimum, dan pita terang samping jauh lebih redup daripada pita pusat: puncak pita samping pertama hanya sekitar 4,7% dari puncak pusat.',
        'Strip berwarna di atas grafik adalah gambaran pola di layar. Kecerahannya sengaja dipertegas supaya pita samping yang redup masih terlihat.',
      ],
      formulas: ['I / I<sub>0</sub> = (sin β / β)²,   β = π a sin θ / λ'],
    },
    {
      heading: 'Catatan model',
      body: [
        'Simulasi menganggap cahaya hanya satu panjang gelombang (satu warna) dan layar jauh dari celah, sehingga berlaku pola Fraunhofer. Jarak celah ke layar dibuat tetap 2,0 m. Warna di layar hanya perkiraan, karena warna sebenarnya bergantung pada layar perangkat dan mata.',
      ],
    },
  ],
  tryThis: [
    'Setel λ = 600 nm dan a = 0,20 mm. Berapa lebar pita terang pusat dan di mana minimum pertamanya?',
    'Perkecil lebar celah menjadi 0,10 mm. Berapa kali lebar pita pusat berubah?',
    'Tetapkan a = 0,20 mm lalu ubah λ dari 400 nm ke 700 nm. Warna mana yang polanya paling lebar, dan berapa lebarnya?',
    'Setel λ = 700 nm dan a = 0,05 mm. Berapa sudut minimum pertama dalam derajat?',
    'Pada pengaturan awal, berapa jarak minimum kedua dari pusat? Mengapa pita terang pusat dua kali lebar pita terang samping?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/grating'),
  sliders: [
    { id: 'wavelength', label: 'Panjang gelombang (λ)', kind: 'range', unit: 'nm', min: 400, max: 700, step: 10, default: 600 },
    { id: 'lines', label: 'Garis per milimeter (N)', kind: 'range', unit: 'garis/mm', min: 100, max: 600, step: 100, default: 300 },
  ],
  lesson: [
    {
      heading: 'Kisi difraksi',
      body: [
        'Kisi difraksi adalah lempeng dengan sangat banyak celah sejajar yang jaraknya sama. Kisi biasanya disebut dengan jumlah garis (celah) per milimeter, N. Jarak antara dua celah berdekatan adalah d = 1 / N.',
        'Kisi 300 garis/mm punya d = 1/300 mm = 3,333 μm (1 μm = 10⁻⁶ m). Makin banyak garis per milimeter, makin rapat celahnya.',
      ],
      formulas: ['d = 1 / N'],
    },
    {
      heading: 'Syarat garis terang',
      body: [
        'Cahaya dari dua celah berdekatan yang menuju arah θ punya selisih jarak tempuh d sin θ. Bila selisih ini tepat kelipatan bulat panjang gelombang, cahaya dari semua celah tiba sefase dan saling menguatkan. Arah ini disebut orde m.',
        'Karena celahnya sangat banyak, sedikit saja bergeser dari arah itu, cahaya dari celah-celah yang berbeda sudah saling meniadakan. Hasilnya garis terang yang tajam dan terang, dengan daerah hampir gelap di antaranya. Jadi pola kisi berasal dari interferensi banyak celah, bukan sekadar penyebaran warna.',
      ],
      formulas: ['d sin θ = m λ,   m = 0, 1, 2, …'],
      steps: [
        { text: 'Pengaturan awal: λ = 600 nm, N = 300 garis/mm, d = 3,333 μm.', formula: 'sin θ<sub>1</sub> = 600 nm / 3,333 μm = 0,1800 → θ<sub>1</sub> = 10,37°' },
        { text: 'Orde 2 dan 3 dihitung dengan cara yang sama: θ₂ = 21,10° dan θ₃ = 32,68°. Sudut orde tidak naik sebanding dengan m, karena yang sebanding adalah sin θ.' },
        { text: 'Orde 0 (m = 0) adalah berkas yang lurus ke depan. Orde negatif berada di sisi lain dengan sudut yang sama.' },
      ],
    },
    {
      heading: 'Orde tidak tak terbatas',
      body: [
        'Nilai sin θ tidak mungkin lebih dari 1, jadi orde m hanya ada bila m λ lebih kecil dari d. Bila m λ tepat sama dengan d, sudutnya 90°: cahaya berjalan sejajar permukaan kisi dan tidak sampai ke layar, jadi orde itu juga tidak dihitung.',
      ],
      formulas: ['orde ada bila m λ &lt; d'],
      steps: [
        { text: 'Pengaturan awal: d / λ = 3,333 μm / 0,600 μm = 5,56, jadi orde tertinggi m = 5 dengan θ₅ = 64,16°. Orde 6 tidak ada karena 6λ = 3,600 μm lebih besar dari d.' },
        { text: 'Kisi 600 garis/mm dengan cahaya 700 nm: d = 1,667 μm, 2λ = 1,400 μm masih lebih kecil dari d, tetapi 3λ = 2,100 μm sudah lebih besar. Orde tertingginya 2 (θ₂ = 57,14°), sehingga hanya ada 5 garis terang.' },
        { text: 'Kisi 500 garis/mm dengan cahaya 400 nm: d = 2,000 μm dan 5λ = 2,000 μm tepat sama dengan d, jadi orde tertingginya 4.' },
      ],
    },
    {
      heading: 'Warna-warni dari cahaya putih',
      body: [
        'Sudut setiap orde bergantung pada panjang gelombang. Pada kisi 300 garis/mm, orde 1 cahaya ungu 400 nm berada pada 6,89°, sedangkan orde 1 cahaya merah 700 nm pada 12,12°. Bila kisi disinari cahaya putih, setiap orde terurai menjadi spektrum dari ungu (paling dekat ke pusat) sampai merah.',
        'Hanya orde 0 yang tidak terurai, karena untuk m = 0 semua warna lurus ke depan. Urutan warnanya juga kebalikan prisma: pada kisi, cahaya merah dibelokkan paling jauh.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Simulasi memakai cahaya satu warna yang datang tegak lurus pada kisi ideal dengan sangat banyak celah. Sudut di gambar digambar sesuai hasil hitungan, tetapi jarak ke layar dan lebar garis tidak berskala. Warna hanya perkiraan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa sudut orde 1 dan berapa orde tertinggi? Berapa sudut orde tertinggi itu?',
    'Naikkan N menjadi 600 garis/mm dengan λ = 600 nm. Berapa jarak antarcelah dan berapa orde yang masih ada?',
    'Setel λ = 700 nm dan N = 600 garis/mm. Berapa jumlah garis terang seluruhnya?',
    'Dengan N = 300 garis/mm, bandingkan sudut orde 1 untuk λ = 400 nm dan λ = 700 nm. Warna mana yang dibelokkan lebih jauh?',
    'Setel N = 500 garis/mm dan λ = 400 nm. Mengapa orde 5 tidak ada padahal 5λ tepat sama dengan d?',
    'Setel N = 100 garis/mm dan λ = 400 nm. Berapa orde tertinggi dan sudutnya?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/film'),
  sliders: [
    { id: 'thickness', label: 'Tebal lapisan (t)', kind: 'range', unit: 'nm', min: 50, max: 600, step: 10, default: 200 },
    {
      id: 'index',
      label: 'Indeks bias lapisan (n)',
      kind: 'choice',
      options: [
        { value: '1.33', label: '1,33 (kira-kira air sabun)' },
        { value: '1.40', label: '1,40' },
        { value: '1.50', label: '1,50 (kira-kira kaca)' },
      ],
      default: '1.33',
    },
  ],
  lesson: [
    {
      heading: 'Dua berkas pantul',
      body: [
        'Warna-warni pada gelembung sabun dan lapisan minyak tipis di atas air (pembalikan fasenya sama bila indeks bias minyak lebih besar daripada air) tidak berasal dari pigmen, tetapi dari interferensi cahaya. Ketika cahaya mengenai lapisan tipis, sebagian dipantulkan permukaan atas (berkas 1). Sisanya masuk ke lapisan, dipantulkan permukaan bawah, lalu keluar lagi (berkas 2).',
        'Berkas 2 menempuh jarak tambahan dua kali tebal lapisan, 2t. Di dalam lapisan panjang gelombangnya lebih pendek, λ / n, jadi jarak tambahan itu setara dengan beda lintasan optik 2nt.',
      ],
      formulas: ['beda lintasan optik = 2 n t'],
    },
    {
      heading: 'Pembalikan fase',
      body: [
        'Cahaya yang dipantulkan oleh bahan dengan indeks bias lebih besar mengalami pembalikan fase, setara dengan tambahan setengah panjang gelombang. Di permukaan atas, cahaya dari udara dipantulkan lapisan (indeks lebih besar), jadi berkas 1 membalik fase. Di permukaan bawah, cahaya di dalam lapisan dipantulkan udara (indeks lebih kecil), jadi berkas 2 tidak membalik fase.',
        'Akibatnya syarat terang dan gelap bergeser setengah panjang gelombang dibanding perkiraan biasa.',
      ],
      formulas: [
        '2 n t = (m + ½) λ → λ = 4 n t / (2m + 1)   (diperkuat)',
        '2 n t = m λ,   m = 1, 2, …   (dilemahkan)',
      ],
    },
    {
      heading: 'Pantulan relatif',
      body: [
        'Bila kedua berkas dianggap sama kuat, kekuatan pantulan untuk setiap panjang gelombang sebanding dengan sin²(2πnt / λ). Nilai 1 berarti kedua berkas saling menguatkan penuh, nilai 0 berarti saling meniadakan. Grafik di layar menampilkan nilai ini dari 380 nm sampai 750 nm.',
        'Dalam kenyataan berkas 2 sedikit lebih lemah daripada berkas 1 dan ada pantulan berulang yang lebih lemah lagi; untuk lapisan di udara hasil akhirnya tetap nol pada syarat gelap, dan bentuk kurvanya hampir sama dengan sin². Anggapan sama kuat ini adalah idealisasi supaya polanya mudah dilihat. Nilai di grafik hanya relatif; pantulan sebenarnya hanya beberapa persen.',
      ],
      formulas: ['R<sub>rel</sub> = sin²(2π n t / λ)'],
    },
    {
      heading: 'Contoh: pengaturan awal',
      body: ['Ambil t = 200 nm dan n = 1,33.'],
      steps: [
        { text: 'Beda lintasan optik dan 4nt:', formula: '2 n t = 2 × 1,33 × 200 nm = 532 nm,   4 n t = 1.064 nm' },
        { text: 'Panjang gelombang yang diperkuat: 1.064 nm (m = 0, inframerah) dan 1.064 / 3 = 354,7 nm (m = 1, ultraungu). Keduanya di luar cahaya tampak.' },
        { text: 'Panjang gelombang yang dilemahkan: 2nt / 1 = 532 nm (hijau). Pantulan pada 550 nm hanya 0,01.' },
        { text: 'Pada 600 nm:', formula: 'sin²(2π × 1,33 × 200 / 600) = sin²(2,786 rad) = 0,12' },
        { text: 'Pantulan pada 450 nm dan 650 nm sama-sama 0,29. Hijau dilemahkan, sedangkan ujung biru dan merah dipantulkan lebih kuat, jadi warna pantulannya kira-kira keunguan.' },
      ],
    },
    {
      heading: 'Contoh: lapisan yang memantulkan hijau',
      steps: [
        { text: 'Ambil t = 300 nm dan n = 1,33: 4nt = 1.596 nm.' },
        { text: 'Untuk m = 1:', formula: 'λ = 1.596 nm / 3 = 532 nm' },
        { text: 'Cahaya hijau 532 nm diperkuat penuh, sedangkan pantulan pada 450 nm dan 650 nm hanya 0,43. Lapisan ini kira-kira tampak kehijauan.' },
      ],
    },
    {
      heading: 'Makin tebal tidak selalu makin cerah',
      body: [
        'Pantulan berubah secara periodik terhadap tebal lapisan. Untuk cahaya 600 nm dan n = 1,33, pantulan berulang setiap tambahan tebal λ / 2n = 225,6 nm. Contohnya, pantulan pada 600 nm bernilai 0,97 untuk t = 100 nm, 0,12 untuk t = 200 nm, dan 0,74 untuk t = 300 nm.',
        'Pada lapisan yang lebih tebal, beberapa panjang gelombang tampak diperkuat sekaligus. Dengan t = 600 nm dan n = 1,50, yang diperkuat adalah 720 nm, 514,3 nm, dan 400 nm. Bila lapisan jauh lebih tebal lagi, sangat banyak warna diperkuat dan dilemahkan berselang-seling sehingga warnanya bercampur dan tidak lagi tampak berwarna.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Simulasi memakai lapisan dengan udara di kedua sisinya dan cahaya yang datang tegak lurus. Sinar di gambar dibuat miring hanya supaya kedua berkas terlihat terpisah. Panjang gelombang yang dipakai adalah panjang gelombang di udara.',
        'Warna lapisan di gambar dihitung kasar dari grafik pantulan dan warna perkiraan setiap panjang gelombang. Warna sebenarnya bergantung pada sumber cahaya, layar perangkat, dan mata. Nilai indeks bias 1,33 dan 1,50 adalah nilai buku teks yang dibulatkan, sedangkan 1,40 hanyalah nilai contoh.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa 4nt? Adakah panjang gelombang tampak yang diperkuat penuh?',
    'Setel t = 300 nm dan n = 1,33. Panjang gelombang tampak mana yang diperkuat, dan apa warnanya?',
    'Setel t = 250 nm dan n = 1,50. Panjang gelombang tampak mana yang diperkuat?',
    'Dengan n = 1,33, naikkan t dari 100 nm ke 200 nm lalu ke 300 nm sambil membaca pantulan pada 600 nm. Apakah pantulannya terus naik?',
    'Setel t = 600 nm dan n = 1,50. Berapa panjang gelombang tampak yang diperkuat sekaligus?',
    'Mengapa warna gelembung sabun berubah-ubah padahal sabunnya tidak berwarna?',
  ],
};

const manifest: ModuleManifest = {
  id: 'diffraction',
  title: 'Difraksi, Kisi, dan Lapisan Tipis',
  summary:
    'Difraksi celah tunggal dan lebar pita terang pusat, kisi difraksi dengan orde terangnya, dan warna lapisan tipis dari interferensi dua berkas pantul.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
