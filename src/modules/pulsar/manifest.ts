import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-pulsar-design.md. Numbers in the lessons match the screen.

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
  options: options.map(([value, name]) => ({ value, label: name })),
  default: options[0][0],
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lighthouse'),
  sliders: [
    choice('topic', 'Percobaan', [['beam', 'Mercusuar'], ['collapse', 'Bola yang mengecil']]),
    range('tilt', 'Miring berkas dari sumbu putar (mercusuar)', '°', 0, 90, 5, 40),
    range('earth', 'Arah Bumi dari sumbu putar (mercusuar)', '°', 0, 90, 5, 40),
    range('period', 'Lama satu putaran (mercusuar)', 's', 0.8, 4, 0.4, 2),
    range('size', 'Ukuran akhir (bola)', '%', 30, 100, 10, 60),
  ],
  lesson: [
    {
      heading: 'Denyut yang sangat teratur',
      body: [
        'Pada tahun 1967, Jocelyn Bell menemukan sinyal radio aneh dari langit. Sinyal itu berdenyut setiap 1,34 detik, teratur sekali seperti jam.',
        'Sumbernya ternyata bintang yang sangat kecil dan berputar cepat. Bintang seperti ini disebut pulsar.',
      ],
    },
    {
      heading: 'Seperti mercusuar',
      body: [
        'Lampu mercusuar menyala terus, tetapi dari kapal tampak berkedip karena lampunya berputar. Pulsar juga begitu. Berkas radionya keluar dari dua kutub magnet, dan kutub magnet itu miring terhadap sumbu putarnya.',
        'Setiap kali berkas menyapu Bumi, teleskop radio menangkap satu denyut. Tekan Mulai dan cocokkan arah berkas dengan grafiknya.',
      ],
      steps: [
        { text: 'Satu putaran 2 s, satu berkas mengenai Bumi:', formula: '1 denyut tiap 2 s' },
        { text: 'Berkas tegak lurus sumbu, Bumi juga di arah itu:', formula: '2 denyut tiap putaran' },
      ],
    },
    {
      heading: 'Tidak semua pulsar terlihat',
      body: [
        'Bila arah Bumi terlalu jauh dari jalur berkas, kita tidak melihat apa-apa. Jadi banyak pulsar yang ada di langit, tetapi berkasnya tidak pernah mengenai Bumi.',
        'Bila berkas searah dengan sumbu putar, arahnya tidak berubah. Cahayanya tetap, tanpa denyut.',
      ],
    },
    {
      heading: 'Mengapa berputar begitu cepat?',
      body: [
        'Pilih Bola yang mengecil. Penari es berputar lebih cepat saat merapatkan tangan. Bola yang mengecil juga begitu: bila ukurannya menjadi setengah, putarannya menjadi empat kali lebih cepat.',
        'Bintang neutron lahir ketika inti bintang besar runtuh menjadi bola selebar kota. Ukurannya mengecil ratusan kali, jadi putarannya menjadi puluhan ribu kali lebih cepat.',
      ],
      steps: [
        { text: 'Ukuran menjadi 60%:', formula: '1 / (0,6 × 0,6) = 2,8 kali lebih cepat' },
        { text: 'Ukuran menjadi 50%:', formula: '1 / (0,5 × 0,5) = 4 kali lebih cepat' },
      ],
    },
    {
      heading: 'Apa itu bintang neutron?',
      body: [
        'Bintang neutron adalah sisa bintang besar yang meledak sebagai supernova. Massanya lebih besar daripada Matahari, tetapi garis tengahnya hanya sekitar 24 km. Isinya kebanyakan neutron yang berdesakan.',
      ],
    },
  ],
  tryThis: [
    'Atur miring berkas dan arah Bumi supaya terlihat dua denyut tiap putaran. (Keduanya 90°.)',
    'Dengan miring berkas 40°, geser arah Bumi. Mulai berapa derajat denyutnya hilang? (Di bawah 30° dan di atas 50°.)',
    'Pada Bola yang mengecil, cari ukuran akhir yang membuat putarannya 4 kali lebih cepat. (50%.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/compact'),
  sliders: [
    choice('topic', 'Yang dihitung', [['collapse', 'Runtuhnya inti'], ['gravity', 'Jatuh 1 meter'], ['limit', 'Batas putaran']]),
    range('radius', 'Jari-jari bintang neutron', 'km', 10, 14, 0.5, 12),
    range('mass', 'Massa bintang neutron (jatuh, batas)', 'M☉', 1, 2, 0.1, 1.4),
    range('start', 'Satu putaran sebelum runtuh (runtuh)', 'menit', 5, 120, 5, 60),
    choice('body', 'Benda (batas)', [['neutron', 'Bintang neutron'], ['dwarf', 'Katai putih'], ['earth', 'Bumi']]),
    range('rate', 'Laju putar terhadap batas (batas)', '%', 10, 140, 5, 60),
  ],
  lesson: [
    {
      heading: 'Momentum sudut saat runtuh',
      body: [
        'Tanpa gaya putar dari luar, momentum sudut L = Iω tetap. Untuk bola, momen inersia I sebanding dengan MR². Bila massanya tetap dan jari-jarinya mengecil, ω harus membesar.',
      ],
      formulas: ['R₁² / P₁ = R₂² / P₂', 'P₂ = P₁ (R₂/R₁)²'],
      steps: [
        { text: 'Inti 3.000 km, sekali putar 60 menit, runtuh menjadi 12 km:', formula: 'P₂ = 3.600 s × (12/3.000)² = 0,0576 s' },
        { text: 'Laju putarnya menjadi:', formula: '(3.000/12)² = 62.500 kali semula' },
      ],
    },
    {
      heading: 'Sepadat inti atom',
      body: [
        'Massa jenis bintang neutron didapat dari massa dibagi volume. Hasilnya sebanding dengan massa jenis inti atom, sekitar 3 × 10¹⁷ kg/m³.',
      ],
      formulas: ['ρ = M / (⁴⁄₃ π R³)'],
      steps: [
        { text: 'M = 1,4 M☉ = 2,78 × 10³⁰ kg, R = 12 km:', formula: 'ρ = 3,85 × 10¹⁷ kg/m³' },
        { text: 'Satu sentimeter kubik, sebesar dadu kecil:', formula: '3,85 × 10¹¹ kg = 385 juta ton' },
      ],
    },
    {
      heading: 'Gravitasi di permukaan',
      body: [
        'Massa yang besar dan jari-jari yang kecil membuat gravitasinya luar biasa. Bola yang dilepas dari tinggi 1 m sampai di permukaan dalam waktu sekitar sejuta kali lebih singkat dari satu detik.',
      ],
      formulas: ['g = GM / R²', 't = √(2h/g)', 'v = √(2gh)'],
      steps: [
        { text: 'M = 1,4 M☉ dan R = 12 km:', formula: 'g = 1,29 × 10¹² m/s²' },
        { text: 'Jatuh 1 m:', formula: 't = 1,25 µs, v = 1.606 km/s' },
        { text: 'Di Bumi, jatuh 1 m:', formula: 't = 0,45 s' },
      ],
    },
    {
      heading: 'Putaran tercepat',
      body: [
        'Batu di khatulistiwa bergerak melingkar dan memerlukan gaya ke pusat sebesar mω²R. Gaya itu disediakan oleh gravitasi. Bila putarannya terlalu cepat, gravitasi tidak cukup dan batu terlepas.',
        'Batas ini bergantung pada massa jenis: makin padat bendanya, makin cepat ia boleh berputar.',
      ],
      formulas: ['4π²R/P² = GM/R²', 'P<sub>min</sub> = 2π √(R³/GM) = √(3π/Gρ)'],
      steps: [
        { text: 'Bumi:', formula: 'P<sub>min</sub> = 84,3 menit' },
        { text: 'Katai putih (Sirius B):', formula: 'P<sub>min</sub> = 7,63 s' },
        { text: 'Bintang neutron 1,4 M☉ dan 12 km:', formula: 'P<sub>min</sub> = 606 µs' },
      ],
    },
    {
      heading: 'Mengapa pulsar pasti bintang neutron',
      body: [
        'Pulsar Kepiting berputar sekali dalam 33,4 ms. Katai putih akan tercerai jauh sebelum secepat itu. Hanya benda sepadat bintang neutron yang sanggup.',
        'Pulsar tercepat yang diketahui, PSR J1748−2446ad, berputar 716 kali tiap detik. Periodenya 1,4 ms, masih di atas batas tadi.',
      ],
    },
    {
      heading: 'Petunjuk dari cahaya',
      body: [
        'Ada petunjuk lain bahwa sumbernya kecil. Bila sebuah benda menyala sekejap, cahaya dari sisi jauhnya tiba lebih lambat daripada cahaya dari sisi dekatnya. Jadi denyut yang lamanya Δt berasal dari daerah yang tidak lebih besar daripada kira-kira cΔt.',
      ],
      formulas: ['ukuran sumber ≲ c Δt'],
      steps: [
        { text: 'Denyut selama 1 ms:', formula: 'c × 0,001 s ≈ 300 km' },
        { text: 'Cahaya melintasi bintang bergaris tengah 24 km:', formula: '24.000 / (3 × 10⁸) = 80 µs' },
      ],
    },
  ],
  tryThis: [
    'Pada Runtuhnya inti dengan jari-jari 12 km, cari putaran awal yang memberi periode mirip Pulsar Kepiting, 33,4 ms. (35 menit, hasilnya 33,6 ms.)',
    'Pada Jatuh 1 meter dengan massa 1,4 M☉, cari jari-jari terbesar yang membuat g di atas 1,5 × 10¹² m/s². (11 km.)',
    'Pada Batas putaran, berapa persen batas yang memberi periode sekitar 1,4 ms? (45%, hasilnya 1,35 ms.)',
    'Ganti bendanya menjadi katai putih pada 100%. Bisakah ia menjadi Pulsar Kepiting? (Tidak, paling cepat 7,63 s.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/braking'),
  sliders: [
    choice('topic', 'Yang diamati', [['brake', 'Pengereman magnet'], ['delay', 'Gelombang terlambat']]),
    choice('source', 'Pulsar (pengereman)', [['crab', 'Kepiting'], ['vela', 'Vela'], ['first', 'B1919+21']]),
    range('ahead', 'Waktu dari kini (pengereman)', 'τ', 0, 8, 0.5, 1),
    range('dm', 'DM (terlambat)', 'pc/cm³', 10, 100, 1, 57),
    range('electrons', 'Kerapatan elektron (terlambat)', 'per cm³', 0.01, 0.05, 0.01, 0.03),
  ],
  lesson: [
    {
      heading: 'Jam yang perlahan melambat',
      body: [
        'Pulsar kehilangan energi putar, jadi periodenya P bertambah sedikit demi sedikit. Pertambahan periode tiap detik ditulis Ṗ dan tidak punya satuan. Untuk Pulsar Kepiting, P = 33,4 ms dan Ṗ = 4,21 × 10⁻¹³.',
      ],
      formulas: ['E = ½ I ω²', 'daya yang hilang = 4π² I Ṗ / P³'],
      steps: [
        { text: 'Kepiting dengan I = 10³⁸ kg m²:', formula: '4,5 × 10³¹ W' },
        { text: 'Dibanding daya Matahari, 3,8 × 10²⁶ W:', formula: 'sekitar 120.000 kali' },
        { text: 'Pertambahan periode dalam satu tahun:', formula: '4,21 × 10⁻¹³ × 3,16 × 10⁷ s = 13,3 µs' },
      ],
    },
    {
      heading: 'Magnet berputar memancarkan energi',
      body: [
        'Medan magnetnya miring terhadap sumbu putar. Magnet yang berputar di ruang hampa memancarkan gelombang elektromagnetik berfrekuensi sama dengan putarannya. Dayanya sebanding dengan B²ω⁴.',
        'Bila daya ini disamakan dengan energi putar yang hilang, hasil kali PṖ sebanding dengan B². Jadi medan magnet bisa ditaksir hanya dari pengukuran waktu.',
      ],
      formulas: ['B = √(3μ₀c³ I P Ṗ / (32π³R⁶))', 'B ≈ 3,2 × 10¹⁵ √(P Ṗ) T (I = 10³⁸ kg m², R = 10 km)'],
      steps: [
        { text: 'Kepiting:', formula: '3,2 × 10¹⁵ × √(0,0334 × 4,21 × 10⁻¹³) = 3,8 × 10⁸ T' },
      ],
    },
    {
      heading: 'Umur ciri',
      body: [
        'Bila B tetap, PṖ juga tetap, sehingga P² bertambah merata terhadap waktu. Bila periode saat lahir jauh lebih pendek daripada sekarang, umurnya kira-kira P/(2Ṗ). Nilai ini disebut umur ciri, τ.',
        'Ledakan yang melahirkan Pulsar Kepiting dicatat pada tahun 1054, jadi umur sebenarnya sekitar 970 tahun. Umur cirinya lebih besar. Artinya periode saat lahir tidak bisa diabaikan.',
      ],
      formulas: ['P(t)² = P₀² + 2PṖ t', 'τ = P / (2Ṗ)'],
      steps: [
        { text: 'Kepiting:', formula: '0,0334 / (2 × 4,21 × 10⁻¹³) = 3,97 × 10¹⁰ s ≈ 1.260 tahun' },
        { text: 'Periode saat lahir menurut model ini:', formula: '33,4 ms × √(1 − 972/1.257) ≈ 16 ms' },
        { text: 'Vela:', formula: '0,0893 / (2 × 1,25 × 10⁻¹³) ≈ 11.300 tahun' },
      ],
    },
    {
      heading: 'Gelombang yang terlambat',
      body: [
        'Ruang di antara bintang berisi sedikit elektron bebas. Elektron itu membuat gelombang radio merambat sedikit lebih lambat daripada cahaya di ruang hampa, dan frekuensi rendah lebih terhambat. Denyut yang berangkat bersama tiba dengan waktu berbeda.',
        'Besar keterlambatan sebanding dengan banyaknya elektron di sepanjang jalan, yang disebut ukuran dispersi, DM.',
      ],
      formulas: ['DM = n L', 'Δt = 4.149 s × DM × (1/f₁² − 1/f₂²), f dalam MHz, DM dalam pc/cm³'],
      steps: [
        { text: 'DM = 57 pc/cm³, 400 MHz terhadap 1.400 MHz:', formula: '4.149 × 57 × (1/400² − 1/1.400²) = 1,36 s' },
        { text: '700 MHz terhadap 1.400 MHz:', formula: '0,36 s' },
      ],
    },
    {
      heading: 'Mengukur jarak dengan elektron',
      body: [
        'DM didapat langsung dari keterlambatan. Bila kerapatan elektron rata-rata n diketahui, jaraknya L = DM/n. Satu parsek (pc) sama dengan 3,26 tahun cahaya.',
        'DM Pulsar Kepiting sekitar 57 pc/cm³ dan jaraknya sekitar 2.000 pc. Kerapatan rata-ratanya jadi sekitar 0,03 elektron tiap cm³. Sebaran elektron tidak merata, jadi jarak dari cara ini bisa meleset banyak.',
      ],
      steps: [
        { text: 'DM = 57 pc/cm³ dan n = 0,03 per cm³:', formula: 'L = 57/0,03 = 1.900 pc ≈ 6.200 tahun cahaya' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Di sekitar pulsar ada plasma, bukan ruang hampa, dan medan magnetnya mungkin berubah. Pengereman sungguhan karena itu tidak tepat mengikuti rumus ini. Anggap B dan τ sebagai taksiran.',
      ],
    },
  ],
  tryThis: [
    'Pada Pengereman magnet, setelah berapa τ periodenya menjadi dua kali semula? (3 τ, karena P² tumbuh merata.)',
    'Bandingkan daya Kepiting pada 0 τ dan 3 τ. Berapa kali turunnya? (16 kali, dari 4,5 × 10³¹ W menjadi 2,8 × 10³⁰ W.)',
    'Bandingkan umur ciri Kepiting, Vela, dan B1919+21. Mana yang paling tua? (B1919+21, sekitar 15,7 juta tahun.)',
    'Pada Gelombang terlambat, cari DM yang membuat 400 MHz terlambat 1 s. (42 pc/cm³.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'pulsar',
  title: 'Bintang Neutron dan Pulsar',
  summary: 'Arahkan berkas mercusuar di langit ke Bumi, runtuhkan inti bintang sampai berputar cepat, lalu taksir umur, medan magnet, dan jarak pulsar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
