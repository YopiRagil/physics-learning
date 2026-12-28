import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-stirling-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, text]) => ({ value, label: text })), default: options[0][0] });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/displacer'),
  sliders: [
    choice('topic', 'Percobaan', [['steps', 'Langkah pelan'], ['push', 'Dorong, lalu lepaskan']]),
    range('below', 'Suhu pelat bawah', '°C', 0, 100, 5, 90),
    range('above', 'Suhu pelat atas', '°C', 0, 100, 5, 20),
  ],
  lesson: [
    {
      heading: 'Udara yang terkurung bisa memutar roda',
      body: [
        'Udara memuai saat dipanaskan dan menyusut saat didinginkan. Mesin Stirling memakai udara yang sama terus-menerus: udaranya terkurung dan dipanaskan dari luar, tanpa ledakan dan tanpa gas buang dari dalam mesin.',
        'Di gambar, udara berada di antara pelat panas (jingga) dan pelat dingin (biru). Lempeng besar berwarna cokelat keabuan disebut pemindah. Tugasnya hanya menggeser udara: saat pemindah naik, udara mengalir lewat celah tepinya ke bawah, dan saat turun, udara pindah ke atas.',
      ],
    },
    {
      heading: 'Satu putaran',
      body: [
        'Saat udara berkumpul di sisi panas, tekanannya melebihi udara luar dan piston kecil (kuning) terdorong naik. Saat udara berkumpul di sisi dingin, tekanannya di bawah udara luar, jadi udara luar yang menekan piston turun. Kedua gerakan itu sama-sama memutar poros.',
        'Piston kecil selalu tertinggal seperempat putaran dari pemindah. Roda gila yang berat menyimpan gerak, sehingga poros tetap berputar melewati saat tekanan udara sama dengan udara luar.',
      ],
      steps: [
        { text: 'Pelat bawah 90 °C dan pelat atas 20 °C. Hitung beda suhunya', formula: '90 − 20 = 70 °C' },
        { text: 'Usaha udara tiap putaran pada mesin contoh ini (baca di layar)', formula: '69,4 mJ' },
        { text: 'Setelah didorong, putarannya naik menuju', formula: '180 putaran tiap menit' },
      ],
    },
    {
      heading: 'Yang dibutuhkan adalah beda suhu',
      body: [
        'Kalau kedua pelat sama panas, udara tetap berpindah tetapi tidak ada usaha bersih. Roda hanya memakai dorongan awal lalu berhenti, walaupun kedua pelatnya 100 °C.',
        'Beda suhu yang terlalu kecil juga tidak cukup karena usahanya kalah oleh gesekan. Pada mesin contoh ini, dengan pelat atas 20 °C, beda 5 °C membuat roda berhenti setelah sekitar 4,5 detik, sedangkan beda 10 °C sudah cukup untuk berputar pelan. Mesin peraga yang sangat ringan pernah berputar dengan beda sekitar setengah derajat.',
        'Mesin ini juga bisa jalan di atas es: yang bawah menjadi sisi dingin, dan roda berputar ke arah sebaliknya.',
        'Keselamatan: jangan membuat atau menyalakan mesin yang dipanaskan api, lilin, atau air panas tanpa orang dewasa. Wadah tertutup yang dipanaskan bisa pecah dan logamnya bisa melukai kulit.',
      ],
    },
  ],
  tryThis: [
    'Pilih "Dorong, lalu lepaskan". Dengan pelat atas 20 °C, berapa suhu pelat bawah terendah (di atas 20 °C) yang membuat roda terus berputar? (30 °C; pada 25 °C roda berhenti)',
    'Samakan kedua pelat di 100 °C. Apakah mesin yang sangat panas ini berputar terus? (Tidak, usaha bersihnya 0 mJ)',
    'Buat roda berputar berlawanan arah jarum jam. (Pelat atas harus lebih panas, misalnya bawah 0 °C dan atas 30 °C: menuju 73 putaran tiap menit)',
  ],
};
const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/ideal'),
  sliders: [
    choice('topic', 'Grafik', [['cycle', 'Tekanan dan volume'], ['regenerator', 'Pengaruh regenerator']]),
    range('hot', 'Suhu sisi panas', '°C', 150, 750, 50, 450),
    range('cold', 'Suhu sisi dingin', '°C', 0, 100, 10, 30),
    range('ratio', 'Volume terbesar / terkecil (r)', '', 1.5, 3, 0.1, 2),
    range('effect', 'Kerja regenerator', '%', 0, 100, 10, 80),
  ],
  lesson: [
    {
      heading: 'Empat langkah ideal',
      body: [
        'Bayangkan satu silinder dengan dua piston. Bagian kiri selalu panas, bagian kanan selalu dingin, dan di tengahnya ada regenerator, yaitu tumpukan kawat atau pelat tipis yang bisa dilewati gas dan menyimpan kalor.',
        'Langkah 1: gas ditekan di sisi dingin sambil membuang kalor, suhunya tetap. Langkah 2: gas pindah ke sisi panas dengan volume tetap, suhu dan tekanannya naik. Langkah 3: gas memuai di sisi panas sambil menerima kalor, suhunya tetap. Langkah 4: gas kembali ke sisi dingin dengan volume tetap, suhunya turun.',
        'Di diagram tekanan dan volume, langkah 3 (jingga) berada di atas langkah 1 (biru). Gas mendorong lebih kuat saat memuai daripada saat ditekan, dan selisihnya adalah usaha: luas di dalam lintasan.',
      ],
    },
    {
      heading: 'Menghitung usahanya',
      body: ['Pada suhu tetap, usaha gas ideal sama dengan kalor yang diterimanya. Kedua langkah bervolume tetap tidak menghasilkan usaha.'],
      formulas: ['W = n R (T<sub>p</sub> − T<sub>d</sub>) ln r', 'r = volume terbesar / volume terkecil'],
      steps: [
        { text: 'Ubah suhu ke kelvin', formula: 'T<sub>p</sub> = 450 + 273,15 = 723,15 K,&nbsp; T<sub>d</sub> = 30 + 273,15 = 303,15 K' },
        { text: 'Kalor untuk memuai di sisi panas (n = 0,04 mol, r = 2)', formula: 'Q<sub>p</sub> = 0,04 × 8,314 × 723,15 × 0,6931 = 166,7 J' },
        { text: 'Kalor yang dibuang saat ditekan di sisi dingin', formula: 'Q<sub>d</sub> = 0,04 × 8,314 × 303,15 × 0,6931 = 69,9 J' },
        { text: 'Usaha tiap siklus', formula: 'W = 166,7 − 69,9 = 96,8 J' },
      ],
    },
    {
      heading: 'Mengapa perlu regenerator',
      body: [
        'Pada langkah 2 gas harus dipanaskan dari T dingin ke T panas. Itu perlu 349,2 J, dua kali lebih besar daripada kalor untuk memuai. Pada langkah 4 gas melepas kalor yang besarnya persis sama.',
        'Regenerator menitip kalor itu: disimpan pada langkah 4 dan dikembalikan pada langkah 2. Pemanas hanya menambah bagian yang tidak kembali.',
        'Kalau regeneratornya sempurna, semua kalor dari pemanas diterima pada suhu panas dan semua yang dibuang keluar pada suhu dingin. Efisiensinya lalu sama dengan mesin Carnot, batas tertinggi untuk kedua suhu itu.',
      ],
      formulas: ['η = W / (Q<sub>p</sub> + (1 − ε) n C<sub>v</sub> (T<sub>p</sub> − T<sub>d</sub>)),&nbsp; C<sub>v</sub> = 5/2 R untuk udara', 'ε = 1 → η = 1 − T<sub>d</sub> / T<sub>p</sub>'],
      steps: [
        { text: 'Tanpa regenerator (ε = 0)', formula: 'η = 96,8 / (166,7 + 349,2) = 18,8%' },
        { text: 'Regenerator mengembalikan 80%', formula: 'η = 96,8 / (166,7 + 69,8) = 40,9%' },
        { text: 'Regenerator sempurna', formula: 'η = 96,8 / 166,7 = 58,1% = batas Carnot' },
      ],
    },
    {
      heading: 'Yang diidealkan',
      body: ['Gas nyata tidak sempat mencapai suhu dinding, piston nyata tidak bisa berhenti mendadak, dan selalu ada gesekan serta kebocoran kalor. Karena itu mesin sungguhan jauh di bawah angka ini. Tingkat Lanjut memakai gerak engkol yang lebih nyata.'],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, ubah hanya regeneratornya. Berapa persen kerja regenerator (kelipatan 10) agar efisiensi melewati 45%? (90%, efisiensinya 48%)',
    'Naikkan r dari 2 ke 3 pada regenerator 100%, lalu pada 80%. Kapan efisiensinya berubah? (Hanya pada 80%: dari 40,9% ke 45,9%. Pada 100% tetap 58,1%, walaupun usahanya naik dari 96,8 J ke 153,5 J)',
    'Pada regenerator 100%, naikkan suhu sisi dingin ke 100 °C. Berapa efisiensinya sekarang? (48,4%, turun dari 58,1%)',
  ],
};
const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/crank'),
  sliders: [
    choice('topic', 'Percobaan', [['loop', 'Diagram P–V'], ['phase', 'Beda fase'], ['power', 'Daya dan putaran'], ['cooler', 'Sebagai pendingin']]),
    range('hot', 'Mesin: suhu sisi panas', '°C', 100, 700, 50, 500),
    range('phase', 'Beda fase', '°', 45, 135, 15, 90),
    range('dead', 'Volume mati / volume satu silinder', '', 0, 2, 0.1, 0.5),
    range('effect', 'Kerja regenerator', '%', 0, 100, 5, 90),
    range('rpm', 'Daya: putaran tiap menit', '', 100, 3000, 100, 1000),
    range('chill', 'Pendingin: suhu sisi dingin', '°C', -190, 0, 10, -100),
  ],
  lesson: [
    {
      heading: 'Mesin dengan engkol dan analisis Schmidt',
      body: [
        'Di sini dua piston digerakkan satu engkol, silindernya dipasang membentuk huruf V. Volume tiap ruang berubah mulus seperti kurva sinus, jadi keempat langkah saling tumpang tindih dan sudut diagram P–V menjadi bulat.',
        'Analisis Schmidt (1871) menganggap suhu gas di tiap ruang tetap dan tekanannya sama di seluruh mesin. Dari jumlah gas yang tetap, tekanan pada setiap sudut engkol bisa dihitung.',
        'Ruang panas harus mendahului ruang dingin. Dengan begitu gas memuai saat sebagian besar berada di sisi panas dan ditekan saat sebagian besar berada di sisi dingin.',
      ],
      formulas: ['p = n R / (V<sub>p</sub>/T<sub>p</sub> + V<sub>r</sub>/T<sub>r</sub> + V<sub>d</sub>/T<sub>d</sub>)', 'T<sub>r</sub> = (T<sub>p</sub> − T<sub>d</sub>) / ln(T<sub>p</sub>/T<sub>d</sub>)', 'W = ∮ p dV'],
      steps: [
        { text: 'Suhu rata-rata ruang mati (773,15 K dan 303,15 K)', formula: 'T<sub>r</sub> = 470 / ln(2,550) = 502 K' },
        { text: 'Dengan pengaturan awal, luas lintasan P–V', formula: 'W = 8,54 − 3,35 = 5,19 J tiap putaran' },
      ],
    },
    {
      heading: 'Beda fase dan volume mati',
      body: [
        'Pada mesin V ini sudut antara silinder sama dengan beda fase. Usaha terbesar muncul di sekitar 85°, dan antara 75° dan 90° usahanya hampir sama. Karena itu 90° lazim dipakai.',
        'Volume mati adalah ruang yang tidak pernah disapu piston: pipa, pemanas, pendingin, dan regenerator. Makin besar volume mati, makin kecil ayunan tekanannya dan makin kecil usahanya: 8,38 J tanpa volume mati, 5,19 J pada 0,5, dan 2,56 J pada 2 (tekanan rata-ratanya dibuat sama).',
      ],
    },
    {
      heading: 'Daya, putaran, dan regenerator nyata',
      body: [
        'Daya adalah usaha tiap putaran dikali banyaknya putaran tiap detik. Tetapi makin cepat gas melewati regenerator dan pipa, makin besar hambatannya. Modul ini memakai contoh sederhana: usaha yang hilang tiap putaran sebanding dengan putaran, b = 0,16 J·s. Akibatnya daya punya puncak.',
        'Regenerator yang mengembalikan 90% terdengar bagus. Namun kalor yang lewat di dalamnya 20,28 J tiap putaran, jauh lebih besar daripada kalor untuk memuai 8,54 J. Kehilangan 10% saja menurunkan efisiensi gas dari 60,8% ke 49,1%.',
      ],
      formulas: ['P = f (W − b f)', 'f terbaik = W / (2 b)'],
      steps: [
        { text: '1.000 putaran tiap menit dalam putaran tiap detik', formula: 'f = 1000 / 60 = 16,7' },
        { text: 'Daya di poros', formula: 'P = 16,7 × (5,19 − 0,16 × 16,7) = 42,1 W' },
        { text: 'Putaran dengan daya terbesar', formula: 'f = 5,19 / 0,32 = 16,2 tiap detik ≈ 973 putaran tiap menit' },
      ],
    },
    {
      heading: 'Diputar terbalik menjadi pendingin',
      body: [
        'Kalau motor memutar mesin yang sama ke arah sebaliknya, semua tanda berbalik. Gas memuai di sisi dingin sambil menyerap kalor, lalu ditekan di sisi hangat dan membuang kalor ke ruangan. Pendingin Stirling dipakai untuk mendinginkan sensor inframerah dan mencairkan gas.',
        'Pada suhu sangat rendah regenerator menjadi penentu. Pada −190 °C gas menyerap 2,7 J tiap putaran, sedangkan kalor yang lewat regenerator 18,94 J. Regenerator 90% membocorkan 1,89 J, jadi yang tersisa hanya 0,81 J.',
      ],
      formulas: ['Q bersih = Q<sub>dingin</sub> − (1 − ε) Q<sub>regenerator</sub>', 'batas Carnot: Q / W = T<sub>d</sub> / (T<sub>hangat</sub> − T<sub>d</sub>)'],
    },
    {
      heading: 'Batas model ini',
      body: ['Suhu gas di silinder nyata naik turun, tidak tetap, dan ada selisih suhu antara dinding dan gas. Mesin nyata biasanya hanya menghasilkan sebagian dari angka Schmidt. Ukuran mesin, tekanan, dan hambatan b di sini adalah contoh, bukan data mesin tertentu.'],
    },
  ],
  tryThis: [
    'Pilih "Beda fase". Dari 75°, 90°, dan 105°, mana yang usahanya terbesar? (90° dengan 5,19 J; 75° memberi 5,1 J dan 105° memberi 4,94 J)',
    'Pilih "Daya dan putaran". Berapa putaran tercepat (kelipatan 100) yang masih menghasilkan daya? (1.900 putaran tiap menit, tinggal 4 W; pada 2.000 mesin tidak sanggup)',
    'Pilih "Sebagai pendingin" dan atur sisi dingin −190 °C. Berapa kerja regenerator terendah (kelipatan 5) yang masih bisa mendinginkan? (90%; pada 85% kebocorannya lebih besar daripada kalor yang diserap)',
  ],
};
const manifest: ModuleManifest = {
  id: 'stirling',
  title: 'Mesin Stirling',
  summary: 'Panaskan udara yang terkurung sampai roda gilanya berputar, hitung efisiensinya dengan regenerator, lalu putar mesinnya terbalik menjadi pendingin.',
  levels: { dasar, menengah, lanjut },
};
export default manifest;
