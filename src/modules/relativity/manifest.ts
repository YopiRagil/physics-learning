import type { LevelConfig, ModuleManifest } from '@/core/types';

// Special relativity module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Speeds are given as beta = v / c. Ideal models: light clock, a rigid body
// moving in a straight line at constant speed, free particles; no simultaneity, twin paradox or general relativity.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/clock'),
  sliders: [
    { id: 'beta', label: 'Laju jam (β = v / c)', kind: 'range', unit: '', min: 0, max: 0.99, step: 0.01, default: 0.6 },
    { id: 'proper', label: 'Selang waktu pada jam sendiri (Δt₀)', kind: 'range', unit: 's', min: 1, max: 10, step: 1, default: 5 },
  ],
  lesson: [
    {
      heading: 'Dua postulat Einstein',
      body: [
        'Relativitas khusus (Einstein, 1905) dibangun di atas dua asumsi tentang alam. Pertama, hukum fisika sama bagi semua pengamat yang bergerak lurus dengan laju tetap: tidak ada percobaan di dalam wahana yang melaju mulus yang dapat menunjukkan bahwa wahana itu "sebenarnya" bergerak. Kedua, laju cahaya dalam ruang hampa sama bagi semua pengamat itu, berapa pun gerak sumber cahaya maupun pengamatnya.',
        'Asumsi kedua inilah yang mengejutkan. Bila kamu berlari mengejar seberkas cahaya, kamu tetap mengukur lajunya c, bukan c dikurangi lajumu. Agar kedua asumsi bisa benar bersama, ukuran waktu dan panjang harus bergantung pada pengamat, dan itulah yang akan kamu lihat di sini.',
        'Kata "pengamat" di sini bukan sekadar mata yang melihat. Pengamat adalah seseorang (atau alat) yang diam di kerangkanya sendiri dan mengukur dengan penggaris dan jam yang ada di kerangka itu. Yang dibahas adalah hasil pengukuran, bukan kesan visual atau lamanya cahaya menempuh jarak ke mata.',
      ],
      formulas: ['c = 299.792.458 m/s ≈ 3 × 10⁸ m/s'],
    },
    {
      heading: 'Jam cahaya',
      body: [
        'Untuk melihat akibatnya dipakai jam sederhana: dua cermin sejajar berjarak h dengan satu denyut cahaya yang memantul bolak-balik di antaranya. Satu tik adalah satu kali pergi dan pulang. Bagi orang yang diam bersama jam itu, cahaya menempuh jarak 2h dengan laju c, sehingga satu tik berlangsung selama Δt₀ = 2h / c.',
        'Selang waktu Δt₀ ini disebut waktu sendiri (waktu proper): selang antara dua kejadian (dua tik) yang terjadi di tempat yang sama pada jam itu. Untuk cermin berjarak h = 1 m, Δt₀ = 6,67 ns.',
      ],
      formulas: ['Δt<sub>0</sub> = 2h / c'],
    },
    {
      heading: 'Jam cahaya yang bergerak',
      body: [
        'Sekarang jam itu bergerak ke samping dengan laju v terhadap pengamat, tegak lurus terhadap arah denyut cahaya naik-turun. Selama cahaya merambat, kedua cermin ikut bergeser, sehingga bagi pengamat jalur cahaya miring dan lebih panjang daripada 2h (garis putus-putus pada jam kanan). Menurut postulat kedua cahaya tetap melaju c, jadi menempuh jalur yang lebih panjang membutuhkan waktu lebih lama. Jarak cermin h tegak lurus arah gerak, jadi sama bagi kedua pengamat (lihat tingkat Menengah).',
      ],
      steps: [
        {
          text: 'Pengamat mengukur satu tik berlangsung Δt. Dalam waktu itu jam bergeser sejauh vΔt dan cahaya menempuh jalur miring sepanjang cΔt. Separuh perjalanan (naik saja) membentuk segitiga siku-siku dengan sisi tegak h, sisi mendatar vΔt / 2, dan sisi miring cΔt / 2:',
          formula: '(cΔt / 2)² = h² + (vΔt / 2)²',
        },
        { text: 'Kalikan dengan 4 dan kumpulkan suku Δt:', formula: 'Δt² (c² − v²) = (2h)²' },
        {
          text: 'Selesaikan untuk Δt, lalu bagi pembilang dan penyebut dengan c. Karena 2h / c = Δt₀:',
          formula: 'Δt = (2h / c) / √(1 − v²/c²) = γ Δt<sub>0</sub>',
        },
      ],
      formulas: ['γ = 1 / √(1 − β²),  β = v / c'],
    },
    {
      heading: 'Faktor γ',
      body: [
        'Faktor γ (gamma) selalu bernilai 1 atau lebih. Pada β = 0, γ = 1 dan kedua jam identik. Makin dekat β ke 1, γ makin besar tanpa batas. Selang waktu yang diukur pengamat untuk jam yang bergerak selalu lebih panjang bila β > 0: jam itu "berdetak" lebih jarang. Beberapa nilai (dihitung dari rumus):',
      ],
      formulas: [
        'β = 0,1: γ = 1,005<br>β = 0,6: γ = 1,250<br>β = 0,8: γ = 1,667<br>β = 0,9: γ = 2,294<br>β = 0,99: γ = 7,089',
      ],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'Pengaturan awal: β = 0,6 dan Δt₀ = 5 s.', formula: 'γ = 1 / √(1 − 0,6²) = 1 / 0,8 = 1,25,  Δt = 1,25 × 5 s = 6,25 s' },
        { text: 'Laju sangat tinggi: β = 0,99 dan Δt₀ = 10 s.', formula: 'γ = 7,089,  Δt = 7,089 × 10 s = 70,89 s' },
        { text: 'Laju rendah (menurut ukuran sehari-hari masih sangat cepat): β = 0,01, yaitu sekitar 3 × 10⁶ m/s, dan Δt₀ = 10 s.', formula: 'γ = 1,00005,  Δt = 10,0005 s' },
      ],
    },
    {
      heading: 'Apakah jam yang bergerak rusak?',
      body: [
        'Tidak. Jam yang bergerak bekerja normal: bagi orang yang ikut bergerak bersamanya, satu tik tetap Δt₀ dan semuanya terasa biasa. Perbedaannya ada pada hasil ukur: pengamat dan jam itu mengukur selang antara dua kejadian yang sama dengan hasil yang berbeda, dan keduanya benar untuk kerangkanya masing-masing. Pelambatan ini bukan sekadar kesan atau "tampak saja", melainkan hasil pengukuran. Ia juga bukan sifat khas jam cahaya: karena hukum fisika sama bagi semua pengamat, semua jam dan proses di kerangka yang bergerak berjalan lebih lambat dengan faktor γ yang sama.',
        'Pelambatan ini juga timbal balik. Pengamat yang ikut bergerak bersama jam itu menganggap dirinya diam, dan baginya jam pengamat pertamalah yang berjalan lebih lambat. Itu tidak bertentangan: rumus Δt = γΔt₀ hanya berlaku bila Δt₀ diukur oleh satu jam yang hadir di kedua kejadian. Bagi kerangka lain kedua kejadian itu terjadi di tempat berbeda, sehingga pengukurannya memakai dua jam. Karena itu dilatasi waktu tidak bersifat mutlak: tidak ada kerangka yang "benar-benar" bergerak atau diam. Hal ini hanya dijelaskan di sini dan tidak ditampilkan pada layar.',
      ],
    },
    {
      heading: 'Apakah hanya untuk laju mendekati c?',
      body: [
        'Tidak. Pada β = 0,01 faktor γ − 1 hanya 0,00005, sehingga 10 s menjadi 10,0005 s. Pada laju sekitar 3 × 10⁴ m/s (30 km/s, orde laju Bumi mengelilingi Matahari) γ − 1 ≈ 5 × 10⁻⁹, atau selisih sekitar 5 nanodetik tiap detik. Selisih itu sangat kecil, tetapi bukan nol.',
        'Efek relativistik ada pada semua laju dan hanya menjadi besar bila laju mendekati c. Untuk β kecil, γ − 1 ≈ β² / 2; hubungan ini dipakai lagi pada tingkat Lanjut.',
      ],
    },
    {
      heading: 'Ilustrasi: proses yang singkat',
      body: [
        'Ilustrasi dengan angka contoh (bukan data percobaan): misalkan sebuah partikel tidak stabil meluruh 2,2 µs setelah muncul menurut jamnya sendiri, dan ia melaju dengan β = 0,99. Menurut pengamat di laboratorium, selang waktunya Δt = 7,089 × 2,2 µs = 15,6 µs. Dalam waktu itu partikel menempuh sekitar 0,99 × c × 15,6 µs ≈ 4,6 km. Tanpa dilatasi waktu, jaraknya hanya 0,99 × c × 2,2 µs ≈ 0,65 km.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Jam kiri (biru) diam dan jam kanan (oranye) bergerak ke kanan dan dilihat pengamat. Titik kuning adalah denyut cahaya, garis kuning adalah jalur yang sudah ditempuh pada tik itu, dan garis putus-putus adalah jalur penuh satu tik. Setiap kali jam kanan menyelesaikan satu tik, ia muncul lagi di awal. Jam diam menyelesaikan γ kali lebih banyak tik pada waktu yang sama (lihat penghitung "Tik").',
        'Gambar ini skema. Jam cahaya sungguhan berdetak dalam nanodetik (cermin berjarak 1 m berdetak tiap 6,67 ns), jadi animasi sengaja diperlambat sangat jauh dan bukan waktu nyata: satu tik jam diam digambar selama 0,8 detik layar. Angka Δt₀ dan Δt di kolom angka adalah detik sebenarnya; dua batang di bawah hanya membandingkan keduanya (batang terpanjang selalu selebar sama, perbandingan panjangnya 1 : γ). Pada laju tinggi jam digambar lebih kecil supaya jalur satu tik muat di layar; kemiringan jalurnya tetap benar.',
        'Tidak dibahas di sini: kesamaan waktu kejadian di tempat berbeda (simultanitas), paradoks kembar, efek Doppler relativistik, dan relativitas umum. Dilatasi waktu di sini hanya untuk dua kejadian di tempat yang sama pada jam yang bergerak lurus dengan laju tetap.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan β = 0,6 dan biarkan beberapa detik. Bandingkan penghitung "Tik" kedua jam. Apakah perbandingannya mendekati γ = 1,25?',
    'Atur β = 0. Apa bedanya jam kiri dan jam kanan? Lalu naikkan β sedikit demi sedikit dan amati kemiringan jalur cahaya.',
    'Atur β = 0,99. Berapa kali lebih panjang jalur miring daripada jalur tegak, dan berapa kali lebih lambat jam yang bergerak? Mengapa kedua angka itu sama? (Petunjuk: cahaya melaju c di kedua jalur.)',
    'Atur Δt₀ = 10 s dan β = 0,8. Hitung Δt = γΔt₀ dengan kalkulator, lalu cocokkan dengan kolom "Selang waktu menurut pengamat".',
    'Atur β = 0,01 dan Δt₀ = 10 s. Berapa selisih Δt − Δt₀? Apakah efeknya nol?',
    'Menurut pengamat, jam yang bergerak melambat. Menurut orang yang ikut bergerak bersama jam itu, jam siapa yang melambat? Jelaskan dengan kata-katamu mengapa hal ini tidak bertentangan.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/length'),
  sliders: [
    { id: 'beta', label: 'Laju pesawat (β = v / c)', kind: 'range', unit: '', min: 0, max: 0.99, step: 0.01, default: 0.6 },
    { id: 'length', label: 'Panjang diam pesawat (L₀)', kind: 'range', unit: 'm', min: 10, max: 100, step: 10, default: 50 },
    { id: 'bullet', label: 'Laju peluru di pesawat (β′)', kind: 'range', unit: '', min: 0, max: 0.9, step: 0.05, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Panjang diam dan panjang menurut pengamat',
      body: [
        'Panjang benda yang diukur oleh pengamat yang diam bersama benda itu disebut panjang diam, L₀. Bila benda melintas dengan laju v = βc, pengamat yang melihatnya bergerak mengukur panjang searah geraknya lebih pendek, sebesar L = L₀ / γ, dengan γ = 1 / √(1 − β²) seperti pada tingkat Dasar.',
      ],
      formulas: ['L = L<sub>0</sub> / γ'],
    },
    {
      heading: 'Dari mana rumusnya?',
      body: ['Rumus ini mengikuti dari dilatasi waktu. Bayangkan pesawat dengan panjang diam L₀ melintas dengan laju v di depan sebuah titik pada penggaris pengamat.'],
      steps: [
        {
          text: 'Pengamat memasang satu jam di titik itu dan mencatat selang antara hidung dan ekor pesawat melewati titik tersebut. Kedua kejadian itu terjadi di tempat yang sama baginya, jadi ini waktu sendiri:',
          formula: 'Δt<sub>pengamat</sub> = L / v',
        },
        {
          text: 'Awak pesawat mengukur titik itu bergerak sepanjang pesawat (panjangnya L₀) dengan laju v. Mereka mengukurnya dengan dua jam (di hidung dan ekor pesawat) yang disinkronkan di kerangka mereka; detail sinkronisasi ini (simultanitas) tidak dibahas di sini. Selang waktu yang mereka ukur untuk kedua kejadian yang sama:',
          formula: 'Δt<sub>awak</sub> = L₀ / v',
        },
        {
          text: 'Awak mengukur jam pengamat bergerak, sehingga selang waktu mereka γ kali waktu sendiri pengamat:',
          formula: 'L₀ / v = γ L / v  ⟹  L = L₀ / γ',
        },
      ],
    },
    {
      heading: 'Hanya searah gerak, dan bukan "penyok"',
      body: [
        'Hanya panjang yang sejajar dengan arah gerak yang menyusut. Tinggi dan lebar pesawat (tegak lurus arah gerak) tetap, seperti pada gambar: tingginya sama, hanya panjangnya yang memendek, dan jendela bundar menjadi lonjong.',
        'Penyusutan ini tidak berarti pesawat dipepat secara fisik. Bagi awak di dalam pesawat, panjangnya tetap L₀ dan tidak ada gaya yang menekannya; hanya pengamat yang bergerak relatif terhadap pesawat yang mengukur L yang lebih pendek. Hal ini timbal balik: bagi awak, penggaris pengamat yang melintaslah yang menyusut. Seperti waktu, panjang bergantung pada kerangka yang dipakai untuk mengukur. Yang dibahas di sini adalah hasil pengukuran, bukan bentuk yang tampak pada foto atau di mata.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'Pengaturan awal: L₀ = 50 m dan β = 0,6, jadi γ = 1,25.', formula: 'L = 50 m / 1,25 = 40 m' },
        { text: 'Laju sangat tinggi: L₀ = 50 m dan β = 0,99, jadi γ = 7,089.', formula: 'L = 50 m / 7,089 = 7,053 m' },
        { text: 'L₀ = 100 m dan β = 0,8, jadi γ = 1,667.', formula: 'L = 100 m / 1,667 = 60 m' },
        { text: 'Laju rendah: L₀ = 50 m dan β = 0,01, jadi γ = 1,00005. Penyusutannya ada, tetapi sangat kecil (2,5 mm):', formula: 'L = 49,9975 m,  L₀ − L = 0,0025 m' },
      ],
    },
    {
      heading: 'Menjumlahkan kecepatan',
      body: [
        'Pesawat melaju dengan laju v = βc terhadap pengamat, dan dari pesawat ditembakkan peluru lurus ke depan dengan laju β′c yang diukur awak pesawat. Semuanya berada pada satu garis lurus dan searah (karena itu di sini dipakai istilah penjumlahan kecepatan). Cara biasa menjumlahkan saja: β + β′. Cara ini sangat baik pada laju sehari-hari, tetapi bisa memberi hasil lebih besar daripada 1, yaitu lebih cepat daripada cahaya. Rumus yang benar adalah:',
      ],
      formulas: ['w = (β + β′) / (1 + β β′)', 'w·c = (v + u′) / (1 + v u′ / c²)  (dalam m/s, v = laju pesawat, u′ = laju peluru di pesawat)'],
      steps: [
        { text: 'Pengaturan awal: β = 0,6 dan β′ = 0,5. Jumlah biasa 1,1 (melebihi c).', formula: 'w = 1,1 / (1 + 0,3) = 0,846' },
        { text: 'β = 0,9 dan β′ = 0,9. Jumlah biasa 1,8.', formula: 'w = 1,8 / 1,81 = 0,9945' },
        { text: 'β = 0,99 dan β′ = 0,9. Jumlah biasa 1,89.', formula: 'w = 1,89 / 1,891 = 0,9995' },
        { text: 'Laju rendah: mobil 30 m/s menembakkan bola 20 m/s ke depan. Penyebutnya 1 + 600 / c² = 1 + 6,7 × 10⁻¹⁵, sehingga koreksinya tak terukur dan 30 + 20 = 50 m/s sangat baik.' },
        { text: 'Cahaya (β′ = 1, di luar rentang penggeser): cahaya yang dipancarkan dari pesawat juga bergerak dengan c bagi pengamat, sesuai postulat kedua.', formula: 'w = (β + 1) / (1 + β) = 1' },
      ],
    },
    {
      heading: 'Mengapa tidak ada yang melebihi c',
      body: ['Selama β dan β′ keduanya kurang dari 1, hasil w selalu kurang dari 1. Buktinya sederhana:'],
      steps: [
        { text: 'Hitung selisih antara c (yaitu 1) dan w:', formula: '1 − w = (1 − β)(1 − β′) / (1 + β β′)' },
        { text: 'Pembilang adalah hasil kali dua bilangan positif dan penyebutnya juga positif, jadi 1 − w > 0, yaitu w < 1. Makin besar β dan β′, selisih 1 − w makin kecil tetapi tidak pernah nol.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Bagian atas: pesawat dan garis putus-putus (panjang diam L₀) digambar dengan skala penggaris yang sama (satu garis = 10 m), jadi panjangnya dapat dibaca langsung dari penggaris. Pesawat lewat berulang kali dan memudar di ujung; kecepatan lintasannya di layar hanya animasi dan tidak menggambarkan β. Yang bermakna adalah panjangnya.',
        'Bagian bawah: batang penuh adalah c, dan panjang batang sebanding dengan lajunya. Batang oranye (β) disambung batang biru (β′) menunjukkan jumlah biasa; bila melebihi c, batang dipotong di c dan panah merah muncul. Batang hijau adalah hasil w yang benar dan tidak pernah mencapai batas (pada laju tinggi selisihnya terlalu kecil untuk terlihat; baca kolom "Selisih dengan c").',
        'Tidak dibahas di sini: transformasi Lorentz lengkap, simultanitas, dan paradoks tangga.',
      ],
    },
  ],
  tryThis: [
    'Atur L₀ = 50 m dan naikkan β dari 0 sampai 0,99. Pada β berapa panjang pesawat kira-kira setengah panjang diam? (Nilai tepatnya terletak di antara dua posisi penggeser.)',
    'Ubah L₀ dari 10 sampai 100 m dengan β = 0,6. Apakah perbandingan L / L₀ berubah?',
    'Perhatikan tinggi pesawat dan bentuk jendelanya ketika β naik. Bagian mana yang menyusut dan bagian mana yang tidak?',
    'Atur β = 0,6 dan β′ = 0,5. Berapa jumlah biasa dan berapa w? Mana yang melebihi c?',
    'Atur β = 0,99 dan β′ = 0,9. Berapa selisih w dengan c? Bisakah kamu menemukan pengaturan yang membuat w melewati 1?',
    'Atur β = 0,1 dan β′ = 0,1. Bandingkan jumlah biasa dengan w. Pada laju serendah ini, apakah penjumlahan biasa cukup baik?',
    'Atur β = 0,5 dan β′ = 0,5. Jumlah biasa tepat c. Berapa w?',
    'Menurut awak pesawat, penggaris pengamat yang melintas itu lebih pendek atau lebih panjang daripada penggarisnya sendiri? Jelaskan.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/energy'),
  sliders: [
    {
      id: 'particle',
      label: 'Partikel',
      kind: 'choice',
      options: [
        { value: 'elektron', label: 'Elektron' },
        { value: 'muon', label: 'Muon' },
        { value: 'proton', label: 'Proton' },
      ],
      default: 'elektron',
    },
    { id: 'beta', label: 'Laju partikel (β = v / c)', kind: 'range', unit: '', min: 0.01, max: 0.99, step: 0.01, default: 0.9 },
  ],
  lesson: [
    {
      heading: 'Energi diam: E₀ = mc²',
      body: [
        'Benda bermassa m yang diam pun punya energi, yaitu energi diam E₀ = mc². Ini berlaku untuk setiap benda bermassa, bukan hanya untuk bom atau reaksi nuklir. Adanya energi itu tidak berarti mudah dilepaskan: reaksi nuklir hanya melepaskan sebagian kecil dari energi diam bahan yang bereaksi.',
        'Massa m di seluruh rumus ini adalah massa diam dan tidak berubah. Istilah "massa yang bertambah" tidak dipakai di sini: bila partikel dipercepat, yang naik adalah energi dan momentumnya, bukan m.',
      ],
      formulas: ['E<sub>0</sub> = m c²'],
      steps: [
        { text: 'Contoh: untuk 1 kg, dengan c = 299.792.458 m/s:', formula: 'E<sub>0</sub> = 1 kg × (299.792.458 m/s)² = 8,988 × 10¹⁶ J' },
        {
          text: 'Pada fisika partikel energi dinyatakan dalam elektronvolt (1 eV = 1,602176634 × 10⁻¹⁹ J) dan MeV (10⁶ eV). Energi diam ketiga partikel di simulasi, dari massa CODATA 2018:',
          formula: 'elektron 0,5110 MeV,  muon 105,7 MeV,  proton 938,3 MeV',
        },
      ],
    },
    {
      heading: 'Energi total, energi kinetik, dan momentum',
      body: [
        'Untuk partikel bebas yang melaju dengan v = βc, energi totalnya naik dengan γ. Energi kinetik adalah kelebihan energi total di atas energi diam, dan momentumnya juga mengandung γ:',
      ],
      formulas: ['E = γ m c²', 'E<sub>k</sub> = E − E<sub>0</sub> = (γ − 1) m c²', 'p = γ m v'],
    },
    {
      heading: 'Hubungan E, p, dan m',
      body: ['Dari tiga rumus di atas dapat dibuktikan hubungan yang tidak memuat v maupun γ lagi:'],
      steps: [
        { text: 'Kuadratkan energi total:', formula: 'E² = γ² m² c⁴' },
        { text: 'Kuadratkan pc, dengan v = βc:', formula: '(pc)² = γ² m² v² c² = γ² m² c⁴ β²' },
        { text: 'Kurangkan. Karena γ² (1 − β²) = 1:', formula: 'E² − (pc)² = γ² m² c⁴ (1 − β²) = (mc²)²' },
      ],
      formulas: ['E² = (pc)² + (mc²)²'],
    },
    {
      heading: 'Segitiga energi',
      body: [
        'Hubungan itu seperti teorema Pythagoras: sisi tegak pc dan mc², sisi miring E (segitiga di layar, dalam satuan mc²). Pada laju rendah pc kecil, segitiganya tipis, dan E hampir sama dengan mc². Pada laju tinggi pc hampir sama dengan E; sebenarnya pc / E = β.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'Elektron pada pengaturan awal, β = 0,9: γ = 1 / √(1 − 0,81) = 2,294 dan E₀ = 0,5110 MeV.', formula: 'E = 2,294 × 0,5110 = 1,172 MeV,  E<sub>k</sub> = (2,294 − 1) × 0,5110 = 0,6613 MeV' },
        { text: 'Rumus klasik untuk laju yang sama memberi energi yang jauh lebih kecil:', formula: '½ m v² = ½ × 0,81 × 0,5110 = 0,2070 MeV,  E<sub>k</sub> / (½ m v²) = 3,1955' },
        { text: 'Momentum:', formula: 'pc = γ β mc² = 2,294 × 0,9 × 0,5110 = 1,055 MeV,  jadi p = 1,055 MeV/c' },
        { text: 'Cek hubungan E, p, dan m:', formula: 'E² = 1,374 MeV²,  (pc)² + (mc²)² = 1,113 + 0,2611 = 1,374 MeV²' },
        { text: 'Muon pada β = 0,99: γ = 7,089 dan E₀ = 105,7 MeV.', formula: 'E = 749,0 MeV,  E<sub>k</sub> = 643,3 MeV,  ½ m v² = 51,78 MeV (E<sub>k</sub> sekitar 12,4 kali nilai klasik)' },
        {
          text: 'Sebaliknya, dari energi ke laju: elektron dengan Ek = 1 MeV punya γ = 1 + 1 / 0,5110 = 2,957, sehingga β = √(1 − 1/γ²) = 0,9411. Pada penggeser, jawabannya terletak di antara β = 0,94 dan 0,95.',
        },
      ],
    },
    {
      heading: 'Batas laju rendah',
      body: ['Untuk β kecil, 1 / √(1 − β²) dapat didekati dengan deret binomial. Hasilnya mengembalikan rumus klasik:'],
      steps: [
        { text: 'Pendekatan untuk β kecil:', formula: 'γ ≈ 1 + β² / 2' },
        { text: 'Maka energi kinetiknya:', formula: 'E<sub>k</sub> = (γ − 1) m c² ≈ (β² / 2) m c² = ½ m v²' },
        { text: 'Jadi ½mv² adalah batas laju rendah dari rumus relativistik, bukan rumus yang salah total. Pada β = 0,1, Ek relativistik hanya 0,76% lebih besar daripada ½mv² (perbandingan 1,0076); pada β = 0,01 selisihnya 0,0075%. Selisih itu kecil tetapi ada: efek relativistik tidak hanya untuk laju mendekati c.' },
      ],
    },
    {
      heading: 'Mengapa c tidak pernah tercapai',
      body: [
        'Energi kinetik (γ − 1)mc² naik tanpa batas bila β mendekati 1, karena γ menuju tak hingga. Energi berhingga berapa pun hanya membawa partikel makin dekat ke c, tidak pernah tepat c; untuk mencapainya dibutuhkan energi tak hingga.',
        'Contoh untuk elektron (dihitung dari rumus): β = 0,99 butuh Ek = 3,111 MeV, β = 0,999 butuh 10,92 MeV, dan β = 0,9999 butuh 35,62 MeV. Setiap tambahan sembilan pada β membutuhkan energi tambahan yang besar, sedangkan lajunya hampir tidak bertambah.',
        'Rumus klasik ½mv² tidak punya batas laju seperti itu; ia hanya baik untuk laju rendah. Pada grafik, kurva biru (klasik) tidak pernah melonjak, sedangkan kurva oranye (relativistik) menuju tak hingga di garis putus-putus β = 1.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Batang di atas memakai satuan mc², sehingga skalanya sama untuk elektron, muon, dan proton: gambar ketiganya pada β yang sama identik, dan yang membedakan hanya angka dalam MeV di kolom angka. Abu-abu adalah E₀ = 1 mc², oranye adalah Ek = (γ − 1) mc², dan gabungan keduanya adalah E = γ mc². Batang biru adalah ½β² mc² (klasik). Panjang batang sebanding dengan energinya dalam satuan mc² (lihat garis skala).',
        'Pada segitiga, skala menyesuaikan diri agar muat, jadi hanya bentuknya yang bermakna; nilai pc, mc², dan E tertulis. Pada grafik, titik menunjukkan β pilihanmu pada kedua kurva.',
        'Hanya energi gerak partikel bebas yang dihitung (tanpa energi potensial). Energi dihitung dalam joule lalu diubah ke MeV dan ditampilkan dengan sekitar empat angka penting. Dua kolom "Cek" harus sama sampai ketelitian yang ditampilkan.',
      ],
    },
  ],
  tryThis: [
    'Pilih elektron dan β = 0,01. Berapa perbandingan Ek ÷ ½mv²? Naikkan β sedikit demi sedikit. Pada β berapa perbandingannya pertama kali melewati 1,1?',
    'Pada β = 0,9, bandingkan elektron dan proton. Mengapa gambar batangnya sama, tetapi angka MeV-nya berbeda?',
    'Cari β sehingga Ek sama dengan E₀ (γ = 2). Nilai tepatnya terletak di antara dua posisi penggeser; di antara posisi mana?',
    'Naikkan β dari 0,9 ke 0,99. Berapa kali E naik? Berapa kali Ek naik? Apa yang terjadi pada kurva biru (klasik)?',
    'Pilih muon dan β = 0,5. Periksa dua kolom "Cek": samakah E² dengan (pc)² + (mc²)²? Pada segitiga, mengapa pc hampir sama dengan E bila β mendekati 1?',
    'Pilih proton dan β = 0,01. Berapa Ek dalam MeV dibandingkan E₀ = 938,3 MeV? Apakah massa proton "bertambah" saat ia bergerak? Apa yang bertambah?',
    'Elektron dengan Ek = 1 MeV melaju dengan β di antara 0,94 dan 0,95. Coba kedua nilai itu dan lihat kolom Ek untuk memeriksanya.',
  ],
};

const manifest: ModuleManifest = {
  id: 'relativity',
  title: 'Relativitas Khusus',
  summary: 'Bandingkan jam cahaya yang diam dan yang bergerak, lihat pesawat yang memendek, dan telusuri energi E = γmc² dari laju rendah sampai mendekati cahaya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
