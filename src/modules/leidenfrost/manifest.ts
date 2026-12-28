import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-leidenfrost-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/pan'),
  sliders: [
    choice('topic', 'Percobaan', [['one', 'Satu wajan'], ['two', 'Lomba dua wajan']]),
    range('pan', 'Suhu wajan (A)', '°C', 80, 400, 10, 200),
    range('other', 'Lomba: suhu wajan B', '°C', 80, 400, 10, 150),
    range('volume', 'Volume tetes', 'mm³', 10, 100, 10, 50),
  ],
  lesson: [
    {
      heading: 'Lebih panas, tetapi lebih awet?',
      body: [
        'Teteskan air ke wajan. Kalau wajannya lebih panas, tetesnya pasti lebih cepat habis, bukan? Ternyata tidak selalu.',
        'Pilih "Lomba dua wajan" lalu tekan Mulai. Tetes di wajan 150 °C habis dalam sekitar 1 detik. Tetes di wajan 200 °C bertahan lebih dari 5 menit.',
      ],
      steps: [
        { text: 'Tetes 50 mm³ di wajan 150 °C:', formula: 'habis dalam 1 detik' },
        { text: 'Tetes yang sama di wajan 200 °C:', formula: 'habis dalam 5,3 menit' },
      ],
    },
    {
      heading: 'Empat keadaan',
      body: [
        'Sampai 100 °C, air menyebar dan menguap pelan. Di atas 100 °C, air mulai mendidih. Gelembung uap pecah dan memercik, dan tetes makin cepat habis.',
        'Di sekitar 150 °C tetes habis paling cepat. Setelah itu uap yang terbentuk begitu banyak sehingga tetes sesekali terangkat.',
        'Bila wajan cukup panas, tetes tidak menyentuh wajan lagi. Ia melayang di atas selapis tipis uapnya sendiri dan meluncur ke sana kemari. Inilah efek Leidenfrost, dinamai dari Johann Gottlob Leidenfrost yang menulis tentangnya pada tahun 1756.',
      ],
    },
    {
      heading: 'Mengapa jadi awet?',
      body: [
        'Uap adalah penghantar kalor yang buruk. Lapisan uap di bawah tetes bekerja seperti selimut: kalor dari wajan sulit masuk ke air.',
        'Tetes itu sendiri tidak sepanas wajan. Suhunya tetap di sekitar 100 °C.',
      ],
    },
    {
      heading: 'Berapa suhu mulainya?',
      body: [
        'Untuk air, angka yang sering disebut adalah sekitar 193 °C. Angka itu dipakai di simulasi ini, tetapi bukan angka pasti. Jenis logam, kekasaran permukaan, dan jenis cairan bisa menggesernya.',
        'Setelah melayang, menaikkan suhu lagi membuat tetes lebih cepat habis, tetapi pelan-pelan.',
      ],
      steps: [
        { text: 'Tetes 50 mm³ di wajan 300 °C:', formula: 'habis dalam 2,7 menit' },
        { text: 'Di wajan 400 °C:', formula: 'habis dalam 1,7 menit' },
      ],
    },
    {
      heading: 'Bahaya',
      body: [
        'Efek ini tidak melindungi tangan. Wajan sepanas ini menyebabkan luka bakar berat dalam sekejap, dan percikan air mendidih juga melukai. Jangan pernah menyentuh logam panas, logam cair, atau nitrogen cair.',
        'Jangan memanaskan wajan kosong sendiri untuk mencobanya. Wajan antilengket yang terlalu panas bisa rusak dan mengeluarkan asap berbahaya. Simulasi ini sudah cukup untuk melihatnya.',
      ],
    },
  ],
  tryThis: [
    'Pada "Satu wajan" dengan tetes 50 mm³, suhu berapa yang membuat tetes paling cepat habis? (150 °C, sekitar 1 detik.)',
    'Di suhu berapa pada slider tetes mulai melayang terus? (200 °C.)',
    'Pada lomba, atur A 200 °C dan B 400 °C. Siapa yang bertahan lebih lama? (A, 3 kali lebih lama. Setelah melayang, wajan yang lebih panas kembali mempercepat.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/film'),
  sliders: [
    choice('topic', 'Yang dilihat', [['film', 'Kalor di celah'], ['energy', 'Anggaran energi']]),
    range('plate', 'Suhu logam', '°C', 200, 500, 20, 300),
    choice('layer', 'Celah: isinya', [['steam', 'Uap'], ['water', 'Air (seandainya)']]),
    range('film', 'Celah: tebalnya', 'µm', 50, 200, 10, 100),
    range('volume', 'Energi: volume tetes', 'mm³', 10, 100, 10, 50),
    range('start', 'Energi: suhu awal air', '°C', 20, 100, 20, 20),
  ],
  lesson: [
    {
      heading: 'Selimut setipis rambut',
      body: [
        'Celah uap di bawah tetes hanya sekitar 0,1 mm, setebal rambut. Kalor harus menyeberanginya terutama dengan hantaran (konduksi).',
        'Aliran kalor q sebanding dengan daya hantar k dan beda suhu, dan berbanding terbalik dengan tebal celah e. Bagian bawah tetes bersuhu 100 °C.',
      ],
      formulas: ['q = k ΔT / e'],
      steps: [
        { text: 'Logam 300 °C, celah uap 100 µm, k = 0,034 W/(m K):', formula: 'q = 0,034 × 200 / 0,0001 = 68.000 W/m² = 68 kW/m²' },
        { text: 'Celah dua kali lebih tebal, 200 µm:', formula: 'q = 34 kW/m²' },
      ],
    },
    {
      heading: 'Mengapa uap?',
      body: [
        'Daya hantar air sekitar 0,68 W/(m K), kira-kira 20 kali daya hantar uap. Pilih isi celah "Air (seandainya)" untuk membandingkan.',
        'Pada air yang benar-benar menempel, kalor yang masuk jauh lebih besar lagi karena gelembung ikut mengaduk dan mengangkut kalor. Itu dibahas di tingkat Lanjut.',
      ],
      steps: [{ text: 'Perbandingan pada logam 300 °C:', formula: '0,68 / 0,034 = 20 kali' }],
    },
    {
      heading: 'Seberapa cepat air menyusut?',
      body: [
        'Menguapkan 1 kg air pada 100 °C butuh L = 2,257 juta joule. Kalor q yang masuk tiap meter persegi menguapkan lapisan air dengan laju q dibagi ρL.',
      ],
      formulas: ['laju susut = q / (ρ L)', 't = ρ L h / q'],
      steps: [
        { text: 'q = 68 kW/m², ρ = 958 kg/m³:', formula: '68.000 / (958 × 2.257.000) = 3,1 × 10<sup>−5</sup> m/s = 1,9 mm/menit' },
        { text: 'Air setebal 5 mm habis dalam:', formula: '159 detik, sekitar 2,6 menit' },
      ],
    },
    {
      heading: 'Selaput yang membuat dirinya sendiri',
      body: [
        'Uap terus keluar dari pinggir celah. Selaput tetap ada karena air di atasnya terus menguap dan mengisinya lagi.',
        'Bila celah menipis, kalor yang masuk bertambah, uap yang terbentuk lebih banyak, dan tetes terdorong naik lagi. Karena itu tetes tidak jatuh menyentuh logam.',
      ],
      steps: [{ text: 'Uap baru pada 300 °C dan 100 µm, tiap 1 cm² alas:', formula: '6,5 cm³ setiap detik' }],
    },
    {
      heading: 'Anggaran energi satu tetes',
      body: [
        'Pilih "Anggaran energi". Air harus dihangatkan dulu sampai 100 °C, lalu diuapkan. Menguapkan butuh energi jauh lebih banyak.',
        'Uapnya memakan ruang yang jauh lebih besar daripada airnya. Itulah sebabnya sedikit air yang menguap sudah cukup untuk mengisi celah.',
      ],
      formulas: ['E = m c ΔT + m L'],
      steps: [
        { text: '50 mm³ (0,05 g) dari 20 °C:', formula: 'm c ΔT = 0,00005 × 4.200 × 80 = 16,8 J' },
        { text: 'Menguapkannya:', formula: 'm L = 0,00005 × 2.257.000 = 112,9 J' },
        { text: 'Jumlahnya, 87% untuk menguap:', formula: 'E = 129,7 J' },
        { text: 'Volume uap pada 200 °C (rata-rata selaput):', formula: '108 cm³, sekitar 2.155 kali volume air' },
      ],
    },
    {
      heading: 'Hubungan ukuran dan umur',
      body: [
        'Pada percobaan dengan pelat 350 °C, jari-jari tetes menyusut dengan laju yang hampir tetap. Tetes berjari-jari 3,7 mm habis dalam 176,5 detik. Jadi tetes yang jari-jarinya separuh umurnya juga kira-kira separuh.',
        'Tetes sungguhan juga menerima kalor dari samping, dan celahnya tidak rata. Karena itu umur di tingkat Dasar tidak sama dengan hitungan sederhana "air 5 mm" di sini.',
      ],
    },
    {
      heading: 'Di dunia nyata',
      body: ['Selaput uap bisa merugikan. Saat baja panas dicelupkan ke air, atau saat pipa mesin yang terlalu panas didinginkan air, selaput itu menghambat pendinginan. Insinyur berusaha memecahkannya, misalnya dengan mengaduk atau menyemprot air.'],
    },
  ],
  tryThis: [
    'Pada logam 300 °C, setebal apa celah uap agar air 5 mm bertahan lebih dari 4 menit? (160 µm, 4,2 menit.)',
    'Naikkan logam dari 300 ke 500 °C dengan celah 100 µm. Aliran kalornya naik berapa kali, padahal beda suhunya 2 kali? (Dari 68 ke 174 kW/m², sekitar 2,6 kali, karena uap yang lebih panas juga menghantar lebih baik.)',
    'Pada "Anggaran energi", ubah suhu awal air dari 20 ke 100 °C. Berapa energi yang dihemat untuk 50 mm³? (16,8 J, hanya 13%.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balance'),
  sliders: [
    choice('topic', 'Yang dilihat', [['film', 'Tebal selaput'], ['height', 'Tinggi genangan'], ['curve', 'Kurva didih'], ['teeth', 'Pelat bergerigi']]),
    range('plate', 'Tetes: suhu pelat', '°C', 200, 500, 20, 300),
    range('size', 'Tetes: ukuran (jari-jari bola setara)', 'mm', 0.5, 8, 0.5, 3),
    range('excess', 'Kurva: pelat di atas 100 °C', '°C', 5, 500, 5, 200),
    range('tilt', 'Gerigi: tanjakan', '°', 0, 2, 0.25, 0),
  ],
  lesson: [
    {
      heading: 'Uap yang harus menyelinap keluar',
      body: [
        'Uap terbentuk di seluruh alas tetes dan harus keluar lewat celah sempit. Karena uap punya kekentalan, tekanannya perlu lebih tinggi di tengah daripada di tepi. Tekanan lebih inilah yang menahan berat tetes.',
        'Anggap celah rata dengan tebal e dan alas berjari-jari a. Uap terbentuk dengan laju w = k ΔT/(ρᵤ L e), dan alirannya mengikuti hukum aliran lapisan tipis. Tekanan rata-ratanya harus sama dengan berat dibagi luas alas.',
      ],
      formulas: ['p(r) = 3 μ w (a² − r²) / e³', 'p<sub>rata</sub> = 3 μ w a² / (2 e³) = berat / (π a²)', 'e⁴ = 3 μ k ΔT a² / (2 ρ<sub>u</sub> L p<sub>rata</sub>)'],
      steps: [
        { text: 'Ukuran 5 mm, pelat 300 °C: a = 5,37 mm, p = 54,4 Pa, μ = 1,63 × 10⁻⁵ Pa s, ρᵤ = 0,464 kg/m³:', formula: 'e = 96 µm' },
        { text: 'Ukuran 1 mm: a = 0,31 mm, p = 132 Pa:', formula: 'e = 18 µm' },
      ],
    },
    {
      heading: 'Pangkat seperempat',
      body: [
        'Karena yang muncul adalah e⁴, tebal selaput tidak peka. Beda suhu dari 200 ke 400 °C (dua kali) hanya menebalkan selaput sekitar 40%, sebagian karena uapnya juga berubah sifat.',
        'Umpan baliknya kuat: bila celah menipis separuh, tekanan uapnya naik 16 kali, karena uap yang terbentuk juga dua kali lebih banyak. Tetes langsung terdorong naik lagi.',
      ],
      steps: [{ text: 'Ukuran 5 mm, pelat 300 lalu 500 °C:', formula: 'e = 96 µm lalu 134 µm' }],
    },
    {
      heading: 'Mengapa tinggi genangan terbatas',
      body: [
        'Tegangan permukaan σ ingin membuat tetes bulat, berat ingin meratakannya. Keduanya seimbang pada panjang kapiler ℓ. Tetes yang jauh lebih kecil dari ℓ hampir bulat, yang jauh lebih besar menjadi genangan setebal sekitar 2ℓ.',
        'Untuk genangan lebar yang tidak membasahi alasnya: gaya hidrostatik pada tepinya, ½ ρ g h² tiap meter, ditahan 2σ. Hasilnya h = 2ℓ. Genangan bundar yang terbatas sedikit lebih tinggi karena tepinya juga melengkung.',
      ],
      formulas: ['ℓ = √(σ / ρ g)', '½ ρ g h² = 2 σ → h = 2 ℓ'],
      steps: [
        { text: 'Air 100 °C, σ = 0,0589 N/m, ρ = 958 kg/m³:', formula: 'ℓ = 2,50 mm, 2 ℓ = 5,0 mm' },
        { text: 'Ukuran 1 / 3 / 8 mm:', formula: 'tinggi 1,8 / 4,0 / 5,3 mm' },
      ],
    },
    {
      heading: 'Terlalu lebar',
      body: ['Pada genangan yang lebar, uap terkumpul di bawah tengahnya. Bila jari-jarinya melewati sekitar 4ℓ, yaitu 10 mm, uap itu menembus ke atas seperti cerobong. Genangan bisa berlubang lalu terbelah.'],
    },
    {
      heading: 'Kurva didih',
      body: [
        'Sekarang bayangkan pelat di dasar panci berisi banyak air. Sumbu datar adalah kelebihan suhu pelat di atas 100 °C. Kurva ini pertama kali diukur lengkap oleh Shiro Nukiyama pada tahun 1934.',
        'Mula-mula kalor naik tajam karena gelembung mengangkutnya. Pada puncak, uap begitu banyak sehingga air sulit kembali ke pelat. Setelah itu kalor turun meskipun pelat makin panas. Lembahnya adalah titik Leidenfrost: selaput uap menutup semuanya. Sesudah itu kalor naik lagi perlahan.',
      ],
      formulas: ['didih gelembung: q ∝ ΔT³ (Rohsenow)', 'q<sub>maks</sub> = 0,131 L √ρ<sub>u</sub> (σ g Δρ)<sup>1/4</sup> (Zuber)'],
      steps: [
        { text: 'Puncak untuk air pada 1 atm:', formula: 'q<sub>maks</sub> = 1,11 MW/m²' },
        { text: 'Pelat 110 °C:', formula: '137 kW/m²' },
        { text: 'Pelat 220 °C, di lembah contoh:', formula: '28 kW/m², 40 kali di bawah puncak' },
      ],
    },
    {
      heading: 'Mengapa puncak itu berbahaya',
      body: [
        'Pemanas listrik dan bahan bakar reaktor memberi daya yang tetap, bukan suhu yang tetap. Bila dayanya sedikit melewati puncak, satu-satunya keadaan yang masih bisa membuang kalor sebanyak itu ada jauh di kanan, pada didih selaput.',
        'Menurut rumus di sini, pelat harus sekitar 1.700 °C lebih panas daripada air. Banyak logam sudah meleleh sebelum itu. Karena itu ketel dan reaktor dirancang bekerja jauh di bawah puncak.',
      ],
    },
    {
      heading: 'Tetes yang berjalan sendiri',
      body: [
        'Pada pelat bergerigi miring, uap di bawah tetes terutama mengalir menuruni lereng gigi yang landai. Karena kental, uap itu menyeret tetes ke arah yang sama, bahkan bisa naik tanjakan kecil.',
        'Percobaan Linke dan rekan (2006) memberi dorongan sekitar 0,20 m/s² dan laju akhir beberapa cm/s. Simulasi memakai 5 cm/s, dengan hambatan yang sebanding dengan laju.',
      ],
      formulas: ['dv/dt = a₀ − g sin θ − v/τ,&nbsp; τ = 0,05 / 0,20 = 0,25 detik'],
      steps: [
        { text: 'Pelat datar, 1,5 detik:', formula: 'jarak 63 mm' },
        { text: 'Tanjakan terbesar:', formula: 'sin θ = 0,20 / 9,81 → θ = 1,17°' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Alas tetes sungguhan melengkung: ada kantong uap di tengah dan celah sempit di dekat tepi. Untuk tetes besar, model celah rata hanya memberi perkiraan. Radiasi juga tidak dihitung; pada 300 °C paling banyak 5 kW/m².',
        'Hitungan umur di tingkat Dasar memakai selaput ini ditambah kalor dari samping, lalu dikalikan 1,675 agar cocok dengan satu pengukuran. Setelah itu hasilnya mengikuti data lain sampai jari-jari 0,9 mm dengan selisih paling besar 12%.',
      ],
    },
  ],
  tryThis: [
    'Pada "Tebal selaput" dengan pelat 300 °C, ukuran berapa yang pertama kali memberi selaput lebih tebal dari 100 µm? (5,5 mm.)',
    'Pada "Tinggi genangan", ukuran berapa yang pertama kali terlalu lebar? (7 mm: jari-jarinya sudah lewat 10 mm.)',
    'Pada "Kurva didih", bandingkan 10 °C dan 200 °C di atas titik didih. Mana yang mengalirkan kalor lebih banyak? (10 °C: 137 lawan 44 kW/m².)',
    'Pada "Pelat bergerigi", tanjakan mana yang pertama kali membuat tetes turun ke kiri? (1,25°.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'leidenfrost',
  title: 'Efek Leidenfrost: Tetes Air yang Melayang',
  summary: 'Lihat tetes air bertahan lebih lama di wajan yang lebih panas, hitung kalor yang menembus selaput uapnya, lalu telusuri kurva didih.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
