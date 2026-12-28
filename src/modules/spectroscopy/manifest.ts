import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-spectroscopy-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lamps'),
  sliders: [
    choice('source', 'Sumber cahaya', [['glow', 'Gas menyala'], ['wire', 'Kawat panas'], ['front', 'Gas di depan kawat panas'], ['secret', 'Gas rahasia']]),
    choice('gas', 'Gas atau pembanding', [['h', 'Hidrogen'], ['he', 'Helium'], ['na', 'Natrium'], ['ne', 'Neon'], ['hg', 'Raksa']]),
    range('number', 'Gas rahasia: nomor', '', 1, 6, 1, 1),
  ],
  lesson: [
    {
      heading: 'Mengurai cahaya',
      body: [
        'Prisma memisahkan cahaya menurut warnanya. Cahaya ungu dibelokkan paling jauh, cahaya merah paling sedikit. Hasilnya di layar disebut spektrum.',
        'Tekan Mulai dan ikuti titik-titik cahaya dari lampu sampai ke layar.',
      ],
    },
    {
      heading: 'Tiga macam spektrum',
      body: [
        'Kawat yang panas berpijar memberi pelangi utuh. Semua warna ada, tanpa celah.',
        'Gas tipis yang menyala hanya memberi beberapa garis terang. Di antara garis itu gelap.',
        'Bila gas yang lebih dingin ditaruh di depan kawat panas, pelanginya berlubang. Gas itu mengambil warna tertentu, lalu melepaskannya lagi ke segala arah. Ke arah layar, warna itu berkurang dan tampak sebagai garis gelap.',
      ],
    },
    {
      heading: 'Sidik jari cahaya',
      body: [
        'Garis gelap sebuah gas jatuh di tempat yang sama dengan garis terangnya. Setiap unsur punya susunan garis sendiri, seperti sidik jari.',
        'Untuk mengenali gas rahasia, semua garis pembanding harus ada. Satu garis yang mirip saja belum cukup.',
      ],
      steps: [
        { text: 'Garis kuning helium:', formula: '587,56 nm' },
        { text: 'Garis kuning natrium:', formula: '589,00 dan 589,59 nm' },
        { text: 'Keduanya hampir sama. Yang membedakan garis helium lainnya:', formula: '447, 502, 668, dan 707 nm' },
      ],
    },
    {
      heading: 'Mengapa tiap gas berbeda?',
      body: [
        'Elektron di dalam atom hanya boleh berada di tingkat energi tertentu. Saat turun ke tingkat yang lebih rendah, ia melepaskan cahaya dengan satu warna yang pasti. Susunan tingkatnya berbeda untuk setiap unsur. Lihat modul Atom Bohr.',
        'Uap natrium dapat menyerap garis kuningnya langsung. Garis tampak hidrogen, helium, neon, dan raksa hanya diserap bila gasnya cukup panas atau dialiri listrik, meskipun tetap lebih dingin daripada sumber cahayanya. Itu terjadi di lapisan luar bintang.',
      ],
    },
    {
      heading: 'Mengetahui isi bintang',
      body: [
        'Spektrum Matahari penuh garis gelap. Dari garis itu orang tahu Matahari mengandung hidrogen, natrium, besi, dan banyak unsur lain. Helium bahkan lebih dulu ditemukan di spektrum Matahari sebelum ditemukan di Bumi.',
        'Jangan pernah melihat Matahari secara langsung, apalagi lewat prisma, teropong, atau alat apa pun. Mata bisa rusak permanen. Jangan juga membuka lampu raksa, karena isinya beracun.',
      ],
    },
  ],
  tryThis: [
    'Pilih "Gas rahasia" nomor 1, lalu cari pembanding yang semua garisnya cocok. Gas apa itu? (Helium.)',
    'Gas rahasia nomor 6 tidak cocok penuh dengan satu gas pun. Isinya apa saja? (Campuran hidrogen dan helium.)',
    'Bandingkan "Gas menyala" dan "Gas di depan kawat panas" untuk raksa. Apakah tempat garisnya berubah? (Tidak. Yang tadinya terang menjadi gelap.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/measure'),
  sliders: [
    choice('topic', 'Percobaan', [['angle', 'Baca sudut'], ['pair', 'Pisahkan dua garis'], ['solution', 'Kepekatan larutan']]),
    range('perMm', 'Sudut: garis kisi', 'per mm', 300, 1200, 100, 600),
    range('arm', 'Sudut: arah lengan', '°', 0, 80, 0.1, 19.1),
    range('order', 'Sudut dan dua garis: orde', '', 1, 3, 1, 1),
    range('slits', 'Dua garis: celah yang disinari', 'celah', 100, 2000, 100, 600),
    range('dye', 'Larutan: kepekatan', 'µmol/L', 0, 300, 10, 100),
    range('path', 'Larutan: tebal', 'cm', 1, 4, 0.5, 1),
  ],
  lesson: [
    {
      heading: 'Kisi sebagai alat ukur',
      body: [
        'Kisi adalah pelat dengan ratusan celah sejajar tiap milimeter. Cahaya dari celah-celah itu saling menguatkan hanya pada sudut tertentu, dan sudutnya bergantung pada panjang gelombang.',
        'Lengan berputar mencari sudut yang terang. Tekan Mulai untuk menyapu dari 0° sampai 80°, atau atur sendiri arah lengannya.',
      ],
      formulas: ['d sin θ = m λ', 'λ = d sin θ / m'],
      steps: [
        { text: 'Kisi 600 garis tiap mm:', formula: 'd = 1 mm / 600 = 1.667 nm' },
        { text: 'Garis hijau raksa tampak di 19,1°:', formula: 'λ = 1.667 × sin 19,1° = 545 nm (nilai sebenarnya 546 nm)' },
      ],
    },
    {
      heading: 'Jangan salah orde',
      body: [
        'Garis yang sama muncul lagi pada orde 2 dan 3 di sudut yang lebih besar. Bila ordenya salah, panjang gelombang yang terbaca juga salah.',
        'Kisi yang lebih rapat menyebar warna lebih lebar, tetapi orde tingginya bisa hilang karena sin θ tidak boleh lebih dari 1.',
      ],
      steps: [
        { text: 'Garis hijau orde 2 pada kisi 600 garis tiap mm:', formula: 'sin θ = 2 × 546 / 1.667 → θ = 40,9°' },
        { text: 'Bila dibaca sebagai orde 1:', formula: 'λ = 1.091 nm, padahal cahayanya hijau' },
      ],
    },
    {
      heading: 'Memisahkan dua garis yang berdekatan',
      body: [
        'Cahaya kuning natrium terdiri atas dua garis yang hanya berjarak 0,597 nm. Garis pada kisi tidak setipis garis ideal. Makin banyak celah yang disinari, makin tipis garisnya.',
        'Daya pisah R menyatakan perbedaan terkecil yang masih terpisah menurut syarat Rayleigh. Nilainya hanya bergantung pada orde dan banyaknya celah yang disinari.',
      ],
      formulas: ['R = λ / Δλ = m N'],
      steps: [
        { text: 'Yang diperlukan untuk natrium:', formula: 'R = 589,3 / 0,597 = 987' },
        { text: '600 celah, orde 1:', formula: 'R = 600, masih tampak satu' },
        { text: '600 celah, orde 2:', formula: 'R = 1.200, terpisah' },
      ],
    },
    {
      heading: 'Berapa banyak, bukan hanya apa',
      body: [
        'Spektroskopi juga mengukur jumlah. Larutan merah menyerap cahaya hijau. Setiap lapisan setebal sama mengambil bagian yang sama dari cahaya yang masih tersisa, jadi cahayanya turun secara eksponensial.',
        'Serapan A dibuat supaya hubungannya lurus: dua kali lebih pekat memberi A dua kali lebih besar. Dari A, kepekatan bisa dibaca balik.',
      ],
      formulas: ['A = −log<sub>10</sub>(I / I₀) = ε c l'],
      steps: [
        { text: '100 µmol/L, tebal 1 cm, ε = 4.000 L/(mol cm):', formula: 'A = 4.000 × 0,0001 × 1 = 0,40, lolos 40%' },
        { text: 'Dua kali lebih pekat:', formula: 'A = 0,80, lolos 16%' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Pada alat sungguhan, celah masuk yang lebar juga menebalkan garis. Hukum Beer–Lambert berlaku untuk larutan encer dan cahaya satu warna. Bila A lebih dari 2, cahaya yang tersisa kurang dari 1%, sehingga cahaya nyasar sedikit saja sudah mengacaukan hasil. Nilai ε di sini contoh.'],
    },
  ],
  tryThis: [
    'Pada "Baca sudut" dengan kisi 300 garis tiap mm, di sudut berapa garis hijau orde 1 tampak? (9,4°.)',
    'Pada "Pisahkan dua garis", berapa celah paling sedikit di slider yang memisahkan natrium pada orde 1, dan pada orde 3? (1.000 celah dan 400 celah.)',
    'Pada "Kepekatan larutan" setebal 1 cm, sensor membaca 10% cahaya yang lolos. Berapa kepekatannya? (250 µmol/L, A = 1,00.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/profile'),
  sliders: [
    choice('topic', 'Yang dilihat', [['shift', 'Pergeseran'], ['heat', 'Lebar karena panas'], ['press', 'Lebar karena tumbukan']]),
    choice('line', 'Garis', [['h', 'Hidrogen Hα'], ['he', 'Helium 588 nm'], ['na', 'Natrium D₂']]),
    range('speed', 'Pergeseran: laju menjauh', 'km/s', -300, 300, 10, 100),
    range('kelvin', 'Panas dan tumbukan: suhu', 'K', 3000, 30000, 1000, 10000),
    range('collide', 'Tumbukan: lebar Lorentz', 'pm', 0, 100, 5, 20),
  ],
  lesson: [
    {
      heading: 'Satu garis, banyak kabar',
      body: ['Tempat garis memberi tahu unsurnya. Bila dilihat sangat teliti, garis itu juga membawa kabar lain: tempat tepatnya, lebarnya, dan bentuk sayapnya. Satuan di sini pikometer: 1.000 pm = 1 nm.'],
    },
    {
      heading: 'Pergeseran: laju mendekat atau menjauh',
      body: [
        'Bila bintang menjauh, puncak-puncak gelombangnya tiba lebih jarang dan garisnya bergeser ke merah. Bila mendekat, garisnya bergeser ke biru. Hanya laju searah pandangan yang terlihat dengan cara ini.',
        'Rumus sederhana ini berlaku bila v jauh lebih kecil daripada c.',
      ],
      formulas: ['Δλ / λ₀ = v / c'],
      steps: [
        { text: 'Hα (656,28 nm), bintang menjauh 100 km/s:', formula: 'Δλ = 656,28 nm × 100 / 299.792 = 219 pm' },
        { text: 'Garisnya tampak di:', formula: '656,50 nm' },
      ],
    },
    {
      heading: 'Lebar karena panas',
      body: [
        'Atom gas berlarian acak. Sebagian mendekat, sebagian menjauh, jadi masing-masing sedikit bergeser. Gabungannya bukan satu garis tipis, melainkan lonceng Gauss.',
        'Atom ringan bergerak lebih cepat pada suhu yang sama, jadi garisnya lebih lebar. Dari lebar garis, suhu gas bisa dihitung balik, asalkan sebab lain sudah disingkirkan.',
      ],
      formulas: ['Δλ<sub>D</sub> = λ₀ √(8 k T ln 2 / (m c²))'],
      steps: [
        { text: 'Hα pada 10.000 K:', formula: 'Δλ<sub>D</sub> = 46,8 pm' },
        { text: 'Natrium D₂ pada suhu yang sama, atomnya 23 kali lebih berat:', formula: 'Δλ<sub>D</sub> = 8,8 pm' },
        { text: 'Hα pada 20.000 K, √2 kali lebih lebar:', formula: 'Δλ<sub>D</sub> = 66,2 pm' },
      ],
    },
    {
      heading: 'Lebar alami dan lebar tumbukan',
      body: [
        'Atom yang memancar hanya sebentar tidak bisa punya frekuensi yang benar-benar pasti. Ini lebar alami. Untuk garis tampak nilainya sangat kecil, sekitar 0,01 pm pada natrium.',
        'Bila atom sering bertumbukan, gelombangnya terputus-putus dan garisnya melebar jauh lebih banyak. Bentuknya Lorentz: puncaknya runcing, sayapnya panjang. Gas yang lebih rapat lebih sering bertumbukan, jadi bintang kerdil punya garis yang lebih lebar daripada bintang raksasa bersuhu sama.',
      ],
      formulas: ['Δν<sub>L</sub> = 1 / (π τ)', 'Δλ<sub>L</sub> = λ₀² / (π c τ)'],
      steps: [
        { text: 'Hα dengan lebar Lorentz 20 pm. Waktu rata-rata antartumbukan:', formula: 'τ = λ₀² / (π c Δλ<sub>L</sub>) = 22,9 ps' },
      ],
    },
    {
      heading: 'Gabungannya: bentuk Voigt',
      body: [
        'Panas dan tumbukan bekerja bersamaan. Hasilnya lilitan (konvolusi) Gauss dan Lorentz, yang disebut bentuk Voigt. Lebarnya tidak sekadar dijumlahkan.',
        'Di dekat pusat, bentuknya mirip Gauss. Jauh dari pusat, sayap Lorentz yang menang. Karena itu keduanya bisa dipisahkan: suhu dari bagian tengah, tekanan dari sayapnya.',
      ],
      formulas: ['Δλ ≈ 0,5343 Δλ<sub>L</sub> + √(0,2169 Δλ<sub>L</sub>² + Δλ<sub>D</sub>²)'],
      steps: [
        { text: 'Gauss 46,8 pm dan Lorentz 20 pm:', formula: 'Δλ = 58,4 pm, bukan 66,8 pm' },
        { text: '150 pm dari pusat, dibanding kedalaman pusat:', formula: 'Voigt 1,2%, Gauss saja hampir nol' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Putaran bintang, gerak gas skala besar, dan alat ukur juga melebarkan garis. Untuk hidrogen di bintang, medan listrik dari ion di sekitarnya (efek Stark) sering lebih berpengaruh daripada tumbukan biasa, dan bentuknya tidak persis Lorentz.',
        'Suhu juga menentukan apakah sebuah garis muncul. Pada 30.000 K hampir semua natrium sudah kehilangan elektron terluarnya, jadi garis D-nya praktis tidak tampak. Simulasi hanya menghitung lebarnya.',
      ],
    },
  ],
  tryThis: [
    'Pada "Pergeseran" dengan Hα, cari laju yang menggeser garis paling dekat ke −0,5 nm. (−230 km/s, bergeser −503 pm.)',
    'Pada "Lebar karena panas" dengan Hα, suhu terendah berapa di slider yang membuat lebarnya lebih dari 60 pm? (17.000 K, 61 pm.)',
    'Pada "Lebar karena tumbukan" dengan Hα 10.000 K, mulai dari lebar Lorentz berapa tumbukan lebih menentukan? (50 pm, lebih besar dari 46,8 pm.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'spectroscopy',
  title: 'Spektroskopi: Sidik Jari Cahaya',
  summary: 'Kenali gas rahasia dari garis warnanya, ukur panjang gelombang dan kepekatan, lalu baca laju dan suhu bintang dari satu garis.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
