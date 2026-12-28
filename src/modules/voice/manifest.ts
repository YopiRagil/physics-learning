import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-voice-design.md. Numbers in the lessons match the screen.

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

const choice = (id: string, label: string, options: [string, string][]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([value, text]) => ({ value, label: text })),
  default: options[0][0],
});

const vowel = (label: string): Slider =>
  choice('vowel', label, [
    ['a', 'a'],
    ['i', 'i'],
    ['u', 'u'],
    ['e', 'e'],
    ['o', 'o'],
  ]);

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/throat'),
  sliders: [vowel('Vokal'), range('pitch', 'Getaran pita suara', 'Hz', 80, 400, 10, 120)],
  lesson: [
    {
      heading: 'Dari mana suara kita berasal?',
      body: [
        'Sentuh lehermu dengan lembut lalu ucapkan "aaa". Terasa bergetar, bukan? Di dalam leher ada dua lipatan kecil yang disebut pita suara. Saat kita diam dan bernapas, keduanya terbuka. Saat kita bersuara, keduanya merapat.',
        'Tekan Mulai. Udara dari paru-paru mendorong pita suara sampai terbuka. Segumpal udara lolos, lalu pita suara menutup lagi. Buka, tutup, buka, tutup: tiap kali terbuka, keluar satu embusan kecil. Deretan embusan itulah bunyi dengung kita.',
      ],
    },
    {
      heading: 'Nada: seberapa cepat pita suara bergetar',
      body: [
        'Makin cepat pita suara membuka dan menutup, makin tinggi nadanya. Banyak getaran tiap detik disebut frekuensi, satuannya hertz (Hz).',
        'Pada 120 Hz, pita suara membuka dan menutup 120 kali tiap detik. Terlalu cepat untuk dilihat mata, jadi gambarnya diperlambat 400 kali.',
      ],
      formulas: ['T = 1 / f'],
      steps: [
        { text: 'Pada 120 Hz, lama satu kali buka-tutup:', formula: 'T = 1 / 120 = 0,0083 s = 8,3 ms' },
        { text: 'Pada 240 Hz waktunya setengahnya:', formula: 'T = 1 / 240 = 0,0042 s = 4,2 ms' },
      ],
    },
    {
      heading: 'Vokal: bentuk mulut',
      body: [
        'Ucapkan "a, i, u, e, o" dengan nada yang sama. Pita suaramu tetap berdengung sama. Yang berubah adalah letak lidah, rahang, dan bibir.',
        'Rongga mulut dan tenggorokan memperkuat sebagian bunyi dan melemahkan bagian lain. Rongga yang berbeda bentuk memperkuat bagian yang berbeda, sehingga telinga mendengar vokal yang berbeda.',
        'Lihat grafiknya. Ganti vokal: bentuk gelombang berubah, tetapi panjang satu ulangan (garis kuning) tetap. Ganti getarannya: panjang ulangan berubah.',
      ],
    },
    {
      heading: 'Jangan tertukar',
      body: [
        'Bola putih adalah udara yang diembuskan. Bunyi bukan udara yang pindah dari mulut ke telinga. Bunyi adalah getaran yang merambat lewat udara, dan jauh lebih cepat daripada embusan napas.',
        'Suara berbisik berbeda: pita suara tidak bergetar teratur, jadi tidak ada nada yang jelas. Vokalnya tetap bisa dikenali karena bentuk mulutnya tetap bekerja.',
      ],
    },
  ],
  tryThis: [
    'Ganti a menjadi i tanpa mengubah getaran. Apa yang berubah dan apa yang tetap? (Bentuk gelombang dan letak lidah berubah. Lama satu ulangan tetap 8,3 ms.)',
    'Ubah getaran dari 120 Hz ke 240 Hz. Berapa lama satu ulangan sekarang? (4,2 ms, setengah dari semula. Nadanya lebih tinggi.)',
    'Vokal mana yang bibirnya paling sempit pada gambar, dan mana yang paling lebar? (Paling sempit u, paling lebar a.)',
    'Geser getaran ke 200 Hz. Suara siapa yang biasanya di kisaran itu? (Perempuan dewasa, kira-kira 165 sampai 255 Hz. Ini kebiasaan umum; tiap orang berbeda.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pitch'),
  sliders: [
    choice('topic', 'Yang diamati', [
      ['folds', 'Pita suara'],
      ['tract', 'Saluran suara'],
    ]),
    range('length', 'Pita suara: panjang', 'mm', 6, 24, 1, 16),
    range('force', 'Pita suara: gaya tarik', 'mN', 40, 800, 10, 150),
    range('section', 'Pita suara: luas penampang', 'mm²', 4, 20, 1, 10),
    range('tract', 'Saluran: panjang', 'cm', 8, 20, 1, 17),
    choice('gas', 'Saluran: isi', [
      ['air', 'Udara'],
      ['helium', 'Helium'],
    ]),
    choice('mode', 'Saluran: resonansi ke-', [
      ['1', '1'],
      ['2', '2'],
      ['3', '3'],
    ]),
  ],
  lesson: [
    {
      heading: 'Pita suara sebagai senar',
      body: [
        'Pita suara bisa didekati sebagai senar yang ditarik di kedua ujungnya. Nadanya naik bila senar lebih pendek, lebih tegang, atau lebih ringan. σ (sigma) adalah tegangan, yaitu gaya tarik dibagi luas penampang, dan ρ (rho) adalah massa jenis jaringan, sekitar 1.040 kg/m³.',
      ],
      formulas: ['f = (1 / 2L) √(σ / ρ)', 'σ = F / A'],
      steps: [
        { text: 'Gaya 150 mN pada penampang 10 mm²:', formula: 'σ = 0,15 / 0,00001 = 15.000 Pa = 15 kPa' },
        { text: 'Panjang 16 mm:', formula: 'f = (1 / 0,032) √(15.000 / 1.040) = 119 Hz' },
        { text: 'Dipendekkan menjadi 10 mm, tarikan tetap:', formula: 'f = 190 Hz' },
      ],
    },
    {
      heading: 'Mengapa suara anak lebih tinggi?',
      body: [
        'Pita suara anak lebih pendek. Pada model ini, panjang 8 mm dengan tarikan dan tebal yang sama memberi 237 Hz, dua kali nada pada 16 mm. Saat pubertas pita suara memanjang dan menebal, sehingga suara menurun. Perubahan pada anak laki-laki biasanya lebih besar.',
        'Ada yang tampak bertentangan: saat kita bernyanyi tinggi, pita suara justru diregangkan sehingga lebih panjang. Nadanya tetap naik karena tegangannya bertambah jauh lebih banyak daripada panjangnya. Di sini panjang dan gaya diatur terpisah.',
        'Ini penyederhanaan. Pita suara sungguhan tersusun dari beberapa lapisan, tebalnya tidak bisa diabaikan, dan getarannya dipelihara oleh aliran udara. Model senar bisa memberi nada yang lebih rendah daripada sebenarnya.',
      ],
    },
    {
      heading: 'Saluran suara sebagai pipa',
      body: [
        'Dari pita suara sampai bibir ada saluran sepanjang kira-kira 17 cm pada pria dewasa dan 14 cm pada perempuan dewasa. Ujung bawahnya hampir tertutup oleh pita suara dan ujung lainnya terbuka di bibir. Jadi saluran ini mirip pipa yang tertutup di satu ujung.',
        'Udara di dekat pita suara hampir tidak bergerak, sedangkan di bibir geraknya paling besar. Pipa seperti ini beresonansi pada f, 3f, 5f, dan seterusnya.',
      ],
      formulas: ['f<sub>n</sub> = (2n − 1) v / (4L)'],
      steps: [
        { text: 'Udara 37 °C, v = 353 m/s, L = 17 cm, n = 1:', formula: 'f₁ = 353 / (4 × 0,17) = 519 Hz' },
        { text: 'Resonansi kedua dan ketiga:', formula: 'f₂ = 1.557 Hz dan f₃ = 2.596 Hz' },
        { text: 'Saluran anak, contoh 10 cm:', formula: 'f₁ = 883 Hz, 1,7 kali lebih tinggi' },
      ],
    },
    {
      heading: 'Suara helium',
      body: [
        'Bunyi merambat 2,94 kali lebih cepat di helium murni daripada di udara. Semua resonansi saluran suara naik sebanyak itu: f₁ dari 519 Hz menjadi 1.524 Hz.',
        'Tetapi pita suara tetap jaringan yang sama dengan tarikan yang sama. Nadanya hampir tidak berubah. Suara terdengar cempreng karena warna bunyinya berubah, bukan terutama karena nadanya naik.',
        'Bahaya: jangan menghirup helium. Helium mengusir oksigen dari paru-paru. Orang bisa pingsan tanpa merasa sesak lebih dahulu, dan sudah ada korban meninggal. Gas langsung dari tabung bertekanan juga dapat merusak paru-paru. Cukup pelajari lewat simulasi ini.',
      ],
    },
  ],
  tryThis: [
    'Pita suara 16 mm, 150 mN, 10 mm². Berapa gaya supaya nadanya dua kali lipat? (600 mN, empat kali semula. Nada menjadi 237 Hz.)',
    'Kembalikan gaya ke 150 mN, lalu jadikan penampang 20 mm². Apa yang terjadi? (Nada turun ke 84 Hz. Pita suara lebih berat untuk tarikan yang sama.)',
    'Pilih Saluran suara dan ubah panjangnya dari 17 cm ke 14 cm. Berapa resonansi pertamanya? (630 Hz, 1,21 kali semula. Nadanya tetap 120 Hz.)',
    'Isi saluran 17 cm dengan helium. Apakah garis jingga ikut naik? (Tidak. Ketiga resonansi naik 2,94 kali, tetapi nada tetap 120 Hz.)',
    'Pilih resonansi ke-2 pada saluran 17 cm berisi udara. Di mana udara hampir diam selain di pita suara? (Di dua pertiga panjang saluran dari pita suara, tempat garis kuning menyempit.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spectrum'),
  sliders: [
    choice('topic', 'Percobaan', [
      ['vowel', 'Pilih vokal'],
      ['design', 'Atur F₁ dan F₂'],
    ]),
    vowel('Vokal contoh'),
    range('pitch', 'Nada (f₀)', 'Hz', 80, 1000, 10, 120),
    range('first', 'Atur sendiri: F₁', 'Hz', 250, 1000, 10, 500),
    range('second', 'Atur sendiri: F₂', 'Hz', 600, 2700, 10, 1500),
  ],
  lesson: [
    {
      heading: 'Sumber dan penyaring',
      body: [
        'Embusan udara dari pita suara berulang teratur, jadi bunyinya terdiri dari harmonik: f₀, 2f₀, 3f₀, dan seterusnya. Ini sumbernya, batang jingga di belakang. Harmonik tinggi makin lemah.',
        'Saluran suara bekerja sebagai penyaring (dinding ungu). Tiap harmonik dikalikan dengan tanggapan saluran pada frekuensinya. Hasilnya batang hijau di depan. Dalam desibel, perkalian menjadi penjumlahan.',
      ],
      formulas: ['bunyi(f) = sumber(f) × saluran(f)', 'f = n f₀'],
      steps: [
        { text: 'Vokal "a" dengan f₀ = 120 Hz, F₁ = 730 Hz:', formula: '6 × 120 = 720 Hz, harmonik terkuat' },
        { text: 'Banyak harmonik sampai 3.000 Hz:', formula: '3.000 / 120 = 25' },
      ],
    },
    {
      heading: 'Forman dan peta vokal',
      body: [
        'Puncak dalam spektrum bunyi yang ditimbulkan resonansi saluran suara disebut forman: F₁, F₂, F₃. Dua yang pertama hampir cukup untuk mengenali vokal.',
        'Secara kasar, F₁ naik bila rahang dibuka, dan F₂ naik bila lidah maju ke depan. Karena itu peta vokal digambar terbalik: F₁ membesar ke bawah dan F₂ membesar ke kiri. Letak titiknya jadi mirip letak lidah di dalam mulut yang menghadap ke kiri.',
        'Nilai di sini adalah rata-rata penutur pria bahasa Inggris Amerika tahun 1952, untuk vokal yang mirip a, i, u, e, o. Vokal bahasa Indonesia tidak persis sama, dan nilai perempuan dan anak lebih tinggi karena salurannya lebih pendek.',
      ],
      formulas: ['a: 730 dan 1.090 Hz', 'i: 270 dan 2.290 Hz', 'u: 300 dan 870 Hz', 'e: 530 dan 1.840 Hz', 'o: 570 dan 840 Hz'],
    },
    {
      heading: 'Nada dan vokal hampir bebas satu sama lain',
      body: [
        'Naikkan nada dari 120 ke 150 Hz. Batangnya bergeser dan merenggang, tetapi dinding ungu tetap. Pita suara mengatur jarak antarbatang, dan mulut mengatur bentuk selubungnya. Karena itu satu kata bisa dinyanyikan dengan banyak nada.',
        'Ini model linear: penyaring dianggap tidak memengaruhi pita suara. Pada kenyataannya ada pengaruh balik yang kecil, terutama bila f₀ dekat F₁.',
      ],
    },
    {
      heading: 'Mengapa vokal nada tinggi sulit dibedakan?',
      body: [
        'Telinga hanya bisa menebak puncak penyaring dari harmonik yang ada. Pada 120 Hz ada 25 harmonik sampai 3.000 Hz. Pada 800 Hz hanya ada 3. Lengkungnya tidak lagi tergambar.',
        'Bila f₀ lebih tinggi daripada F₁, tidak ada harmonik di puncak pertama. Pada 800 Hz, vokal a, u, dan o sama-sama tinggal satu batang yang jauh lebih kuat daripada yang lain, yaitu f₀ sendiri.',
        'Penyanyi sopran sering membuka rahang lebih lebar pada nada tinggi supaya F₁ naik mendekati f₀. Suaranya lebih keras, tetapi vokalnya bergeser mendekati "a".',
      ],
      steps: [{ text: 'Vokal "a" hilang puncak pertamanya bila:', formula: 'f₀ &gt; F₁ = 730 Hz' }],
    },
  ],
  tryThis: [
    'Pada vokal a dengan nada 120 Hz, harmonik ke berapa yang terkuat? (Ke-6, 720 Hz, paling dekat dengan F₁ = 730 Hz.)',
    'Ganti ke vokal i pada 120 Hz. Harmonik mana yang terkuat sekarang? (Ke-2, 240 Hz, karena F₁ hanya 270 Hz. Kelompok kedua muncul di atas 2.000 Hz.)',
    'Naikkan nada pada vokal u sampai tulisan bawah menyebut nada di atas F₁. Mulai berapa? (310 Hz, langkah pertama di atas 300 Hz.)',
    'Bandingkan a, u, dan o pada 800 Hz. Apa kesamaannya? (Harmonik ke-1 jauh paling kuat, yang lain tampak kecil. Itulah sebabnya vokalnya sulit dibedakan.)',
    'Pilih Atur F₁ dan F₂. Cari vokal i. (F₁ sekitar 270 Hz dan F₂ sekitar 2.290 Hz: mulut hampir tertutup dan lidah di depan.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'voice',
  title: 'Suara Manusia: Pita Suara dan Vokal',
  summary: 'Dari embusan paru-paru menjadi nada dan vokal: pita suara, saluran suara, forman, dan mengapa helium mengubah suara.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
