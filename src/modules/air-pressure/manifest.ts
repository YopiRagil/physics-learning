import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Air pressure module manifest: communicating vessels with one or two liquids, the barometer and air pressure versus altitude, and
// the open-tube manometer. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked
// the physics and the wording. Formulas come from core/physics/air-pressure.ts (see docs/specs/2026-12-22-air-pressure-design.md).
// Numbers in the lessons match the screen. All levels are static scenes. No medical or safety content (spec non-goal).

const pair: Slider = {
  id: 'pair',
  label: 'Isi pipa U',
  kind: 'choice',
  options: [
    { value: 'water', label: 'Air saja' },
    { value: 'oilwater', label: 'Minyak di atas air' },
    { value: 'watermercury', label: 'Air di atas raksa' },
    { value: 'oilmercury', label: 'Minyak di atas raksa' },
  ],
  default: 'oilwater',
};
const height: Slider = { id: 'height', label: 'Tinggi kolom di kaki kiri', kind: 'range', unit: 'cm', min: 5, max: 30, step: 5, default: 20 };
const altitude: Slider = { id: 'altitude', label: 'Ketinggian tempat', kind: 'range', unit: 'm', min: 0, max: 5000, step: 250, default: 0 };
const barometerLiquid: Slider = {
  id: 'liquid',
  label: 'Zat cair barometer',
  kind: 'choice',
  options: [
    { value: 'mercury', label: 'Raksa' },
    { value: 'water', label: 'Air' },
  ],
  default: 'mercury',
};
const gas: Slider = { id: 'gas', label: 'Tekanan mutlak gas', kind: 'range', unit: 'kPa', min: 80, max: 130, step: 5, default: 120 };
const atm: Slider = { id: 'atm', label: 'Tekanan udara luar', kind: 'range', unit: 'kPa', min: 95, max: 105, step: 1, default: 101 };
const manometerLiquid: Slider = {
  id: 'liquid',
  label: 'Zat cair manometer',
  kind: 'choice',
  options: [
    { value: 'mercury', label: 'Raksa' },
    { value: 'oil', label: 'Minyak zaitun' },
    { value: 'water', label: 'Air' },
  ],
  default: 'mercury',
};

const ROUNDING = 'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu menghitung dari angka yang sudah dibulatkan.';

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/vessels'),
  sliders: [pair, height],
  lesson: [
    {
      heading: 'Apa itu bejana berhubungan?',
      body: [
        'Bejana berhubungan adalah beberapa wadah yang bagian bawahnya tersambung. Zat cair bisa mengalir dari satu wadah ke wadah lain.',
        'Teko adalah contohnya. Badan teko dan ceratnya tersambung di bagian bawah. Permukaan air di badan teko dan di cerat sama tinggi.',
        'Di layar ada pipa U. Pipa ini punya dua kaki yang terbuka di bagian atas. Kaki kiri lebar dan kaki kanan sempit.',
      ],
    },
    {
      heading: 'Satu zat cair: sama tinggi',
      body: [
        'Bila isinya hanya satu zat cair yang diam, permukaan di semua kaki sama tinggi. Lebar dan bentuk kaki tidak berpengaruh.',
        'Mengapa? Andaikan air di satu kaki lebih tinggi. Tekanan di dasar kaki itu lebih besar, jadi air mengalir ke kaki yang lain. Aliran berhenti setelah kedua permukaan sama tinggi.',
        'Tukang bangunan memakai sifat ini. Selang bening diisi air, lalu kedua ujungnya ditempelkan di dua dinding. Permukaan air di kedua ujung menunjukkan tinggi yang sama.',
      ],
    },
    {
      heading: 'Tekanan zat cair',
      body: [
        'Makin tinggi kolom zat cair, makin besar tekanan di bawahnya. Zat cair yang massa jenisnya lebih besar juga memberi tekanan lebih besar.',
        'Massa jenis (ρ, dibaca "rho") adalah massa tiap satu meter kubik zat. Satuan tekanan adalah pascal (Pa).',
      ],
      formulas: ['p = ρ × g × h, dengan g = 9,80665 m/s<sup>2</sup>'],
      steps: [
        { text: 'Tekanan di bawah kolom air setinggi 20 cm (0,20 m):', formula: 'p = 998,2 × 9,80665 × 0,20 = 1.958 Pa' },
        { text: 'Lebar pipa tidak ada di dalam rumus. Itu sebabnya kaki lebar dan kaki sempit memberi tekanan yang sama.' },
      ],
    },
    {
      heading: 'Dua zat cair: tidak sama tinggi',
      body: [
        'Minyak (di sini minyak zaitun) dan air tidak bercampur. Minyak lebih ringan untuk volume yang sama, jadi minyak berada di atas air. Tempat keduanya bertemu disebut bidang batas.',
        'Tarik garis mendatar dari bidang batas ke kaki yang lain. Pada garis ini tekanan di kedua kaki sama besar. Tinggi setiap kolom diukur dari garis ini.',
        'Karena massa jenis minyak lebih kecil, kolom minyak harus lebih tinggi supaya tekanannya sama dengan kolom air.',
      ],
      formulas: ['ρ<sub>ringan</sub> × h<sub>ringan</sub> = ρ<sub>berat</sub> × h<sub>berat</sub>'],
      steps: [
        { text: 'Kolom minyak 20 cm di atas air. Tinggi kolom air di kaki kanan:', formula: 'h<sub>air</sub> = 910 × 20 / 998,2 = 18,23 cm' },
        { text: 'Tekanan di bidang batas dari sisi minyak:', formula: 'p = 910 × 9,80665 × 0,20 = 1.785 Pa' },
        { text: 'Tekanan dari sisi air juga 1.785 Pa. Kedua sisi seimbang.' },
      ],
    },
    {
      heading: 'Massa jenis raksa sangat besar',
      body: [
        'Raksa adalah logam yang cair pada suhu ruang. Massa jenisnya sekitar 13,6 kali massa jenis air. Kolom raksa yang pendek sudah bisa mengimbangi kolom air yang tinggi.',
      ],
      steps: [
        { text: 'Kolom air 20 cm di atas raksa:', formula: 'h<sub>raksa</sub> = 998,2 × 20 / 13.595,1 = 1,468 cm' },
        { text: 'Kolom minyak 20 cm di atas raksa:', formula: 'h<sub>raksa</sub> = 910 × 20 / 13.595,1 = 1,339 cm' },
        { text: 'Kolom raksa ini pendek, jadi di layar ada gambar tambahan yang tingginya diperbesar 4 kali (lebarnya tidak).' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Kedua kaki pipa terbuka, jadi udara menekan kedua permukaan sama kuat. Tekanan udara tidak mengubah hasil, dan angka tekanan di layar hanya berasal dari zat cair.',
        'Zat cair dianggap diam dan pipa tidak terlalu sempit. Pada pipa yang sangat sempit, permukaan zat cair bisa naik atau turun karena sebab lain yang tidak dibahas di sini.',
        'Massa jenis air (20 °C) dan minyak zaitun adalah nilai buku teks yang dibulatkan. Massa jenis raksa di sini 13.595,1 kg/m³, yaitu nilai untuk 0 °C yang dipakai untuk menetapkan satuan mmHg. Massa jenis nyata berubah sedikit menurut suhu.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pilih "Air saja" dengan tinggi 20 cm. Berapa tinggi air di kaki kiri dan di kaki kanan? Apakah lebar kaki berpengaruh?',
    'Pilih "Minyak di atas air" dengan tinggi 20 cm. Kolom mana yang lebih tinggi, dan berapa cm tinggi kolom airnya?',
    'Bandingkan tekanan di bidang batas dari kedua sisi. Apakah pernah berbeda saat kamu mengubah tinggi kolom?',
    'Ubah tinggi minyak dari 10 cm ke 20 cm. Menjadi berapa kali lipat tinggi kolom airnya?',
    'Pilih "Air di atas raksa" dengan tinggi 20 cm. Mengapa kolom raksanya sangat pendek?',
    'Tinggi kolom ringan 20 cm di atas raksa: mana yang memberi kolom raksa lebih tinggi, air atau minyak? Jelaskan dengan massa jenis.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/barometer'),
  sliders: [altitude, barometerLiquid],
  lesson: [
    {
      heading: 'Udara punya tekanan',
      body: [
        'Udara punya massa, jadi udara juga punya berat. Lapisan udara di atas kita menekan semua permukaan di bawahnya. Tekanan ini disebut tekanan udara atau tekanan atmosfer.',
        'Di permukaan laut, atmosfer standar memberi tekanan 101.325 Pa. Artinya, setiap satu meter persegi permukaan menerima gaya 101.325 N.',
      ],
    },
    {
      heading: 'Percobaan Torricelli',
      body: [
        'Pada abad ke-17, Evangelista Torricelli merancang percobaan ini. Tabung kaca panjang diisi penuh dengan raksa dan ujungnya ditutup. Tabung dibalik ke dalam cawan berisi raksa, lalu ujungnya dibuka. Raksa di tabung turun, lalu berhenti pada tinggi sekitar 76 cm.',
        'Ruang di atas raksa hampir hampa, jadi hampir tidak ada yang menekan kolom dari atas. Udara luar menekan permukaan raksa di cawan, dan tekanan itulah yang menahan kolom raksa.',
        'Alat ini disebut barometer. Bila tekanan udara turun, kolomnya ikut turun.',
      ],
      formulas: ['p = ρ g h', 'h = p / (ρ g)'],
      steps: [
        { text: 'Kolom raksa di permukaan laut:', formula: 'h = 101.325 / (13.595,1 × 9,80665) = 0,7600 m = 76,00 cm' },
        { text: 'Lebar tabung tidak memengaruhi tinggi kolom, sama seperti pada bejana berhubungan.' },
      ],
    },
    {
      heading: 'Mengapa memakai raksa?',
      body: [
        'Barometer juga bisa dibuat dengan air. Namun massa jenis air sekitar 13,6 kali lebih kecil, jadi kolomnya sekitar 13,6 kali lebih tinggi.',
      ],
      steps: [
        { text: 'Kolom air di permukaan laut:', formula: 'h = 101.325 / (998,2 × 9,80665) = 10,351 m' },
        { text: 'Tabungnya harus lebih dari 10 meter. Raksa membuat barometer jauh lebih pendek.' },
      ],
    },
    {
      heading: 'Satuan tekanan',
      body: [
        'Satuan SI untuk tekanan adalah pascal (Pa). Satu kilopascal (kPa) sama dengan 1.000 Pa.',
        'Satuan mmHg dan cmHg berasal dari tinggi kolom raksa: 1 cmHg = 10 mmHg. Satu atmosfer (atm) adalah tekanan atmosfer standar di permukaan laut.',
      ],
      formulas: ['1 atm = 101.325 Pa = 101,325 kPa', '1 atm = 760,0 mmHg = 76,00 cmHg', '1 mmHg ≈ 133,3 Pa'],
    },
    {
      heading: 'Makin tinggi tempat, makin kecil tekanan udara',
      body: [
        'Di tempat tinggi, lapisan udara di atas kita lebih sedikit, jadi tekanannya lebih kecil. Di layar, tekanan dihitung dengan atmosfer standar, dengan ketinggian z dalam meter.',
      ],
      formulas: ['p = 101.325 Pa × (1 − 0,0065 z / 288,15)<sup>5,255876</sup>'],
      steps: [
        { text: 'Pada ketinggian 1.000 m:', formula: 'p = 89,875 kPa = 674,1 mmHg,  h<sub>raksa</sub> = 0,6741 m' },
        { text: 'Pada ketinggian 3.000 m:', formula: 'p = 70,109 kPa = 525,9 mmHg,  h<sub>raksa</sub> = 0,5259 m' },
        { text: 'Pada ketinggian 5.000 m:', formula: 'p = 54,020 kPa = 405,2 mmHg,  h<sub>raksa</sub> = 0,4052 m' },
        { text: 'Penurunannya tidak merata. Dari 0 m ke 1.000 m tekanan turun 11,450 kPa, sedangkan dari 4.000 m ke 5.000 m turun 7,620 kPa. Udara di bawah lebih rapat daripada udara di atas.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Atmosfer standar adalah model rata-rata. Tekanan udara sebenarnya berubah menurut cuaca, tempat, dan waktu.',
        'Pada barometer air, tekanan uap air di ruang atas diabaikan. Di dunia nyata uap air menekan kolom dari atas, jadi kolomnya sedikit lebih rendah.',
        'Percepatan gravitasi dianggap tetap 9,80665 m/s². Massa jenis air adalah nilai buku teks yang dibulatkan untuk 20 °C.',
        'Massa jenis raksa di sini 13.595,1 kg/m³, yaitu nilai untuk 0 °C yang dipakai untuk menetapkan satuan mmHg. Pada 20 °C nilainya sekitar 13.546 kg/m³, seperti di modul fluida statis. Bedanya sekitar 0,4 %.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (0 m, raksa), berapa tekanan udara dalam kPa dan mmHg? Berapa tinggi kolom raksanya?',
    'Ganti raksa dengan air di ketinggian 0 m. Berapa meter tinggi kolomnya? Apakah tekanan udaranya berubah?',
    'Naik ke 1.000 m. Berapa mmHg tekanan udaranya sekarang?',
    'Bandingkan penurunan tekanan dari 0 m ke 1.000 m dengan penurunan dari 4.000 m ke 5.000 m. Mana yang lebih besar?',
    'Sebuah barometer raksa menunjukkan sekitar 0,5259 m. Menurut model ini, pada ketinggian berapa barometer itu berada?',
    'Cari ketinggian pertama pada slider yang tekanannya kurang dari 0,600 atm.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/manometer'),
  sliders: [gas, atm, manometerLiquid],
  lesson: [
    {
      heading: 'Mengukur tekanan gas dengan pipa U',
      body: [
        'Manometer terbuka adalah pipa U berisi zat cair. Satu kaki terhubung ke gas yang ingin diukur, kaki lainnya terbuka ke udara luar.',
        'Gas menekan permukaan zat cair di kaki gas, dan udara luar menekan permukaan di kaki terbuka. Bila kedua tekanan berbeda, zat cair bergeser sampai selisih tingginya mengimbangi selisih tekanan.',
      ],
    },
    {
      heading: 'Tekanan mutlak dan tekanan ukur',
      body: [
        'Tekanan mutlak dihitung dari ruang hampa. Tekanan ukur dihitung dari tekanan udara luar, jadi bisa positif, nol, atau negatif.',
        'Manometer terbuka menunjukkan tekanan ukur. Untuk mendapat tekanan mutlak, tekanan udara luar harus ditambahkan.',
      ],
      formulas: ['p<sub>ukur</sub> = p<sub>gas</sub> − p<sub>atm</sub>', 'p<sub>gas</sub> = p<sub>atm</sub> + p<sub>ukur</sub>'],
    },
    {
      heading: 'Menurunkan rumus selisih tinggi',
      body: [
        'Pakai aturan bejana berhubungan: di dalam zat cair yang sama dan diam, tekanan pada ketinggian yang sama besarnya sama.',
      ],
      steps: [
        { text: 'Ambil garis mendatar setinggi permukaan zat cair di kaki gas. Di kaki gas, tekanan pada garis itu adalah:', formula: 'p<sub>gas</sub>' },
        { text: 'Di kaki terbuka, di atas garis itu ada kolom zat cair setinggi Δh dan udara luar:', formula: 'p<sub>atm</sub> + ρ g Δh' },
        { text: 'Keduanya sama, jadi:', formula: 'p<sub>gas</sub> = p<sub>atm</sub> + ρ g Δh' },
        { text: 'Selisih tinggi permukaan kaki terbuka terhadap kaki gas:', formula: 'Δh = (p<sub>gas</sub> − p<sub>atm</sub>) / (ρ g)' },
        { text: 'Δh positif bila permukaan di kaki terbuka lebih tinggi, dan negatif bila lebih rendah. Rumusnya tetap sama.' },
      ],
    },
    {
      heading: 'Contoh: tekanan gas di atas tekanan udara',
      steps: [
        { text: 'Gas 120 kPa, udara luar 101 kPa:', formula: 'p<sub>ukur</sub> = 120 − 101 = 19 kPa = 19.000 Pa' },
        { text: 'Dengan raksa:', formula: 'Δh = 19.000 / (13.595,1 × 9,80665) = 0,1425 m = 142,5 mm' },
        { text: 'Dengan air:', formula: 'Δh = 19.000 / (998,2 × 9,80665) = 1,941 m' },
        { text: 'Dengan minyak zaitun:', formula: 'Δh = 19.000 / (910 × 9,80665) = 2,129 m' },
        { text: 'Selisih tekanan sama, tetapi zat cair dengan massa jenis lebih kecil memberi Δh lebih besar.' },
      ],
    },
    {
      heading: 'Contoh: tekanan gas di bawah tekanan udara',
      steps: [
        { text: 'Gas 80 kPa, udara luar 105 kPa:', formula: 'p<sub>ukur</sub> = 80 − 105 = −25 kPa' },
        { text: 'Dengan raksa:', formula: 'Δh = −25.000 / (13.595,1 × 9,80665) = −0,1875 m = −187,5 mm' },
        { text: 'Permukaan di kaki terbuka 187,5 mm lebih rendah daripada di kaki gas. Tekanan mutlak gas tetap positif, 80 kPa. Yang negatif adalah tekanan ukur (−25 kPa) dan Δh.' },
      ],
    },
    {
      heading: 'Memilih zat cair',
      body: [
        'Raksa cocok untuk selisih tekanan besar karena Δh-nya kecil. Air atau minyak cocok untuk selisih tekanan kecil karena Δh-nya lebih mudah dibaca.',
      ],
      steps: [
        { text: 'Gas 100 kPa, udara luar 101 kPa, dengan raksa:', formula: 'Δh = −0,0075 m = −7,5 mm' },
        { text: 'Dengan air, selisih tekanan yang sama lebih mudah dibaca:', formula: 'Δh = −0,102 m' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Zat cair diam, kedua kaki sama lebar, dan berat gas di dalam pipa diabaikan. Tekanan gas dianggap tetap seperti yang kamu atur, walaupun permukaan zat cair bergeser.',
        'Skala gambar berbeda untuk setiap zat cair. Bandingkan Δh dengan membaca angkanya, bukan dengan membandingkan gambarnya.',
        'Massa jenis air (20 °C) dan minyak zaitun adalah nilai buku teks yang dibulatkan. Massa jenis raksa di sini 13.595,1 kg/m³, yaitu nilai untuk 0 °C yang dipakai untuk menetapkan satuan mmHg.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (gas 120 kPa, udara luar 101 kPa, raksa), berapa tekanan ukur dan Δh-nya?',
    'Ganti raksa dengan air. Berapa Δh sekarang? Apakah tekanan ukurnya berubah?',
    'Atur gas 100 kPa dan udara luar 100 kPa. Bagaimana posisi kedua permukaan?',
    'Atur gas 80 kPa dan udara luar 105 kPa dengan raksa. Kaki mana yang permukaannya lebih tinggi, dan berapa mm selisihnya?',
    'Biarkan gas 120 kPa, lalu naikkan tekanan udara luar dari 95 kPa ke 105 kPa. Apakah Δh bertambah atau berkurang?',
    'Pada manometer raksa, Δh = 0,1425 m dan udara luar 101 kPa. Hitung tekanan mutlak gas, lalu cocokkan dengan layar.',
  ],
};

const manifest: ModuleManifest = {
  id: 'air-pressure',
  title: 'Tekanan Udara dan Bejana Berhubungan: Barometer dan Manometer',
  summary: 'Bandingkan tinggi zat cair di pipa U, ukur tekanan udara dengan barometer di berbagai ketinggian, dan baca tekanan gas dengan manometer.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
