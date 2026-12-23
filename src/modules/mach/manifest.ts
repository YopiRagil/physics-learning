import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Mach module manifest: wave fronts of a moving source and the Mach cone, the sonic boom of an aircraft in level flight, and the
// normal shock in an ideal gas. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked
// the physics and the wording. Formulas come from core/physics/mach.ts; see docs/specs/2026-12-23-mach-design.md. Numbers in the
// lessons match the screen. Dasar and Lanjut loop without an end; Menengah is a 3D run with an end. The gamma choice passes a string that the
// scene converts with Number().

const machAny: Slider = { id: 'mach', label: 'Bilangan Mach sumber (M)', kind: 'range', unit: '', min: 0.2, max: 3, step: 0.1, default: 2 };
const machSupersonic: Slider = { id: 'mach', label: 'Bilangan Mach pesawat (M)', kind: 'range', unit: '', min: 1.1, max: 3, step: 0.1, default: 1.5 };
const altitude: Slider = { id: 'altitude', label: 'Ketinggian pesawat (H)', kind: 'range', unit: 'm', min: 1000, max: 15000, step: 500, default: 10000 };
const temperature: Slider = { id: 'temperature', label: 'Suhu udara (T)', kind: 'range', unit: '°C', min: -60, max: 40, step: 5, default: -50 };
const machUpstream: Slider = { id: 'mach', label: 'Bilangan Mach sebelum kejut (M₁)', kind: 'range', unit: '', min: 1, max: 5, step: 0.1, default: 2 };
const gamma: Slider = {
  id: 'gamma',
  label: 'Jenis gas (γ)',
  kind: 'choice',
  options: [
    { value: '1.4', label: 'Udara (γ = 1,4)' },
    { value: '1.67', label: 'Gas monoatomik (γ = 1,67)' },
    { value: '1.3', label: 'Gas poliatomik hangat (γ = 1,3)' },
  ],
  default: '1.4',
};

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/wavefronts'),
  sliders: [machAny],
  lesson: [
    {
      heading: 'Seberapa cepat dibandingkan bunyi?',
      body: [
        'Bilangan Mach M membandingkan laju benda v dengan laju bunyi c di udara sekitarnya. M = 0,5 berarti setengah laju bunyi, M = 2 berarti dua kali laju bunyi. Karena merupakan perbandingan dua laju, M tidak bersatuan.',
        'Gerak dengan M < 1 disebut subsonik, dan gerak dengan M > 1 disebut supersonik.',
      ],
      formulas: ['M = v / c'],
      steps: [
        { text: 'Di udara 20 °C laju bunyi sekitar 343,2 m/s. Benda dengan M = 2 bergerak dengan laju:', formula: 'v = M c = 2 × 343,2 = 686,4 m/s' },
      ],
    },
    {
      heading: 'Muka gelombang dari sumber yang bergerak',
      body: [
        'Tekan Mulai. Sumber (titik oranye) bergerak ke kiri dan memancarkan satu muka gelombang tiap periode. Gambar mengikuti sumber, jadi sumber tampak diam dan muka gelombangnya tertinggal ke kanan.',
        'Setiap muka gelombang adalah bola yang membesar dengan laju bunyi c; pada penjelasan ini kita melihat irisannya, yaitu lingkaran. Pusatnya, yang ditandai titik abu-abu, adalah tempat sumber berada saat muka gelombang itu dipancarkan. Setelah lepas dari sumber, muka gelombang tidak lagi dipengaruhi gerak sumber.',
        'Misalkan sebuah muka gelombang sudah berumur t. Jari-jarinya c t, sedangkan sumber sudah meninggalkan pusatnya sejauh v t = M c t. Perbandingan kedua jarak inilah yang menentukan bentuk polanya.',
      ],
      formulas: ['jari-jari = c t', 'jarak sumber dari pusat = v t = M c t'],
    },
    {
      heading: 'M < 1: lingkaran bersarang',
      body: [
        'Bila sumber lebih lambat daripada bunyi, M c t lebih kecil daripada c t, jadi sumber selalu berada di dalam semua lingkarannya. Lingkaran merapat di depan sumber dan merenggang di belakangnya.',
        'Inilah pemampatan yang dibahas di modul Efek Doppler: pengamat di depan sumber menerima panjang gelombang yang lebih pendek dan nada yang lebih tinggi. Di modul itu laju bunyi ditulis v; di sini c. Di sini λ₀ adalah panjang gelombang bila sumber diam.',
      ],
      formulas: ['λ<sub>depan</sub> = (1 − M) λ<sub>0</sub>', 'λ<sub>belakang</sub> = (1 + M) λ<sub>0</sub>'],
      steps: [
        { text: 'Untuk M = 0,5:', formula: 'λ<sub>depan</sub> = (1 − 0,5) λ<sub>0</sub> = 0,5 λ<sub>0</sub>,  λ<sub>belakang</sub> = (1 + 0,5) λ<sub>0</sub> = 1,5 λ<sub>0</sub>' },
        { text: 'Untuk M = 0,8:', formula: 'λ<sub>depan</sub> = 0,2 λ<sub>0</sub>,  λ<sub>belakang</sub> = 1,8 λ<sub>0</sub>' },
        { text: 'Makin dekat M ke 1, makin rapat muka gelombang di depan sumber.' },
      ],
    },
    {
      heading: 'M = 1: semua lingkaran bersinggungan',
      body: [
        'Bila sumber secepat bunyi, setiap muka gelombang di arah depan bergerak bersama sumber. Semua lingkaran bersinggungan di satu titik, yaitu di tempat sumber berada. Rumus panjang gelombang di depan memberi nol, tanda bahwa rumus Doppler untuk sumber bergerak tidak bisa dipakai lagi. Keadaan ini sering disebut dinding bunyi.',
      ],
    },
    {
      heading: 'M > 1: kerucut Mach',
      body: [
        'Bila sumber lebih cepat daripada bunyi, sumber meninggalkan semua lingkarannya di belakang. Lingkaran-lingkaran itu mempunyai garis singgung bersama yang berawal dari sumber. Dalam ruang tiga dimensi garis singgung ini membentuk permukaan kerucut, yaitu kerucut Mach. Di permukaan itu banyak muka gelombang bertumpuk.',
        'Sudut antara sumbu dan sisi kerucut, α, didapat dari segitiga siku-siku: sisi miringnya jarak sumber ke pusat lingkaran, v t, dan sisi di depan sudut α adalah jari-jari lingkaran, c t.',
      ],
      formulas: ['sin α = c t / (v t) = 1 / M'],
      steps: [
        { text: 'Pengaturan awal, M = 2,0:', formula: 'sin α = 1 / 2,0 = 0,5000 → α = 30,00°' },
        { text: 'M = 1,2:', formula: 'sin α = 0,8333 → α = 56,44°' },
        { text: 'M = 1,5:', formula: 'sin α = 0,6667 → α = 41,81°' },
        { text: 'M = 3,0:', formula: 'sin α = 0,3333 → α = 19,47°' },
        { text: 'Makin cepat sumbernya, makin runcing kerucutnya. Di luar kerucut, bunyi dari sumber belum sampai.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Muka gelombang dianggap bola bunyi biasa di udara diam yang suhunya sama di mana-mana. Ukuran gambar skematis, dan hanya delapan muka gelombang terbaru yang ditampilkan; yang tertua memudar.',
      ],
    },
  ],
  tryThis: [
    'Atur M = 0,5 dan tekan Mulai. Berapa panjang gelombang di depan dan di belakang sumber, dinyatakan dalam λ₀?',
    'Naikkan M dari 0,5 ke 0,9. Sisi mana yang merapat, dan berapa λ₀ panjang gelombangnya sekarang?',
    'Atur M = 1,0. Di titik mana semua lingkaran bersinggungan? Apakah sudah ada kerucut?',
    'Bandingkan setengah sudut kerucut pada M = 1,2 dan M = 3,0. Mana yang lebih runcing?',
    'Hitung dengan tangan sin α untuk M = 2,5, lalu cocokkan α dengan layar (23,58°).',
    'Pada M = 2,0, seseorang berdiri di depan sumber. Apakah ia bisa mendengar sumber itu sebelum sumber melewatinya? Jelaskan dari gambar.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/boom'),
  sliders: [machSupersonic, altitude, temperature],
  lesson: [
    {
      heading: 'Kerucut yang menyapu tanah',
      body: [
        'Pesawat yang terbang supersonik membawa kerucut Mach di belakangnya. Bila pesawat terbang lurus mendatar pada ketinggian H, sisi bawah kerucut menyentuh tanah jauh di belakang pesawat.',
        'Saat kerucut melewati seorang pendengar, bunyi yang bertumpuk di permukaan kerucut tiba hampir bersamaan dan terdengar sebagai dentuman sonik. Sebelum itu, pendengar belum mendengar apa pun dari pesawat (bila pesawat sudah cukup lama terbang supersonik), walaupun pesawat sudah lewat di atasnya.',
      ],
    },
    {
      heading: 'Bukan hanya saat menembus laju bunyi',
      body: [
        'Sering dikira dentuman hanya terjadi sekali, tepat ketika pesawat melewati laju bunyi. Sebenarnya kerucut ada selama pesawat terbang supersonik dan ikut bergerak bersamanya. Dentuman menyapu tanah seperti karpet panjang di sepanjang lintasan. Dalam model ini, setiap pendengar di bawah lintasan mendengarnya, tetapi pada waktu yang berbeda.',
        'Di layar, bagian tanah yang kuning sudah dilewati dentuman. Gambar pesawat yang pudar menunjukkan letak pesawat ketika tepat di atas pendengar.',
        'Tekan Mulai untuk melihat pesawat lewat di atas pendengar. Pendengar tetap tidak mendengar apa-apa sampai kerucut menyentuhnya. Garis kuning tempat kerucut memotong tanah berbentuk hiperbola. Geser gambar untuk melihatnya dari arah lain.',
      ],
    },
    {
      heading: 'Seberapa jauh di belakang pesawat?',
      body: [
        'Pesawat, titik di tanah tepat di bawahnya, dan titik sentuh kerucut membentuk segitiga siku-siku. Sisi tegaknya H, sisi mendatarnya d, dan sudut di pesawat antara garis mendatar dan sisi kerucut adalah α.',
      ],
      formulas: ['sin α = 1 / M  (dari tingkat Dasar)', 'tan α = H / d = 1 / √(M<sup>2</sup> − 1)', 'd = H √(M<sup>2</sup> − 1)'],
    },
    {
      heading: 'Berapa lama setelah pesawat lewat?',
      body: [
        'Pendengar mendengar dentuman ketika pesawat sudah berada sejauh d di depannya. Pesawat menempuh jarak itu dengan laju v = M c.',
        'Laju bunyi c bergantung pada suhu udara. Makin dingin udaranya, makin kecil c, sehingga pada bilangan Mach yang sama pesawat terbang lebih lambat dan selang waktunya lebih panjang.',
      ],
      formulas: ['c = 331,3 √(1 + T / 273,15) m/s  (T dalam °C)', 't = d / v = d / (M c)'],
      steps: [
        { text: 'Pengaturan awal: M = 1,5, H = 10.000 m, udara −50 °C.', formula: 'c = 299,4 m/s,  v = M c = 449,2 m/s' },
        { text: 'Setengah sudut kerucut:', formula: 'sin α = 1 / 1,5 → α = 41,81°' },
        { text: 'Jarak kerucut di tanah di belakang pesawat:', formula: 'd = 10.000 × √(1,5<sup>2</sup> − 1) = 11.180 m = 11,18 km' },
        { text: 'Selang waktu setelah pesawat lewat di atas pendengar:', formula: 't = 11.180 / 449,2 = 24,89 s' },
        { text: 'Jadi ketika dentuman terdengar, pesawat sudah 11,18 km melewati pendengar.' },
      ],
    },
    {
      heading: 'Contoh lain',
      steps: [
        { text: 'M = 2,0, H = 10.000 m, −50 °C:', formula: 'v = 598,9 m/s,  α = 30,00°,  d = 17,32 km,  t = 28,92 s' },
        { text: 'M = 1,2, H = 5.000 m, 15 °C:', formula: 'c = 340,3 m/s,  v = 408,3 m/s,  α = 56,44°,  d = 3,317 km,  t = 8,12 s' },
        { text: 'M = 3,0, H = 15.000 m, −60 °C:', formula: 'c = 292,7 m/s,  v = 878,0 m/s,  α = 19,47°,  d = 42,43 km,  t = 48,32 s' },
        { text: 'M = 1,1, H = 1.000 m, 40 °C:', formula: 'c = 354,7 m/s,  v = 390,2 m/s,  α = 65,38°,  d = 458,3 m,  t = 1,17 s' },
        { text: 'Suhu tidak muncul dalam rumus d, jadi mengubah suhu hanya mengubah c, v, dan t.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Model memakai satu suhu udara dari pesawat sampai tanah, sehingga garis kerucut lurus. Di udara nyata suhu berubah dengan ketinggian, laju bunyi ikut berubah, dan kerucutnya melengkung. Pada M sedikit di atas 1, pembelokan bunyi oleh lapisan udara bahkan bisa membuat dentuman tidak sampai ke tanah. Angin, gerak menikung, dan kuat dentuman tidak dihitung. Pendengar dianggap tepat di bawah lintasan.',
        'Angka di layar dihitung dari nilai yang belum dibulatkan, jadi mengalikan angka yang sudah dibulatkan bisa memberi selisih kecil di digit terakhir. Skala gambar menyesuaikan agar segitiga muat; bacalah batang skalanya.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (M = 1,5, H = 10.000 m, −50 °C), berapa kilometer pesawat sudah melewati pendengar ketika dentuman terdengar?',
    'Turunkan ketinggian menjadi 5.000 m tanpa mengubah yang lain. Apa yang terjadi pada d dan t? (d menjadi 5,590 km dan t menjadi 12,45 s)',
    'Dari pengaturan awal, ubah suhu menjadi 40 °C. Angka mana yang berubah dan mana yang tetap? (t menjadi 21,01 s)',
    'Dari pengaturan awal, naikkan M menjadi 3,0. Apakah selang waktu t bertambah atau berkurang? (t menjadi 31,49 s)',
    'Dua pendengar berdiri di bawah lintasan yang sama, terpisah beberapa kilometer. Apakah keduanya mendengar dentuman? Apakah pada saat yang sama?',
    'Atur M = 1,1 dan H = 1.000 m pada 40 °C. Hitung d dengan rumus, lalu cocokkan dengan layar (458,3 m).',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/shock'),
  sliders: [machUpstream, gamma],
  lesson: [
    {
      heading: 'Lompatan yang sangat tipis',
      body: [
        'Gelombang kejut adalah lapisan sangat tipis tempat tekanan, massa jenis, dan suhu gas melompat naik. Kejut disebut tegak bila mukanya tegak lurus arah aliran.',
        'Kita melihatnya dari kerangka yang ikut bergerak bersama kejut. Muka kejut diam, gas datang dari kiri dengan laju supersonik (keadaan 1), lalu keluar di kanan dengan laju subsonik (keadaan 2). Bilangan Mach M₁ dan M₂ masing-masing memakai laju bunyi setempat, dan laju bunyi di keadaan 2 lebih besar karena gasnya lebih panas.',
        'Tekan Mulai untuk melihat gas mengalir melewati kejut. Banyaknya titik yang lewat tiap detik sama di kedua sisi: di kanan titiknya lebih rapat, tetapi lebih lambat. Goyangan titik yang lebih besar menggambarkan suhu yang lebih tinggi (hanya ilustrasi).',
      ],
    },
    {
      heading: 'Tiga hukum kekekalan',
      body: [
        'Keadaan sebelum dan sesudah kejut dihubungkan oleh kekekalan massa, momentum, dan energi, dengan u laju gas terhadap kejut dan h entalpi per satuan massa. Untuk gas ideal dengan perbandingan kalor jenis γ yang tetap, ketiganya menghasilkan hubungan Rankine–Hugoniot yang hanya bergantung pada M₁ dan γ.',
      ],
      formulas: [
        'ρ<sub>1</sub> u<sub>1</sub> = ρ<sub>2</sub> u<sub>2</sub>',
        'p<sub>1</sub> + ρ<sub>1</sub> u<sub>1</sub><sup>2</sup> = p<sub>2</sub> + ρ<sub>2</sub> u<sub>2</sub><sup>2</sup>',
        'h<sub>1</sub> + u<sub>1</sub><sup>2</sup>/2 = h<sub>2</sub> + u<sub>2</sub><sup>2</sup>/2',
      ],
    },
    {
      heading: 'Hubungan kejut tegak',
      formulas: [
        'p<sub>2</sub>/p<sub>1</sub> = 1 + (2γ/(γ + 1)) (M<sub>1</sub><sup>2</sup> − 1)',
        'ρ<sub>2</sub>/ρ<sub>1</sub> = (γ + 1) M<sub>1</sub><sup>2</sup> / ((γ − 1) M<sub>1</sub><sup>2</sup> + 2)',
        'T<sub>2</sub>/T<sub>1</sub> = (p<sub>2</sub>/p<sub>1</sub>) / (ρ<sub>2</sub>/ρ<sub>1</sub>)',
        'M<sub>2</sub><sup>2</sup> = ((γ − 1) M<sub>1</sub><sup>2</sup> + 2) / (2γ M<sub>1</sub><sup>2</sup> − (γ − 1))',
      ],
      steps: [
        { text: 'Pengaturan awal, udara (γ = 1,4) dengan M₁ = 2,0. Tekanan:', formula: 'p<sub>2</sub>/p<sub>1</sub> = 1 + (2,8/2,4) × (4 − 1) = 4,500' },
        { text: 'Massa jenis:', formula: 'ρ<sub>2</sub>/ρ<sub>1</sub> = 2,4 × 4 / (0,4 × 4 + 2) = 9,6 / 3,6 = 2,667' },
        { text: 'Suhu mutlak:', formula: 'T<sub>2</sub>/T<sub>1</sub> = 4,500 / 2,667 = 1,6875 ≈ 1,688' },
        { text: 'Bilangan Mach sesudah kejut:', formula: 'M<sub>2</sub> = √(3,6 / (2,8 × 4 − 0,4)) = √(3,6 / 10,8) = 0,5774' },
        { text: 'Dari kekekalan massa, laju gas turun sebesar kebalikan perbandingan massa jenis:', formula: 'u<sub>2</sub>/u<sub>1</sub> = ρ<sub>1</sub>/ρ<sub>2</sub> = 1 / 2,667 = 0,375' },
      ],
    },
    {
      heading: 'Makin kuat kejutnya',
      steps: [
        { text: 'M₁ = 1,0: semua perbandingan 1,000 dan M₂ = 1,000. Tidak ada lompatan sama sekali.' },
        { text: 'Udara, M₁ = 1,5:', formula: 'p<sub>2</sub>/p<sub>1</sub> = 2,458;  ρ<sub>2</sub>/ρ<sub>1</sub> = 1,862;  T<sub>2</sub>/T<sub>1</sub> = 1,320;  M<sub>2</sub> = 0,7011' },
        { text: 'Udara, M₁ = 3,0:', formula: 'p<sub>2</sub>/p<sub>1</sub> = 10,33;  ρ<sub>2</sub>/ρ<sub>1</sub> = 3,857;  T<sub>2</sub>/T<sub>1</sub> = 2,679;  M<sub>2</sub> = 0,4752' },
        { text: 'Udara, M₁ = 5,0:', formula: 'p<sub>2</sub>/p<sub>1</sub> = 29,00;  ρ<sub>2</sub>/ρ<sub>1</sub> = 5,000;  T<sub>2</sub>/T<sub>1</sub> = 5,800;  M<sub>2</sub> = 0,4152' },
        { text: 'Untuk setiap M₁ di atas 1, aliran sesudah kejut tegak selalu subsonik.' },
      ],
    },
    {
      heading: 'Massa jenis punya batas, tekanan dan suhu tidak',
      body: [
        'Bila M₁ terus dinaikkan, tekanan dan suhu dalam model ini naik tanpa batas, tetapi massa jenis mendekati nilai tertentu. Pada M₁ yang sangat besar, angka 2 di penyebut rumus massa jenis tidak lagi berarti dan M₁² saling menghapus. Gas menjadi begitu panas sehingga sulit dimampatkan lebih jauh.',
      ],
      formulas: ['ρ<sub>2</sub>/ρ<sub>1</sub> → (γ + 1) / (γ − 1)'],
      steps: [
        { text: 'Udara, γ = 1,4:', formula: '2,4 / 0,4 = 6,00' },
        { text: 'Gas monoatomik, γ = 1,67:', formula: '2,67 / 0,67 = 3,99' },
        { text: 'Gas poliatomik hangat, γ = 1,3:', formula: '2,3 / 0,3 = 7,67' },
      ],
    },
    {
      heading: 'Mengapa gas memanas?',
      body: [
        'Sebagian energi gerak teratur gas yang datang berubah menjadi energi dalam gas (gerak acak molekul), jadi suhunya naik. Makin kuat kejutnya, makin besar bagian itu. Perbandingan suhu memakai suhu mutlak dalam kelvin, bukan derajat Celsius.',
        'Perubahan ini tidak dapat dibalik: entropi gas bertambah saat melewati kejut. Karena itu kejut hanya memampatkan gas, dan rumus ini hanya dipakai untuk M₁ ≥ 1.',
      ],
      steps: [
        { text: 'Udara bersuhu 200 K yang melewati kejut dengan M₁ = 2,0:', formula: 'T<sub>2</sub> = 200 × 1,6875 = 337,5 K' },
        { text: 'Gas monoatomik memanas lebih kuat pada M₁ yang sama. Untuk γ = 1,67 dan M₁ = 2,0:', formula: 'p<sub>2</sub>/p<sub>1</sub> = 4,753;  ρ<sub>2</sub>/ρ<sub>1</sub> = 2,282;  T<sub>2</sub>/T<sub>1</sub> = 2,083;  M<sub>2</sub> = 0,6073' },
        { text: 'Untuk γ = 1,3 dan M₁ = 3,0:', formula: 'p<sub>2</sub>/p<sub>1</sub> = 10,04;  ρ<sub>2</sub>/ρ<sub>1</sub> = 4,404;  T<sub>2</sub>/T<sub>1</sub> = 2,280;  M<sub>2</sub> = 0,4511' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Modelnya aliran satu dimensi yang tunak, tanpa pertukaran kalor dengan luar, dan gas ideal dengan γ tetap. Pada M₁ tinggi (sekitar 5 ke atas) suhu di belakang kejut bisa begitu tinggi sehingga γ berubah, dan pada M₁ yang lebih tinggi lagi molekul mulai terurai, jadi gas nyata menyimpang dari grafik.',
        'Di depan benda tumpul, kejut melengkung dan hanya tegak di sekitar sumbunya. Kejut miring tidak dibahas di sini. Nilai γ adalah nilai buku teks yang dibulatkan.',
      ],
    },
  ],
  tryThis: [
    'Atur M₁ = 1,0. Berapa keempat angka perbandingan di layar, dan apa artinya?',
    'Untuk udara, naikkan M₁ dari 2,0 ke 3,0. Berapa p₂/p₁ sebelum dan sesudahnya? (4,500 menjadi 10,33)',
    'Pada M₁ = 5,0 untuk udara, seberapa dekat ρ₂/ρ₁ dengan batasnya? (5,000 dari batas 6,00)',
    'Pada M₁ = 2,0, bandingkan T₂/T₁ untuk ketiga jenis gas. Bila suhu awalnya sama, gas mana yang paling panas sesudah kejut? (1,688 untuk udara, 2,083 untuk γ = 1,67, dan 1,527 untuk γ = 1,3)',
    'Geser M₁ dari 1,0 sampai 5,0. Apakah M₂ pernah lebih besar dari 1?',
    'Pilih γ = 1,3 dan M₁ = 5,0. Berapa ρ₂/ρ₁, dan mengapa boleh lebih besar dari 6?',
  ],
};

const manifest: ModuleManifest = {
  id: 'mach',
  title: 'Kerucut Mach dan Gelombang Kejut: Lebih Cepat dari Bunyi',
  summary:
    'Percepat sumber bunyi sampai melewati laju bunyi, lihat muka gelombang menumpuk menjadi kerucut Mach, hitung kapan dentuman sonik terdengar di tanah, dan pelajari lompatan tekanan, massa jenis, dan suhu pada kejut tegak.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
