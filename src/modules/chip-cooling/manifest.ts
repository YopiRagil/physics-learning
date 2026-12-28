import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-chip-cooling-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, text]) => ({ value, label: text })), default: options[0][0] });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/settle'),
  sliders: [
    choice('cooler', 'Pendingin', [['fins', 'Sirip logam'], ['plate', 'Pelat logam'], ['bare', 'Tanpa pendingin']]),
    choice('fan', 'Kipas', [['off', 'Mati'], ['on', 'Menyala']]),
    range('power', 'Panas prosesor', 'W', 5, 65, 5, 35),
    range('room', 'Suhu ruang', '°C', 15, 35, 5, 25),
  ],
  lesson: [
    {
      heading: 'Kecil, tetapi panas',
      body: [
        'Hampir semua listrik yang masuk ke prosesor berubah menjadi panas. Cip di contoh ini hanya seluas kuku, 1,5 cm × 1,5 cm, tetapi bisa menghasilkan panas puluhan watt, seperti beberapa lampu terang sekaligus.',
        'Panas berpindah ke udara lewat permukaan. Permukaan 2,25 cm² terlalu sempit, jadi panas menumpuk dan suhunya naik cepat. Prosesor punya pengaman: kalau terlalu panas, ia mematikan diri. Di sini batasnya 100 °C.',
      ],
    },
    {
      heading: 'Sirip memperluas permukaan',
      body: [
        'Logam menghantarkan panas dari cip ke tempat yang lebih luas. Pelat 9 cm × 9 cm memberi 81 cm². Kalau pelat itu diberi 20 sirip tipis, udara bisa menyentuh sekitar 1.530 cm², hampir 700 kali luas cipnya.',
        'Kipas mengganti udara yang sudah hangat dengan udara sejuk, sehingga tiap cm² membuang lebih banyak panas.',
      ],
      steps: [
        { text: 'Sirip, kipas mati, 35 W, ruang 25 °C: kenaikan suhunya', formula: '25 °C' },
        { text: 'Suhu akhir', formula: '25 + 25 = 50 °C' },
        { text: 'Dengan kipas menyala', formula: '25 + 7 = 32 °C' },
      ],
    },
    {
      heading: 'Mengapa suhunya berhenti naik?',
      body: [
        'Makin panas logamnya, makin banyak panas yang keluar ke udara tiap detik. Suhu berhenti naik saat panas yang keluar sama banyak dengan panas yang masuk.',
        'Suhu akhir selalu dihitung dari suhu ruang. Kalau ruangan 10 °C lebih panas, suhu akhir prosesor juga 10 °C lebih tinggi. Pendingin yang hanya memakai udara tidak bisa membuat prosesor lebih dingin daripada ruangannya.',
        'Keselamatan: pendingin dan prosesor bisa sangat panas. Jangan menyalakan komputer tanpa pendinginnya, jangan membukanya saat menyala, dan jangan menutup lubang anginnya, misalnya dengan menaruh laptop di atas kasur.',
      ],
    },
  ],
  tryThis: [
    'Pilih pelat logam dengan kipas menyala, ruang 25 °C. Berapa daya terbesar yang masih aman? (30 W, menuju 99 °C; pada 35 W prosesor mati sendiri)',
    'Tanpa pendingin, coba daya terkecil 5 W dengan kipas menyala. Berapa lama prosesornya bertahan? (Sekitar 4,1 menit, lalu mati sendiri)',
    'Dengan sirip dan kipas, naikkan suhu ruang dari 25 °C ke 35 °C. Apa yang terjadi pada suhu akhirnya? (Ikut naik 10 °C; pada 35 W dari 32 °C ke 42 °C)',
  ],
};
const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/layers'),
  sliders: [
    choice('topic', 'Percobaan', [['chain', 'Hambatan berurutan'], ['fin', 'Panjang sirip']]),
    choice('filling', 'Isi celah', [['paste', 'Pasta termal'], ['air', 'Udara']]),
    choice('metal', 'Logam pendingin', [['aluminium', 'Aluminium'], ['copper', 'Tembaga']]),
    range('power', 'Daya prosesor P', 'W', 20, 200, 10, 100),
    range('thickness', 'Tebal celah', 'µm', 20, 500, 10, 50),
    range('h', 'Koefisien konveksi h (angin)', 'W/(m²·K)', 10, 100, 10, 50),
    range('length', 'Panjang sirip L', 'mm', 10, 100, 10, 40),
  ],
  lesson: [
    {
      heading: 'Seperti hukum Ohm',
      body: [
        'Kalor mengalir dari cip ke udara melewati beberapa lapisan. Tiap lapisan punya hambatan termal R, yaitu beda suhu yang diperlukan untuk mengalirkan satu watt. Beda suhu berperan seperti tegangan dan daya seperti arus.',
        'Semua kalor lewat satu jalur, jadi hambatannya dijumlahkan.',
      ],
      formulas: ['T<sub>cip</sub> = T<sub>udara</sub> + P (R<sub>celah</sub> + R<sub>alas</sub> + R<sub>sirip</sub>)'],
      steps: [
        { text: 'Jumlahkan hambatan pada pengaturan awal', formula: '0,056 + 0,148 + 0,191 = 0,395 °C/W' },
        { text: 'Kenaikan suhu pada 100 W', formula: '100 × 0,395 = 39,5 °C' },
        { text: 'Suhu cip', formula: '25 + 39,5 = 64,5 °C' },
      ],
    },
    {
      heading: 'Lapisan tipis yang menentukan',
      body: [
        'Dua logam yang ditempelkan tidak benar-benar rapat. Celahnya berisi udara, penghantar panas yang buruk. Pasta termal mengisi celah itu.',
        'Pasta menghantar kalor sekitar 150 kali lebih baik daripada udara, tetapi 50 kali lebih buruk daripada aluminium. Karena itu lapisannya harus tipis: gunanya mengisi celah, bukan menambah lapisan.',
      ],
      formulas: ['R<sub>celah</sub> = t / (k A)'],
      steps: [
        { text: 'Pasta 50 µm, k = 4 W/(m·K), A = 2,25 cm²', formula: '50 × 10⁻⁶ / (4 × 2,25 × 10⁻⁴) = 0,056 °C/W' },
        { text: 'Udara setebal itu, k = 0,026 W/(m·K)', formula: '50 × 10⁻⁶ / (0,026 × 2,25 × 10⁻⁴) = 8,547 °C/W' },
      ],
    },
    {
      heading: 'Menyebar di alas',
      body: [
        'Cip jauh lebih kecil daripada alas pendinginnya, jadi kalor harus menyebar ke samping. Penyebaran dari bidang kecil ke logam yang luas juga punya hambatan. Untuk bidang bulat berjari-jari a di logam yang tebal, hambatannya 1/(4 k a). Tembaga menghantar dua kali lebih baik, jadi hambatan ini tinggal setengahnya.',
      ],
      formulas: ['R<sub>alas</sub> ≈ 1 / (4 k a),&nbsp; a = √(A/π)'],
      steps: [
        { text: 'Luas cip 2,25 cm² setara dengan lingkaran', formula: 'a = 8,46 mm' },
        { text: 'Aluminium, k = 200 W/(m·K)', formula: '1 / (4 × 200 × 0,00846) = 0,148 °C/W' },
      ],
    },
    {
      heading: 'Sirip panjang ada batasnya',
      body: [
        'Sirip makin sejuk ke arah ujungnya karena kalornya sudah banyak dilepas di jalan. Ujung yang sejuk hanya membuang sedikit kalor. Efisiensi sirip membandingkan kalor yang dilepas dengan kalor bila seluruh sirip sepanas pangkalnya.',
        'Pada h = 50 W/(m²·K), dari 10 mm ke 20 mm hambatannya turun 40,1%. Dari 40 mm ke 50 mm hanya turun 6,7%, dan dari 90 mm ke 100 mm hanya 0,3%.',
      ],
      formulas: ['η = tanh(mL) / (mL),&nbsp; m = √(2h / (k t<sub>sirip</sub>))', 'R<sub>sirip</sub> = 1 / (h (A<sub>sela</sub> + η A<sub>sirip</sub>))'],
      steps: [
        { text: 'h = 50, k = 200, sirip setebal 0,5 mm', formula: 'm = √(100 / 0,1) = 31,6 per meter' },
        { text: 'Panjang 40 mm, ditambah setengah tebal sirip untuk ujungnya', formula: 'mL = 31,6 × 0,04025 = 1,273' },
        { text: 'Efisiensi sirip', formula: 'tanh(1,273) / 1,273 = 0,67 = 67%' },
      ],
    },
    {
      heading: 'Yang disederhanakan',
      body: ['Di sini h dianggap tetap untuk semua panjang sirip. Di alat nyata, sirip yang panjang dan rapat juga menghambat angin. Rumus alas berlaku untuk logam tebal, jadi angkanya hanya perkiraan untuk alas tipis.'],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, tebalkan pastanya. Mulai tebal berapa (kelipatan 10) pasta menjadi penghambat terbesar? (180 µm: 0,2 °C/W, melewati sirip 0,191 °C/W)',
    'Ganti pasta dengan udara setebal 20 µm pada 20 W. Berapa hitungan suhunya, dan berapa kalau celah setebal itu diisi pasta? (100,2 °C, sudah melewati batas; dengan pasta hanya 32,2 °C)',
    'Pilih "Panjang sirip" dan ubah h dari 10 ke 100 pada sirip 40 mm. Mengapa efisiensinya turun, padahal hambatannya juga turun? (Efisiensi turun dari 90% ke 53% karena kalor cepat habis dekat pangkal; hambatannya tetap turun dari 0,723 ke 0,12 °C/W)',
  ],
};
const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/control'),
  sliders: [
    choice('topic', 'Percobaan', [['turbo', 'Turbo dan pembatasan'], ['pipe', 'Pipa kalor'], ['pore', 'Pori terbaik']]),
    range('power', 'Turbo: daya pada 5 GHz', 'W', 60, 200, 10, 150),
    range('resistance', 'Turbo: hambatan pendingin R', '°C/W', 0.2, 1, 0.1, 0.7),
    range('capacity', 'Turbo: kapasitas kalor C', 'J/°C', 100, 600, 50, 300),
    range('load', 'Pipa: daya yang dikirim', 'W', 10, 120, 10, 30),
    range('pore', 'Pipa: jari-jari pori', 'µm', 10, 100, 5, 30),
    range('tilt', 'Pipa: kemiringan (+ ujung panas di atas)', '°', -90, 90, 15, 0),
  ],
  lesson: [
    {
      heading: 'Mengapa turbo hanya sebentar?',
      body: [
        'Pendingin menyimpan kalor. Saat prosesor mulai bekerja berat, sebagian besar kalor dipakai untuk menaikkan suhu logamnya, jadi suhu cip belum tinggi. Itulah kesempatan untuk memakai clock penuh.',
        'Suhu mendekati nilai akhirnya secara eksponensial dengan tetapan waktu RC, sama seperti kapasitor yang diisi lewat resistor.',
      ],
      formulas: ['C dT/dt = P − (T − T<sub>udara</sub>) / R', 't = −RC ln(1 − (T<sub>batas</sub> − T<sub>udara</sub>) / (P R))'],
      steps: [
        { text: 'Tetapan waktu', formula: 'RC = 0,7 × 300 = 210 s' },
        { text: 'Suhu akhir kalau tidak dibatasi', formula: '25 + 150 × 0,7 = 130 °C' },
        { text: 'Waktu sampai 100 °C tanpa pembatasan', formula: '−210 × ln(1 − 75 / 105) = 263 s' },
      ],
    },
    {
      heading: 'Pembatasan clock (throttling)',
      body: [
        'Prosesor terus membaca suhunya. Di model ini, setiap detik clock diturunkan 0,05 GHz bila suhu diperkirakan melewati 100 °C dalam 20 detik, dan dinaikkan lagi bila tidak. Karena perkiraan itu, clock mulai turun di detik ke-243, sebelum suhunya tepat 100 °C.',
        'Akhirnya daya menetap pada nilai yang sanggup dibuang pendingin. Menambah logam (C) hanya memperpanjang turbo. Clock yang bisa ditahan terus ditentukan oleh R.',
      ],
      formulas: ['P<sub>tetap</sub> = (T<sub>batas</sub> − T<sub>udara</sub>) / R', 'P ∝ f³ (perkiraan bila tegangan ikut dinaikkan)'],
      steps: [
        { text: 'Daya yang bisa ditahan', formula: '75 / 0,7 = 107 W' },
        { text: 'Clock yang bisa ditahan', formula: '5 × ∛(107 / 150) = 4,5 GHz' },
      ],
    },
    {
      heading: 'Pipa kalor',
      body: [
        'Pipa kalor adalah pipa tembaga tertutup berisi sedikit air dan uapnya, tanpa udara. Di ujung panas air menguap dan menyerap kalor laten. Uapnya mengalir ke ujung dingin, mengembun, dan melepas kalor itu. Airnya kembali lewat sumbu berpori di dinding pipa.',
        'Karena tekanan di dalamnya rendah, air bisa menguap jauh di bawah 100 °C. Suhu kedua ujungnya hampir sama. Batang tembaga pejal seukuran itu memerlukan beda suhu 398 °C untuk mengirim 30 W, jadi mustahil dipakai.',
      ],
      formulas: ['Q = ṁ L<sub>uap</sub>'],
      steps: [{ text: 'Air yang menguap untuk 30 W pada 60 °C', formula: 'ṁ = 30 / (2,358 × 10⁶) = 12,7 mg/s' }],
    },
    {
      heading: 'Batas sumbu',
      body: [
        'Permukaan air yang melengkung di pori menarik air ke ujung panas. Tarikan terbesarnya 2σ/r. Tarikan ini harus mengalahkan gesekan air di sumbu, gesekan uap, dan berat air bila ujung panas ada di atas. Kalau daya melewati batas, ujung panas mengering dan suhunya melonjak.',
      ],
      formulas: ['2σ/r = Δp<sub>air</sub> + Δp<sub>uap</sub> + ρ g L sin θ'],
      steps: [
        { text: 'Tarikan sumbu berpori 30 µm', formula: '2 × 0,0662 / (30 × 10⁻⁶) = 4.413 Pa' },
        { text: 'Keperluan pada 30 W, mendatar', formula: '3.235 + 32 = 3.267 Pa' },
        { text: 'Daya batas mendatar', formula: '30 × 4.413 / 3.267 = 40,5 W' },
        { text: 'Tegak dengan ujung panas di atas: berat air', formula: '983 × 9,807 × 0,2 = 1.928 Pa → batas 22,8 W' },
      ],
    },
    {
      heading: 'Pori terbaik',
      body: [
        'Pori kecil menarik lebih kuat, tetapi air sulit mengalir di dalamnya: daya hantar airnya sebanding r². Pada pipa mendatar pori besar menang. Saat melawan gravitasi, pori besar kehilangan tarikannya lebih dulu, jadi ada ukuran terbaik di sekitar r = σ / (ρ g L sin θ).',
      ],
      steps: [{ text: 'Tegak, ujung panas di atas', formula: 'r = 0,0662 / 1.928 = 34 µm' }],
    },
    {
      heading: 'Batas model ini',
      body: [
        'Cip nyata sangat kecil sehingga suhunya melonjak dalam sepersekian detik, sebelum pendinginnya ikut hangat. Prosesor nyata juga punya batas daya sendiri di samping batas suhu.',
        'Pada pipa nyata, air bisa mendidih di dalam sumbu dan menghalangi aliran sebelum batas sumbu tercapai. Jangan memanaskan, membengkokkan, atau memotong pipa kalor: isinya bertekanan saat panas.',
      ],
    },
  ],
  tryThis: [
    'Pada "Turbo dan pembatasan", ubah hanya R. Berapa R terbesar (kelipatan 0,1) agar 5 GHz pada 150 W bisa ditahan terus? (0,5 °C/W, karena 75 / 0,5 = 150 W)',
    'Kembalikan R ke 0,7, lalu naikkan C dari 300 ke 600 J/°C. Apa yang berubah dan apa yang tidak? (Turbo lebih lama: 243 menjadi 506 detik. Clock yang bisa ditahan tetap 4,5 GHz)',
    'Pilih "Pori terbaik" dengan kemiringan 90°. Pori berapa yang memberi daya batas terbesar? (35 µm, 23,1 W)',
    'Dengan pori 70 µm, bandingkan kemiringan −90°, 0°, dan 90°. (183,1 W, 90,7 W, dan 0 W: pori besar tidak sanggup menaikkan air 20 cm)',
  ],
};
const manifest: ModuleManifest = {
  id: 'chip-cooling',
  title: 'Pendingin Prosesor',
  summary: 'Pasang sirip dan kipas sebelum prosesor mati kepanasan, hitung hambatan panas tiap lapisannya, lalu uji turbo dan pipa kalor.',
  levels: { dasar, menengah, lanjut },
};
export default manifest;
