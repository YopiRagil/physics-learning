import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-convection-cells-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/pot'),
  sliders: [range('bottom', 'Suhu di dasar panci', '°C', 20, 90, 10, 80), range('top', 'Suhu di permukaan', '°C', 20, 90, 10, 60)],
  lesson: [
    {
      heading: 'Sup yang mengaduk dirinya sendiri',
      body: [
        'Perhatikan sup bening di atas kompor. Sebelum mendidih pun, butir nasi dan sayurnya sudah bergerak: naik di satu tempat, bergeser, lalu turun di tempat lain. Tidak ada yang mengaduk.',
        'Tekan Mulai dan ikuti butir nasi putih. Ia terbawa air yang berputar.',
      ],
    },
    {
      heading: 'Mengapa air hangat naik?',
      body: [
        'Air memuai saat dipanaskan. Satu liter air hangat massanya sedikit lebih kecil daripada satu liter air sejuk. Air yang lebih ringan terdorong naik, seperti gabus. Air sejuk yang lebih berat turun menggantikannya.',
        'Di dasar, air yang baru turun dipanaskan lagi dan naik lagi. Gerak berputar yang membawa kalor ini disebut konveksi.',
      ],
      steps: [
        { text: 'Satu liter air 60 °C:', formula: '983,2 g' },
        { text: 'Satu liter air 80 °C:', formula: '971,8 g' },
        { text: 'Selisihnya kecil, tetapi cukup untuk memutar seluruh isi panci:', formula: '983,2 − 971,8 = 11,4 g' },
      ],
    },
    {
      heading: 'Bila yang panas bagian atasnya',
      body: [
        'Balikkan suhunya: dasar 60 °C dan permukaan 80 °C. Air yang ringan sudah berada di atas, dan yang berat sudah di bawah. Tidak ada alasan untuk bertukar tempat. Airnya diam berlapis-lapis.',
        'Kalor tetap bisa turun, tetapi hanya dengan merambat dari air ke air. Cara itu jauh lebih lambat. Karena itu panci dipanaskan dari bawah, bukan dari atas.',
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Pendingin ruangan biasanya dipasang tinggi, supaya udara sejuk turun dan mendorong udara hangat naik. Di danau, air yang dihangatkan Matahari dari atas cenderung tetap di atas.',
        'Jangan bereksperimen dengan air panas sendirian. Air 60 °C saja sudah dapat melukai kulit dalam hitungan detik. Mintalah orang dewasa mendampingi, dan jangan membungkuk di atas panci.',
      ],
    },
  ],
  tryThis: [
    'Samakan kedua suhu di 90 °C. Apakah air yang sangat panas ini berputar? (Tidak. Yang menggerakkan adalah beda suhu, bukan panasnya.)',
    'Atur dasar 30 °C dan permukaan 20 °C, lalu dasar 90 °C dan permukaan 80 °C. Bedanya sama-sama 10 °C. Mana yang selisih massanya lebih besar? (Yang panas: 6,5 g, sedangkan yang sejuk hanya 2,6 g.)',
    'Atur dasar 20 °C dan permukaan 90 °C. Ke mana butir nasinya? (Tetap di dasar. Tidak ada air yang membawanya naik.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/layer'),
  sliders: [
    choice('topic', 'Grafik', [['heat', 'Kalor yang terbawa'], ['onset', 'Ambang bergulung']]),
    choice('fluid', 'Isi lapisan', [['water', 'Air'], ['oil', 'Minyak'], ['gas', 'Udara']]),
    range('depth', 'Tebal lapisan (d)', 'mm', 2, 20, 1, 5),
    range('difference', 'Beda suhu bawah − atas (ΔT)', '°C', 1, 20, 1, 2),
  ],
  lesson: [
    {
      heading: 'Dipanaskan dari bawah, tetapi diam',
      body: [
        'Di tingkat Dasar, air yang lebih hangat di bawah langsung berputar. Pada lapisan yang tipis tidak selalu begitu. Lapisan ini berada di antara dua pelat: yang bawah hangat, yang atas sejuk.',
        'Setiap percobaan dimulai dengan gangguan kecil yang sama. Kadang gangguan itu padam. Kadang ia tumbuh menjadi gulungan yang rapi. Gulungan ini disebut sel konveksi atau sel Bénard.',
      ],
    },
    {
      heading: 'Perlombaan yang menentukan',
      body: [
        'Gumpalan hangat ingin naik. Dua hal melawannya. Kekentalan ν mengerem geraknya. Rambatan kalor κ membuat gumpalan itu mendingin sebelum sempat naik jauh.',
        'Bilangan Rayleigh membandingkan pendorong dan kedua penghambat itu. α adalah koefisien muai volume. Ra tidak bersatuan.',
      ],
      formulas: ['Ra = g α ΔT d³ / (ν κ)', 'bergulung bila Ra > 1.708'],
      steps: [
        { text: 'Air 25 °C: α = 2,57 × 10⁻⁴ per °C, ν = 8,93 × 10⁻⁷ m²/s, κ = 1,46 × 10⁻⁷ m²/s. Tebal 5 mm, beda suhu 2 °C:', formula: 'Ra = 9,81 × 2,57 × 10⁻⁴ × 2 × 0,005³ / (8,93 × 10⁻⁷ × 1,46 × 10⁻⁷) = 4.833' },
        { text: 'Dibanding ambang:', formula: '4.833 / 1.708 = 2,83 kali, jadi bergulung' },
        { text: 'Beda suhu terkecil yang cukup untuk tebal ini:', formula: 'ΔT = 2 °C / 2,83 = 0,71 °C' },
      ],
    },
    {
      heading: 'Tebal paling berpengaruh',
      body: [
        'Tebal muncul dalam pangkat tiga. Lapisan dua kali lebih tebal membuat Ra delapan kali lebih besar.',
        'Angka 1.708 berlaku untuk lapisan yang sangat lebar di antara dua pelat padat yang suhunya terjaga. Bila permukaan atasnya terbuka ke udara, ambangnya lain. Pada lapisan tipis yang terbuka, tegangan permukaan malah sering menjadi penggerak utamanya.',
      ],
    },
    {
      heading: 'Air, minyak, dan udara',
      body: [
        'Minyak silikon contoh di sini sekitar 110 kali lebih kental daripada air. Pada tebal 5 mm ia baru bergulung bila beda suhunya 16,3 °C.',
        'Udara merambatkan kalor dan meredam gerak dengan cepat. Celah udara 5 mm tetap diam pada semua beda suhu di sini. Itulah sebabnya kaca jendela rangkap memakai celah yang sempit: udara yang diam menghambat kalor dengan baik.',
      ],
    },
    {
      heading: 'Lebar gulungan',
      body: [
        'Tepat di ambang, sepasang gulungan yang berlawanan arah lebarnya 2,02 kali tebal lapisan. Jadi satu gulungan hampir sama lebar dan tingginya. Pada lapisan 5 mm, satu gulungan sekitar 5 mm.',
      ],
    },
    {
      heading: 'Kalor yang ikut terbawa',
      body: [
        'Tanpa aliran, kalor hanya merambat (konduksi). Bilangan Nusselt Nu menyatakan berapa kali lebih banyak kalor yang lewat setelah ada gulungan. Di bawah ambang, Nu tepat 1.',
        'Rumus di bawah disusun dari percobaan pada lapisan udara. Tanda + berarti suku itu dianggap nol bila hasilnya negatif. Untuk air dan minyak, anggaplah angkanya perkiraan kasar.',
      ],
      formulas: ['Nu ≈ 1 + 1,44 [1 − 1.708 / Ra]<sup>+</sup> + [(Ra / 5.830)<sup>1/3</sup> − 1]<sup>+</sup>'],
      steps: [
        { text: 'Untuk Ra = 4.833:', formula: 'Nu ≈ 1 + 1,44 × (1 − 0,353) = 1,9' },
        { text: 'Konduksi saja lewat air 5 mm, k = 0,607 W/(m °C):', formula: '0,607 × 2 / 0,005 = 243 W/m²' },
        { text: 'Dengan gulungan:', formula: 'sekitar 469 W/m²' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Jauh di atas ambang, gulungan mulai bergoyang lalu bergolak. Batas Ra = 50.000 di simulasi ini hanya kira-kira, karena letaknya bergantung pada jenis fluida. Goyangan dan laju putaran pada gambar tidak dihitung dari persamaan aliran.',
      ],
    },
  ],
  tryThis: [
    'Pilih minyak dengan tebal 10 mm. Berapa beda suhu terkecil di slider yang membuatnya bergulung? (3 °C. Ambangnya 2,04 °C, jadi 2 °C belum cukup.)',
    'Pilih udara dengan beda suhu 20 °C. Mulai tebal berapa ia bergulung? (10 mm, Ra = 1.917.)',
    'Pilih air, tebal 5 mm, beda suhu 1 °C. Lalu jadikan tebalnya 10 mm. Ra menjadi berapa kali? (8 kali, dari 2.416 menjadi 19.331.)',
    'Pilih grafik Ambang bergulung untuk air. Pada tebal 2 mm, berapa beda suhu ambangnya? (11 °C. Pada 11 °C tepat gulungan belum tumbuh, pada 12 °C sudah.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lorenz'),
  sliders: [
    choice('topic', 'Yang dilihat', [['butterfly', 'Kupu-kupu Lorenz'], ['roll', 'Gulungannya'], ['twins', 'Dua awal hampir sama']]),
    range('r', 'Pemanasan (r = Ra / Ra ambang)', '', 0.5, 35, 0.5, 28),
    choice('start', 'Kupu-kupu dan gulungan: mulai', [['far', 'Hampir diam'], ['near', 'Dekat putaran tetap']]),
    range('digits', 'Dua awal: angka di belakang koma yang diketahui', 'angka', 1, 8, 1, 3),
  ],
  lesson: [
    {
      heading: 'Gulungan yang diringkas menjadi tiga angka',
      body: [
        'Aliran fluida sebenarnya memerlukan angka yang tak terhitung banyaknya. Pada 1963 ahli cuaca Edward Lorenz meringkas satu pasang gulungan menjadi tiga angka saja.',
        'X adalah laju putar gulungan, dan tandanya menunjukkan arah. Y adalah beda suhu antara arus naik dan arus turun. Z menunjukkan seberapa jauh suhu dari bawah ke atas menyimpang dari garis lurus.',
        'r adalah bilangan Rayleigh dibagi nilai ambangnya. σ adalah ν/κ (bilangan Prandtl), dan b berasal dari bentuk gulungan. Kita memakai pilihan Lorenz: σ = 10 dan b = 8/3. Waktunya tidak bersatuan.',
      ],
      formulas: ['dX/dt = σ (Y − X)', 'dY/dt = X (r − Z) − Y', 'dZ/dt = X Y − b Z'],
    },
    {
      heading: 'Putaran yang tetap',
      body: [
        'Bila r kurang dari 1, satu-satunya nasib adalah diam. Di atas 1, ada dua putaran tetap: searah atau berlawanan jarum jam. Keduanya titik kuning pada gambar.',
        'Kedua putaran itu bertahan terhadap gangguan kecil hanya sampai r tertentu.',
      ],
      formulas: ['X = Y = ±√(b (r − 1)), Z = r − 1', 'r<sub>H</sub> = σ (σ + b + 3) / (σ − b − 1)'],
      steps: [
        { text: 'Untuk r = 28:', formula: 'X = ±√(2,667 × 27) = ±8,49 dan Z = 27' },
        { text: 'Batas bertahannya putaran tetap:', formula: 'r<sub>H</sub> = 10 × 15,667 / 6,333 = 24,74' },
      ],
    },
    {
      heading: 'Kupu-kupu',
      body: [
        'Pada r = 28 lintasannya mengitari satu titik kuning beberapa kali, pindah ke titik lain, lalu kembali. Banyaknya putaran di tiap sayap tidak pernah membentuk pola yang berulang. Setiap pindah sayap berarti gulungan berbalik arah.',
        'Gerak ini sepenuhnya ditentukan oleh rumus. Tidak ada unsur acak di dalamnya. Inilah kekacauan (chaos).',
        'Lintasannya tetap berada di dekat bentuk yang sama. Bentuk itu disebut penarik aneh (strange attractor).',
      ],
    },
    {
      heading: 'Peralihan yang licik',
      body: [
        'Di antara r = 24,06 dan r = 24,74 dua nasib sama-sama mungkin. Bila mulai dekat putaran tetap, gulungan tetap tenang. Bila mulai jauh, geraknya kacau selamanya.',
        'Di antara r = 13,93 dan r = 24,06, lintasan tertentu bisa kacau untuk sementara lalu akhirnya tenang. Dari awal hampir diam yang dipakai di sini, kekacauan sementara itu tidak tampak.',
      ],
    },
    {
      heading: 'Beda kecil yang tumbuh',
      body: [
        'Pilih Dua awal hampir sama. Keduanya memakai rumus yang sama, hanya X awalnya berbeda sedikit. Mula-mula keduanya tampak satu. Jaraknya tumbuh secara eksponensial, lalu tiba-tiba keduanya berada di sayap yang berbeda.',
        'Laju tumbuhnya disebut eksponen Lyapunov λ. Untuk r = 28 nilainya 0,9056 tiap satuan waktu. Itu rata-rata jangka panjang. Di tiap bagian lintasan tumbuhnya bisa lebih cepat atau lebih lambat.',
      ],
      formulas: ['jarak(t) ≈ jarak<sub>awal</sub> × e<sup>λt</sup>'],
      steps: [
        { text: 'Waktu supaya jarak menjadi 10 kali:', formula: 't = ln 10 / 0,9056 = 2,54 satuan waktu' },
        { text: 'Tebakan dari beda awal 0,001 sampai jarak 10:', formula: 't = ln(10.000) / 0,9056 = 10,2' },
        { text: 'Hasil hitungan lintasannya:', formula: 'meleset di 12,4' },
      ],
    },
    {
      heading: 'Pelajaran bagi ramalan cuaca',
      body: [
        'Mengukur sepuluh kali lebih teliti tidak membuat ramalan berlaku sepuluh kali lebih lama. Setiap angka tambahan di belakang koma hanya menambah kira-kira waktu yang sama.',
        'Atmosfer juga peka terhadap keadaan awal. Karena itu pusat ramalan cuaca menjalankan banyak ramalan dengan awal yang sedikit berbeda. Bila hasilnya mirip, ramalannya dapat dipercaya. Bila menyebar, peluanglah yang dilaporkan.',
        'Kekacauan tidak berarti segalanya tak teramalkan. Iklim, yaitu rata-rata cuaca jangka panjang, tetap dapat dipelajari, seperti bentuk kupu-kupu yang tetap sama walaupun lintasannya tidak.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Tiga angka hanya cukup menggambarkan aliran bila r sedikit di atas 1. Pada r = 28, lapisan fluida sungguhan tidak bergerak seperti kupu-kupu ini. Ia memunculkan pola lain yang tidak ada dalam model. Lorenz juga memakai pelat licin, yang ambangnya sekitar 658, bukan 1.708.',
        'Nilai model ini ada pada pelajarannya: rumus yang sederhana dan pasti bisa menghasilkan gerak yang tidak dapat diramalkan jauh ke depan. Hitungan komputernya pun terkena: bagian akhir lintasan kacau adalah contoh, bukan satu-satunya jawaban.',
      ],
    },
  ],
  tryThis: [
    'Pilih Kupu-kupu dengan awal hampir diam. Dari slider r, berapa nilai terkecil yang geraknya kacau? (24,5. Pada 24 gulungan akhirnya berputar tetap.)',
    'Pada r = 24,5, ganti awalnya menjadi Dekat putaran tetap. Apa yang terjadi? (Ayunannya mengecil dan gulungan tetap tenang. Pemanasannya sama, nasibnya berbeda.)',
    'Pilih Dua awal pada r = 28. Bandingkan 2 dan 6 angka di belakang koma. (Meleset di 10,1 dan 20,1. Ketelitian 10.000 kali lebih baik hanya memperpanjang ramalan kira-kira dua kali.)',
    'Tetap di Dua awal, turunkan r ke 20. Apakah ramalannya meleset? (Tidak. Kedua lintasan menuju putaran tetap yang sama, jadi beda kecil menghilang.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'convection-cells',
  title: 'Sel Konveksi dan Kekacauan',
  summary: 'Lihat sup yang berputar sendiri, cari kapan lapisan tipis mulai bergulung, lalu ikuti kupu-kupu Lorenz sampai ramalannya meleset.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
