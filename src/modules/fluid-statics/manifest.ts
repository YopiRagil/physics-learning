import type { ChoiceSlider, LevelConfig, ModuleManifest, RangeSlider } from '@/core/types';

// Fluid statics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level
// until a physics reviewer has checked the physics and the wording. Densities and pressures use the
// constants in core/physics/constants.js (g = 9.80665 m/s², P0 = 101 325 Pa).
const LIQUID_SLIDER: ChoiceSlider = {
  id: 'liquid',
  label: 'Cairan',
  kind: 'choice',
  options: [
    { value: 'air', label: 'Air tawar' },
    { value: 'airlaut', label: 'Air laut' },
    { value: 'minyak', label: 'Minyak zaitun' },
    { value: 'raksa', label: 'Raksa' },
  ],
  default: 'air',
};

const DENSITY_SLIDER: RangeSlider = {
  id: 'density',
  label: 'Massa jenis benda',
  kind: 'range',
  unit: 'kg/m³',
  min: 100,
  max: 14000,
  step: 10,
  default: 600,
};

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/float'),
  sliders: [LIQUID_SLIDER, DENSITY_SLIDER],
  lesson: [
    {
      heading: 'Apa itu fluida?',
      body: [
        'Fluida adalah zat yang bisa mengalir, yaitu cairan dan gas. Air, minyak, dan udara semuanya fluida. Modul ini membahas cairan yang diam, disebut fluida statis.',
        'Ada dua pertanyaan yang kita jawab. Mengapa sebuah benda ada yang terapung dan ada yang tenggelam? Dan seberapa besar tekanan di dalam cairan? Tingkat Dasar menjawab pertanyaan pertama.',
      ],
    },
    {
      heading: 'Massa jenis',
      body: [
        'Massa jenis menyatakan seberapa rapat zat menyimpan massanya: massa dibagi volume. Satuannya kilogram per meter kubik (kg/m³).',
        'Air tawar kira-kira 1.000 kg/m³. Es kira-kira 917 kg/m³, aluminium kira-kira 2.700 kg/m³, dan besi kira-kira 7.870 kg/m³. Raksa, logam yang berwujud cair, sekitar 13.546 kg/m³.',
        'Perhatikan bahwa massa jenis tidak sama dengan berat. Sebongkah besi kecil dan sebuah balok kayu besar bisa sama beratnya, tetapi massa jenis besi jauh lebih besar.',
      ],
      formulas: ['ρ = m / V'],
    },
    {
      heading: 'Terapung, melayang, atau tenggelam',
      body: [
        'Benda yang dilepas di dalam cairan hanya punya tiga kemungkinan, dan yang menentukan adalah perbandingan massa jenis benda dengan massa jenis cairan, bukan seberapa berat atau besar benda itu.',
        'Jika massa jenis benda lebih kecil dari cairan, benda terapung dan sebagian benda muncul di atas permukaan. Jika kira-kira sama, benda melayang: ia diam di kedalaman mana pun. Jika lebih besar, benda tenggelam sampai dasar.',
      ],
      formulas: [
        'ρ<sub>benda</sub> &lt; ρ<sub>cairan</sub> → terapung',
        'ρ<sub>benda</sub> ≈ ρ<sub>cairan</sub> → melayang',
        'ρ<sub>benda</sub> &gt; ρ<sub>cairan</sub> → tenggelam',
      ],
    },
    {
      heading: 'Gaya berat dan gaya apung',
      body: [
        'Pada benda di dalam cairan bekerja dua gaya. Gaya berat W menarik benda ke bawah. Gaya apung F<sub>A</sub> adalah dorongan cairan ke atas. Pada gambar, panah W berwarna merah muda dan panah gaya apung berwarna kuning.',
        'Tekan Mulai untuk menjatuhkan kubus dari atas permukaan. Panah gaya apung berubah panjang mengikuti bagian kubus yang tercelup, sampai kubus berhenti. Geser gambar untuk melihatnya dari arah lain.',
        'Benda terapung ketika kedua gaya seimbang dan benda hanya tercelup sebagian. Bagian yang tercelup tepat sebesar yang dibutuhkan agar gaya apung sama dengan berat. Benda yang tenggelam punya gaya apung yang lebih kecil dari beratnya, sehingga dasar bak harus menopangnya dengan gaya dorong N.',
        'Bagian berikutnya (Menengah dan Lanjut) menjelaskan dari mana gaya apung berasal dan bagaimana menghitungnya.',
      ],
    },
    {
      heading: 'Mengapa kapal baja bisa terapung?',
      body: [
        'Besi lebih padat daripada air, tetapi kapal baja terapung. Penyebabnya, kapal bukan balok besi padat. Lambungnya berongga dan berisi udara, sehingga massa jenis rata-rata seluruh kapal (baja dan udara di dalamnya) lebih kecil daripada air. Yang dibandingkan dengan cairan selalu massa jenis rata-rata seluruh benda.',
      ],
    },
  ],
  tryThis: [
    'Pilih air tawar. Geser massa jenis benda dari kecil sampai besar. Pada nilai berapa benda berubah dari terapung menjadi tenggelam?',
    'Pilih air tawar dan setel massa jenis 920 (kira-kira es). Berapa persen benda yang tercelup? Bandingkan dengan perbandingan 920 dibanding 998.',
    'Setel massa jenis 7.870 (kira-kira besi). Tenggelam di air tawar, tetapi pilih raksa. Apa yang terjadi? Mengapa?',
    'Pilih air tawar lalu setel massa jenis mendekati 1.000. Apa yang terlihat pada keadaan benda dan pada panah gaya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/pressure'),
  sliders: [
    LIQUID_SLIDER,
    { id: 'depth', label: 'Kedalaman titik ukur', kind: 'range', unit: 'm', min: 0, max: 10, step: 0.5, default: 4 },
    { id: 'force', label: 'Gaya pada piston', kind: 'range', unit: 'N', min: 0, max: 1000, step: 50, default: 200 },
  ],
  lesson: [
    {
      heading: 'Tekanan',
      body: [
        'Tekanan adalah gaya yang bekerja tegak lurus pada tiap satuan luas permukaan. Gaya yang sama terasa lebih menusuk bila bekerja pada luas yang kecil, seperti ujung paku dibandingkan kepala paku.',
        'Satuan SI untuk tekanan adalah pascal (Pa), yaitu newton per meter persegi (N/m²). Satu kilopascal (kPa) sama dengan 1.000 Pa.',
      ],
      formulas: ['P = F / A'],
    },
    {
      heading: 'Mengapa tekanan bertambah di kedalaman?',
      body: [
        'Saat menyelam makin dalam, telinga terasa tertekan. Penyebabnya adalah berat cairan di atasmu. Makin dalam, makin tinggi kolom cairan yang menekan dari atas. Mari kita hitung.',
      ],
      steps: [
        { text: 'Bayangkan kolom cairan berbentuk tabung dengan luas penampang A dan tinggi h, dari permukaan sampai kedalaman h. Volumenya:', formula: 'V = A · h' },
        { text: 'Massa cairan dalam kolom itu, dengan massa jenis ρ:', formula: 'm = ρ · V = ρ · A · h' },
        { text: 'Berat kolom, yang menekan alasnya:', formula: 'W = m · g = ρ · A · h · g' },
        { text: 'Tekanan adalah gaya dibagi luas. Luas A saling menghilang:', formula: 'P = W / A = ρ · g · h' },
      ],
    },
    {
      heading: 'Tekanan total dan tekanan atmosfer',
      body: [
        'Rumus ρ g h hanya tekanan akibat cairan, disebut tekanan hidrostatis atau tekanan ukur. Di permukaan cairan masih ada udara yang menekan, disebut tekanan atmosfer P₀. Pada atmosfer standar, P₀ = 101.325 Pa, kira-kira 101 kPa.',
        'Tekanan total di kedalaman h adalah jumlah keduanya. Contoh: di kedalaman 10 m air tawar, ρ g h ≈ 97,9 kPa, hampir sama dengan P₀. Jadi tekanan total di sana kira-kira dua kali tekanan di permukaan.',
        'Tiga hal penting. Pertama, tekanan hanya bergantung pada kedalaman dan jenis cairan, bukan pada bentuk bejana. Kedua, pada kedalaman yang sama tekanan di semua titik sama besar. Ketiga, tekanan bekerja ke segala arah, bukan hanya ke bawah, seperti empat panah kecil di titik ukur.',
      ],
      formulas: ['P = P<sub>0</sub> + ρ · g · h'],
    },
    {
      heading: 'Hukum Pascal',
      body: [
        'Tekanan yang diberikan pada cairan di dalam ruang tertutup diteruskan sama besar ke seluruh bagian cairan dan ke dinding wadahnya. Inilah hukum Pascal.',
        'Pada gambar, piston menekan cairan dengan gaya F pada luas A. Tambahan tekanannya F/A, dan tambahan itu sama besar di semua kedalaman: pita oranye di grafik selalu lebar tetap dari atas sampai dasar. Hanya bagian biru (ρ g h) yang bertambah dengan kedalaman.',
      ],
      formulas: ['P = P<sub>0</sub> + F / A + ρ · g · h'],
    },
    {
      heading: 'Dongkrak hidrolik',
      body: [
        'Dongkrak hidrolik memanfaatkan hukum Pascal. Dua piston dengan luas berbeda terhubung oleh cairan. Tekanan yang sama di kedua piston membuat gaya pada piston besar lebih besar daripada gaya pada piston kecil.',
      ],
      steps: [
        { text: 'Tekanan di kedua piston sama:', formula: 'F<sub>1</sub> / A<sub>1</sub> = F<sub>2</sub> / A<sub>2</sub>' },
        { text: 'Gaya pada piston besar:', formula: 'F<sub>2</sub> = F<sub>1</sub> · A<sub>2</sub> / A<sub>1</sub>' },
        { text: 'Contoh: gaya 100 N pada piston kecil seluas 0,01 m² memberi tekanan 10.000 Pa. Piston besar seluas 0,5 m² menerima gaya:', formula: 'F<sub>2</sub> = 10.000 Pa · 0,5 m² = 5.000 N' },
      ],
    },
    {
      heading: 'Mengapa tenaga tidak "gratis"',
      body: [
        'Dongkrak menggandakan gaya, tetapi tidak menggandakan usaha. Piston kecil harus bergerak lebih jauh daripada piston besar, kira-kira sebanding dengan perbandingan luasnya, sehingga usaha di kedua sisi sama (tanpa gesekan).',
      ],
    },
  ],
  tryThis: [
    'Setel gaya piston 0 dan kedalaman 0. Tekanan total sama dengan apa?',
    'Pilih air tawar dan geser kedalaman dari 0 sampai 10 m. Bagian mana dari grafik yang membesar?',
    'Naikkan gaya piston dari 0 sampai 1.000 N di kedalaman tetap. Bagian mana yang berubah, dan apakah ia berubah sama besar di setiap kedalaman?',
    'Pilih raksa dan kedalaman 1,0 m. Bandingkan tekanan ukurnya dengan air di 10 m. Mengapa raksa 1 m sudah melebihi air 10 m?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'topDepth',
  scene: () => import('./scenes/cube-forces'),
  sliders: [
    LIQUID_SLIDER,
    DENSITY_SLIDER,
    { id: 'side', label: 'Sisi kubus', kind: 'range', unit: 'cm', min: 10, max: 50, step: 5, default: 30 },
    { id: 'topDepth', label: 'Kedalaman sisi atas', kind: 'range', unit: 'm', min: 0, max: 1, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Dari mana gaya apung berasal?',
      body: [
        'Gaya apung bukan gaya "baru". Ia adalah resultan gaya yang diberikan cairan pada permukaan benda. Karena tekanan bertambah dengan kedalaman, sisi bawah benda ditekan lebih kuat daripada sisi atasnya, dan selisih itulah gaya apung.',
        'Kita hitung untuk kubus bersisi L yang terbenam penuh dengan sisi atasnya di kedalaman h. Luas tiap sisi A = L². Gaya yang bekerja pada sebuah permukaan adalah tekanan dikali luas.',
      ],
      steps: [
        { text: 'Gaya ke bawah pada sisi atas:', formula: 'F<sub>atas</sub> = (P<sub>0</sub> + ρ g h) · L²' },
        { text: 'Gaya ke atas pada sisi bawah, yang berada pada kedalaman h + L:', formula: 'F<sub>bawah</sub> = (P<sub>0</sub> + ρ g (h + L)) · L²' },
        { text: 'Gaya pada keempat sisi samping saling meniadakan, karena pada kedalaman yang sama tekanannya sama dan arahnya berlawanan. Gaya apung adalah selisih sisi bawah dan sisi atas:', formula: 'F<sub>A</sub> = F<sub>bawah</sub> − F<sub>atas</sub> = ρ g L · L²' },
        { text: 'P₀ dan h muncul sama besar pada kedua gaya, jadi hilang ketika dikurangkan. Dengan V = L³:', formula: 'F<sub>A</sub> = ρ<sub>cairan</sub> · g · V' },
      ],
    },
    {
      heading: 'Hukum Archimedes',
      body: [
        'Hasil di atas adalah hukum Archimedes: gaya apung sama dengan berat cairan yang dipindahkan benda, karena ρ V adalah massa cairan sebanyak volume benda yang terbenam. Gaya apung tidak bergantung pada kedalaman benda (ubah kedalaman sisi atas: tekanan di atas dan bawah berubah, tetapi selisihnya tetap) dan tidak bergantung pada massa jenis benda, hanya pada volume yang terbenam dan massa jenis cairan.',
        'Hukum ini berlaku untuk bentuk apa pun, bukan hanya kubus. Gantikan benda, dalam pikiran, dengan cairan yang sama bentuknya. Cairan itu diam, jadi gaya apung padanya tepat sama dengan beratnya. Gaya dari cairan di sekelilingnya tidak berubah ketika benda yang sebenarnya menggantikannya.',
      ],
    },
    {
      heading: 'Benda terapung',
      body: [
        'Benda yang terapung diam ketika gaya apung sama dengan berat. Di sini hanya volume yang tercelup V<sub>t</sub> yang menghasilkan gaya apung.',
      ],
      steps: [
        { text: 'Syarat setimbang:', formula: 'ρ<sub>cairan</sub> · g · V<sub>t</sub> = ρ<sub>benda</sub> · g · V' },
        { text: 'Fraksi volume yang tercelup:', formula: 'V<sub>t</sub> / V = ρ<sub>benda</sub> / ρ<sub>cairan</sub>' },
      ],
    },
    {
      heading: 'Percepatan sesaat saat dilepas',
      body: [
        'Bila benda terbenam penuh lalu dilepas, gaya total pada benda adalah selisih gaya apung dan berat. Hukum kedua Newton memberi percepatan benda pada saat dilepas (arah ke atas dianggap positif, hambatan cairan diabaikan).',
      ],
      steps: [
        { text: 'Hukum kedua Newton, dengan m = ρ<sub>benda</sub> V:', formula: 'ρ<sub>benda</sub> V · a = (ρ<sub>cairan</sub> − ρ<sub>benda</sub>) · V · g' },
        { text: 'Volume V saling menghilang, jadi percepatan tidak bergantung pada ukuran benda:', formula: 'a = g · (ρ<sub>cairan</sub> − ρ<sub>benda</sub>) / ρ<sub>benda</sub>' },
        { text: 'Contoh di air tawar: gabus (kira-kira 240 kg/m³) mendapat a ≈ +31,0 m/s² ke atas. Besi (kira-kira 7.870 kg/m³) mendapat a ≈ −8,56 m/s², yaitu ke bawah dengan percepatan lebih kecil daripada g karena ditahan gaya apung. Keduanya nilai model ideal (lihat Batas model).' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Model ini mengabaikan hambatan cairan dan massa tambahan, yaitu cairan di sekitar benda yang ikut harus bergeser ketika benda bergerak. Karena itu percepatan sesaat adalah nilai ideal: benda ringan sungguhan, seperti gabus, bergerak jauh lebih pelan daripada hasil rumus. Hanya percepatan saat dilepas yang dihitung, bukan gerak selanjutnya. Cairan dianggap tak termampatkan (massa jenis tetap), g tetap, dan tinggi permukaan tidak berubah walau benda dicelup. Pada benda yang naik sampai permukaan, volume yang terbenam berubah dan hasilnya tidak lagi berlaku.',
      ],
    },
  ],
  tryThis: [
    'Ubah kedalaman sisi atas. Tekanan di sisi atas dan bawah berubah. Apakah gaya apung ikut berubah?',
    'Ubah sisi kubus dari 10 cm sampai 50 cm dengan massa jenis benda tetap. Apakah percepatan sesaat a berubah? Bagaimana gaya apung dan beratnya?',
    'Pilih air tawar dan setel massa jenis 240, lalu 7.870. Bandingkan arah dan besar percepatan sesaatnya.',
    'Setel massa jenis sedekat mungkin dengan massa jenis cairan (di air tawar, 1.000 paling dekat dengan 998,2). Berapa percepatan sesaatnya, dan di mana kubus akan berhenti?',
  ],
};

const manifest: ModuleManifest = {
  id: 'fluid-statics',
  title: 'Fluida Statis',
  summary: 'Celupkan benda ke dalam cairan, lihat apakah terapung atau tenggelam, dan pelajari tekanan cairan serta asal gaya apung.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
