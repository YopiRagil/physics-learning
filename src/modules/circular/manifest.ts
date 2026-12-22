import type { LevelConfig, ModuleManifest } from '@/core/types';

// Circular motion module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Models: a point mass on a string on a smooth table (uniform
// circular motion), a car on a flat curve with static friction, and a car on a banked curve with static friction
// (point mass, no rolling, no tipping over). Worked numbers in the lessons were computed with core/physics/circular.ts.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/uniform'),
  sliders: [
    { id: 'radius', label: 'Jari-jari lingkaran (r)', kind: 'range', unit: 'm', min: 0.5, max: 3, step: 0.5, default: 1.5 },
    { id: 'period', label: 'Periode (T)', kind: 'range', unit: 's', min: 1, max: 8, step: 0.5, default: 3 },
    { id: 'mass', label: 'Massa benda (m)', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Gerak melingkar beraturan',
      body: [
        'Benda yang bergerak pada lintasan berbentuk lingkaran dengan laju tetap disebut bergerak melingkar beraturan. Di simulasi ini sebuah benda diikat pada tali dan berputar di atas meja licin, dilihat dari atas. Tali dipegang di pusat lingkaran.',
        'Satu putaran penuh memerlukan waktu yang disebut periode (T, satuan detik). Banyaknya putaran tiap detik adalah frekuensi (f, satuan hertz, Hz). Keduanya saling berkebalikan. Kecepatan sudut (ω, satuan rad/s) menyatakan berapa radian sudut yang disapu tiap detik; satu putaran penuh adalah 2π radian.',
      ],
      formulas: ['f = 1 / T', 'ω = 2π / T = 2π f'],
      steps: [
        { text: 'Contoh dari pengaturan awal: T = 3,0 s.', formula: 'f = 1 / 3,0 = 0,333 Hz,  ω = 2π / 3,0 = 2,09 rad/s' },
      ],
    },
    {
      heading: 'Kecepatan: besarnya tetap, arahnya berubah',
      body: [
        'Dalam satu periode, benda menempuh satu keliling lingkaran, yaitu 2πr. Jadi lajunya adalah keliling dibagi periode. Karena kecepatan adalah besaran vektor, kecepatan benda selalu menyinggung lingkaran (panah biru) dan arahnya terus berganti walaupun lajunya tetap.',
      ],
      formulas: ['v = 2π r / T = ω r'],
      steps: [
        { text: 'Contoh: r = 1,5 m dan T = 3,0 s.', formula: 'v = 2π × 1,5 / 3,0 = 3,14 m/s' },
        { text: 'Cara kedua dengan ω = 2,09 rad/s memberi hasil yang sama:', formula: 'v = ω r = 2,09 × 1,5 = 3,14 m/s' },
      ],
    },
    {
      heading: 'Percepatan menuju pusat',
      body: [
        'Percepatan adalah perubahan kecepatan tiap detik, dan kecepatan berubah bila besarnya atau arahnya berubah. Pada gerak melingkar beraturan besarnya tetap, tetapi arahnya terus berubah. Karena itu benda tetap mengalami percepatan, walaupun lajunya konstan. Jadi "laju konstan" tidak berarti "percepatan nol".',
        'Perubahan kecepatan itu selalu mengarah ke pusat lingkaran, sehingga percepatannya disebut percepatan sentripetal (artinya "mencari pusat"). Panah jingga di simulasi menunjuk ke pusat dan selalu tegak lurus terhadap panah kecepatan.',
      ],
      formulas: ['a = v² / r = ω² r'],
      steps: [
        { text: 'Lanjutkan contoh tadi (v = 3,14 m/s, r = 1,5 m):', formula: 'a = 3,14² / 1,5 = 6,58 m/s²' },
        { text: 'Rumus kedua memberi hasil sama:', formula: 'a = ω² r = 2,09² × 1,5 = 6,58 m/s²' },
      ],
    },
    {
      heading: 'Gaya sentripetal: sebuah peran, bukan gaya baru',
      body: [
        'Menurut hukum kedua Newton, benda yang dipercepat ke pusat harus dikenai gaya total ke pusat sebesar massa kali percepatan. Gaya total ke pusat ini disebut gaya sentripetal.',
        'Penting: gaya sentripetal bukan jenis gaya tersendiri yang ditambahkan di samping gaya-gaya lain. Ia adalah nama untuk peran yang dimainkan oleh gaya nyata yang sudah ada. Di simulasi ini perannya dimainkan oleh gaya tarik tali. Pada tingkat berikutnya perannya dimainkan oleh gaya gesek ban, lalu gabungan gaya normal dan gaya gesek. Bila kamu menggambar gaya-gaya pada benda, gambarlah tali yang menarik; jangan menambahkan "gaya sentripetal" sebagai gaya kedua.',
      ],
      formulas: ['F = m a = m v² / r = m ω² r'],
      steps: [
        { text: 'Dengan m = 0,5 kg dan a = 6,58 m/s², gaya tali di pengaturan awal:', formula: 'F = 0,5 × 6,58 = 3,29 N' },
      ],
    },
    {
      heading: 'Bagaimana jika tali putus?',
      body: [
        'Gaya sentripetal itulah yang terus membelokkan benda. Bila tali putus, tidak ada lagi gaya ke pusat. Benda tidak terlempar ke luar menjauhi pusat; menurut hukum pertama Newton, benda meneruskan gerak lurus dengan kecepatan yang ia punyai saat itu, yaitu lurus menyinggung lingkaran di titik putusnya. Lintasan melingkar hanya bertahan selama ada gaya ke pusat.',
      ],
    },
    {
      heading: 'Pengaruh massa, jari-jari, dan periode',
      body: [
        'Dari F = m v² / r dan v = 2π r / T, gaya tali sebanding dengan massa dan bergantung pada kuadrat kecepatan. Mempercepat putaran membuat gaya naik jauh lebih cepat daripada kecepatannya.',
      ],
      steps: [
        { text: 'Periode dipotong setengah (T = 1,5 s, m = 0,5 kg, r = 1,5 m): kecepatan menjadi 2 kali, tetapi percepatan dan gaya menjadi 4 kali.', formula: 'v = 6,28 m/s,  a = 26,32 m/s²,  F = 13,16 N' },
        { text: 'Massa digandakan (m = 1,0 kg, lainnya tetap): v dan a tidak berubah, hanya gaya yang menjadi 2 kali.', formula: 'F = 1,0 × 6,58 = 6,58 N' },
        { text: 'Jari-jari digandakan pada periode yang sama (r = 3,0 m, T = 3,0 s): lintasan lebih panjang sehingga v menjadi 2 kali, dan a serta F ikut menjadi 2 kali.', formula: 'v = 6,28 m/s,  a = 13,16 m/s²,  F = 6,58 N' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Panah biru adalah kecepatan (menyinggung lingkaran) dan panah jingga adalah percepatan sekaligus arah gaya tali (menuju pusat). Panjang panah hanya menunjukkan besar relatifnya, bukan skala sebenarnya. Setiap angka di bawah gambar memakai satuan SI.',
        'Simulasi menjalankan tiga putaran. Bila itu memakan waktu lebih dari sekitar 10 detik, waktu pada layar dipercepat (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Benda dianggap sebuah titik di atas meja licin, tali mendatar dan tidak bermassa, dan hambatan udara diabaikan.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Hitung v, a, dan F dengan rumus di atas, lalu cocokkan dengan angka di layar.',
    'Perhatikan panah biru dan jingga selama benda berputar. Arah panah mana yang terus berubah? Apakah keduanya selalu tegak lurus satu sama lain?',
    'Ubah periode dari 3,0 menjadi 1,5 s. Kecepatan menjadi berapa kali, dan gaya tali menjadi berapa kali? Mengapa tidak sama?',
    'Ubah massa dari 0,5 menjadi 1,0 kg. Angka mana yang berubah dan mana yang tidak?',
    'Naikkan jari-jari menjadi 3,0 m dengan periode tetap 3,0 s. Bandingkan v, a, dan F dengan pengaturan awal.',
    'Laju (besar kecepatan) benda tetap sepanjang putaran. Mengapa percepatannya tidak nol?',
    'Bayangkan tali putus saat benda berada di titik mana pun. Ke arah mana benda bergerak setelah itu, dan mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/flat'),
  sliders: [
    { id: 'mass', label: 'Massa mobil (m)', kind: 'range', unit: 'kg', min: 500, max: 2000, step: 100, default: 1000 },
    { id: 'radius', label: 'Jari-jari tikungan (r)', kind: 'range', unit: 'm', min: 20, max: 100, step: 5, default: 50 },
    { id: 'mu', label: 'Koefisien gesek statis (μ)', kind: 'range', unit: '', min: 0.1, max: 1, step: 0.05, default: 0.7 },
    { id: 'speed', label: 'Kecepatan mobil (v)', kind: 'range', unit: 'm/s', min: 5, max: 30, step: 1, default: 15 },
  ],
  lesson: [
    {
      heading: 'Siapa yang menarik mobil ke pusat?',
      body: [
        'Mobil yang membelok juga bergerak melingkar, jadi ia memerlukan gaya ke pusat tikungan sebesar m v² / r. Di tikungan datar tidak ada tali. Satu-satunya gaya mendatar yang bisa mengarah ke pusat adalah gaya gesek antara ban dan jalan.',
        'Roda yang menggelinding tidak tergelincir terhadap jalan, sehingga gesekannya adalah gesekan statis. Gesekan statis menyesuaikan diri: ia hanya sebesar yang diperlukan, sampai batas maksimum μ N. Jadi gaya gesek di sini adalah gaya yang berperan sebagai gaya sentripetal. Bukan ada gaya sentripetal tambahan di samping gesekan.',
      ],
    },
    {
      heading: 'Gaya yang diperlukan dan gaya yang tersedia',
      body: [
        'Di jalan datar mobil tidak bergerak naik atau turun, sehingga gaya normal sama dengan berat, N = m g. Dengan koefisien gesek statis μ, gesekan terbesar yang bisa diberikan jalan adalah μ N = μ m g (g = 9,81 m/s², nilai baku 9,80665 m/s²).',
        'Mobil tetap di lingkaran selama gaya yang diperlukan tidak melebihi gesekan maksimum. Di simulasi, batang biru (atau merah) adalah gaya yang diperlukan dan batang hijau adalah gesekan maksimum.',
      ],
      formulas: ['F<sub>perlu</sub> = m v² / r', 'f<sub>maks</sub> = μ m g', 'Aman bila: m v² / r ≤ μ m g'],
    },
    {
      heading: 'Menurunkan kecepatan maksimum',
      body: ['Batas aman tercapai ketika gaya yang diperlukan tepat sama dengan gesekan maksimum:'],
      steps: [
        { text: 'Samakan gaya yang diperlukan dengan gesekan maksimum.', formula: 'm v<sub>maks</sub>² / r = μ m g' },
        { text: 'Massa m ada di kedua sisi, sehingga bisa dicoret.', formula: 'v<sub>maks</sub>² / r = μ g' },
        { text: 'Kalikan kedua sisi dengan r dan akarkan.', formula: 'v<sub>maks</sub> = √(μ g r)' },
      ],
    },
    {
      heading: 'Massa mobil tidak berpengaruh',
      body: [
        'Mobil yang lebih berat memerlukan gaya ke pusat yang lebih besar, tetapi jalan juga memberi gesekan maksimum yang lebih besar, dan keduanya naik sebanding dengan massa. Akibatnya massa dicoret dan kecepatan maksimum tidak bergantung pada massa. Mobil kecil dan truk dengan μ yang sama punya v maks yang sama pada tikungan yang sama.',
      ],
      steps: [
        { text: 'Contoh: r = 50 m, μ = 0,70, v = 15 m/s, dengan m = 1000 kg:', formula: 'F<sub>perlu</sub> = 1000 × 15² / 50 = 4.500 N,  f<sub>maks</sub> = 0,70 × 1000 × 9,81 = 6.865 N' },
        { text: 'Massa digandakan menjadi 2000 kg: kedua gaya ikut menjadi 2 kali, perbandingannya tetap.', formula: 'F<sub>perlu</sub> = 9.000 N,  f<sub>maks</sub> = 13.729 N' },
      ],
    },
    {
      heading: 'Contoh hitungan lengkap',
      body: ['Ambil pengaturan awal: m = 1000 kg, r = 50 m, μ = 0,70.'],
      steps: [
        { text: 'Kecepatan maksimum:', formula: 'v<sub>maks</sub> = √(0,70 × 9,81 × 50) = 18,53 m/s  (sekitar 66,7 km/jam)' },
        { text: 'Pada v = 15 m/s (di bawah v maks) mobil aman: gaya yang diperlukan 4.500 N, kurang dari 6.865 N.' },
        { text: 'Pada v = 18 m/s masih aman (6.480 N < 6.865 N), tetapi pada v = 19 m/s gaya yang diperlukan 7.220 N melebihi 6.865 N, sehingga mobil tergelincir.', formula: '19 m/s > v<sub>maks</sub> = 18,53 m/s' },
        { text: 'Jalan basah dengan μ = 0,30 dan v = 15 m/s: gaya yang diperlukan tetap 4.500 N tetapi gesekan maksimum hanya 2.942 N, dan v maks turun.', formula: 'v<sub>maks</sub> = √(0,30 × 9,81 × 50) = 12,13 m/s' },
        { text: 'Jari-jari digandakan (r = 100 m, μ = 0,70): v maks naik √2 ≈ 1,41 kali, bukan 2 kali.', formula: 'v<sub>maks</sub> = √(0,70 × 9,81 × 100) = 26,20 m/s' },
      ],
    },
    {
      heading: 'Jika gesekan tidak cukup',
      body: [
        'Bila v melebihi v maks, gesekan tidak mampu lagi menyediakan gaya ke pusat sebesar yang diperlukan, sehingga mobil tidak dapat mengikuti lingkaran. Mobil tidak "dilempar ke luar oleh gaya sentrifugal". Tanpa gaya ke pusat yang cukup, mobil tidak dapat melengkung sekuat lingkaran tikungan, sehingga lintasannya melebar ke luar. Bila gaya ke pusat hilang sama sekali, hukum pertama Newton berlaku penuh dan mobil bergerak lurus menyinggung lingkaran; simulasi menggambar batas ini. Pada mobil yang tergelincir sebenarnya gesekan kinetik masih ada dan sedikit membelokkan mobil, jadi lintasan nyata berada di antara lingkaran dan garis lurus itu.',
        'Penumpang memang merasa terdorong ke luar saat mobil membelok. Itu terjadi karena tubuh ingin terus bergerak lurus, sedangkan mobil membelok di bawahnya. Bila dilihat dari dalam mobil yang berputar (kerangka non-inersia), perasaan itu dijelaskan memakai gaya sentrifugal semu. Dilihat dari tanah, tidak ada gaya nyata ke luar yang dikerjakan benda lain.',
        'Laju mobil (besar kecepatannya) tetap di sepanjang lingkaran, tetapi percepatannya tidak nol karena arah kecepatannya terus berubah (a = v² / r ke pusat).',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tikungan digambar menurut skala layar, bukan menurut jari-jari sebenarnya, dan mobil digambar dengan ukuran tetap. Dua batang gaya diskalakan satu sama lain: yang lebih panjang mengisi seluruh lebar. Batang kecepatan menunjukkan v dan v maks pada rentang 0 sampai 35 m/s. Panah hijau pada mobil adalah gaya gesek ke pusat, dan panjangnya menunjukkan seberapa besar bagian dari gesekan maksimum yang terpakai.',
        'Bila mobil tergelincir, ia mulai dari titik atas lingkaran dan bergerak lurus dengan kecepatan tetap. Perlambatan akibat gesekan saat tergelincir diabaikan di simulasi. Waktu pada layar dipercepat atau diperlambat supaya mudah diikuti (ditulis di bawah gambar), dan semua angka dalam detik simulasi. Nilai μ di sini hanya contoh dan koefisien gesek statis jalan nyata bervariasi. Mobil dianggap sebuah titik.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Hitung v maks dengan √(μ g r) dan cocokkan dengan angka di layar. Apakah mobil aman?',
    'Naikkan kecepatan dari 15 sampai 20 m/s satu per satu. Pada v berapa mobil mulai tergelincir? Cocokkah dengan v maks?',
    'Ubah massa dari 1000 menjadi 2000 kg dengan v = 15 m/s. Gaya yang diperlukan dan gesekan maksimum menjadi berapa? Apakah v maks berubah?',
    'Turunkan koefisien gesek menjadi 0,30 (seperti jalan basah) dengan v = 15 m/s. Apa yang terjadi, dan berapa v maks sekarang?',
    'Gandakan jari-jari dari 50 menjadi 100 m. v maks menjadi berapa kali, dan mengapa bukan dua kali?',
    'Saat mobil tergelincir, perhatikan lintasannya di simulasi: garis lurus menyinggung lingkaran. Apa kata hukum pertama Newton tentang ini, dan mengapa lintasan mobil sebenarnya sedikit melengkung (apa yang masih bekerja padanya)?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'speed',
  scene: () => import('./scenes/banked'),
  sliders: [
    { id: 'radius', label: 'Jari-jari tikungan (r)', kind: 'range', unit: 'm', min: 20, max: 100, step: 5, default: 50 },
    { id: 'angle', label: 'Sudut kemiringan (θ)', kind: 'range', unit: '°', min: 5, max: 40, step: 1, default: 15 },
    { id: 'mu', label: 'Koefisien gesek statis (μ)', kind: 'range', unit: '', min: 0, max: 1, step: 0.05, default: 0.3 },
    { id: 'speed', label: 'Kecepatan mobil (v)', kind: 'range', unit: 'm/s', min: 0, max: 35, step: 1, default: 12 },
  ],
  lesson: [
    {
      heading: 'Mengapa tikungan dimiringkan?',
      body: [
        'Di tikungan datar seluruh gaya ke pusat harus datang dari gesekan, dan gesekan terbatas. Pada tikungan miring, sisi luar jalan dibuat lebih tinggi. Gaya normal selalu tegak lurus permukaan jalan, jadi pada jalan miring gaya normal ikut menunjuk sedikit ke pusat tikungan. Komponen mendatarnya membantu membelokkan mobil, tanpa bergantung pada gesekan.',
        'Gambar menunjukkan penampang tikungan dilihat dari belakang mobil. Pusat tikungan ada di sebelah kiri dan sisi luar jalan di sebelah kanan lebih tinggi.',
      ],
    },
    {
      heading: 'Gaya-gaya pada mobil',
      body: [
        'Ada tiga gaya nyata pada mobil (dianggap sebuah titik bermassa m): berat m g ke bawah, gaya normal N tegak lurus jalan, dan gaya gesek statis f sejajar jalan. Kita ambil f bernilai positif bila mengarah ke atas lereng dan negatif bila ke bawah lereng. Tidak ada gaya keempat bernama "gaya sentripetal": gaya itu adalah jumlah komponen mendatar dari N dan f yang menuju pusat.',
        'Di simulasi, panjang panah dinyatakan dalam satuan m g, sehingga massa mobil tidak muncul di gambar maupun di angka (panah diperpendek bersama bila ada gaya yang sangat besar, tetapi angka pada label tetap benar).',
      ],
    },
    {
      heading: 'Persamaan dari hukum kedua Newton',
      body: [
        'Mobil bergerak melingkar mendatar, jadi arah vertikalnya seimbang (tidak ada percepatan vertikal) dan arah mendatar menuju pusat dipercepat sebesar a = v² / r. Uraikan N dan f ke arah vertikal dan mendatar dengan θ sebagai sudut kemiringan jalan:',
      ],
      formulas: ['N cos θ + f sin θ = m g  (vertikal)', 'N sin θ − f cos θ = m v² / r  (mendatar, ke pusat)'],
      steps: [
        { text: 'Kalikan persamaan pertama dengan cos θ dan persamaan kedua dengan sin θ, lalu jumlahkan. Suku f saling meniadakan dan cos² θ + sin² θ = 1:', formula: 'N = m (g cos θ + a sin θ)' },
        { text: 'Kalikan persamaan pertama dengan sin θ dan persamaan kedua dengan cos θ, lalu kurangkan. Kali ini suku N yang saling meniadakan:', formula: 'f = m (g sin θ − a cos θ),  a = v² / r' },
        { text: 'Gesekan statis hanya bisa sampai batasnya, sehingga mobil bertahan selama:', formula: '|f| ≤ μ N' },
      ],
    },
    {
      heading: 'Kecepatan ideal',
      body: [
        'Kecepatan ideal adalah kecepatan yang tidak memerlukan gesekan sama sekali (f = 0). Pada kecepatan itu gaya normal dan berat sudah cukup. Dari f = 0 kita dapatkan g sin θ = a cos θ, atau tan θ = a / g. Dengan a = v² / r:',
      ],
      formulas: ['v<sub>ideal</sub> = √(r g tan θ)'],
      steps: [
        { text: 'Pada kecepatan ini N = m g / cos θ, sedikit lebih besar daripada berat.' },
        { text: 'Contoh: r = 50 m dan θ = 15° (tan 15° = 0,2679):', formula: 'v<sub>ideal</sub> = √(50 × 9,81 × 0,2679) = 11,46 m/s  (sekitar 41,3 km/jam),  N = m g / cos 15° = 1,035 m g' },
      ],
    },
    {
      heading: 'Rentang kecepatan yang aman',
      body: [
        'Tikungan miring tidak hanya aman pada satu kecepatan. Bila ada gesekan, mobil bisa melaju di rentang dari v min sampai v maks. Lebih lambat daripada v ideal, mobil cenderung merosot ke bawah lereng dan gesekan ke atas lereng menahannya. Lebih cepat daripada v ideal, mobil cenderung naik keluar tikungan dan gesekan ke bawah lereng menahannya. Batasnya adalah saat gesekan mencapai nilai maksimum μ N.',
      ],
      steps: [
        { text: 'Batas atas (v maks): gesekan maksimum ke bawah lereng, f = −μ N.', formula: 'g sin θ − a cos θ = −μ (g cos θ + a sin θ)' },
        { text: 'Kumpulkan suku a lalu bagi dengan cos θ:', formula: 'v<sub>maks</sub>² = r g (tan θ + μ) / (1 − μ tan θ)' },
        { text: 'Batas bawah (v min): gesekan maksimum ke atas lereng, f = +μ N.', formula: 'g sin θ − a cos θ = μ (g cos θ + a sin θ)' },
        { text: 'Dengan cara yang sama:', formula: 'v<sub>min</sub>² = r g (tan θ − μ) / (1 + μ tan θ)' },
        { text: 'Dua kasus khusus. Bila tan θ ≤ μ, bentuk di atas tidak positif dan v min dianggap 0: gesekan sendiri sudah cukup menahan mobil yang berhenti. Bila μ tan θ ≥ 1, penyebut v maks menjadi nol atau negatif dan rumus tidak memberi batas atas (kasus ini tidak muncul di rentang penggeser).' },
        { text: 'Tanpa gesekan (μ = 0) kedua rumus sama dengan v ideal: rentang aman menyempit menjadi satu kecepatan saja.' },
      ],
    },
    {
      heading: 'Contoh hitungan lengkap',
      body: ['Pengaturan awal: r = 50 m, θ = 15°, μ = 0,30, v = 12 m/s. Ambil g = 9,81 m/s² dan tan 15° = 0,2679.'],
      steps: [
        { text: 'Rentang aman. Karena tan θ = 0,268 < μ = 0,30, v min = 0. Batas atasnya:', formula: 'v<sub>maks</sub>² = 50 × 9,81 × (0,2679 + 0,30) / (1 − 0,30 × 0,2679) = 302,8,  v<sub>maks</sub> = 17,40 m/s' },
        { text: 'Gaya pada v = 12 m/s: percepatan ke pusat a = 12² / 50 = 2,88 m/s², lalu', formula: 'N = 1,042 m g,  f = −0,025 m g  (tanda minus: ke bawah lereng)' },
        { text: 'Gesekan maksimum μ N = 0,30 × 1,042 = 0,313 m g, jauh di atas 0,025 m g, sehingga mobil aman. Mobil sedikit lebih cepat daripada v ideal (11,46 m/s), maka gesekannya kecil dan menunjuk ke bawah lereng.' },
        { text: 'Pada v = 17 m/s gesekan yang diperlukan 0,310 m g (hampir mencapai batas 0,336 m g), masih aman. Pada v = 18 m/s mobil tergelincir ke atas: gesekan yang diperlukan 0,379 m g lebih besar daripada μ N = 0,341 m g.' },
      ],
    },
    {
      heading: 'Contoh: gesekan kecil dan tanpa gesekan',
      body: ['Ubah ke μ = 0,10 dengan r = 50 m dan θ = 15° yang sama. Sekarang tan θ > μ, jadi v min tidak nol.'],
      steps: [
        { text: 'Batas bawah dan atas:', formula: 'v<sub>min</sub> = 8,96 m/s,  v<sub>maks</sub> = 13,62 m/s' },
        { text: 'Pada v = 8 m/s gesekan yang diperlukan 0,133 m g melebihi μ N = 0,100 m g: tergelincir ke bawah. Pada v = 9 sampai 13 m/s mobil aman. Pada v = 14 m/s tergelincir ke atas.' },
        { text: 'Tanpa gesekan (μ = 0) kecepatan aman hanya v ideal = 11,46 m/s. Pada v = 10 m/s gesekan yang diperlukan +0,062 m g dan pada v = 15 m/s −0,184 m g. Karena tidak ada gesekan yang bisa memberinya, mobil tergelincir dalam kedua kasus.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Panah putih adalah berat, panah biru gaya normal, panah hijau gesekan sejajar jalan, semuanya dari pusat mobil dan dalam satuan m g (angkanya ada di label). Pada batang kecepatan, daerah hijau adalah rentang aman v min sampai v maks, garis putih adalah v ideal, dan segitiga adalah kecepatan mobil. Panah jingga di pojok kiri atas menunjukkan arah ke pusat tikungan.',
        'Bila mobil tergelincir, gaya normal dan gesekan yang diperlukan agar mobil tetap berada pada lingkaran digambar dengan panah putus-putus dan diberi kata "perlu". Panah itu menunjukkan besar N dan f yang diperlukan agar tetap melingkar; gaya sebenarnya berbeda (gesekan kinetik μ N) karena mobil tidak lagi mengikuti lingkaran itu.',
        'Tanpa gesekan, kecepatan yang pas persis dengan v ideal jarang bisa dipilih lewat penggeser bulat. Simulasi menganggap mobil berada di kecepatan ideal bila gesekan yang diperlukan kurang dari 0,005 m g. Model ini menganggap mobil sebuah titik: guling, putaran roda, dan perubahan μ dengan kecepatan tidak dihitung. Adegan ini statis; ubah penggeser untuk melihat perubahannya.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, baca v ideal, v min, v maks, dan status. Cocokkan v maks dengan rumus di atas.',
    'Geser kecepatan dari 0 sampai 35 m/s. Pada v berapa status berubah? Mengapa v = 0 masih aman pada pengaturan awal?',
    'Bandingkan arah panah hijau pada v = 6 m/s dan v = 17 m/s. Mengapa arahnya berlawanan? Pada kecepatan berapa panah hijau praktis hilang?',
    'Atur μ = 0,10 (r = 50 m, θ = 15°). Cari dengan penggeser v terendah dan tertinggi yang masih aman, lalu cocokkan dengan v min = 8,96 dan v maks = 13,62 m/s.',
    'Atur μ = 0. Apakah ada kecepatan bulat yang aman pada r = 50 m dan θ = 15°? Lalu coba r = 80 m, θ = 16°, v = 15 m/s: v ideal = 14,9987 m/s, jadi gesekan yang diperlukan hampir nol.',
    'Naikkan sudut dari 15° menjadi 30° dengan μ = 0,30. Apa yang terjadi pada v min? Mengapa mobil yang berhenti sekarang tergelincir?',
    'Mengapa tikungan miring lebih baik daripada tikungan datar yang sama dengan koefisien gesek yang sama? Bandingkan v maks tikungan datar (√(μ g r)) dan tikungan miring.',
  ],
};

const manifest: ModuleManifest = {
  id: 'circular',
  title: 'Gerak Melingkar',
  summary: 'Putar benda pada tali, lalu lihat bagaimana gesekan membuat mobil membelok di tikungan datar dan miring, dan mengapa tikungan punya batas kecepatan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
