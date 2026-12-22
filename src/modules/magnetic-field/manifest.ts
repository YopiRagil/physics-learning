import type { LevelConfig, ModuleManifest } from '@/core/types';

// Magnetic field of currents, force on a wire and the electric motor. Learner-facing text is a DRAFT: `reviewed` stays false
// per level until a physics reviewer has checked the physics and the wording. Infinitely long straight wire, uniform field,
// rigid flat coil of fixed area 20 cm^2, schematic commutator. Numbers in the lessons come from core/physics/magnetic-field.ts.

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/wire'),
  animated: false,
  play: 'distance',
  sliders: [
    { id: 'current', label: 'Arus di kawat (I)', kind: 'range', unit: 'A', min: 1, max: 50, step: 1, default: 10 },
    { id: 'distance', label: 'Jarak titik P dari kawat (r)', kind: 'range', unit: 'cm', min: 1, max: 20, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Arus listrik menghasilkan medan magnet',
      body: [
        'Jarum kompas yang diletakkan di dekat kawat berarus biasanya menyimpang (misalnya bila kawat dibentangkan utara–selatan di atas kompas). Artinya arus listrik menghasilkan medan magnet di sekitarnya, sama seperti magnet batang.',
        'Untuk kawat lurus yang panjang, garis medan magnetnya berbentuk lingkaran-lingkaran yang pusatnya di kawat. Lingkaran itu terletak pada bidang yang tegak lurus kawat. Makin jauh dari kawat, medannya makin lemah.',
      ],
    },
    {
      heading: 'Arah medan: kaidah tangan kanan',
      body: [
        'Bayangkan tangan kanan menggenggam kawat dengan ibu jari menunjuk arah arus. Lipatan keempat jari lain menunjukkan arah garis medan yang melingkari kawat.',
        'Simulasi melihat kawat dari ujungnya. Tanda ⊙ berarti arus keluar dari bidang gambar, ke arah kita. Dengan kaidah tangan kanan, garis medannya berputar berlawanan arah jarum jam. Bila arus dibalik (tanda ⊗, masuk bidang), garis medan berputar searah jarum jam.',
        'Di setiap titik, arah medan menyinggung lingkaran yang melalui titik itu. Di titik P yang berada di kanan kawat, medannya mengarah ke atas.',
      ],
    },
    {
      heading: 'Besar medan di sekitar kawat lurus',
      body: [
        'Kuat medan magnet B sebanding dengan arus I dan berbanding terbalik dengan jarak r dari kawat. Satuannya tesla (T). Medan di sekitar kawat biasanya kecil, jadi sering ditulis dalam mikrotesla (1 μT = 10⁻⁶ T) atau militesla (1 mT = 10⁻³ T).',
        'Konstanta μ₀ = 1,257 × 10⁻⁶ N/A² adalah permeabilitas vakum (nilai dibulatkan). Sebagai pembanding, medan magnet Bumi di permukaan kira-kira 25 sampai 65 μT, bergantung pada tempatnya.',
      ],
      formulas: ['B = μ<sub>0</sub> I / (2π r)'],
    },
    {
      heading: 'Dua kawat sejajar',
      body: [
        'Bila ada kawat kedua yang sejajar pada jarak r, kawat kedua itu berada di dalam medan kawat pertama, sehingga mendapat gaya magnet. Gaya per meter panjangnya sebanding dengan kedua arus dan berbanding terbalik dengan jarak.',
        'Bila kedua arus searah, kedua kawat saling menarik. Bila arusnya berlawanan arah, kedua kawat saling menolak. Simulasi menghitung kawat kedua dengan arus sama besar dan searah, jadi gayanya tarik-menarik.',
      ],
      formulas: ['F / ℓ = μ<sub>0</sub> I<sub>1</sub> I<sub>2</sub> / (2π r)', 'Arus sama besar: F / ℓ = μ<sub>0</sub> I² / (2π r) = B I'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: I = 10 A dan r = 5 cm = 0,05 m.'],
      steps: [
        { text: 'Kuat medan di P:', formula: 'B = 1,257 × 10<sup>−6</sup> × 10 / (2π × 0,05) = 4,00 × 10<sup>−5</sup> T = 40,0 μT' },
        { text: 'Nilai ini setara dengan medan magnet Bumi, yang kira-kira 25 sampai 65 μT.' },
        { text: 'Gaya per meter antara dua kawat sejajar berarus 10 A:', formula: 'F / ℓ = B I = 40,0 × 10<sup>−6</sup> T × 10 A = 4,00 × 10<sup>−4</sup> N/m' },
        { text: 'Gandakan arus menjadi 20 A: B menjadi 2 kali, 80,0 μT, tetapi gaya per meter menjadi 4 kali, 1,60 × 10⁻³ N/m, karena kedua arus sama-sama naik.' },
        { text: 'Kembali ke 10 A, lalu gandakan jarak menjadi 10 cm: B turun separuh menjadi 20,0 μT dan gaya per meter turun separuh menjadi 2,00 × 10⁻⁴ N/m.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Lingkaran biru tipis adalah garis medan pada jarak 4, 8, 12, 16, dan 20 cm; makin jauh makin pudar karena medannya makin lemah. Lingkaran putus-putus melalui titik P. Panah B di P hanya menunjukkan arah; besarnya dibaca dari angka.',
        'Jarak digambar dengan skala yang sama, kecuali untuk r = 1 dan 2 cm: di sana titik P digambar lebih jauh (kira-kira seperti 2,5 dan 2,7 cm) supaya tidak tertutup lambang kawat, tetapi r = 1 cm tetap tampak lebih dekat daripada r = 2 cm. Kawat dianggap lurus dan sangat panjang.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (10 A, 5 cm), hitung B dengan tangan dari B = μ₀ I / (2π r), lalu cocokkan dengan layar (40,0 μT).',
    'Gandakan arus dari 10 A menjadi 20 A. Berapa kali B berubah? Berapa kali gaya per meter antara dua kawat berubah, dan mengapa berbeda?',
    'Dengan I = 10 A, geser r dari 5 cm ke 10 cm. Berapa B sekarang?',
    'Dengan I = 10 A, pada jarak berapa B tepat 25,0 μT, batas bawah perkiraan medan Bumi?',
    'Atur I = 50 A dan r = 1 cm. Berapa B, dan awalan satuan apa yang dipakai layar?',
    'Bila arus dibalik sehingga masuk bidang gambar (tidak bisa diatur di simulasi; pakai kaidah tangan kanan), ke mana arah garis medan dan arah B di titik P?',
    'Bila arus di kawat kedua berlawanan arah dengan kawat pertama (tidak bisa diatur di simulasi; pakai kaidah tangan kanan), apakah kedua kawat saling menarik atau menolak?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/force'),
  animated: false,
  play: 'angle',
  sliders: [
    { id: 'field', label: 'Kuat medan (B)', kind: 'range', unit: 'T', min: 0.05, max: 1, step: 0.05, default: 0.1 },
    { id: 'current', label: 'Arus di kawat (I)', kind: 'range', unit: 'A', min: 1, max: 20, step: 1, default: 5 },
    { id: 'length', label: 'Panjang kawat dalam medan (L)', kind: 'range', unit: 'm', min: 0.1, max: 1, step: 0.1, default: 0.5 },
    { id: 'angle', label: 'Sudut kawat dan medan (θ)', kind: 'range', unit: '°', min: 0, max: 90, step: 5, default: 90 },
  ],
  lesson: [
    {
      heading: 'Gaya magnet pada kawat berarus',
      body: [
        'Kawat berarus yang berada di dalam medan magnet mendapat gaya. Gaya ini muncul karena muatan yang bergerak di dalam kawat masing-masing didorong oleh medan magnet, dan dorongan itu diteruskan ke kawat.',
        'Besar gaya sebanding dengan kuat medan B, arus I, dan panjang kawat L yang berada di dalam medan. Gaya juga bergantung pada sudut θ antara kawat (arah arus) dan arah medan: terbesar bila kawat tegak lurus medan (θ = 90°) dan nol bila kawat sejajar medan (θ = 0°).',
      ],
      formulas: ['F = B I L sin θ'],
    },
    {
      heading: 'Arah gaya: kaidah tangan kanan',
      body: [
        'Buka telapak tangan kanan. Arahkan ibu jari ke arah arus I dan keempat jari lain ke arah medan B. Telapak tangan mendorong ke arah gaya F. Gaya selalu tegak lurus terhadap kawat dan terhadap medan.',
        'Di simulasi, medan mengarah dari kutub N ke kutub S (ke kanan), dan kawat terletak di bidang gambar yang sama dengan arus mengalir ke kanan bawah. Gaya yang dihasilkan tegak lurus bidang gambar, keluar ke arah kita (tanda ⊙). Bila arah arus atau arah medan dibalik, gaya berbalik masuk ke bidang gambar (tanda ⊗).',
      ],
      formulas: ['Bentuk vektor: <b>F</b> = I <b>L</b> × <b>B</b>'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: B = 0,10 T, I = 5 A, L = 0,5 m, θ = 90°.'],
      steps: [
        { text: 'Gaya pada kawat:', formula: 'F = 0,10 T × 5 A × 0,5 m × sin 90° = 0,250 N' },
        { text: 'Ubah θ menjadi 30°. Karena sin 30° = 0,5, gayanya tinggal setengah:', formula: 'F = 0,10 × 5 × 0,5 × 0,5 = 0,125 N' },
        { text: 'Pada θ = 45°, sin 45° = 0,707, jadi F = 0,177 N. Pada θ = 0°, kawat sejajar medan dan F = 0.' },
        { text: 'Kembali ke θ = 90°. Menggandakan B, I, atau L masing-masing menggandakan gaya menjadi 0,500 N.' },
        { text: 'Pengaturan terbesar di simulasi (1,00 T, 20 A, 1,0 m, 90°) memberi F = 20,0 N.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Garis biru adalah medan seragam dari N ke S. Kawat digambar sebagai panah kuning; ujung panahnya menunjukkan arah arus. Busur θ menunjukkan sudut antara kawat dan garis putus-putus yang searah medan. Panjang kawat dan sudutnya digambar dengan skala.',
        'Gaya menunjuk keluar dari bidang gambar, ke arah kita, jadi tidak bisa digambar sebagai panah di bidang gambar. Gaya ditandai dengan lingkaran bertitik (⊙) merah muda di tengah kawat, berlabel F dan "keluar bidang". Warnanya merah muda karena di sini ⊙ menandai arah gaya, bukan arah arus seperti di tingkat Dasar dan Lanjut. Besar gaya tidak digambar, jadi dibaca dari angka. Medan dianggap seragam di seluruh panjang L dan nol di luarnya.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (0,10 T, 5 A, 0,5 m, 90°), hitung F dengan tangan dan cocokkan dengan layar (0,250 N).',
    'Ubah θ menjadi 30°. Berapa F sekarang, dan berapa bagian dari gaya pada 90°?',
    'Atur θ = 0°. Berapa gayanya? Jelaskan dengan posisi kawat terhadap medan.',
    'Kembali ke θ = 90°, lalu gandakan arus dari 5 A menjadi 10 A. Berapa F sekarang?',
    'Cari pengaturan yang memberi gaya terbesar di simulasi. Berapa nilainya?',
    'Ke mana arah gaya bila arah arus dibalik tetapi medan tetap? Bagaimana bila arus dan medan sama-sama dibalik? (Tidak bisa diatur di simulasi; pakai kaidah tangan kanan.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/motor'),
  animated: true,
  sliders: [
    { id: 'turns', label: 'Jumlah lilitan (N)', kind: 'range', unit: 'lilitan', min: 10, max: 200, step: 10, default: 50 },
    { id: 'current', label: 'Arus di kumparan (I)', kind: 'range', unit: 'A', min: 0.5, max: 5, step: 0.5, default: 2 },
    { id: 'field', label: 'Kuat medan (B)', kind: 'range', unit: 'T', min: 0.05, max: 0.5, step: 0.05, default: 0.2 },
    { id: 'angle', label: 'Sudut normal kumparan dan medan (θ)', kind: 'range', unit: '°', min: 0, max: 180, step: 5, default: 90 },
  ],
  lesson: [
    {
      heading: 'Kumparan berarus dalam medan magnet',
      body: [
        'Ambil kumparan datar berbentuk persegi panjang yang dapat berputar pada sumbunya, di dalam medan magnet seragam. Pada kedua sisi panjangnya, arus mengalir berlawanan arah, jadi gaya magnet pada kedua sisi itu sama besar tetapi berlawanan arah.',
        'Kedua gaya itu tidak segaris, sehingga membentuk pasangan gaya (kopel) yang memutar kumparan. Inilah prinsip motor listrik arus searah.',
      ],
    },
    {
      heading: 'Torsi pada kumparan',
      body: [
        'Posisi kumparan dinyatakan dengan sudut θ antara normal kumparan (garis tegak lurus bidang kumparan) dan arah medan. Arah normal ditentukan dengan kaidah tangan kanan: bila keempat jari mengikuti arah arus di kumparan, ibu jari menunjuk arah normal.',
        'Gaya pada tiap sisi panjang tidak bergantung pada θ; yang berubah adalah lengan gayanya. Karena itu torsi sebanding dengan sin θ: terbesar pada θ = 90° (bidang kumparan sejajar medan) dan nol pada θ = 0° dan 180° (bidang kumparan tegak lurus medan). Torsi selalu berusaha memutar normal kumparan menuju arah medan.',
        'Torsi juga sebanding dengan jumlah lilitan N, arus I, luas kumparan A, dan kuat medan B. Di simulasi luas kumparan tetap 20 cm² = 2,0 × 10⁻³ m².',
      ],
      formulas: ['τ = N I A B sin θ', 'τ<sub>maks</sub> = N I A B (pada θ = 90°)'],
    },
    {
      heading: 'Komutator',
      body: [
        'Bila arus di kumparan selalu searah, torsi berbalik arah setelah kumparan melewati posisi torsi nol (bidang kumparan tegak lurus medan). Kumparan lalu hanya berayun bolak-balik di sekitar posisi itu, tidak berputar terus.',
        'Komutator adalah cincin belah yang ikut berputar bersama kumparan dan bersentuhan dengan dua sikat. Setiap setengah putaran, tepat di posisi torsi nol, komutator membalik arah arus di kumparan. Akibatnya torsi selalu searah dan kumparan terus berputar. Pada grafik, garis utuh menunjukkan torsi dengan komutator, garis putus-putus tanpa komutator.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: N = 50 lilitan, I = 2,0 A, B = 0,20 T, A = 20 cm².'],
      steps: [
        { text: 'Torsi maksimum, pada θ = 90°:', formula: 'τ<sub>maks</sub> = 50 × 2,0 A × 2,0 × 10<sup>−3</sup> m² × 0,20 T = 0,0400 N·m' },
        { text: 'Pada θ = 30°, sin 30° = 0,5:', formula: 'τ = 0,0400 × 0,5 = 0,0200 N·m' },
        { text: 'Pada θ = 150° torsinya juga 0,0200 N·m, karena sin 150° = sin 30°. Pada θ = 0° dan 180° torsinya nol.' },
        { text: 'Menggandakan N menjadi 100 atau I menjadi 4,0 A menggandakan torsi maksimum menjadi 0,0800 N·m.' },
        { text: 'Pengaturan terbesar di simulasi (200 lilitan, 5,0 A, 0,50 T) memberi torsi maksimum 1,00 N·m.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Kumparan berada di antara kutub N (merah) dan S (biru) dan berputar pada sumbunya. Panah putih pada kedua sisi panjang menunjukkan arah arus, panah hijau n adalah normal kumparan, dan busur θ menunjukkan sudutnya terhadap medan B. Geser gambar untuk melihatnya dari arah lain.',
        'Panah merah muda adalah gaya pada kedua sisi. Besar gaya pada tiap sisi memang tidak bergantung pada θ, tetapi panjang panah juga tidak berubah dengan N, I, dan B: besar gaya tidak digambar dengan skala. Pada grafik, titik ungu menandai torsi pada sudut saat itu.',
        'Tekan Mulai untuk memutar motor. Kumparan mulai dari sudut yang kamu pilih. Setiap kali θ mencapai 0°, komutator (dua setengah cincin di ujung sumbu) membalik arus, sehingga θ dihitung lagi dari 180° dan torsinya tetap searah. Bila mulai dari 0° atau 180°, torsinya nol dan motor hanya bisa jalan karena didorong sedikit. Kecepatan putarnya hanya skema.',
        'Kumparan dianggap kaku dan medan seragam. Motor nyata juga mengalami gesekan dan GGL induksi balik yang tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (50 lilitan, 2,0 A, 0,20 T, 90°), hitung τ dengan tangan dan cocokkan dengan layar (0,0400 N·m).',
    'Atur θ = 30°, lalu θ = 150°. Berapa torsinya pada masing-masing sudut, dan mengapa sama?',
    'Atur θ = 0°. Berapa torsinya? Perhatikan arah kedua panah gaya: mengapa keduanya tidak memutar kumparan?',
    'Kembali ke θ = 90°, lalu gandakan N dari 50 menjadi 100. Berapa torsi maksimum sekarang?',
    'Cari pengaturan dengan torsi maksimum terbesar di simulasi. Berapa nilainya?',
    'Lihat garis putus-putus pada grafik. Apa yang terjadi pada torsi setelah setengah putaran bila tidak ada komutator?',
  ],
};

const manifest: ModuleManifest = {
  id: 'magnetic-field',
  title: 'Medan Magnet Arus, Gaya pada Kawat, dan Motor Listrik',
  summary: 'Hitung medan magnet kawat berarus, gaya pada kawat dalam medan magnet, dan torsi pada kumparan motor.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
