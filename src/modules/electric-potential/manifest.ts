import type { LevelConfig, ModuleManifest } from '@/core/types';

// Electric potential module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Point charges and spheres in vacuum, static charges, V = 0 at infinity
// (a chosen reference). The insulating ball is assumed to hold a uniform charge density. Numbers in the lessons come from
// core/physics/potential.ts (k = 8.9875517923e9 N m^2/C^2, epsilon0 = 8.8541878128e-12 F/m, CODATA 2018).
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'distance',
  scene: () => import('./scenes/point'),
  sliders: [
    { id: 'charge', label: 'Muatan sumber (q)', kind: 'range', unit: 'nC', min: -5, max: 5, step: 1, default: 2 },
    { id: 'distance', label: 'Jarak titik P ke muatan (r)', kind: 'range', unit: 'm', min: 0.05, max: 1, step: 0.05, default: 0.3 },
  ],
  lesson: [
    {
      heading: 'Dari gaya ke energi',
      body: [
        'Pada modul Listrik Statis, muatan menimbulkan medan dan gaya. Bila sebuah muatan uji dipindahkan melawan gaya listrik, diperlukan kerja, dan kerja itu tersimpan sebagai energi potensial listrik, mirip benda yang diangkat melawan gravitasi.',
        'Energi potensial itu sebanding dengan besar muatan uji. Supaya tidak bergantung pada muatan uji, kita membaginya dengan muatan uji itu. Hasilnya disebut potensial listrik V: energi potensial per satu coulomb muatan uji. Satuannya volt (V), dan 1 V = 1 J/C.',
        'Muatan nano-coulomb dipakai di simulasi: 1 nC = 10⁻⁹ C.',
      ],
      formulas: ['V = U / q<sub>uji</sub>', 'U = q<sub>uji</sub> V'],
    },
    {
      heading: 'Potensial sebuah muatan titik',
      body: [
        'Di sekitar muatan titik q, potensial pada jarak r dari muatan berbanding lurus dengan q dan berbanding terbalik dengan r (bukan dengan r²). Medan listriknya turun lebih cepat, sebanding dengan 1/r².',
        'Potensial adalah besaran skalar dan memiliki tanda: positif di sekitar muatan positif dan negatif di sekitar muatan negatif. Medan adalah vektor; besarnya ditulis tanpa tanda dan arahnya menjauhi muatan positif atau menuju muatan negatif.',
        'Nilai potensial selalu diukur terhadap suatu acuan. Di sini dipilih V = 0 di tempat yang sangat jauh (jarak tak hingga). Ini pilihan, bukan hukum alam: yang dapat diukur adalah beda potensial antara dua titik.',
      ],
      formulas: ['V = k q / r', 'E = k |q| / r²', 'k = 8,99 × 10⁹ N·m²/C²'],
    },
    {
      heading: 'Garis ekuipotensial',
      body: [
        'Titik-titik yang potensialnya sama membentuk permukaan ekuipotensial. Untuk muatan titik, permukaan itu berupa bola yang berpusat di muatan; di layar terlihat irisannya berupa lingkaran.',
        'Bila lingkaran digambar dengan selisih potensial yang sama (di sini 30 V), lingkaran makin rapat di dekat muatan. Di sana potensial berubah cepat terhadap jarak, dan itu berarti medannya kuat. Medan listrik selalu tegak lurus garis ekuipotensial dan mengarah dari potensial tinggi ke potensial rendah.',
        'Memindahkan muatan uji di sepanjang satu garis ekuipotensial tidak memerlukan kerja, karena energi potensialnya tidak berubah.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: q = 2 nC dan titik P pada r = 0,30 m.'],
      steps: [
        { text: 'Potensial di P:', formula: 'V = 8,99 × 10⁹ × 2 × 10<sup>−9</sup> / 0,30 = 59,9 V' },
        { text: 'Besar medan di P, arahnya menjauhi muatan karena q positif:', formula: 'E = 8,99 × 10⁹ × 2 × 10<sup>−9</sup> / 0,30² = 199,7 N/C' },
        { text: 'Energi potensial muatan uji 1 nC di P:', formula: 'U = 1 × 10<sup>−9</sup> C × 59,9 V = 5,99 × 10<sup>−8</sup> J = 59,9 nJ' },
        { text: 'Gandakan jarak menjadi 0,60 m: V turun separuh menjadi 30,0 V, sedangkan E turun menjadi seperempat, 49,9 N/C.' },
        { text: 'Ganti muatan menjadi −2 nC pada 0,30 m: V = −59,9 V dan U = −59,9 nJ. Besar medan tetap 199,7 N/C, tetapi arahnya kini menuju muatan.' },
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Lingkaran digambar tiap 30 V dan diberi warna sesuai tanda potensial: merah untuk V positif dan biru untuk V negatif. Makin dekat ke muatan, warnanya makin pekat karena lingkarannya bertumpuk. Beberapa lingkaran diberi label nilainya. Lingkaran kuning putus-putus adalah garis ekuipotensial yang melalui P. Sangat dekat ke muatan, sebagian lingkaran tidak digambar karena terlalu rapat.',
        'Muatan digambar sebagai lingkaran kecil, dan jarak di gambar diukur dari tepi lingkaran itu supaya P tidak tertutup. Karena itu gambar tidak berskala di dekat muatan; angka r di panel tetap jarak sebenarnya dari pusat muatan. Panah kuning E hanya menunjukkan arah medan, bukan besarnya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Muatan dianggap titik, diam, dan berada di ruang hampa. Muatan uji 1 nC dianggap cukup kecil sehingga tidak menggeser muatan sumber.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (q = 2 nC, r = 0,30 m), hitung V dengan tangan dari V = k q / r dan cocokkan dengan layar (59,9 V).',
    'Gandakan r menjadi 0,60 m. Berapa V dan E sekarang? Mengapa V menjadi separuh sedangkan E menjadi seperempat?',
    'Atur r = 0,15 m. Berapa V dan E (cocokkan dengan 119,8 V dan 798,9 N/C)? Bandingkan dengan nilai pada r = 0,30 m.',
    'Ubah q menjadi −2 nC. Apa yang berubah pada V, U, warna lingkaran, dan arah panah E? Apa yang tetap?',
    'Atur q = 0. Apa yang terjadi pada V, E, dan garis ekuipotensialnya?',
    'Atur q = 5 nC dan r = 0,05 m. Berapa V dan E-nya? Perhatikan seberapa rapat lingkaran di dekat muatan.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'probe',
  scene: () => import('./scenes/pair'),
  sliders: [
    { id: 'q1', label: 'Muatan 1 (q₁) di x = 0', kind: 'range', unit: 'nC', min: -5, max: 5, step: 1, default: 3 },
    { id: 'q2', label: 'Muatan 2 (q₂) di x = d', kind: 'range', unit: 'nC', min: -5, max: 5, step: 1, default: -1 },
    { id: 'separation', label: 'Jarak antar muatan (d)', kind: 'range', unit: 'm', min: 0.2, max: 1, step: 0.1, default: 0.4 },
    { id: 'probe', label: 'Posisi titik P (persen dari d)', kind: 'range', unit: '%', min: 5, max: 95, step: 5, default: 75 },
  ],
  lesson: [
    {
      heading: 'Potensial dijumlahkan sebagai skalar',
      body: [
        'Bila ada beberapa muatan, potensial di suatu titik adalah jumlah potensial dari tiap muatan. Karena potensial skalar, cukup dijumlahkan beserta tandanya, tanpa memikirkan arah. Ini jauh lebih mudah daripada menjumlahkan medan, yang harus dijumlahkan sebagai vektor.',
        'Di simulasi, q₁ berada di x = 0 dan q₂ di x = d. Titik P berada di garis penghubung, di antara kedua muatan, sehingga r₁ = x dan r₂ = d − x.',
      ],
      formulas: ['V = k q<sub>1</sub> / r<sub>1</sub> + k q<sub>2</sub> / r<sub>2</sub>'],
      steps: [
        { text: 'Contoh: q₁ = 3 nC, q₂ = −1 nC, d = 0,4 m, dan P di tengah (50 persen, x = 0,200 m):', formula: 'V<sub>1</sub> = 8,99 × 10⁹ × 3 × 10<sup>−9</sup> / 0,2 = 134,8 V,  V<sub>2</sub> = −44,9 V' },
        { text: 'Jadi potensial total di P adalah 134,8 V + (−44,9 V) = 89,9 V.' },
      ],
    },
    {
      heading: 'Titik dengan potensial nol',
      body: [
        'Bila kedua muatan berlawanan tanda, ada satu titik di antara keduanya tempat potensial positif dan negatif saling meniadakan. Titik itu lebih dekat ke muatan yang lebih kecil besarnya. Bila kedua muatan sejenis, potensialnya saling menguatkan dan titik seperti itu tidak ada di antara keduanya.',
        'Potensial nol tidak berarti medan nol. Di antara muatan positif dan negatif, medan dari keduanya justru searah (menjauhi yang positif, menuju yang negatif), jadi di titik V = 0 medannya tidak nol.',
      ],
      formulas: ['q<sub>1</sub> / x + q<sub>2</sub> / (d − x) = 0  →  x = q<sub>1</sub> d / (q<sub>1</sub> − q<sub>2</sub>)'],
      steps: [
        { text: 'Untuk q₁ = 3 nC, q₂ = −1 nC, d = 0,4 m:', formula: 'x = 3 × 0,4 / (3 − (−1)) = 0,300 m (75 persen dari d)' },
        { text: 'Untuk q₁ = 3 nC dan q₂ = −3 nC titik itu tepat di tengah, x = 0,200 m. Di bidang, semua titik V = 0 membentuk garis tegak lurus garis penghubung bila kedua muatan sama besar, dan sebuah lingkaran bila tidak sama besar. Lingkaran itu memotong garis penghubung sekali lagi di luar kedua muatan; untuk 3 dan −1 nC dengan d = 0,4 m, titik itu di x = 0,6 m.' },
      ],
    },
    {
      heading: 'Energi potensial sepasang muatan',
      body: [
        'Energi potensial sepasang muatan adalah kerja yang diperlukan untuk membawa keduanya dari jarak sangat jauh ke jarak d, perlahan-lahan. Nilainya positif bila muatannya sejenis (harus didorong untuk didekatkan) dan negatif bila berlawanan jenis (keduanya saling menarik, jadi perlu kerja untuk memisahkannya kembali).',
      ],
      formulas: ['U = k q<sub>1</sub> q<sub>2</sub> / d'],
      steps: [
        { text: 'Untuk 3 nC dan −1 nC pada d = 0,4 m:', formula: 'U = 8,99 × 10⁹ × 3 × 10<sup>−9</sup> × (−1 × 10<sup>−9</sup>) / 0,4 = −6,74 × 10<sup>−8</sup> J = −67,4 nJ' },
        { text: 'Artinya, diperlukan kerja 67,4 nJ untuk memisahkan kedua muatan sampai sangat jauh. Untuk 3 nC dan −3 nC pada jarak yang sama, U = −202,2 nJ; untuk 3 nC dan +3 nC, U = +202,2 nJ.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Bagian atas adalah peta potensial di bidang sekitar muatan: merah berarti V positif, biru berarti V negatif, dan makin pekat berarti potensialnya makin besar. Garis putih putus-putus menunjukkan semua titik dengan V = 0 di bidang yang terlihat (hanya muncul bila muatan berlawanan tanda).',
        'Bagian bawah adalah grafik V terhadap x di garis penghubung, dari 5 sampai 95 persen jarak d (rentang posisi P). Di dekat muatan, besar V terus membesar tanpa batas, jadi ujung-ujung itu tidak digambar. Batas sumbu tegak dibulatkan dan menyesuaikan diri, jadi bandingkan angkanya, bukan tinggi kurvanya. Titik kuning adalah P, dan titik putih adalah tempat V = 0.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kedua muatan dianggap titik, diam, dan berada di ruang hampa. Acuan V = 0 tetap di jarak tak hingga. P tidak pernah tepat di sebuah muatan, karena di sana potensial muatan titik tidak terdefinisi.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, P berada di 75 persen. Berapa V di P? Mengapa bisa nol padahal ada dua muatan?',
    'Hitung titik V = 0 dengan x = q₁ d / (q₁ − q₂) untuk 3 nC dan −1 nC pada d = 0,4 m, lalu cocokkan dengan layar (0,300 m).',
    'Geser P ke 50 persen. Berapa V₁, V₂, dan V total? Cocokkan dengan 134,8 V, −44,9 V, dan 89,9 V.',
    'Ubah q₂ menjadi +1 nC. Apakah masih ada titik V = 0 di antara kedua muatan? Apa tanda energi pasangannya?',
    'Atur q₁ = 1 nC dan q₂ = −5 nC. Titik V = 0 lebih dekat ke muatan yang mana? Berapa posisinya?',
    'Kembali ke 3 nC dan −1 nC, lalu ubah d dari 0,4 menjadi 0,8 m. Apakah titik V = 0 masih di 75 persen? Bagaimana energi pasangannya berubah?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'r',
  scene: () => import('./scenes/sphere'),
  sliders: [
    { id: 'charge', label: 'Muatan bola (Q)', kind: 'range', unit: 'nC', min: 1, max: 10, step: 1, default: 5 },
    { id: 'radius', label: 'Jari-jari bola (R)', kind: 'range', unit: 'cm', min: 5, max: 30, step: 5, default: 10 },
    {
      id: 'kind',
      label: 'Jenis bola',
      kind: 'choice',
      options: [
        { value: 'conductor', label: 'Konduktor (muatan di permukaan)' },
        { value: 'insulator', label: 'Isolator (muatan merata di volume)' },
      ],
      default: 'conductor',
    },
    { id: 'r', label: 'Jarak titik P dari pusat (r)', kind: 'range', unit: 'cm', min: 0, max: 60, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Hukum Gauss',
      body: [
        'Fluks listrik Φ mengukur seberapa banyak medan listrik yang menembus sebuah permukaan. Hukum Gauss menyatakan: fluks yang keluar dari permukaan tertutup apa pun sama dengan muatan di dalam permukaan itu dibagi ε₀. Muatan di luar permukaan tidak mengubah fluks totalnya.',
        'Untuk benda berbentuk bola, dipilih permukaan Gauss berupa bola sepusat berjari-jari r. Karena simetri, medan di permukaan itu sama besar di mana-mana dan tegak lurus permukaan, sehingga fluksnya cukup E dikali luas bola 4πr².',
      ],
      formulas: ['Φ = Q<sub>dalam</sub> / ε<sub>0</sub>', 'E × 4πr² = Q<sub>dalam</sub> / ε<sub>0</sub>  →  E = k Q<sub>dalam</sub> / r²', 'ε<sub>0</sub> = 8,854 × 10<sup>−12</sup> F/m,  k = 1 / (4π ε<sub>0</sub>)'],
    },
    {
      heading: 'Bola konduktor',
      body: [
        'Pada konduktor dalam keadaan setimbang, muatan berpindah sampai semuanya berada di permukaan luar. Permukaan Gauss di dalam bola tidak melingkupi muatan, jadi medan di dalam konduktor nol.',
        'Karena medan di dalam nol, tidak ada kerja untuk memindahkan muatan uji di dalamnya: potensial di seluruh bagian dalam sama dengan potensial di permukaan. Di luar bola, medan dan potensialnya sama seperti muatan titik Q di pusat bola.',
      ],
      formulas: ['r &lt; R: E = 0,  V = k Q / R', 'r ≥ R: E = k Q / r²,  V = k Q / r'],
    },
    {
      heading: 'Bola isolator bermuatan merata',
      body: [
        'Pada isolator, muatan tidak bebas bergerak. Di sini bola dianggap bermuatan merata di seluruh volumenya. Permukaan Gauss berjari-jari r < R hanya melingkupi bagian volume (r/R)³, sehingga medan di dalam naik sebanding r, dari nol di pusat sampai maksimum di permukaan.',
        'Potensial di dalam tidak tetap: makin ke pusat makin besar, dan di pusat nilainya 1,5 kali potensial di permukaan. Di luar bola, hasilnya sama dengan konduktor bermuatan sama.',
      ],
      formulas: ['Q<sub>dalam</sub> = Q (r / R)³', 'r &lt; R: E = k Q r / R³,  V = k Q (3R² − r²) / (2R³)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil Q = 5 nC dan R = 10 cm = 0,10 m.'],
      steps: [
        { text: 'Di permukaan (r = R), untuk kedua jenis bola:', formula: 'V = 8,99 × 10⁹ × 5 × 10<sup>−9</sup> / 0,10 = 449,4 V,  E = 8,99 × 10⁹ × 5 × 10<sup>−9</sup> / 0,10² = 4.493,8 N/C' },
        { text: 'Konduktor, r = 5 cm (di dalam): E = 0 dan V = 449,4 V, sama dengan di permukaan.' },
        { text: 'Kedua jenis, r = 20 cm (di luar): E = 1.123,4 N/C dan V = 224,7 V, seperti muatan titik 5 nC pada jarak 0,20 m.' },
        { text: 'Isolator, r = 5 cm: permukaan Gauss melingkupi 5 × (5/10)³ = 0,625 nC.', formula: 'E = 8,99 × 10⁹ × 5 × 10<sup>−9</sup> × 0,05 / 0,10³ = 2.246,9 N/C,  V = 617,9 V' },
        { text: 'Isolator, di pusat: V = 1,5 × 449,4 V = 674,1 V.' },
        { text: 'Fluks lewat permukaan Gauss mana pun di luar bola: Φ = 5 × 10⁻⁹ / (8,854 × 10⁻¹²) = 564,7 N·m²/C, tidak bergantung pada r. Untuk isolator pada r = 5 cm, fluksnya 0,625 × 10⁻⁹ / (8,854 × 10⁻¹²) = 70,6 N·m²/C.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Kiri adalah penampang bola. Konduktor digambar abu-abu dengan tanda + di tepinya; isolator digambar merah muda dengan tanda + tersebar di dalamnya. Lingkaran kuning putus-putus adalah permukaan Gauss yang melalui P. Gambar bersifat skematis: jumlah tanda + bukan jumlah muatan sebenarnya.',
        'Kanan adalah grafik E(r) dan V(r) dari pusat sampai 60 cm. Garis putus-putus tegak menandai permukaan R, dan garis kuning menandai P. Angka di pojok kanan atas tiap grafik adalah nilai tertinggi sumbunya: E di permukaan dan V di pusat. Pada konduktor, grafik E melompat di R dari nol ke nilai maksimum, sedangkan grafik V tidak pernah melompat.',
      ],
    },
    {
      heading: 'Catatan dan batas model',
      body: [
        'Acuan V = 0 di jarak tak hingga adalah pilihan. Bola isolator dianggap bermuatan merata di seluruh volume; pada benda nyata sebaran muatan bisa berbeda. Bola berada di ruang hampa, jauh dari benda lain, dan muatannya diam. Pada r = R, nilai E konduktor di layar adalah medan tepat di luar permukaan.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (konduktor, Q = 5 nC, R = 10 cm, r = 5 cm), berapa E dan V di P? Geser r dari 0 sampai 10 cm: apa yang tetap?',
    'Atur r = 20 cm. Hitung E dan V dengan rumus muatan titik, lalu cocokkan dengan layar (1.123,4 N/C dan 224,7 V).',
    'Ganti ke isolator dengan r = 5 cm. Mengapa E tidak nol lagi? Cocokkan dengan 2.246,9 N/C dan 617,9 V.',
    'Pada isolator, geser r ke 0. Berapa V di pusat, dan berapa kali V di permukaan?',
    'Lihat fluks untuk r = 20, 40, dan 60 cm. Mengapa nilainya sama, 564,7 N·m²/C, padahal E berbeda?',
    'Pada isolator dengan r = 5 cm, berapa muatan di dalam permukaan Gauss? Cek dengan Q (r/R)³.',
    'Gandakan Q dari 5 menjadi 10 nC. Bagaimana E, V, dan fluks berubah? Apakah bentuk grafiknya berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electric-potential',
  title: 'Potensial Listrik, Energi, dan Hukum Gauss',
  summary: 'Pelajari potensial listrik sebagai energi per muatan, garis ekuipotensial, titik potensial nol di antara dua muatan, energi sepasang muatan, dan medan serta potensial bola bermuatan dengan hukum Gauss.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
