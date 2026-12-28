import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-granular-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/pour'),
  sliders: [
    choice('topic', 'Percobaan', [['heap', 'Menuang gundukan'], ['tube', 'Pasir lawan air']]),
    choice('grain', 'Gundukan: butiran', [['sand', 'Pasir'], ['rice', 'Beras'], ['marble', 'Kelereng']]),
    range('litres', 'Gundukan: banyaknya', 'liter', 1, 20, 1, 10),
    range('hole', 'Tabung: lubang', 'mm', 4, 12, 1, 8),
    range('height', 'Tabung: tinggi isi', 'cm', 10, 25, 5, 20),
  ],
  lesson: [
    {
      heading: 'Padat atau cair?',
      body: [
        'Pasir bisa dituang seperti air. Tetapi air langsung rata, sedangkan pasir berhenti sebagai gundukan. Sebutir pasir adalah benda padat. Jutaan butir bersama-sama punya sifatnya sendiri.',
      ],
    },
    {
      heading: 'Sudut diam',
      body: [
        'Tekan Mulai dan lihat gundukannya tumbuh. Bila lereng terlalu curam, butir-butir di permukaan longsor. Gundukan menjadi lebih lebar, dan lerengnya kembali ke sudut yang sama.',
        'Sudut itu disebut sudut diam. Gesekan dan bentuk butir menentukannya, bukan banyaknya pasir. Kelereng yang bulat dan licin mudah menggelinding, jadi gundukannya landai.',
      ],
      steps: [
        { text: 'Contoh sudut diam di simulasi ini:', formula: 'kelereng 22°, pasir kering 34°, beras 37°' },
        { text: '1 liter pasir:', formula: 'tinggi 7,6 cm, lebar 22,5 cm' },
        { text: '8 liter pasir, 8 kali lebih banyak:', formula: 'tinggi 15,1 cm, lebar 44,9 cm: hanya 2 kali, dan sudutnya tetap 34°' },
      ],
    },
    {
      heading: 'Jam pasir mengalir ajek',
      body: [
        'Pilih "Pasir lawan air". Air di tabung penuh menyembur cepat, lalu makin pelan saat isinya berkurang. Tekanan di dasarnya turun bersama tinggi air.',
        'Pasir tidak begitu. Alirannya hampir sama dari awal sampai menjelang habis. Butir-butir di dekat lubang hanya jatuh karena beratnya sendiri. Mereka hampir tidak merasakan pasir di atasnya. Karena itu pasir cocok untuk mengukur waktu.',
      ],
      steps: [
        { text: 'Lubang 8 mm, isi 20 cm:', formula: 'pasir 8,1 mL tiap detik, habis dalam 2,1 menit' },
        { text: 'Isi separuhnya, 10 cm:', formula: 'pasir habis dalam 61,8 detik, juga separuhnya' },
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Lereng bukit pasir, tumpukan kerikil, dan timbunan padi mengikuti aturan sudut diam. Pasir yang sedikit basah berbeda: air di sela butir merekatkannya, sehingga istana pasir bisa berdinding tegak.',
      ],
    },
    {
      heading: 'Bahaya',
      body: [
        'Jangan menggali lubang dalam atau terowongan di pasir, dan jangan bermain di atas tumpukan pasir atau biji-bijian. Butiran bisa runtuh tiba-tiba dan menimbun orang dalam beberapa detik.',
      ],
    },
  ],
  tryThis: [
    'Tuang pasir 1 liter, lalu 8 liter. Tingginya menjadi berapa kali? Sudutnya? (Sekitar 2 kali: 7,6 cm menjadi 15,1 cm. Sudutnya tetap 34°.)',
    'Dengan 10 liter, butiran mana yang membentuk gundukan paling lebar? (Kelereng, 57,4 cm.)',
    'Pada "Pasir lawan air" dengan isi 20 cm, cari lubang terkecil yang membuat pasir habis dalam waktu kurang dari 1,5 menit. (9 mm, 89,5 detik.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/silo'),
  sliders: [
    choice('topic', 'Percobaan', [['pressure', 'Tekanan di silo'], ['flow', 'Aliran lewat lubang']]),
    range('height', 'Tinggi isi', 'm', 2, 20, 1, 12),
    range('diameter', 'Tekanan: garis tengah silo', 'm', 3, 8, 1, 4),
    range('friction', 'Tekanan: gesekan dinding (μ)', '', 0.2, 0.6, 0.1, 0.4),
    range('hole', 'Aliran: garis tengah lubang', 'cm', 2, 20, 1, 10),
    range('grain', 'Aliran: garis tengah butir', 'mm', 1, 10, 1, 5),
  ],
  lesson: [
    {
      heading: 'Dinding ikut memikul',
      body: [
        'Pada cairan, tekanan di dasar naik terus bersama kedalaman: p = ρ g h. Pada gandum di silo tidak begitu.',
        'Butiran yang ditekan dari atas juga mendorong ke samping. Dorongan itu menekan dinding, dan gesekan dinding menahan butiran ke atas. Makin dalam, makin banyak berat baru yang dipikul dinding, sampai dasar hampir tidak bertambah beban.',
      ],
    },
    {
      heading: 'Rumus Janssen',
      body: [
        'Tinjau lapisan tipis setebal dz. Beratnya ρ g A dz. Dinding menahannya dengan gaya gesek μ K p dikali luas dinding π D dz. K adalah perbandingan tekanan ke samping dan tekanan ke bawah.',
        'Penyelesaiannya menuju batas p maks. Panjang λ menunjukkan seberapa cepat batas itu didekati.',
      ],
      formulas: ['dp/dz = ρ g − 4 μ K p / D', 'p = p<sub>maks</sub> (1 − e<sup>−h/λ</sup>)', 'λ = D / (4 μ K), p<sub>maks</sub> = ρ g λ'],
      steps: [
        { text: 'D = 4 m, μ = 0,4, K = 0,5:', formula: 'λ = 4 / (4 × 0,4 × 0,5) = 5 m' },
        { text: 'ρ = 800 kg/m³:', formula: 'p<sub>maks</sub> = 800 × 9,81 × 5 = 39,2 kPa' },
        { text: 'Isi 12 m:', formula: 'p = 39,2 × (1 − e<sup>−2,4</sup>) = 35,7 kPa' },
        { text: 'Cairan semassa jenis setinggi 12 m:', formula: '94,1 kPa, jadi dinding memikul 62% berat gandum' },
      ],
    },
    {
      heading: 'Akibatnya',
      body: [
        'Menambah isi dari 12 m menjadi 20 m hanya menaikkan tekanan di dasar dari 35,7 menjadi 38,5 kPa. Sisanya dipikul dinding. Karena itu dinding silo harus kuat menahan tekanan ke samping dan beban ke bawah sekaligus.',
        'Silo yang dua kali lebih lebar punya λ dua kali lebih besar, sehingga dinding lebih sedikit membantu.',
      ],
    },
    {
      heading: 'Aliran lewat lubang',
      body: [
        'Butir di dekat lubang jatuh bebas dari ketinggian yang sebanding dengan lebar lubang. Lajunya sebanding dengan √(g D), dan luas lubangnya sebanding dengan D². Hasilnya, aliran sebanding dengan D pangkat 2,5. Tinggi isi tidak muncul.',
        'Butir tidak bisa lewat tepat di pinggir lubang. Karena itu lubang yang bekerja lebih kecil sekitar k d daripada ukuran sebenarnya. Beverloo dan rekan menyusun rumus ini dari percobaan pada tahun 1961.',
      ],
      formulas: ['W = C ρ √g (D − k d)<sup>2,5</sup>, C ≈ 0,58, k ≈ 1,5'],
      steps: [
        { text: 'Lubang 10 cm, butir 5 mm:', formula: 'W = 0,58 × 800 × √9,81 × (0,1 − 0,0075)<sup>2,5</sup> = 3,78 kg/s' },
        { text: 'Lubang 20 cm:', formula: 'W = 23,6 kg/s, sekitar 6,2 kali' },
      ],
    },
    {
      heading: 'Macet',
      body: [
        'Bila lubang hanya beberapa kali ukuran butir, butir-butir bisa saling mengunci menjadi lengkungan yang kuat, seperti jembatan batu. Aliran berhenti. Aturan praktisnya, rumus Beverloo dipakai bila lubang paling sedikit 6 kali ukuran butir.',
        'Lengkungan seperti ini bisa runtuh mendadak. Orang tidak boleh masuk ke silo atau berdiri di atas biji-bijian: ia bisa tertelan dan tertimbun.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'K dan μ dianggap sama di semua kedalaman, dan gesekan dinding dianggap terpakai penuh. Saat silo dikosongkan, tekanan ke samping bisa melonjak. Perancangan silo memakai standar khusus, bukan rumus sederhana ini.',
      ],
    },
  ],
  tryThis: [
    'Pada "Tekanan di silo" dengan nilai awal, berapa tinggi isi terkecil yang membuat dinding memikul lebih dari separuh berat? (8 m.)',
    'Turunkan gesekan dinding dari 0,4 menjadi 0,2 pada isi 12 m. Tekanan di dasar menjadi berapa? (Dari 35,7 menjadi 54,8 kPa.)',
    'Pada "Aliran lewat lubang", ubah tinggi isi dari 2 m menjadi 20 m. Apakah alirannya berubah? (Tidak, tetap 3,78 kg/s.)',
    'Dengan butir 5 mm, berapa lubang terkecil yang tidak macet menurut aturan 6 kali? (3 cm.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/liquefy'),
  sliders: [
    choice('topic', 'Percobaan', [['quake', 'Gempa dan pasir jenuh'], ['slope', 'Lereng pasir']]),
    range('depth', 'Gempa: kedalaman yang ditinjau', 'm', 1, 15, 1, 5),
    range('cycles', 'Gempa: lamanya guncangan', 'siklus', 5, 40, 5, 20),
    range('limit', 'Gempa: pasir cair setelah (N_L)', 'siklus', 5, 40, 5, 15),
    choice('wet', 'Lereng: keadaan pasir', [['dry', 'Kering'], ['damp', 'Lembap'], ['soaked', 'Jenuh, air mengalir']]),
    range('angle', 'Lereng: kemiringan (β)', '°', 15, 60, 1, 30),
    range('thick', 'Lereng: tebal lapisan (z)', 'm', 0.2, 2, 0.1, 0.5),
  ],
  lesson: [
    {
      heading: 'Tegangan efektif',
      body: [
        'Di dalam tanah jenuh air, berat di atas dipikul bersama oleh butir dan air. Hanya bagian yang dipikul butir yang membuat butir saling menekan dan bergesekan. Bagian itu disebut tegangan efektif, σ′. Terzaghi merumuskannya sebagai tekanan total dikurangi tekanan air.',
        'Pasir tidak punya lem. Kekuatan gesernya hanya berasal dari σ′. Bila σ′ menjadi nol, pasir tidak punya kekuatan sama sekali.',
      ],
      formulas: ['σ′ = σ − u', 'τ = σ′ tan φ'],
      steps: [
        { text: 'Kedalaman 5 m, massa jenis jenuh 2.000 kg/m³:', formula: 'σ = 2.000 × 9,81 × 5 = 98,1 kPa' },
        { text: 'Tekanan air saat tenang:', formula: 'u = 1.000 × 9,81 × 5 = 49 kPa' },
        { text: 'Dengan φ = 34°:', formula: 'σ′ = 49 kPa, τ = 33,1 kPa' },
      ],
    },
    {
      heading: 'Mengapa gempa mencairkan pasir?',
      body: [
        'Pasir yang longgar ingin memadat saat diguncang. Air di sela butir harus keluar dulu, tetapi guncangan terlalu cepat. Beban lalu berpindah dari butir ke air, sehingga tekanan air naik dan σ′ turun.',
        'Setelah cukup banyak siklus, tekanan air sama dengan tekanan total. Butir tidak lagi saling menekan, dan pasir mengalir seperti cairan kental. Ini disebut likuefaksi. Bangunan berat bisa amblas atau miring, sedangkan tangki kosong di dalam tanah bisa terapung naik.',
        'Likuefaksi terjadi antara lain di Niigata, Jepang (1964), dan di Palu, Sulawesi Tengah (2018).',
      ],
    },
    {
      heading: 'Kurva tekanan air',
      body: [
        'Percobaan laboratorium pada pasir bersih menunjukkan kenaikan yang cepat di awal, landai di tengah, dan cepat lagi menjelang cair. Rumus di bawah meringkasnya. N_L adalah banyaknya siklus yang mencairkan pasir. Pasir yang padat dan guncangan yang lemah membuat N_L besar.',
      ],
      formulas: ['r<sub>u</sub> = (2/π) arcsin[(N/N<sub>L</sub>)<sup>1/(2β)</sup>], β = 0,7', 'σ′ = σ′<sub>awal</sub> (1 − r<sub>u</sub>)'],
      steps: [
        { text: 'N = 10 dari N_L = 15 siklus:', formula: 'r<sub>u</sub> = 54%, jadi kekuatan tinggal 46%' },
        { text: 'Pada 5 m:', formula: 'σ′ = 22,6 kPa, τ = 15,3 kPa' },
        { text: 'N = 15:', formula: 'r<sub>u</sub> = 100%, σ′ = 0' },
      ],
    },
    {
      heading: 'Lereng pasir kering',
      body: [
        'Pada lereng yang panjang, berat lapisan menariknya ke bawah sebanding dengan sin β, dan gesekan menahannya sebanding dengan cos β tan φ. Perbandingan penahan dan tarikan disebut angka keamanan F. Lereng longsor bila F kurang dari 1.',
        'Tebal lapisan tidak berpengaruh. Pasir kering karena itu berhenti di β = φ. Itulah sudut diam dari tingkat Dasar.',
      ],
      formulas: ['F = tan φ / tan β'],
      steps: [{ text: 'β = 30°:', formula: 'F = 0,675 / 0,577 = 1,17' }],
    },
    {
      heading: 'Sedikit air menguatkan, banyak air melemahkan',
      body: [
        'Pada pasir lembap, air hanya ada di titik temu antarbutir. Tegangan permukaannya menarik butir saling mendekat dan bekerja seperti rekatan c. Pengaruhnya besar pada lapisan tipis dan kecil pada lapisan tebal. Karena itu istana pasir bisa curam, tetapi tebing pasir yang tinggi tidak.',
        'Bila pasir jenuh dan air mengalir sejajar lereng, tekanan air memikul sekitar separuh berat. Gesekannya tinggal separuh, sedangkan tarikannya tetap. Lereng yang aman saat kemarau bisa longsor setelah hujan lama.',
      ],
      formulas: ['lembap: F = tan φ / tan β + c / (ρ g z sin β cos β)', 'jenuh, air mengalir: F = [(ρ<sub>jenuh</sub> − ρ<sub>air</sub>) / ρ<sub>jenuh</sub>] tan φ / tan β'],
      steps: [
        { text: 'Lembap, β = 45°, z = 0,2 m, c = 1 kPa:', formula: 'F = 0,67 + 0,60 = 1,27' },
        { text: 'Lembap, β = 45°, z = 0,5 m:', formula: 'F = 0,67 + 0,24 = 0,91, longsor' },
        { text: 'Jenuh dengan air mengalir, β = 30°:', formula: 'F = 0,5 × 1,17 = 0,58, longsor' },
      ],
    },
    {
      heading: 'Yang besar naik ke atas',
      body: [
        'Bila campuran butir diguncang, butir besar sering muncul di atas. Ini disebut efek kacang Brasil. Salah satu sebabnya, butir kecil lebih mudah jatuh ke celah di bawah butir besar. Pengaruh lain, seperti arus butiran dan massa jenis, bisa membalikkan hasilnya, jadi simulasi ini tidak menghitungnya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Air dianggap tidak sempat keluar selama gempa, dan semua siklus sama kuat. Gerak rumah dan tangki hanya gambaran. Lereng dianggap sangat panjang dan lapisannya rata. Menilai tanah atau lereng sungguhan memerlukan penyelidikan ahli geoteknik.',
      ],
    },
  ],
  tryThis: [
    'Pada "Gempa dan pasir jenuh", atur N_L 40 siklus dan gempa 20 siklus. Berapa kekuatan yang tersisa? (58%, pasir tidak mencair.)',
    'Ubah kedalaman dari 5 m menjadi 10 m sebelum menekan Mulai. Kekuatan geser τ menjadi berapa kali? (2 kali, dari 33,1 menjadi 66,1 kPa.)',
    'Pada "Lereng pasir" kering, berapa kemiringan terbesar di slider yang tidak longsor? (34°, sama dengan φ.)',
    'Dengan pasir jenuh, berapa kemiringan terbesar yang tidak longsor? (18°.)',
    'Dengan pasir lembap dan β = 45°, berapa tebal lapisan terbesar yang masih bertahan? (0,3 m.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'granular',
  title: 'Fisika Pasir dan Butiran',
  summary: 'Tuang pasir sampai lerengnya berhenti, lihat dinding silo ikut memikul gandum, lalu guncang pasir jenuh air sampai mencair.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
