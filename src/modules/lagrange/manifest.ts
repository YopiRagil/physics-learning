import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-lagrange-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({
  id,
  label,
  kind: 'range',
  unit,
  min,
  max,
  step,
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/action'),
  sliders: [
    range('bend', 'Lengkungan jalur', 'm', -1, 1.5, 0.1, 1),
    range('skew', 'Naik lebih awal (+) atau lebih akhir (−)', 'm', -0.5, 0.5, 0.1, 0),
    range('total', 'Lama terbang', 's', 0.6, 1.5, 0.1, 1.2),
    range('mass', 'Massa bola', 'kg', 0.1, 1, 0.1, 0.5),
  ],
  lesson: [
    {
      heading: 'Cara lain memandang gerak',
      body: [
        'Hukum Newton bertanya: gaya apa yang bekerja sekarang, dan ke mana bola bergerak sesaat kemudian? Ada cara lain. Kita tetapkan awal dan akhirnya: bola dilempar dari sini dan ditangkap di sana, 1,2 detik kemudian. Lalu kita bertanya: dari semua jalur yang mungkin, mana yang benar-benar dilalui?',
        'Tekan Mulai untuk membandingkan jalurmu yang kuning dengan jalur sebenarnya yang hijau.',
      ],
    },
    {
      heading: 'Memberi nilai pada setiap jalur',
      body: [
        'Setiap jalur diberi satu angka yang disebut aksi, S. Di setiap saat, hitung energi gerak dikurangi energi ketinggian. Kalikan dengan selang waktunya yang pendek, lalu jumlahkan dari awal sampai akhir. Satuannya joule sekon (J s).',
      ],
      formulas: ['S = jumlah (E<sub>k</sub> − E<sub>p</sub>) × Δt'],
    },
    {
      heading: 'Contoh hitungan',
      body: [
        'Bola 0,5 kg terbang 1,2 s sejauh 6 m:',
      ],
      steps: [
        { text: 'Jalur sebenarnya, parabola setinggi 1,77 m:', formula: 'S = 4,04 J s' },
        { text: 'Jalur yang dibengkokkan 1 m lebih tinggi:', formula: 'S = 4,04 + 1,03 = 5,07 J s' },
        { text: 'Dibengkokkan hanya 0,1 m:', formula: 'S bertambah 0,01 J s saja' },
      ],
    },
    {
      heading: 'Mengapa bukan garis lurus?',
      body: [
        'Berada di tempat tinggi memperkecil aksi, karena energi ketinggian dikurangkan. Tetapi untuk naik tinggi dalam waktu yang sama, bola harus bergerak cepat, dan energi gerak memperbesar aksi. Jalur parabola adalah kompromi yang paling pas. Bila bola ini bergerak lurus mendatar, aksinya 7,5 J s.',
      ],
    },
    {
      heading: 'Kata yang tepat: stasioner',
      body: [
        'Lihat grafiknya. Di sekitar jalur sebenarnya kurvanya datar: perubahan kecil pada jalur hampir tidak mengubah aksi. Inilah syarat yang sesungguhnya, dan disebut aksi stasioner.',
        'Untuk bola yang dilempar, titik datar itu selalu yang paling kecil. Pada gerak lain tidak selalu begitu. Contohnya beban pada pegas yang diamati lebih lama dari setengah periodenya: sebagian jalur tetangga punya aksi lebih besar dan sebagian lebih kecil. Karena itu nama lama "aksi terkecil" tidak selalu tepat.',
      ],
    },
    {
      heading: 'Apakah bola memilih?',
      body: [
        'Tidak. Bola tidak mencoba semua jalur lebih dulu. Syarat aksi stasioner dan hukum Newton memberi jalur yang sama persis; keduanya hanya dua cara menuliskan hukum alam yang sama.',
      ],
    },
  ],
  tryThis: [
    'Setel lengkungan 0,5 m, lalu 1 m. Menjadi berapa kali aksi tambahannya?',
    'Kembalikan lengkungan ke 0 m, lalu setel "Naik lebih awal" ke 0,5 m. Apakah ada setelan yang aksinya lebih kecil daripada jalur sebenarnya?',
    'Ubah massa bola dari 0,5 menjadi 1 kg. Aksinya berubah, tetapi apakah jalur sebenarnya ikut berubah?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/hoop'),
  sliders: [
    range('spin', 'Putaran cincin', 'putaran/menit', 0, 150, 5, 90),
    range('radius', 'Jari-jari cincin R', 'cm', 10, 40, 5, 20),
    range('start', 'Sudut awal manik', '°', 0, 170, 5, 10),
    range('drag', 'Gesekan c', '1/s', 0, 2, 0.25, 1),
  ],
  lesson: [
    {
      heading: 'Pilih satu angka yang cukup',
      body: [
        'Manik meluncur pada cincin tegak yang diputar motor. Dengan x, y, dan z kita butuh tiga persamaan, ditambah gaya cincin pada manik yang tidak diketahui. Padahal letak manik di cincin cukup disebut dengan satu sudut θ dari dasar. Angka seperti ini disebut koordinat umum.',
        'Tekan Mulai untuk melihat manik mencari tempat diamnya.',
      ],
    },
    {
      heading: 'Lagrangian',
      body: [
        'Energi gerak T dikurangi energi potensial V disebut Lagrangian, L. Manik punya dua laju yang saling tegak lurus: Rθ′ di sepanjang cincin, dan ωR sin θ karena ikut berputar. Tanda ′ berarti laju perubahan terhadap waktu.',
      ],
      formulas: ['L = T − V', 'L = ½ m R² (θ′² + ω² sin²θ) + m g R cos θ'],
    },
    {
      heading: 'Persamaan Euler–Lagrange',
      body: [
        'Syarat bahwa aksinya stasioner berubah menjadi satu persamaan untuk setiap koordinat. Gaya cincin yang tegak lurus tidak pernah muncul.',
      ],
      formulas: ['d/dt (∂L/∂θ′) − ∂L/∂θ = 0'],
      steps: [
        { text: 'Turunan terhadap laju, lalu terhadap waktu:', formula: 'd/dt (m R² θ′) = m R² θ″' },
        { text: 'Turunan terhadap sudut:', formula: '∂L/∂θ = m R² ω² sin θ cos θ − m g R sin θ' },
        { text: 'Samakan, lalu bagi dengan m R²:', formula: 'θ″ = sin θ (ω² cos θ − g/R)' },
      ],
    },
    {
      heading: 'Di mana manik bisa diam?',
      body: [
        'Manik diam terhadap cincin bila θ″ = 0. Itu terjadi di dasar, di puncak, atau saat isi kurungnya nol.',
      ],
      formulas: ['cos θ = g / (ω² R)'],
      steps: [
        { text: 'Jawaban ketiga hanya ada bila ω lebih besar daripada:', formula: 'ω<sub>batas</sub> = √(g/R)' },
        { text: 'Untuk R = 20 cm:', formula: '7,00 rad/s = 66,9 putaran per menit' },
        { text: 'Pada 90 putaran per menit (9,42 rad/s):', formula: 'cos θ = 0,552, θ = 56,5°' },
      ],
    },
    {
      heading: 'Dasar yang berubah watak',
      body: [
        'Di bawah batas, manik yang disenggol kembali ke dasar. Di atas batas, senggolan sekecil apa pun membuatnya menjauh, lalu ia menetap di kiri atau di kanan. Satu tempat stabil pecah menjadi dua. Perubahan seperti ini disebut bifurkasi.',
        'Di dekat batas, periode getarannya makin panjang: pada R = 20 cm, 1,0 s pada 30 putaran per menit dan 2,0 s pada 60.',
      ],
    },
    {
      heading: 'Massa dan gesekan',
      body: [
        'Massa manik tercoret, jadi manik berat dan ringan bergerak sama. Gesekan tidak termasuk di L. Pengaruhnya ditambahkan sebagai gaya tersendiri di ruas kanan, di sini −cθ′ setelah dibagi m R².',
      ],
    },
  ],
  tryThis: [
    'Naikkan putaran perlahan dari 60 ke 70 putaran per menit pada R = 20 cm. Ke mana tempat diamnya pindah?',
    'Setel gesekan 0 pada 90 putaran per menit. Mengapa manik tidak pernah menetap?',
    'Ubah jari-jari menjadi 10 cm pada 90 putaran per menit. Mengapa manik kembali ke dasar?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/symmetry'),
  sliders: [
    {
      id: 'world',
      label: 'Keadaan sekitar',
      kind: 'choice',
      options: [
        { value: 'even', label: 'Semua arah sama' },
        { value: 'wind', label: 'Ada angin samping' },
      ],
      default: 'even',
    },
    range('push', 'Dorongan ke samping', 'm/s', 0, 3, 0.1, 1),
    range('angle', 'Sudut awal', '°', 10, 80, 5, 50),
    range('length', 'Panjang batang ℓ', 'm', 0.5, 1.5, 0.1, 1),
  ],
  lesson: [
    {
      heading: 'Bandul yang bebas ke segala arah',
      body: [
        'Bandul ini tidak dipaksa berayun di satu bidang. Letaknya memerlukan dua sudut: θ dari garis tegak dan φ mengelilingi garis itu.',
        'Tekan Mulai. Jejaknya membentuk bunga yang berputar pelan, tetapi ada angka yang tidak pernah berubah.',
      ],
      formulas: ['L = ½ m ℓ² (θ′² + sin²θ φ′²) + m g ℓ cos θ'],
    },
    {
      heading: 'Koordinat yang tidak muncul',
      body: [
        'Perhatikan L: laju φ′ ada, tetapi φ sendiri tidak. Artinya memutar seluruh percobaan mengelilingi garis tegak tidak mengubah apa pun. Koordinat seperti ini disebut koordinat siklik.',
        'Karena ∂L/∂φ = 0, persamaan Euler–Lagrange langsung memberi besaran yang tetap: momentum sudut terhadap garis tegak.',
      ],
      formulas: ['d/dt (∂L/∂φ′) = 0', 'p<sub>φ</sub> = m ℓ² sin²θ φ′ = tetap'],
      steps: [
        { text: 'Contoh: 1 kg, ℓ = 1 m, 50°, dorongan 1 m/s:', formula: 'p = 1 × 1 × sin 50° × 1 = 0,77 kg m²/s' },
      ],
    },
    {
      heading: 'Teorema Noether',
      body: [
        'Emmy Noether menerbitkan bentuk umumnya pada tahun 1918: setiap simetri kontinu dari aksi punya besaran yang kekal.',
      ],
      steps: [
        { text: 'Sama di semua tempat:', formula: 'momentum kekal' },
        { text: 'Sama ke semua arah:', formula: 'momentum sudut kekal' },
        { text: 'Sama di setiap waktu:', formula: 'energi kekal' },
      ],
    },
    {
      heading: 'Dua sudut menjadi satu',
      body: [
        'Karena p tetap, φ′ bisa diganti dengan p. Yang tersisa adalah gerak satu sudut di dalam energi potensial efektif. Suku pertamanya menjadi sangat besar di dekat θ = 0, seperti dinding. Bila p tidak nol, bandul tidak pernah tepat melewati titik terendah.',
      ],
      formulas: ['V<sub>ef</sub>(θ) = p² / (2 m ℓ² sin²θ) − m g ℓ cos θ', 'E = ½ m ℓ² θ′² + V<sub>ef</sub>(θ)'],
      steps: [
        { text: 'Pada contoh tadi, θ hanya bergerak di antara:', formula: '16,6° dan 50°' },
        { text: 'Laju di sudut terkecil, dari p yang sama:', formula: 'v = 0,766 / (1 × 1 × sin 16,6°) = 2,68 m/s' },
      ],
    },
    {
      heading: 'Hati-hati mengganti φ′',
      body: [
        'Penggantian itu dilakukan pada persamaan gerak atau energinya, bukan langsung pada L. Bila p dimasukkan ke L begitu saja, tanda sukunya terbalik dan geraknya salah.',
      ],
    },
    {
      heading: 'Simetri yang rusak',
      body: [
        'Pilih angin samping. Kini satu arah berbeda dari yang lain, jadi φ muncul di L dan p tidak lagi tetap. Pada setelan awal nilainya naik turun. Tetapi anginnya tidak berubah terhadap waktu, jadi energi total tetap kekal, asalkan energi terhadap angin ikut dihitung.',
      ],
    },
  ],
  tryThis: [
    'Setel dorongan 0. Mengapa bandul sekarang bisa melewati titik terendah?',
    'Dengan sudut awal 50° dan ℓ = 1 m, cari dorongan yang membuat sudutnya tetap. Apa bentuk grafiknya di titik itu?',
    'Pilih angin samping, lalu bandingkan energi total dan p selama bandul bergerak. Mana yang tetap, dan simetri mana yang masih utuh?',
  ],
};

const manifest: ModuleManifest = {
  id: 'lagrange',
  title: 'Mekanika Lagrange',
  summary: 'Bengkokkan jalur bola dan bandingkan aksinya, cari gerak manik dengan satu sudut saja, lalu temukan besaran kekal yang lahir dari simetri.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
