import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-computer-memory-design.md. Numbers in the lessons match the screen.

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

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/fetch'),
  sliders: [
    choice('topic', 'Percobaan', [['one', 'Mengambil satu data'], ['list', 'Daftar yang diulang']]),
    choice('place', 'Satu data: letaknya', [['ram', 'RAM'], ['cache', 'Cache'], ['ssd', 'SSD']]),
    range('items', 'Daftar: banyak barang', 'barang', 1, 12, 1, 4),
    range('rounds', 'Daftar: diulang', 'putaran', 1, 10, 1, 5),
  ],
  lesson: [
    {
      heading: 'Prosesor sering menunggu',
      body: [
        'Prosesor bisa menghitung miliaran kali tiap detik. Tetapi angka yang dihitung harus diambil dulu dari memori. Bila memorinya lambat, prosesor yang cepat pun hanya menunggu.',
        'Mengapa tidak memakai memori cepat saja? Memori yang cepat harus kecil dan dekat dengan prosesor, dan tiap bitnya memakan tempat lebih besar. Karena itu komputer memakai beberapa memori sekaligus.',
      ],
    },
    {
      heading: 'Meja, rak, dan gudang',
      body: [
        'Bayangkan Anda sedang belajar. Buku di meja langsung terambil. Buku di rak perlu berjalan sebentar. Buku di gudang kota lain perlu ditunggu lama.',
        'Cache seperti meja: kecil dan sangat dekat. RAM seperti rak: lebih besar dan lebih lambat. SSD seperti gudang: sangat besar, jauh lebih lambat, tetapi isinya tidak hilang saat listrik padam.',
      ],
    },
    {
      heading: 'Seandainya 1 nanodetik menjadi 1 detik',
      body: [
        'Satu nanodetik (ns) adalah sepersemiliar detik. Kita tidak bisa merasakannya. Karena itu simulasi mengulur waktu semiliar kali.',
      ],
      steps: [
        { text: 'Cache, 1 ns:', formula: 'menjadi 1 detik' },
        { text: 'RAM, 100 ns:', formula: 'menjadi 100 detik, atau 1,7 menit' },
        { text: 'SSD, 100 µs = 100.000 ns:', formula: 'menjadi 100.000 detik, atau 27,8 jam' },
      ],
    },
    {
      heading: 'Yang sudah diambil, disimpan dekat',
      body: [
        'Pilih "Daftar yang diulang". Setiap kali prosesor meminta barang, cache diperiksa dulu. Bila tidak ada, barang diambil dari RAM, lalu salinannya ditaruh di cache.',
        'Program sering memakai data yang sama berkali-kali. Pada putaran kedua, barang sudah ada di cache.',
      ],
      steps: [
        { text: '4 barang, putaran pertama:', formula: '4 × 101 ns = 404 ns' },
        { text: 'Empat putaran berikutnya:', formula: '16 × 1 ns = 16 ns' },
        { text: 'Total 5 putaran:', formula: '420 ns. Tanpa cache: 20 × 100 ns = 2.000 ns' },
      ],
    },
    {
      heading: 'Bila raknya terlalu sempit',
      body: [
        'Rak contoh di simulasi ini hanya muat 8 barang. Coba 9 barang yang diambil berurutan. Setiap barang baru menggeser barang yang paling lama tidak dipakai, yaitu barang yang sebentar lagi diminta. Akibatnya tidak satu pun ditemukan lagi.',
        'Karena itu, penulis program berusaha menyelesaikan pekerjaan pada data yang sedikit dulu, baru pindah ke data berikutnya.',
      ],
    },
  ],
  tryThis: [
    'Dengan waktu diulur, berapa lama prosesor menunggu data dari RAM? Dari SSD? (1,7 menit dan 27,8 jam.)',
    'Pada "Daftar yang diulang" dengan 4 barang, ubah putaran dari 1 menjadi 10. Total waktunya bertambah berapa? (Hanya 36 ns, dari 404 menjadi 440 ns.)',
    'Dengan 5 putaran, bandingkan 8 barang dan 9 barang. (8 barang: 840 ns. 9 barang: 4,55 µs, sedikit lebih lambat daripada tanpa cache, 4,5 µs.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cell'),
  sliders: [
    choice('topic', 'Percobaan', [['hold', 'DRAM: menahan muatan'], ['read', 'DRAM: membaca bit'], ['sram', 'SRAM: saling mengunci']]),
    range('age', 'DRAM: jarak penyegaran', 'ms', 16, 256, 16, 64),
    range('leak', 'DRAM: hambatan bocor (R)', 'TΩ', 1, 20, 1, 8),
    range('line', 'DRAM: kapasitas jalur bit', 'fF', 50, 300, 25, 150),
    choice('bit', 'Membaca: isi sel', [['one', 'Bit 1'], ['zero', 'Bit 0']]),
    range('kick', 'SRAM: gangguan', 'V', 0.2, 1, 0.2, 0.4),
    choice('power', 'SRAM: listrik', [['on', 'Menyala'], ['off', 'Diputus']]),
  ],
  lesson: [
    {
      heading: 'Satu bit, satu ember muatan',
      body: [
        'RAM komputer memakai DRAM. Tiap bit disimpan sebagai muatan di kapasitor yang sangat kecil. Penuh berarti 1, kosong berarti 0. Satu transistor menjadi keran antara kapasitor dan jalur bit.',
        'Karena hanya perlu satu transistor dan satu kapasitor, sel DRAM kecil dan murah. Miliaran sel muat dalam satu cip.',
      ],
      formulas: ['Q = C V'],
      steps: [{ text: 'C = 25 fF, V = 1,1 V:', formula: 'sekitar 1,7 × 10⁵ elektron' }],
    },
    {
      heading: 'Ember yang bocor',
      body: [
        'Transistor yang tertutup pun masih membocorkan sedikit arus. Kebocoran itu kita anggap sebagai satu resistor yang sangat besar. Tegangan sel lalu turun secara eksponensial.',
        'Agar bit tidak hilang, setiap sel dibaca dan diisi ulang secara berkala. Inilah penyegaran. Standar DRAM menetapkan 64 ms pada suhu biasa, dan 32 ms saat panas, karena kebocoran naik bersama suhu. Huruf D pada DRAM berarti dinamis: isinya harus terus diperbarui.',
      ],
      formulas: ['V = V<sub>DD</sub> e<sup>−t/RC</sup>'],
      steps: [
        { text: 'R = 8 TΩ, C = 25 fF:', formula: 'R C = 8 × 10¹² × 25 × 10⁻¹⁵ = 0,2 s = 200 ms' },
        { text: 'Setelah 64 ms:', formula: 'V = 1,1 × e<sup>−0,32</sup> = 0,8 V' },
      ],
    },
    {
      heading: 'Membaca dengan membagi muatan',
      body: [
        'Jalur bit melayani banyak sel, jadi kapasitasnya jauh lebih besar daripada satu sel. Sebelum membaca, jalur ini disiapkan pada setengah tegangan catu. Lalu keran dibuka, dan muatan sel bercampur dengan muatan jalur.',
        'Tegangan jalur hanya bergeser sedikit: naik untuk bit 1 dan turun untuk bit 0. Penguat di ujung jalur membaca arah pergeseran itu.',
      ],
      formulas: ['ΔV = (V<sub>sel</sub> − V<sub>DD</sub>/2) C<sub>s</sub> / (C<sub>s</sub> + C<sub>BL</sub>)'],
      steps: [
        { text: 'Sel penuh, C_BL = 150 fF:', formula: 'ΔV = 0,55 × 25/175 = 78,6 mV' },
        { text: 'Sel yang sudah 64 ms bocor:', formula: 'ΔV = (0,8 − 0,55) × 25/175 = 35,5 mV' },
      ],
    },
    {
      heading: 'Membaca berarti merusak',
      body: [
        'Setelah muatan dibagi, sel tidak lagi penuh atau kosong. Isinya rusak. Karena itu penguat mendorong jalur bit sampai 1,1 V atau 0 V selagi keran masih terbuka, sehingga sel terisi lagi seperti semula.',
        'Penyegaran adalah pembacaan yang sama, tetapi hasilnya tidak dikirim ke prosesor. Semua langkah ini butuh waktu, dan itulah salah satu sebab DRAM lebih lambat daripada cache.',
        'Bila sel menunggu terlalu lama, ΔV lebih kecil daripada yang bisa dibedakan penguat (20 mV di contoh ini). Dengan R C = 200 ms, batasnya 93 ms.',
      ],
    },
    {
      heading: 'SRAM: dua pembalik yang saling mengunci',
      body: [
        'Cache memakai SRAM. Dua pembalik dirangkai melingkar: keluaran yang satu menjadi masukan yang lain. Bila A tinggi, B dibuat rendah. B yang rendah membuat A tetap tinggi. Lingkaran ini punya dua keadaan mantap, yaitu bit 1 dan bit 0.',
        'Gangguan kecil dikembalikan oleh lingkaran itu sendiri, jadi SRAM tidak perlu disegarkan. Bila gangguan membuat A lebih rendah daripada B, lingkaran jatuh ke keadaan yang lain dan bit berbalik.',
        'Bayarannya, satu sel SRAM memakai enam transistor, sehingga ukurannya jauh lebih besar. Tanpa listrik, isi SRAM dan DRAM sama-sama hilang.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kebocoran sungguhan tidak tetap: ia bergantung pada suhu, tegangan, dan cacat, dan tiap sel berbeda. Kebanyakan sel bertahan jauh lebih lama dari 64 ms. Jarak penyegaran dipilih untuk sel yang paling bocor. Kapasitas, tegangan, dan batas penguat di sini adalah angka contoh.',
      ],
    },
  ],
  tryThis: [
    'Pada "DRAM: menahan muatan" dengan nilai awal, berapa jarak penyegaran terbesar di slider yang masih aman? (80 ms; batasnya 93 ms.)',
    'Pakai jarak 64 ms. Berapa hambatan bocor terkecil yang masih aman? (6 TΩ, dengan batas 70 ms.)',
    'Pada "DRAM: membaca bit" dengan jarak 64 ms, perbesar kapasitas jalur bit. Kapan penguat mulai ragu? (Pada 300 fF: sinyalnya 19,1 mV.)',
    'Pada SRAM, berapa gangguan terkecil di slider yang membalik bit? (0,6 V, karena sudah melewati setengah dari 1,1 V.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/flash'),
  sliders: [
    choice('topic', 'Percobaan', [['program', 'Flash: mengisi sel'], ['states', 'Flash: banyak tingkat'], ['average', 'Cache: rata-rata waktu']]),
    range('gate', 'Mengisi: tegangan gerbang', 'V', 14, 20, 1, 18),
    range('oxide', 'Mengisi: tebal oksida', 'nm', 7, 10, 1, 8),
    range('bits', 'Tingkat: bit tiap sel', 'bit', 1, 4, 1, 2),
    range('sigma', 'Tingkat: sebaran ambang (σ)', 'V', 0.05, 0.3, 0.01, 0.15),
    range('miss', 'Cache: meleset', '%', 0, 20, 0.5, 3),
    range('penalty', 'Cache: tambahan tunggu RAM', 'ns', 50, 200, 10, 100),
  ],
  lesson: [
    {
      heading: 'Menyimpan tanpa listrik',
      body: [
        'Sel flash di SSD adalah transistor dengan satu lapisan tambahan: gerbang terapung yang dikelilingi isolator. Elektron yang masuk ke sana terkurung, walaupun listrik dimatikan. Banyak flash baru memakai lapisan penjebak muatan sebagai pengganti gerbang terapung, dengan gagasan yang sama.',
        'Elektron yang terkurung menolak elektron di saluran. Gerbang kendali perlu tegangan lebih tinggi untuk menyalakan transistor. Tegangan ambangnya naik, dan kenaikan inilah yang dibaca sebagai data.',
      ],
      formulas: ['ΔV<sub>T</sub> = −Q / C<sub>gerbang</sub>'],
      steps: [
        { text: 'Sel contoh 40 nm × 40 nm, oksida 8 nm:', formula: 'C<sub>gerbang</sub> = 1,04 × 10⁻¹⁷ F' },
        { text: 'Satu elektron menggeser ambang sebesar:', formula: '1,6 × 10⁻¹⁹ / 1,04 × 10⁻¹⁷ = 15 mV' },
        { text: '170 elektron:', formula: 'ΔV<sub>T</sub> = 2,63 V' },
      ],
    },
    {
      heading: 'Menerobos lapisan isolator',
      body: [
        'Oksida adalah penghalang energi setinggi sekitar 3,2 eV bagi elektron. Bila medan listriknya sangat kuat, bagian atas penghalang menjadi lancip dan cukup tipis untuk ditembus. Ini disebut penerobosan Fowler-Nordheim.',
        'E muncul di dalam pangkat. Karena itu sedikit perubahan tegangan atau tebal oksida mengubah arus berkali-kali lipat.',
      ],
      formulas: ['J = A E² e<sup>−B/E</sup>', 'A = e² m / (8π h φ m*), φ dalam volt', 'B = 8π √(2 m*) φ<sup>3/2</sup> / (3 e h), φ dalam joule'],
      steps: [
        { text: 'φ = 3,2 eV, m* = 0,42 m:', formula: 'A = 1,15 × 10⁻⁶ A/V², B = 2,53 × 10¹⁰ V/m' },
        { text: 'Gerbang 18 V, 60%-nya sampai ke gerbang terapung, oksida 8 nm:', formula: 'E = 10,8 V / 8 nm = 1,35 × 10⁹ V/m' },
        { text: 'Arus di awal:', formula: 'J = 1,5 × 10⁴ A/m²' },
      ],
    },
    {
      heading: 'Mengisi makin lambat',
      body: [
        'Elektron yang sudah terkumpul melemahkan medan di oksida, sehingga arus turun dengan cepat. Karena itu ambang naik hampir lurus terhadap logaritma waktu. Pulsa 10 µs pada 18 V memberi 2,63 V, sedangkan pada 16 V hanya 0,85 V.',
        'Setelah tegangan dilepas, muatan yang tersimpan hanya membuat medan sekitar 2 × 10⁸ V/m. Pangkatnya berubah dari sekitar −19 menjadi sekitar −129. Menurut rumus ini elektron praktis tidak bisa keluar.',
      ],
    },
    {
      heading: 'Banyak bit dalam satu sel',
      body: [
        'Bila banyaknya elektron diatur teliti, satu sel bisa punya lebih dari dua tingkat. Untuk n bit perlu 2ⁿ tingkat. Tambahan satu bit menggandakan tingkat, tetapi jarak antartingkat menyusut.',
        'Ambang tiap sel sedikit berbeda. Bila sebarannya mendekati setengah jarak antartingkat, sel mulai salah terbaca. SSD memakai kode koreksi kesalahan untuk memperbaikinya.',
      ],
      formulas: ['jarak d = rentang / (2ⁿ − 1)', 'bagian salah = (1 − 2⁻ⁿ) erfc[d / (2√2 σ)]'],
      steps: [
        { text: '2 bit, σ = 0,15 V:', formula: 'd = 2 V, 129 elektron, salah baca 2 × 10⁻¹¹' },
        { text: '3 bit:', formula: 'd = 0,86 V, 55 elektron, salah baca 0,37%' },
        { text: '4 bit:', formula: 'd = 0,4 V, 26 elektron, salah baca 17,1%' },
      ],
    },
    {
      heading: 'Mengapa flash aus',
      body: [
        'Setiap pengisian dan penghapusan memaksa elektron menembus oksida. Lama-lama timbul cacat. Cacat menjebak muatan dan menjadi jalan bocor, sehingga sebaran melebar dan data lebih cepat pudar. Karena itu flash punya batas banyaknya tulis-hapus.',
        'Makin banyak bit tiap sel, makin kecil jarak antartingkat, dan makin cepat batas itu tercapai. Pada simulasi, geser σ ke kanan untuk meniru sel yang menua.',
      ],
    },
    {
      heading: 'Dinding memori',
      body: [
        'Rata-rata waktu mengambil data ditentukan oleh waktu cache, seberapa sering data tidak ada di cache (meleset), dan tambahan tunggu setiap meleset.',
        'Meleset yang jarang pun terasa, karena tambahannya besar. Kecepatan prosesor naik jauh lebih cepat daripada kecepatan DRAM. Wulf dan McKee menamai akibatnya "dinding memori" pada pertengahan 1990-an: mempercepat prosesor saja tidak lagi menolong bila sebagian besar waktunya dipakai menunggu.',
      ],
      formulas: ['t<sub>rata-rata</sub> = t<sub>cache</sub> + (bagian meleset) × (tambahan tunggu)'],
      steps: [
        { text: 'Meleset 3%, tambahan 100 ns:', formula: 't = 1 + 0,03 × 100 = 4 ns' },
        { text: 'Bagian waktu untuk menunggu RAM:', formula: '3 / 4 = 75%' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus Fowler-Nordheim berlaku bila tegangan di oksida lebih besar dari tinggi penghalangnya. Pada sel yang diam, tegangannya lebih kecil, dan kebocoran sungguhan terutama lewat cacat. Sel sungguhan juga diisi dengan banyak pulsa yang naik bertahap sambil diperiksa. Semua ukuran dan sebaran di sini adalah angka contoh.',
      ],
    },
  ],
  tryThis: [
    'Pada "Flash: mengisi sel" dengan oksida 8 nm, berapa tegangan gerbang terkecil di slider yang membuat sel terbaca sebagai bit 0? (18 V; pada 17 V ambang hanya naik 1,68 V.)',
    'Tetap di 18 V, tebalkan oksida dari 8 nm menjadi 9 nm. Kenaikan ambangnya menjadi berapa? (Dari 2,63 menjadi 0,96 V.)',
    'Pada "Flash: banyak tingkat" dengan 4 bit, berapa σ terbesar yang membuat salah baca di bawah 1%? (0,07 V.)',
    'Pada "Cache: rata-rata waktu" dengan tambahan 100 ns, berapa persen meleset yang membuat tepat separuh waktu habis untuk menunggu RAM? (1%.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'computer-memory',
  title: 'Memori Komputer',
  summary: 'Ulur waktu semiliar kali dan lihat prosesor menunggu data, segarkan sel DRAM sebelum muatannya habis, lalu kurung elektron di sel flash.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
