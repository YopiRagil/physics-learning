import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-tomography-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/shadows'),
  sliders: [
    {
      id: 'parcel',
      label: 'Isi kotak',
      kind: 'choice',
      options: [
        { value: 'cans', label: 'Dua kaleng' },
        { value: 'three', label: 'Tiga benda' },
        { value: 'nested', label: 'Kaleng berisi lilin' },
      ],
      default: 'cans',
    },
    range('turn', 'Sumber sudah diputar', '°', 0, 175, 5, 0),
  ],
  lesson: [
    {
      heading: 'Apa isi kotak ini?',
      body: [
        'Sebuah kotak tidak boleh dibuka. Kita menyinarinya dengan sinar yang bisa menembus, lalu melihat bayangannya di sisi lain. Bagian yang gelap berarti banyak sinar tertahan di sana.',
        'Lihat bayangan dari arah 0°. Hanya ada satu, padahal kalengnya dua.',
      ],
    },
    {
      heading: 'Satu bayangan bisa menipu',
      body: ['Kedua kaleng berdiri sebaris dengan sinar, jadi bayangannya menumpuk. Bayangan memberi tahu ada sesuatu di jalan sinar, tetapi tidak memberi tahu letaknya: di depan, di belakang, atau dua sekaligus.'],
      steps: [
        { text: 'Dari 0°, sinar menembus dua kaleng. Yang lolos di tempat paling gelap:', formula: '17%' },
        { text: 'Dari 90°, tiap sinar hanya menembus satu kaleng:', formula: '41%, dan bayangannya dua' },
      ],
    },
    {
      heading: 'Kelilingi bendanya',
      body: [
        'Kalau penasaran dengan bentuk sebuah patung, kita berjalan mengelilinginya. Di sini sumber dan detektor yang berputar. Tekan Mulai dan perhatikan gambar irisan di kanan.',
        'Satu bayangan hanya menghasilkan garis-garis panjang. Setiap arah baru mempersempit tempat bendanya. Setelah setengah putaran, letak dan bentuknya terlihat.',
      ],
    },
    {
      heading: 'Mengapa cukup setengah putaran?',
      body: ['Sinar yang datang dari kiri atau dari kanan menembus benda yang sama di sepanjang jalannya. Bayangannya sama, hanya terbalik seperti di cermin. Jadi arah 180° sampai 360° tidak menambah keterangan baru di contoh ini.'],
    },
    {
      heading: 'Melihat irisan',
      body: ['Hasilnya seperti memotong kue lalu melihat dari atas, tetapi tanpa memotong. Cara ini disebut tomografi, dari kata Yunani "tomos" yang berarti irisan. Bila banyak irisan ditumpuk, jadilah gambar tiga dimensi.'],
    },
    {
      heading: 'Dipakai di mana?',
      body: [
        'Yang paling dikenal adalah CT scan di rumah sakit. Bandara memeriksa isi koper dengan cara serupa. Ahli fosil melihat tulang yang masih terkurung batu, dan pabrik mencari retakan di dalam logam.',
        'CT scan memakai sinar-X, jadi hanya dilakukan bila memang diperlukan. Keputusan itu ada pada dokter dan petugas radiologi.',
      ],
    },
  ],
  tryThis: [
    'Dengan dua kaleng, putar sedikit demi sedikit dari 0°. Mulai arah berapa bayangannya menjadi dua?',
    'Pilih "Tiga benda". Adakah arah yang memperlihatkan tiga bayangan terpisah?',
    'Pilih "Kaleng berisi lilin". Mengapa selalu hanya ada satu bayangan, dan apa yang akhirnya menunjukkan lilinnya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/blocks'),
  sliders: [
    {
      id: 'beams',
      label: 'Arah sinar',
      kind: 'choice',
      options: [
        { value: 'rows', label: 'Baris saja' },
        { value: 'both', label: 'Baris dan kolom' },
        { value: 'diagonal', label: 'Ditambah diagonal' },
      ],
      default: 'both',
    },
    range('a', 'μ balok A', '1/cm', 0, 0.5, 0.1, 0.2),
    range('b', 'μ balok B', '1/cm', 0, 0.5, 0.1, 0.4),
    range('c', 'μ balok C', '1/cm', 0, 0.5, 0.1, 0.3),
    range('d', 'μ balok D', '1/cm', 0, 0.5, 0.1, 0.1),
  ],
  lesson: [
    {
      heading: 'Teka-teki empat balok',
      body: [
        'Empat balok bersisi 2 cm disusun 2 × 2. Dari luar semuanya tampak sama, tetapi kemampuannya menahan sinar berbeda. Kemampuan itu dinyatakan dengan koefisien serap μ.',
        'Tekan Mulai untuk mengukur satu sinar demi satu.',
      ],
    },
    {
      heading: 'Dari sinar menjadi jumlah',
      body: ['Setiap balok meneruskan sebagian sinar, jadi pengaruhnya saling dikalikan. Logaritma mengubah perkalian itu menjadi penjumlahan. Inilah kunci tomografi: setiap sinar memberi satu jumlah.'],
      formulas: ['I = I<sub>0</sub> e<sup>−μ₁x</sup> e<sup>−μ₂x</sup>', '−ln(I / I<sub>0</sub>) = μ₁x + μ₂x'],
      steps: [
        { text: 'Baris atas, A = 0,2 dan B = 0,4 per cm:', formula: '2 × (0,2 + 0,4) = 1,20' },
        { text: 'Sinar yang lolos:', formula: 'e<sup>−1,20</sup> = 30,1%' },
        { text: 'Alat ukur bekerja sebaliknya:', formula: '−ln 0,301 = 1,20, jadi A + B = 0,6' },
      ],
    },
    {
      heading: 'Baris saja tidak cukup',
      body: ['Dari A + B = 0,6 kita tidak tahu pembagiannya. Bila μ hanya boleh 0 sampai 0,5 dengan langkah 0,1, sudah ada banyak susunan yang cocok.'],
      steps: [
        { text: 'A + B = 0,6:', formula: '5 kemungkinan' },
        { text: 'C + D = 0,4:', formula: '5 kemungkinan' },
        { text: 'Seluruhnya:', formula: '5 × 5 = 25 susunan' },
      ],
    },
    {
      heading: 'Baris dan kolom: empat persamaan, masih ragu',
      body: ['Ada empat angka yang dicari dan empat jumlah yang diukur. Kelihatannya pas, tetapi jumlah kedua baris selalu sama dengan jumlah kedua kolom. Jadi satu persamaan tidak membawa keterangan baru.'],
      formulas: ['(A + B) + (C + D) = (A + C) + (B + D)'],
      steps: [
        { text: 'Tambah A dan D, kurangi B dan C dengan angka yang sama:', formula: 'semua jumlah baris dan kolom tetap' },
        { text: 'Pada setelan awal:', formula: '5 susunan masih cocok' },
      ],
    },
    {
      heading: 'Satu diagonal menyelesaikannya',
      body: ['Sinar diagonal melewati A dan D sekaligus, jadi perubahan tadi langsung ketahuan. Jalannya di setiap balok lebih panjang, 2√2 = 2,83 cm.'],
      steps: [
        { text: 'Yang terukur:', formula: '2,83 × (0,2 + 0,1) = 0,85, jadi A + D = 0,3' },
        { text: 'Baris atas dikurangi kolom kanan:', formula: '(A + B) − (B + D) = A − D = 0,6 − 0,5 = 0,1' },
        { text: 'Jadi:', formula: 'A = 0,2, D = 0,1, B = 0,4, C = 0,3' },
      ],
    },
    {
      heading: 'Dari empat balok ke gambar sungguhan',
      body: ['Gambar 512 × 512 titik berisi 262.144 angka yang dicari. Prinsipnya sama, tetapi sinarnya harus jauh lebih banyak dan arahnya harus beragam. Godfrey Hounsfield membuat alat CT pertama untuk pasien pada tahun 1971. Ia dan Allan Cormack, yang mengerjakan teorinya, menerima Hadiah Nobel tahun 1979.'],
    },
    {
      heading: 'Batas model',
      body: ['Di sini sinarnya setipis garis dan energinya satu macam. Sinar-X sungguhan berisi banyak energi, dan yang lemah tertahan lebih dulu. Akibatnya bagian tengah benda tampak kurang rapat daripada sebenarnya, sehingga alat sungguhan memerlukan koreksi.'],
    },
  ],
  tryThis: [
    'Dengan "Baris dan kolom", setel A = D = 0 dan B = C = 0,5. Berapa susunan yang cocok, dan bagaimana bentuk yang paling berbeda?',
    'Buat semua balok bernilai 0,5. Mengapa baris saja sudah cukup di sini?',
    'Pilih "Ditambah diagonal", lalu ubah balok sesukamu. Pernahkah ada lebih dari satu susunan yang cocok?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rebuild'),
  sliders: [
    {
      id: 'method',
      label: 'Proyeksi balik',
      kind: 'choice',
      options: [
        { value: 'plain', label: 'Tanpa saringan' },
        { value: 'filtered', label: 'Dengan saringan' },
      ],
      default: 'filtered',
    },
    range('views', 'Banyak arah M', '', 3, 90, 3, 75),
    range('power', 'Foton tiap sinar, pangkat dari 10', '', 2, 6, 1, 6),
  ],
  lesson: [
    {
      heading: 'Transformasi Radon',
      body: [
        'Setiap arah θ memberi satu profil, yaitu jumlah μ di sepanjang garis pada jarak s dari pusat. Kumpulan semua profil disebut transformasi Radon. Johann Radon menerbitkannya pada tahun 1917 bersama rumus kebalikannya, lama sebelum ada komputer.',
        'Tekan Mulai untuk mengumpulkan profil batu contoh ini.',
      ],
      formulas: ['p(θ, s) = ∫ μ dℓ = −ln(I / I<sub>0</sub>)'],
    },
    {
      heading: 'Sinogram',
      body: ['Profil-profil itu disusun menjadi gambar, satu baris untuk satu arah. Sebuah titik pada jarak r dari pusat bergeser bolak-balik mengikuti sinus, karena itu gambarnya disebut sinogram. Benda yang rumit adalah tumpukan banyak sinus.'],
      formulas: ['s = r sin(φ − θ)'],
    },
    {
      heading: 'Menyapukan balik',
      body: ['Cara paling sederhana untuk membalikkannya: sebarkan setiap profil kembali di sepanjang arah datangnya, lalu jumlahkan semuanya. Tempat yang memang padat menerima sumbangan dari semua arah.', 'Pilih "Tanpa saringan". Bendanya muncul, tetapi kabur. Sebuah titik tidak kembali menjadi titik, melainkan noda yang terangnya turun seperti 1/r.'],
      steps: [{ text: 'Selisih dari aslinya dengan 75 arah, tanpa saringan:', formula: '43,6% dari μ batu' }],
    },
    {
      heading: 'Menyaring lebih dulu',
      body: ['Noda 1/r berarti perubahan yang halus terlalu kuat dan rincian tajam terlalu lemah. Obatnya: kalikan setiap frekuensi ruang ν pada profil dengan |ν|, baru sapukan balik. Profil yang sudah disaring punya bagian negatif di tepi benda, dan bagian itulah yang menghapus nodanya.'],
      formulas: ['f(x, y) = ∫<sub>0</sub><sup>π</sup> q(θ, s) dθ', 'Q(θ, ν) = |ν| P(θ, ν)'],
      steps: [{ text: 'Selisih dengan saringan, 75 arah:', formula: '5,5%' }],
    },
    {
      heading: 'Berapa arah yang diperlukan?',
      body: ['Di tepi gambar, dua arah yang bersebelahan terpisah sejauh setengah lebar gambar dikali beda sudutnya. Agar rinciannya sama rapat dengan jarak antarsinar, banyak arah M harus kira-kira π/2 kali banyak sinar N. Bila kurang, muncul garis-garis palsu yang memancar dari benda bertepi tajam.'],
      formulas: ['M ≈ (π / 2) N'],
      steps: [
        { text: 'N = 48 sinar:', formula: 'M ≈ 75 arah' },
        { text: '12 arah:', formula: 'selisih 20,5%' },
        { text: '36 arah:', formula: 'selisih 7%' },
        { text: '90 arah:', formula: 'selisih 5,5%, tidak membaik lagi' },
      ],
    },
    {
      heading: 'Bintik dari hitungan foton',
      body: ['Foton datang secara acak. Bila rata-rata N foton terhitung, hasilnya berubah-ubah sekitar √N, jadi ketidakpastian relatifnya 1/√N. Saringan memperkuat rincian halus, termasuk bintik ini.'],
      formulas: ['σ<sub>N</sub> / N = 1 / √N'],
      steps: [
        { text: '1.000.000 foton:', formula: '0,1%' },
        { text: '100 foton:', formula: '10%' },
        { text: 'Selisih gambar 75 arah pada 1.000 foton:', formula: '12,4%' },
        { text: 'Pada 100 foton:', formula: '38,2%' },
      ],
    },
    {
      heading: 'Tawar-menawar',
      body: ['Empat kali foton hanya mengurangi bintik menjadi separuh. Pada batu atau mesin, kita bisa menyinari lebih lama. Pada manusia, paparannya dijaga serendah yang masih memberi gambar berguna, dan itu diatur oleh tenaga radiologi. Karena itu banyak alat memakai cara hitung yang lebih baru, yang mencoba memperbaiki gambar berulang-ulang.'],
    },
    {
      heading: 'Bukan hanya sinar-X',
      body: ['Syaratnya hanya satu: ada besaran yang terkumpul di sepanjang jalan. Tomografi seismik memakai waktu tempuh gelombang gempa untuk memetakan bagian dalam Bumi. Mikroskop elektron memakainya untuk melihat bentuk virus dan protein.'],
    },
    {
      heading: 'Batas model',
      body: ['Sinarnya sejajar, energinya satu macam, dan hamburannya tidak dihitung. Alat sungguhan memakai berkas berbentuk kipas atau kerucut yang berputar sambil bendanya bergeser. Bintik foton di sini memakai kurva lonceng, yang kurang tepat bila fotonnya sangat sedikit.'],
    },
  ],
  tryThis: [
    'Bandingkan "Tanpa saringan" dan "Dengan saringan" pada 75 arah. Rincian mana yang hanya terlihat setelah disaring?',
    'Turunkan banyak arah dari 75 menjadi 12. Dari benda mana garis-garis palsunya memancar?',
    'Pada 75 arah, kurangi foton sedikit demi sedikit. Pada pangkat berapa bintiknya mulai mengganggu?',
    'Dengan "Tanpa saringan", naikkan arah dari 15 menjadi 90. Mengapa selisihnya hampir tidak berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'tomography',
  title: 'Tomografi: Melihat Irisan (CT Scan)',
  summary: 'Putar sumber sinar mengelilingi kotak tertutup sampai isinya terlihat, pecahkan teka-teki empat balok dari jumlah sinarnya, lalu susun irisan dari sinogram.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
