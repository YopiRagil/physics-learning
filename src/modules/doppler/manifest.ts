import type { LevelConfig, ModuleManifest } from '@/core/types';

// Doppler effect, sound level and beats module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level
// until a physics reviewer has checked the physics and the wording. Speed of sound 343.2 m/s = speedOfSound(20) from
// core/physics/sound.ts; every other number in the lessons comes from core/physics/doppler.ts. Lanjut (beats) is animated; Menengah is a static scene.
// Choice sliders pass their value as a string; the scenes convert it with Number().
const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/moving'),
  sliders: [
    { id: 'frequency', label: 'Frekuensi sumber (f)', kind: 'range', unit: 'Hz', min: 200, max: 1000, step: 20, default: 440 },
    { id: 'sourceSpeed', label: 'Kecepatan sumber (vₛ, + menuju pengamat)', kind: 'range', unit: 'm/s', min: -100, max: 100, step: 10, default: 20 },
    { id: 'observerSpeed', label: 'Kecepatan pengamat (vₒ, + menuju sumber)', kind: 'range', unit: 'm/s', min: -100, max: 100, step: 10, default: 0 },
  ],
  lesson: [
    {
      heading: 'Bunyi yang berubah nada',
      body: [
        'Saat sebuah mobil yang membunyikan klakson lewat di depanmu, nadanya terdengar lebih tinggi ketika mobil mendekat dan lebih rendah ketika menjauh. Klaksonnya sendiri tidak berubah. Gejala ini disebut efek Doppler: frekuensi yang diterima pengamat berbeda dari frekuensi yang dipancarkan sumber karena sumber, pengamat, atau keduanya bergerak.',
        'Di simulasi ini sumber (oranye) dan pengamat (biru) bergerak pada satu garis lurus yang menghubungkan keduanya, dan udaranya diam (tidak ada angin). Kecepatan sumber vₛ bertanda positif bila sumber bergerak menuju pengamat; kecepatan pengamat vₒ bertanda positif bila pengamat bergerak menuju sumber.',
      ],
    },
    {
      heading: 'Laju bunyi ditentukan oleh udara',
      body: [
        'Begitu dipancarkan, bunyi merambat di udara dengan laju v yang hanya bergantung pada udara itu (terutama suhunya), bukan pada gerak sumber. Simulasi memakai udara 20 °C dengan v = 343,2 m/s, dihitung dari rumus pendekatan v = 331,3 √(1 + T / 273,15) m/s yang juga dipakai modul Bunyi; ini nilai buku teks yang dibulatkan.',
        'Panjang gelombang λ adalah jarak antara dua muka gelombang berurutan (misalnya dua rapatan). Untuk sumber diam, λ = v / f. Pada f = 440 Hz, λ = 343,2 / 440 = 0,780 m.',
      ],
      formulas: ['λ = v / f'],
    },
    {
      heading: 'Sumber bergerak: muka gelombang merapat',
      body: [
        'Lingkaran di layar adalah muka gelombang yang dipancarkan sumber satu per satu. Tiap lingkaran berpusat di tempat sumber berada saat lingkaran itu dipancarkan. Selama satu periode T = 1 / f, muka gelombang maju sejauh v T, tetapi sumber juga maju sejauh vₛ T ke arah yang sama. Akibatnya jarak antarmuka gelombang di depan sumber menyusut dan di belakangnya melebar.',
      ],
      steps: [
        { text: 'Di depan sumber (ke arah geraknya):', formula: 'λ<sub>depan</sub> = (v − v<sub>s</sub>) / f' },
        { text: 'Di belakang sumber:', formula: 'λ<sub>belakang</sub> = (v + v<sub>s</sub>) / f' },
        { text: 'Pengamat yang diam menerima muka gelombang yang datang dengan laju v dan berjarak λ<sub>depan</sub>, jadi frekuensinya:', formula: 'f′ = v / λ<sub>depan</sub> = f v / (v − v<sub>s</sub>)' },
        { text: 'Contoh pengaturan awal (f = 440 Hz, vₛ = 20 m/s menuju pengamat):', formula: 'λ<sub>depan</sub> = (343,2 − 20) / 440 = 0,735 m' },
        { text: 'Frekuensi yang diterima:', formula: 'f′ = 440 × 343,2 / (343,2 − 20) = 467,2 Hz' },
        { text: 'Di sisi kiri (belakang sumber) λ = (343,2 + 20) / 440 = 0,825 m. Bila sumber menjauh (vₛ = −20 m/s), peran kedua sisi bertukar dan pengamat menerima 415,8 Hz, lebih rendah dari 440 Hz.' },
      ],
    },
    {
      heading: 'Pengamat bergerak: menjumpai muka gelombang lebih sering',
      body: [
        'Bila sumber diam dan pengamat bergerak, muka gelombang tidak berubah: jaraknya tetap λ = v / f. Tetapi pengamat yang berjalan menuju sumber menjumpai muka gelombang dengan laju relatif v + vₒ, sehingga lebih banyak muka gelombang yang ia jumpai tiap detik.',
      ],
      steps: [
        { text: 'Jumlah muka gelombang yang dijumpai tiap detik:', formula: 'f′ = (v + v<sub>o</sub>) / λ = f (v + v<sub>o</sub>) / v' },
        { text: 'Contoh: sumber diam, pengamat 30 m/s menuju sumber:', formula: 'f′ = 440 × (343,2 + 30) / 343,2 = 478,5 Hz' },
      ],
    },
    {
      heading: 'Rumus gabungan',
      body: [
        'Bila keduanya bergerak, gerak sumber mengubah λ dan gerak pengamat mengubah laju ia menjumpai muka gelombang. Kedua pengaruh digabung menjadi satu rumus. Rumus ini hanya untuk sumber yang lebih lambat dari bunyi.',
      ],
      formulas: ['f′ = f (v + v<sub>o</sub>) / (v − v<sub>s</sub>)'],
      steps: [
        { text: 'Contoh: vₛ = 20 m/s dan vₒ = 30 m/s, keduanya saling mendekat:', formula: 'f′ = 440 × (343,2 + 30) / (343,2 − 20) = 508,1 Hz' },
        { text: 'Bila keduanya menjauh, isi vₛ dan vₒ dengan tanda negatif; f′ lebih kecil dari f.' },
      ],
    },
    {
      heading: 'Sumber dan pengamat tidak setara',
      body: [
        'Orang sering mengira yang penting hanya laju saling mendekat, sehingga sumber 30 m/s sama saja dengan pengamat 30 m/s. Ternyata tidak, karena udara menjadi acuan: gerak sumber mengubah panjang gelombang di udara, sedangkan gerak pengamat tidak.',
      ],
      steps: [
        { text: 'Sumber 30 m/s menuju pengamat yang diam:', formula: 'f′ = 440 × 343,2 / (343,2 − 30) = 482,1 Hz' },
        { text: 'Pengamat 30 m/s menuju sumber yang diam:', formula: 'f′ = 440 × (343,2 + 30) / 343,2 = 478,5 Hz' },
        { text: 'Selisihnya kecil pada laju rendah tetapi membesar bila laju sumber mendekati laju bunyi.' },
      ],
    },
    {
      heading: 'Membaca simulasi dan batasannya',
      body: [
        'Gambar muka gelombang skematis: jarak antarlingkaran tidak berskala dan tidak ikut berubah bila f diubah, tetapi perbandingan jarak di depan dan di belakang sumber sesuai dengan (v − vₛ) / (v + vₛ). Angka λ dan f′ di bawah gambar dan di bawah panggung adalah hasil hitungan sebenarnya.',
        'Simulasi tidak mencakup sumber yang lebih cepat dari bunyi (gelombang kejut), gerak yang tidak searah garis penghubung, angin, dan efek Doppler pada cahaya.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa frekuensi yang diterima pengamat? Apakah frekuensi yang dipancarkan sumber ikut berubah?',
    'Ubah vₛ dari 20 menjadi −20 m/s. Berapa f′ sekarang, dan sisi mana yang muka gelombangnya merapat?',
    'Bandingkan vₛ = 30 m/s (vₒ = 0) dengan vₒ = 30 m/s (vₛ = 0). Mana yang memberi f′ lebih tinggi?',
    'Atur vₛ = 20 m/s dan vₒ = −20 m/s. Berapa f′? Mengapa hasilnya sama dengan f?',
    'Pada f = 1000 Hz dan vₛ = 100 m/s, berapa panjang gelombang di depan sumber?',
    'Atur vₒ = 30 m/s dan vₛ = 0. Apakah lingkaran muka gelombang berubah? Mengapa f′ tetap naik?',
  ],
};

const powerChoice: LevelConfig['sliders'][number] = {
  id: 'power',
  label: 'Daya tiap sumber (P)',
  kind: 'choice',
  options: [
    { value: '0.01', label: '0,01 W' },
    { value: '0.1', label: '0,1 W' },
    { value: '1', label: '1 W' },
    { value: '10', label: '10 W' },
    { value: '100', label: '100 W' },
  ],
  default: '1',
};

const distanceChoice: LevelConfig['sliders'][number] = {
  id: 'distance',
  label: 'Jarak ke pendengar (r)',
  kind: 'choice',
  options: ['1', '2', '5', '10', '20', '50', '100'].map((value) => ({ value, label: `${value} m` })),
  default: '10',
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'distance',
  scene: () => import('./scenes/level'),
  sliders: [
    powerChoice,
    distanceChoice,
    { id: 'count', label: 'Jumlah sumber yang sama (N)', kind: 'range', unit: '', min: 1, max: 10, step: 1, default: 1 },
  ],
  lesson: [
    {
      heading: 'Intensitas bunyi',
      body: [
        'Sumber bunyi memancarkan energi. Daya P (watt) adalah energi yang dipancarkan tiap detik. Intensitas I adalah daya yang menembus tiap meter persegi permukaan yang tegak lurus arah rambat, satuannya W/m².',
        'Simulasi memakai sumber titik yang memancar sama rata ke segala arah, tanpa penyerapan dan tanpa pantulan. Pada jarak r, daya itu tersebar di permukaan bola seluas 4πr².',
      ],
      formulas: ['I = P / (4π r²)'],
      steps: [
        { text: 'Contoh pengaturan awal (P = 1 W, r = 10 m). Luas bola:', formula: '4π × 10² = 1.256,6 m²' },
        { text: 'Intensitasnya:', formula: 'I = 1 / 1.256,6 = 7,96 × 10<sup>−4</sup> W/m²' },
      ],
    },
    {
      heading: 'Hukum kuadrat terbalik',
      body: [
        'Intensitas sebanding dengan 1 / r². Bila jarak dua kali lipat, luas bola menjadi empat kali, jadi intensitasnya tinggal seperempat. Pada r = 20 m, I = 1,99 × 10⁻⁴ W/m², seperempat dari 7,96 × 10⁻⁴ W/m².',
      ],
    },
    {
      heading: 'Taraf intensitas dalam desibel',
      body: [
        'Intensitas bunyi yang bisa didengar membentang sangat lebar, dari sekitar 10⁻¹² W/m² hingga sekitar satu triliun (10¹²) kali lebih besar. Agar mudah dibandingkan, dipakai skala logaritmik: taraf intensitas β dalam desibel (dB).',
        'I₀ = 10⁻¹² W/m² adalah intensitas acuan yang disepakati, kira-kira ambang pendengaran pada frekuensi sekitar 1000 Hz. Desibel bukan satuan mutlak seperti watt: ia menyatakan perbandingan terhadap acuan itu. Setiap kenaikan 10 dB berarti intensitas sepuluh kali.',
      ],
      formulas: ['β = 10 log (I / I<sub>0</sub>)', 'I<sub>0</sub> = 10<sup>−12</sup> W/m²'],
      steps: [
        { text: 'Pengaturan awal:', formula: 'β = 10 log (7,96 × 10<sup>−4</sup> / 10<sup>−12</sup>) = 10 log (7,96 × 10<sup>8</sup>) = 89,0 dB' },
      ],
    },
    {
      heading: 'Jarak dua kali: turun sekitar 6 dB',
      body: [
        'Karena intensitas menjadi seperempat, taraf intensitasnya berubah sebesar 10 log (1/4). Perubahan ini sama untuk jarak berapa pun: setiap kali jarak dilipatduakan, taraf intensitas turun sekitar 6 dB.',
      ],
      steps: [
        { text: 'Perubahan taraf intensitas:', formula: 'Δβ = 10 log (1/4) = −6,02 dB' },
        { text: 'Pada r = 20 m: β = 89,0 − 6,0 = 83,0 dB. Layar juga menampilkan β pada jarak 2r untuk setiap pengaturan.' },
      ],
    },
    {
      heading: 'Beberapa sumber: intensitas dijumlah, bukan desibel',
      body: [
        'N sumber yang sama dan tak koheren (misalnya beberapa mesin yang sama) memberi intensitas total N I. Desibelnya tidak dijumlah: dua sumber 89 dB tidak menghasilkan 178 dB.',
      ],
      formulas: ['β<sub>N</sub> = 10 log (N I / I<sub>0</sub>) = β<sub>1</sub> + 10 log N'],
      steps: [
        { text: 'Dua sumber (intensitas dua kali): 10 log 2 = 3,0 dB, jadi 92,0 dB.' },
        { text: 'Empat sumber: 10 log 4 = 6,0 dB, jadi 95,0 dB.' },
        { text: 'Sepuluh sumber: 10 log 10 = 10,0 dB, jadi 99,0 dB. Hasil yang sama didapat dari satu sumber berdaya 10 W.' },
      ],
    },
    {
      heading: 'Batasan model',
      body: [
        'Model ini mengabaikan penyerapan oleh udara, pantulan dari tanah dan dinding, dan arah pancaran sumber nyata, sehingga angka di lapangan bisa berbeda. Taraf intensitas di sini tidak dibobot menurut kepekaan telinga (dBA tidak dibahas). Jarak pada gambar memakai skala logaritmik agar 1 m sampai 100 m muat di layar.',
      ],
    },
  ],
  tryThis: [
    'Pada P = 1 W, ubah jarak dari 10 m ke 20 m. Berapa dB taraf intensitas turun? Berapa kali intensitasnya turun?',
    'Ubah jarak dari 1 m ke 100 m. Berapa dB penurunannya? Hitung dulu dengan hukum kuadrat terbalik, lalu periksa di layar.',
    'Tambah N dari 1 ke 2. Apakah taraf intensitas menjadi dua kali? Berapa tambahannya dalam dB?',
    'Bandingkan N = 10 sumber berdaya 1 W dengan N = 1 sumber berdaya 10 W pada jarak yang sama. Apa yang kamu temukan?',
    'Cari pengaturan dengan β sekecil mungkin (sekitar 49,0 dB). Berapa intensitasnya dalam W/m²?',
  ],
};

const ratioChoice: LevelConfig['sliders'][number] = {
  id: 'ratio',
  label: 'Rasio amplitudo (a₂ / a₁)',
  kind: 'choice',
  options: ['0.2', '0.4', '0.6', '0.8', '1.0'].map((value) => ({ value, label: value.replace('.', ',') })),
  default: '1.0',
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/beats'),
  sliders: [
    { id: 'f1', label: 'Frekuensi nada 1 (f₁)', kind: 'range', unit: 'Hz', min: 400, max: 500, step: 5, default: 440 },
    { id: 'f2', label: 'Frekuensi nada 2 (f₂)', kind: 'range', unit: 'Hz', min: 400, max: 500, step: 1, default: 444 },
    ratioChoice,
  ],
  lesson: [
    {
      heading: 'Dua nada yang hampir sama',
      body: [
        'Bunyikan dua garpu tala dengan frekuensi sedikit berbeda, misalnya 440 Hz dan 444 Hz. Yang terdengar bukan dua nada terpisah atau dua nada bergantian, melainkan satu nada yang kerasnya naik turun secara teratur: keras, lemah, keras, lemah. Naik turun ini disebut layangan. Ini jelas bila selisih frekuensi kecil (di bawah sekitar 10 Hz); bila lebih besar, telinga mendengarnya kasar, lalu sebagai dua nada.',
        'Di tempat pendengar, kedua gelombang bertumpuk (prinsip superposisi): simpangan totalnya adalah jumlah simpangan kedua nada. Simulasi memakai amplitudo a₁ untuk nada 1 sebagai satuan dan a₂ untuk nada 2, keduanya mulai dari fase nol pada t = 0.',
      ],
      formulas: ['y = a<sub>1</sub> sin (2π f<sub>1</sub> t) + a<sub>2</sub> sin (2π f<sub>2</sub> t)'],
    },
    {
      heading: 'Sefase dan berlawanan fase',
      body: [
        'Pada t = 0 kedua nada sefase: puncak bertemu puncak dan saling menguatkan (kotak A). Bila nada 2 bergetar sedikit lebih cepat (misalnya 444 Hz terhadap 440 Hz), setiap detik ia mendahului nada 1 sebanyak |f₁ − f₂| getaran. Setelah ia unggul setengah getaran, puncak bertemu lembah dan keduanya saling melemahkan (kotak B). Setelah unggul satu getaran penuh, keduanya sefase lagi.',
      ],
      steps: [
        { text: 'Berlawanan fase pertama kali pada:', formula: 't = 1 / (2 |f<sub>1</sub> − f<sub>2</sub>|)' },
        { text: 'Sefase lagi setelah satu periode layangan:', formula: 'T<sub>layangan</sub> = 1 / |f<sub>1</sub> − f<sub>2</sub>|' },
        { text: 'Pengaturan awal (440 Hz dan 444 Hz): berlawanan fase pada t = 1 / 8 = 0,125 s dan sefase lagi pada t = 0,25 s. Jadi ada 4 kali keras tiap detik.' },
      ],
    },
    {
      heading: 'Frekuensi layangan dari identitas trigonometri',
      body: [
        'Untuk amplitudo sama (a₁ = a₂ = a), jumlah dua sinus bisa ditulis ulang dengan identitas sin A + sin B = 2 cos ((A − B)/2) sin ((A + B)/2).',
      ],
      steps: [
        { text: 'Hasilnya:', formula: 'y = 2a cos (π (f<sub>1</sub> − f<sub>2</sub>) t) · sin (2π f<sub>rata</sub> t), dengan f<sub>rata</sub> = (f<sub>1</sub> + f<sub>2</sub>) / 2' },
        { text: 'Faktor sin bergetar cepat dengan frekuensi rata-rata: itulah nada yang terdengar (442 Hz pada pengaturan awal).' },
        { text: 'Faktor 2a cos (…) berubah lambat dan menjadi selubung amplitudo. Kerasnya bunyi bergantung pada besar selubung, bukan tandanya, sehingga keras terjadi dua kali dalam satu periode faktor cos. Hasilnya:', formula: 'f<sub>layangan</sub> = |f<sub>1</sub> − f<sub>2</sub>|' },
      ],
    },
    {
      heading: 'Amplitudo yang tidak sama',
      body: [
        'Bila a₂ berbeda dari a₁, saat sefase amplitudonya a₁ + a₂ dan saat berlawanan fase |a₁ − a₂|. Jumlahnya tidak pernah nol, sehingga naik turunnya kurang jelas. Frekuensi layangannya tetap |f₁ − f₂|.',
      ],
      formulas: ['A<sub>maks</sub> = a<sub>1</sub> + a<sub>2</sub>', 'A<sub>min</sub> = |a<sub>1</sub> − a<sub>2</sub>|'],
      steps: [
        { text: 'Contoh a₂ / a₁ = 0,6: amplitudo naik turun antara 1,6 dan 0,4 kali a₁.' },
        { text: 'Bila f₁ = f₂, kedua nada selalu sefase; amplitudonya tetap a₁ + a₂ dan tidak ada layangan.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Dua kotak atas memperbesar jendela 3 ms di sekitar t = 0 (A) dan di sekitar saat berlawanan fase pertama (B). Garis biru dan oranye adalah masing-masing nada, garis kuning jumlahnya.',
        'Grafik bawah menampilkan jumlah kedua nada selama 1 detik. Ratusan getaran tiap detik terlalu rapat untuk digambar satu per satu, jadi tiap kolom gambar menunjukkan rentang nilai jumlah di dalam potongan waktu kolom itu; yang tampak adalah selubungnya. Garis putus-putus menandai a₁ + a₂ dan |a₁ − a₂|.',
        'Pemain musik memakai layangan untuk menyetel alat musik: dua senar yang hampir sama nadanya berlayangan, dan layangan melambat lalu hilang saat frekuensinya disamakan.',
        'Tekan Mulai untuk menjalankan bunyi itu dalam gerak lambat. Kotak kiri mengikuti garis putih di grafik bawah: nada 1 tampak diam dan nada 2 bergeser terhadapnya. Kotak kanan menggambar tiap nada sebagai panah; bila kedua panah searah bunyinya keras, bila berlawanan bunyinya pelan.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa kali bunyi menjadi keras dalam satu detik? Hitung puncak selubung di grafik bawah dari t = 0 sampai sebelum t = 1 s.',
    'Ubah f₂ menjadi 442 Hz. Berapa periode layangan sekarang?',
    'Atur f₁ = f₂ = 440 Hz. Apa yang terjadi pada selubung? Apa arti ini bagi orang yang menyetel gitar?',
    'Pilih rasio amplitudo 0,6. Berapa amplitudo terbesar dan terkecil? Apakah frekuensi layangan berubah?',
    'Atur f₁ = 450 Hz dan f₂ = 447 Hz. Berapa frekuensi layangan dan frekuensi rata-ratanya?',
    'Pada f₁ = 440 Hz dan f₂ = 444 Hz, kapan kedua nada pertama kali berlawanan fase? Bandingkan dengan kotak B.',
  ],
};

const manifest: ModuleManifest = {
  id: 'doppler',
  title: 'Efek Doppler, Desibel, dan Layangan',
  summary:
    'Frekuensi yang diterima saat sumber atau pengamat bergerak, taraf intensitas bunyi dalam desibel, dan layangan dari dua nada yang berdekatan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
