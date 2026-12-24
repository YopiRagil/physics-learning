import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-big-bang-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/history'),
  sliders: [
    {
      id: 'stage',
      label: 'Sampai usia',
      kind: 'choice',
      options: [
        { value: 'nuclei', label: '3 menit' },
        { value: 'fog', label: '100 ribu tahun' },
        { value: 'atoms', label: '370 ribu tahun' },
        { value: 'stars', label: '300 juta tahun' },
        { value: 'now', label: 'Sekarang' },
      ],
      default: 'now',
    },
    {
      id: 'watch',
      label: 'Kita berada di',
      kind: 'choice',
      options: [
        { value: 'a', label: 'Wilayah A' },
        { value: 'b', label: 'Wilayah B' },
      ],
      default: 'a',
    },
  ],
  lesson: [
    {
      heading: 'Dulu panas dan rapat',
      body: [
        'Galaksi-galaksi sekarang saling menjauh. Kalau waktunya diputar mundur, semuanya makin rapat dan makin panas. Sekitar 13,8 miliar tahun lalu, seluruh ruang yang bisa kita amati berisi zat yang sangat panas dan rapat. Masa itu disebut Dentuman Besar atau Big Bang.',
        'Tekan Mulai untuk melihat perjalanannya sejak usia satu menit.',
      ],
    },
    {
      heading: 'Bukan ledakan di satu tempat',
      body: [
        'Namanya menyesatkan. Tidak ada bom yang meledak di tengah ruang kosong. Yang membesar adalah ruangnya sendiri, dan itu terjadi di mana-mana.',
        'Coba pindah dari wilayah A ke wilayah B. Dari A, semua menjauhi A. Dari B, semua menjauhi B. Jadi tidak ada wilayah yang istimewa sebagai pusat.',
      ],
    },
    {
      heading: 'Mendingin selangkah demi selangkah',
      body: ['Makin renggang ruangnya, makin dingin isinya. Setiap kali cukup dingin, sesuatu yang baru bisa bertahan:'],
      steps: [
        { text: 'Usia 3 menit, hampir 1 miliar K:', formula: 'proton dan neutron menyatu menjadi inti helium' },
        { text: 'Usia 370 ribu tahun, sekitar 2.980 K:', formula: 'inti menangkap elektron dan menjadi atom' },
        { text: 'Usia beberapa ratus juta tahun:', formula: 'gas berkumpul dan bintang pertama menyala' },
        { text: 'Sekarang, 2,73 K:', formula: 'galaksi, planet, dan kita' },
      ],
    },
    {
      heading: 'Kabut yang tiba-tiba jernih',
      body: [
        'Sebelum ada atom, elektron bergerak bebas. Elektron bebas mudah membelokkan cahaya, seperti titik air di dalam kabut. Cahaya tidak bisa bergerak jauh.',
        'Setelah elektron terikat di dalam atom, cahaya bisa lewat. Sejak itu langit jernih, dan cahayanya terus bergerak sampai hari ini. Itulah cahaya tertua yang bisa kita lihat.',
      ],
    },
    {
      heading: 'Cahaya yang meregang',
      body: ['Selama bergerak, gelombang cahaya ikut meregang bersama ruang. Lihat garis bergelombang di bawah kotak.'],
      steps: [
        { text: 'Saat langit menjadi jernih:', formula: '973 nm, inframerah' },
        { text: 'Sekarang:', formula: '1,06 mm, gelombang mikro' },
        { text: 'Ruang dan gelombangnya meregang:', formula: 'sekitar 1.090 kali' },
      ],
    },
    {
      heading: 'Ditemukan tanpa sengaja',
      body: ['Pada tahun 1964, Arno Penzias dan Robert Wilson mendengar desis dari antena mereka. Desisnya sama kuat ke arah mana pun antena diarahkan. Ternyata itu cahaya purba tadi, yang kini disebut radiasi latar. Temuan ini diganjar Hadiah Nobel Fisika 1978.'],
    },
    {
      heading: 'Yang belum kita ketahui',
      body: ['Teori ini menceritakan bagaimana alam semesta yang panas mendingin dan berkembang. Teori ini belum menjawab apa yang terjadi tepat pada awalnya. Pertanyaan itu masih diteliti.'],
    },
  ],
  tryThis: [
    'Putar sampai sekarang dari wilayah A, lalu ulangi dari wilayah B. Adakah pusat yang benar-benar istimewa?',
    'Bandingkan usia 100 ribu dan 370 ribu tahun. Apa yang terjadi pada elektron dan kabutnya?',
    'Lihat garis cahaya pada setiap usia. Kapan radiasi latar masih berupa cahaya tampak?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/background'),
  sliders: [
    {
      id: 'mode',
      label: 'Percobaan',
      kind: 'choice',
      options: [
        { value: 'past', label: 'Kembali ke masa lalu' },
        { value: 'match', label: 'Ukur suhu langit' },
      ],
      default: 'past',
    },
    range('z', 'Masa lalu: pergeseran merah z', '', 0, 1400, 20, 1100),
    range('guess', 'Ukur suhu: tebakan suhu', 'K', 2, 3.5, 0.025, 2.5),
  ],
  lesson: [
    {
      heading: 'Pergeseran merah sebagai penanda waktu',
      body: [
        'Cahaya dari masa lalu tiba dengan gelombang yang lebih panjang. Bila panjangnya menjadi 1 + z kali, jarak di alam semesta juga sudah menjadi 1 + z kali. Jadi z besar berarti masa yang lebih awal, dan z = 0 berarti sekarang.',
        'Tekan Mulai untuk bergerak dari z pilihanmu sampai sekarang.',
      ],
      formulas: ['λ<sub>kini</sub> = (1 + z) λ<sub>dulu</sub>'],
    },
    {
      heading: 'Suhu radiasi latar',
      body: ['Radiasi latar sekarang bersuhu T₀ = 2,7255 K. Karena gelombangnya dulu lebih pendek, suhunya dulu lebih tinggi dengan perbandingan yang sama.'],
      formulas: ['T = T<sub>0</sub> (1 + z)'],
      steps: [
        { text: 'z = 20, usia sekitar 178 juta tahun:', formula: 'T = 2,7255 × 21 = 57 K' },
        { text: 'z = 100, usia sekitar 16 juta tahun:', formula: 'T = 2,7255 × 101 = 275 K, sekitar 2 °C' },
        { text: 'z = 1.100, usia sekitar 366 ribu tahun:', formula: 'T = 2,7255 × 1.101 = 3.000 K' },
      ],
    },
    {
      heading: 'Puncak spektrum',
      body: ['Radiasi latar bersinar seperti benda hitam. Hukum Wien memberi panjang gelombang yang paling terang.'],
      formulas: ['λ<sub>maks</sub> = 2,898 mm·K / T'],
      steps: [
        { text: 'Sekarang:', formula: '2,898 / 2,7255 = 1,06 mm' },
        { text: 'Pada 3.000 K:', formula: '2,898 / 3.000 = 0,000966 mm = 966 nm' },
      ],
    },
    {
      heading: 'Bentuknya tidak berubah',
      body: ['Saat ruang memuai, semua panjang gelombang meregang dengan perbandingan yang sama. Hasilnya tetap spektrum benda hitam, hanya lebih dingin. Pada sumbu logaritma, kurvanya cukup digeser ke kanan.'],
    },
    {
      heading: 'Foton yang makin renggang',
      body: ['Jumlah foton di kotak yang ikut memuai tetap. Volumenya sebanding dengan pangkat tiga jarak. Energi tiap foton juga turun karena gelombangnya meregang, jadi energi tiap m³ turun lebih cepat lagi.'],
      formulas: ['n ∝ (1 + z)³', 'u ∝ (1 + z)⁴'],
      steps: [
        { text: 'Sekarang:', formula: '411 foton tiap cm³' },
        { text: 'Pada z = 1.100:', formula: '411 × 1.101³ = 5,5 × 10¹¹ foton tiap cm³' },
      ],
    },
    {
      heading: 'Mengapa batasnya sekitar 3.000 K?',
      body: ['Di atas suhu itu masih cukup banyak foton berenergi tinggi untuk melepaskan elektron dari atom. Ruang penuh elektron bebas dan buram. Karena itu teleskop tidak bisa melihat cahaya dari z yang jauh lebih besar daripada 1.100.'],
    },
    {
      heading: 'Data COBE',
      body: [
        'Pilih "Ukur suhu langit". Titik putih adalah hasil ukur alat FIRAS pada satelit COBE. Geser tebakan suhu sampai kurvanya melewati semua titik.',
      ],
      steps: [
        { text: 'Tebakan 2,5 K:', formula: 'selisih rata-rata 58 MJy/sr' },
        { text: 'Tebakan 2,725 K:', formula: 'selisih rata-rata 0,09 MJy/sr, 0,02% dari puncaknya' },
      ],
    },
    {
      heading: 'Mengapa ini bukti yang kuat?',
      body: ['Bintang dan debu memberi campuran banyak suhu, bukan satu kurva benda hitam yang rapi. Kurva serapi ini cocok dengan masa ketika seluruh ruang panas, rapat, dan bersuhu hampir sama. Perbedaan suhu antararah hanya kira-kira satu per seratus ribu. Dari perbedaan kecil itulah galaksi bermula.'],
    },
  ],
  tryThis: [
    'Pada z berapa suhu radiasi latar mendekati suhu ruangan, sekitar 300 K?',
    'Bandingkan z = 1.100 dan z = 1.120. Apa yang berubah pada gambarnya?',
    'Cari tebakan suhu yang selisihnya paling kecil. Berapa selisihnya bila kamu meleset satu langkah penggeser?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/matter'),
  sliders: [
    {
      id: 'mode',
      label: 'Peristiwa',
      kind: 'choice',
      options: [
        { value: 'helium', label: 'Helium pertama' },
        { value: 'atoms', label: 'Atom pertama' },
      ],
      default: 'helium',
    },
    range('freeze', 'Helium: energi saat pertukaran berhenti', 'MeV', 0.6, 1, 0.05, 0.75),
    range('wait', 'Helium: mulai menyatu setelah', 's', 60, 600, 20, 180),
    range('heat', 'Atom: suhu', 'K', 2500, 5000, 50, 3750),
    range('eta', 'Atom: nukleon tiap 10 miliar foton', '', 1, 20, 0.1, 6.1),
  ],
  lesson: [
    {
      heading: 'Proton dan neutron saling bertukar',
      body: ['Pada detik pertama, proton dan neutron terus berubah satu menjadi yang lain. Neutron sedikit lebih berat, jadi jumlahnya lebih sedikit. Perbandingannya mengikuti faktor Boltzmann dengan selisih energi 1,293 MeV.'],
      formulas: ['n/p = e<sup>−1,293 MeV / kT</sup>'],
      steps: [{ text: 'Pertukaran berhenti pada kT = 0,75 MeV:', formula: 'n/p = e<sup>−1,724</sup> = 0,178, atau 1 : 5,6' }],
    },
    {
      heading: 'Menunggu deuterium',
      body: [
        'Untuk membentuk helium, proton dan neutron harus lebih dulu menjadi deuterium. Inti ini mudah pecah. Karena jumlah foton jauh lebih banyak daripada nukleon, masih ada cukup foton kuat untuk memecahnya sampai beberapa menit.',
        'Sementara menunggu, neutron bebas meluruh dengan umur rata-rata 878 s. Tekan Mulai untuk melihatnya.',
      ],
      formulas: ['X<sub>n</sub>(t) = X<sub>n</sub>(0) e<sup>−t/878 s</sup>'],
      steps: [
        { text: 'Bagian neutron di awal:', formula: 'X<sub>n</sub> = 0,178 / 1,178 = 0,151' },
        { text: 'Setelah 180 s:', formula: 'X<sub>n</sub> = 0,151 × 0,815 = 0,123' },
      ],
    },
    {
      heading: 'Seperempatnya helium',
      body: ['Hampir semua neutron berakhir di helium-4. Setiap inti helium memakai dua neutron dan dua proton, jadi massa helium dua kali massa neutronnya.'],
      formulas: ['Y = 2X<sub>n</sub> = 2(n/p) / (1 + n/p)'],
      steps: [
        { text: 'Setelan awal:', formula: 'Y = 2 × 0,123 = 24,7%' },
        { text: 'Baru menyatu setelah 300 s:', formula: 'Y = 21,5%' },
        { text: 'Berhenti pada 0,8 MeV:', formula: 'Y = 27,0%' },
      ],
    },
    {
      heading: 'Mengapa tidak sampai besi?',
      body: ['Tidak ada inti stabil dengan 5 atau 8 nukleon, jadi tangganya terputus setelah helium. Setelah sekitar 20 menit, ruang juga sudah terlalu dingin dan renggang untuk fusi. Yang terbentuk selain helium hanya sedikit deuterium, helium-3, dan litium. Karbon, oksigen, dan besi dibuat kemudian oleh bintang.'],
    },
    {
      heading: 'Atom pertama: persamaan Saha',
      body: ['Pilih "Atom pertama". Dalam keadaan setimbang, bagian elektron yang masih bebas, x, bergantung pada suhu dan pada η, yaitu jumlah nukleon tiap foton.'],
      formulas: ['x² / (1 − x) = (1 / ηn<sub>γ</sub>) (2πm<sub>e</sub>kT / h²)<sup>3/2</sup> e<sup>−13,6 eV / kT</sup>'],
      steps: [
        { text: '5.000 K:', formula: 'x = 100% (dibulatkan)' },
        { text: '3.750 K:', formula: 'x = 48%' },
        { text: '3.000 K:', formula: 'x = 0,41%' },
      ],
    },
    {
      heading: 'Mengapa serendah itu suhunya?',
      body: [
        'Energi 13,6 eV setara dengan kT pada sekitar 158.000 K. Tetapi separuh elektron baru terikat pada 3.760 K. Penyebabnya jumlah foton: ada sekitar 1,64 miliar foton untuk setiap nukleon. Walaupun rata-rata foton sudah lemah, sebagian kecil yang paling kuat masih cukup banyak untuk memecah atom.',
        'Pengaruh η sendiri kecil, karena suhu masuk lewat eksponen:',
      ],
      steps: [
        { text: 'η = 1 × 10⁻¹⁰:', formula: 'separuh terikat pada 3.599 K' },
        { text: 'η = 20 × 10⁻¹⁰:', formula: 'separuh terikat pada 3.874 K' },
      ],
    },
    {
      heading: 'Hamburan terakhir',
      body: ['Cahaya dihamburkan oleh elektron bebas dengan penampang Thomson. Jarak rata-rata antarhamburan melonjak saat elektron habis terikat. Ketika jarak itu melebihi jarak yang sempat ditempuh cahaya sejak awal, foton hampir tidak dihamburkan lagi. Bagi kita, tempat hamburan terakhir itu tampak sebagai bola langit di sekeliling kita.'],
      formulas: ['ℓ = 1 / (n<sub>e</sub> σ<sub>T</sub>)'],
      steps: [
        { text: '5.000 K:', formula: 'ℓ ≈ 1.030 tahun cahaya' },
        { text: '3.000 K, menurut Saha:', formula: 'ℓ ≈ 1,2 juta tahun cahaya' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Saha menganggap keadaan selalu setimbang. Kenyataannya, atom yang baru terbentuk memancarkan foton yang bisa memecah atom lain, jadi prosesnya tertinggal. Sekitar 90% netral baru tercapai pada z ≈ 1.070, yaitu sekitar 2.920 K. Hitungan helium di sini juga hanya taksiran; hitungan lengkapnya mengikuti banyak reaksi sekaligus.'],
    },
  ],
  tryThis: [
    'Dengan 0,75 MeV, berapa lama penundaan yang memberi helium paling dekat dengan 24%?',
    'Pada "Atom pertama", cari suhu terendah di penggeser yang elektron bebasnya masih di atas 90%.',
    'Pada 3.750 K, naikkan η dari 1 ke 20. Mengapa atom lebih mudah bertahan bila foton tiap nukleon lebih sedikit?',
  ],
};

const manifest: ModuleManifest = {
  id: 'big-bang',
  title: 'Dentuman Besar dan Radiasi Latar',
  summary: 'Ikuti alam semesta muda yang memuai dan mendingin sampai langitnya jernih, cocokkan suhu radiasi latar dengan data COBE, lalu hitung helium dan atom pertama.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
