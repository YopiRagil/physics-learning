// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false until a physics reviewer has approved it.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, text]) => ({ value, label: text })), default: options[0][0] });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/feel'),
  sliders: [
    choice('act', 'Yang dilakukan', [['tilt', 'Dimiringkan'], ['push', 'Didorong'], ['fall', 'Dijatuhkan']]),
    range('angle', 'Dimiringkan: sudut (plus ke kiri)', '°', -90, 90, 10, 60),
    range('peak', 'Didorong: percepatan terbesar', 'm/s²', 2, 8, 1, 4),
    range('drop', 'Dijatuhkan: tinggi di atas bantal', 'm', 0.5, 1.5, 0.25, 1),
  ],
  lesson: [
    {
      heading: 'Bagaimana ponsel tahu ia dimiringkan?',
      body: [
        'Di dalam ponsel ada sensor yang sangat kecil. Isinya benda bermassa yang ditahan pegas. Di gambar, sensor itu diperbesar: bola kuning dengan empat pegas.',
        'Saat ponsel tegak, berat bola menariknya ke sisi bawah ponsel. Saat ponsel dimiringkan, bola tetap ditarik ke bawah, tetapi "bawah" sekarang mengarah ke sisi ponsel yang lain. Dari letak bola, ponsel tahu arah bawah.',
        'Di sini gambar pada layar diputar bila miringnya lebih dari 45°. Ponsel sungguhan memakai aturan yang sedikit berbeda supaya gambarnya tidak bolak-balik di dekat batas.',
      ],
    },
    {
      heading: 'Didorong: massa tertinggal',
      body: [
        'Pilih "Didorong". Saat ponsel mulai bergerak ke kanan, bola belum ikut. Pegas harus menariknya dulu, jadi bola tertinggal ke kiri. Saat ponsel direm, bola masih ingin terus melaju dan bergeser ke kanan.',
        'Ini sifat lembam, sama seperti badanmu yang terdorong saat bus berangkat atau mengerem. Bila lajunya tetap, bola tidak bergeser ke samping sama sekali. Yang dirasakan sensor adalah perubahan gerak, bukan laju.',
      ],
    },
    {
      heading: 'Diam terbaca 1 g, jatuh terbaca 0',
      body: [
        'Ukuran bacaan sensor adalah seberapa kuat pegas harus menahan bola. Saat ponsel diam, pegas menahan seluruh berat bola. Bacaannya disebut 1 g.',
        'Saat jatuh bebas, bola dan ponsel jatuh bersama-sama. Pegas tidak perlu menahan apa pun, jadi bacaannya 0. Saat mendarat, bantal mengerem ponsel dan pegas ditekan jauh lebih kuat.',
        'Beberapa alat memakai bacaan yang mendekati 0 ini sebagai tanda sedang jatuh.',
      ],
      formulas: ['bacaan saat mendarat = (1 + tinggi jatuh / jarak pengereman) g'],
      steps: [
        { text: 'Jatuh 1 m, lalu direm bantal sejauh 0,5 m:', formula: '1 + 1 / 0,5 = <b>3 g</b>' },
        { text: 'Lamanya jatuh:', formula: '√(2 × 1 / 9,81) = 0,45 detik' },
      ],
    },
    {
      heading: 'Jangan mencobanya dengan ponsel sungguhan',
      body: ['Jangan menjatuhkan, melempar, atau mengayunkan ponsel. Layar dan baterainya bisa rusak, dan baterai yang rusak bisa terbakar. Cukup pakai simulasi ini.'],
    },
  ],
  tryThis: [
    'Miringkan ponsel sedikit demi sedikit ke kiri. Mulai sudut berapa di slider gambar pada layar diputar? (50°. Pada 40° gambarnya belum diputar.)',
    'Miringkan sampai 90°. Ke sisi mana sekarang bacaan 1 g itu, atas atau kanan? (Ke sisi kanan ponsel, sebab sisi kanannya sekarang menghadap ke langit. Bacaan ke sisi atas menjadi 0.)',
    'Dorong dengan 8 m/s², tekan Mulai, dan perhatikan garis biru. Mengapa garisnya naik lalu turun ke bawah nol? (Mula-mula ponsel dipercepat ke kanan, lalu direm.)',
    'Berapa tinggi jatuh yang memberi bacaan 4 g saat mendarat? (1,5 m.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spring'),
  sliders: [
    choice('topic', 'Yang diamati', [['spring', 'Massa dan pegas'], ['angle', 'Sudut dari dua sumbu'], ['twin', 'Sensor yang tertipu']]),
    range('acceleration', 'Pegas: percepatan terbesar', 'm/s²', 0, 20, 1, 10),
    range('mass', 'Pegas: massa', 'µg', 2, 10, 1, 8),
    range('stiffness', 'Pegas: konstanta pegas', 'N/m', 0.1, 0.5, 0.1, 0.1),
    range('angle', 'Sudut: miring ponsel (plus ke kiri)', '°', -90, 90, 5, 40),
    range('speedup', 'Tertipu: percepatan mobil atas', 'm/s²', 0, 5, 1, 4),
  ],
  lesson: [
    {
      heading: 'Simpangan menjadi ukuran percepatan',
      body: [
        'Agar massa ikut dipercepat bersama kotaknya, pegas harus memberinya gaya m a. Pegas hanya bisa memberi gaya bila meregang atau tertekan. Massa bergeser sampai gaya pegas k x tepat sebesar m a.',
        'Di sini k adalah kekakuan gabungan semua pegasnya. Arah geseran selalu berlawanan dengan arah percepatan kotak.',
      ],
      formulas: ['m a = k x', 'x = m a / k = a / ω<sub>0</sub>²', 'f<sub>0</sub> = (1 / 2π) √(k / m)'],
      steps: [
        { text: 'Massa 8 µg = 8 × 10⁻⁹ kg, k = 0,1 N/m, a = 10 m/s²:', formula: 'x = 8 × 10⁻⁹ × 10 / 0,1 = 8 × 10⁻⁷ m = <b>0,8 µm</b>' },
        { text: 'Frekuensi alaminya:', formula: 'f<sub>0</sub> = √(0,1 / 8 × 10⁻⁹) / 2π = <b>563 Hz</b>' },
      ],
    },
    {
      heading: 'Peka atau cepat',
      body: ['Karena x = a/ω₀², sensor yang pegasnya lunak bergeser lebih jauh dan lebih mudah dibaca. Tetapi frekuensi alaminya lebih rendah, sehingga ia lebih lambat mengikuti getaran cepat. Perancang harus memilih di antara keduanya.'],
    },
    {
      heading: 'Yang terbaca bukan percepatan biasa',
      body: [
        'Pegas juga menahan berat massa. Karena itu ponsel yang diam di meja terbaca 1 g ke atas, padahal percepatannya nol. Yang terbaca adalah percepatan terhadap jatuh bebas, disebut percepatan sejati.',
        'Dalam hukum Newton: gaya pegas dibagi massa sama dengan percepatan ponsel dikurangi percepatan gravitasi, sebagai vektor.',
      ],
      formulas: ['bacaan = a − g  (vektor)', 'diam: 0 − (g ke bawah) = g ke atas', 'jatuh bebas: g − g = 0'],
    },
    {
      heading: 'Menghitung sudut dari dua sumbu',
      body: [
        'Saat ponsel dipegang diam, bacaan totalnya 1 g dan selalu tegak ke atas. Sumbu X (ke sisi kanan) dan sumbu Y (ke sisi atas) masing-masing membaca bagiannya.',
        'Satu sumbu saja kurang baik. Di dekat tegak, Y hampir tidak berubah bila sudutnya berubah sedikit. Di dekat rebah, X yang begitu. Dengan dua sumbu selalu ada yang peka, dan arctan memakai keduanya. Pembagian X / Y juga menghapus kesalahan skala yang sama di kedua sumbu.',
      ],
      formulas: ['X = g sin θ,  Y = g cos θ', 'θ = arctan(X / Y)'],
      steps: [
        { text: 'Terbaca X = 0,643 g dan Y = 0,766 g:', formula: 'θ = arctan(0,643 / 0,766) = <b>40°</b>' },
      ],
    },
    {
      heading: 'Miring atau dipercepat?',
      body: [
        'Pilih "Sensor yang tertipu". Mobil atas dipercepat di jalan datar. Mobil bawah diam di tanjakan. Pada sumbu yang searah badan mobil, kedua sensor membaca angka yang sama, dan massanya bergeser sama jauh.',
        'Dengan tiga sumbu, ukuran totalnya berbeda: yang diam selalu 1 g. Tetapi sensor hanya memberi satu vektor, sedangkan arah miring dan percepatannya sama-sama tidak diketahui. Banyak pasangan miring dan percepatan menghasilkan bacaan yang persis sama. Karena itu ponsel juga memakai giroskop, yang merasakan putaran.',
      ],
      formulas: ['a = g sin α'],
      steps: [{ text: 'Percepatan 4 m/s² ditiru oleh tanjakan:', formula: 'α = arcsin(4 / 9,81) = <b>24,1°</b>' }],
    },
  ],
  tryThis: [
    'Pegas: mulai dari 8 µg dan 0,1 N/m. Sebutkan dua cara membuat simpangan menjadi separuhnya tanpa mengubah percepatan. (Massa 4 µg, atau konstanta pegas 0,2 N/m. Keduanya memberi 0,4 µm dan 796 Hz.)',
    'Pegas: simpangan terbesar yang bisa dicapai semua slider berapa? (2 µm, dengan 20 m/s², 10 µg, dan 0,1 N/m.)',
    'Sudut: pada sudut berapa X terbaca 0,5 g? (30°. Y terbaca 0,87 g.)',
    'Tertipu: percepatan berapa di slider yang ditiru oleh tanjakan sekitar 12°? (2 m/s², tepatnya 11,8°.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/mems'),
  sliders: [
    choice('topic', 'Yang diamati', [['comb', 'Sisir kapasitor'], ['shake', 'Getaran cepat'], ['drift', 'Menghitung letak']]),
    range('natural', 'Sisir dan getaran: frekuensi alami', 'kHz', 2, 8, 1, 2),
    range('load', 'Sisir: percepatan terbesar', 'g', 0, 16, 1, 8),
    range('frequency', 'Getaran: frekuensi', 'Hz', 100, 8000, 100, 1000),
    range('quality', 'Getaran: faktor kualitas Q', '', 0.5, 5, 0.1, 0.7),
    range('bias', 'Letak: kesalahan tetap', 'mg', 1, 40, 1, 10),
    range('time', 'Letak: lamanya', 'detik', 10, 120, 10, 60),
  ],
  lesson: [
    {
      heading: 'Mesin sekecil debu',
      body: [
        'Sensor di ponsel diukir dari silikon. Massa, pegas, dan jari-jarinya dibuat dari lapisan yang sama. Alat seperti ini disebut MEMS (sistem mikro-elektro-mekanis).',
        'Tiap jari massa berada di antara dua jari diam dan membentuk dua kapasitor. Bila massa bergeser, satu celah menyempit dan celah lainnya melebar. Rangkaian di cip membaca selisih kedua kapasitansinya.',
      ],
      formulas: ['C<sub>1</sub> = ε<sub>0</sub> A / (d − x),  C<sub>2</sub> = ε<sub>0</sub> A / (d + x)', 'ΔC = 2 C<sub>0</sub> (x/d) / (1 − (x/d)²)'],
      steps: [
        { text: 'Percepatan 8 g dengan f₀ = 2 kHz:', formula: 'x = 8 × 9,81 / (2π × 2.000)² = 4,97 × 10⁻⁷ m = 497 nm' },
        { text: 'Celah contoh d = 2 µm, jadi x/d = 0,248. Dengan C₀ = 885 fF:', formula: 'ΔC = 2 × 885 × 0,248 / (1 − 0,248²) = <b>469 fF</b>' },
      ],
    },
    {
      heading: 'Mengapa selisih, bukan satu kapasitor?',
      body: ['Bila keduanya naik bersama-sama, misalnya karena suhu, selisihnya hampir tidak terpengaruh. Untuk x yang kecil, ΔC juga hampir sebanding dengan percepatan. Garisnya baru melengkung bila x tidak lagi kecil dibanding celah. Karena itu cip sungguhan membuat x tetap kecil, misalnya dengan f₀ yang tinggi.'],
    },
    {
      heading: 'Getaran yang terlalu cepat',
      body: [
        'Rumus x = a/ω₀² hanya berlaku bila percepatan berubah pelan. Untuk getaran dengan frekuensi f, massa menjadi osilator yang dipaksa. Dengan r = f/f₀ dan faktor kualitas Q, bacaannya berubah menurut rumus di bawah.',
        'Q kecil berarti redaman besar. Bila Q terlalu tinggi, bacaan melonjak di dekat resonansi. Bila terlalu rendah, bacaan sudah turun sejak frekuensi rendah. Q sekitar 0,7 memberi lengkung yang rata tanpa puncak.',
      ],
      formulas: ['|x| / (a/ω<sub>0</sub>²) = 1 / √((1 − r²)² + (r/Q)²)'],
      steps: [
        { text: 'f = 1.000 Hz, f₀ = 2.000 Hz, Q = 0,7:', formula: '1 / √(0,75² + 0,714²) = <b>0,97</b>' },
        { text: 'Tepat di f = f₀, bacaannya sama dengan Q:', formula: '1 / √(0 + 1/Q²) = Q' },
      ],
    },
    {
      heading: 'Batas terkecil: tumbukan molekul',
      body: [
        'Molekul gas di sekitar massa terus menumbuknya secara acak. Akibatnya bacaan tidak pernah benar-benar tenang. Derau panas ini lebih kecil bila massanya lebih besar, frekuensi alaminya lebih rendah, atau redamannya lebih kecil.',
        'Derau ditulis tiap akar hertz: makin lebar rentang frekuensi yang dibaca, makin besar deraunya. Rangkaian listriknya menambah derau lagi, jadi angka di cip sungguhan lebih besar.',
      ],
      formulas: ['a<sub>derau</sub> = √(4 k<sub>B</sub> T ω<sub>0</sub> / (m Q))'],
      steps: [
        { text: 'T = 300 K, f₀ = 2 kHz, m = 5 µg, Q = 0,7:', formula: 'a = 2,44 × 10⁻⁴ m/s² tiap √Hz ≈ <b>24,9 sepersejuta g tiap √Hz</b>' },
      ],
    },
    {
      heading: 'Mengapa letak tidak dihitung dari sensor ini saja?',
      body: [
        'Secara teori, percepatan bisa dijumlahkan menjadi laju, lalu laju dijumlahkan menjadi letak. Tetapi setiap sensor punya kesalahan tetap b. Kesalahan itu ikut dijumlahkan dua kali, sehingga salah letaknya tumbuh dengan kuadrat waktu.',
        'Sebuah makalah mencatat batas ±40 mg untuk sensor di satu jenis ponsel. Kalibrasi mengecilkannya, tetapi tidak sampai nol. Salah sudut 0,1° saja sudah memasukkan 1,7 mg gravitasi ke sumbu mendatar. Karena itu ponsel menggabungkannya dengan GPS, giroskop, dan petunjuk lain.',
      ],
      formulas: ['v<sub>semu</sub> = b t', 's<sub>semu</sub> = ½ b t²'],
      steps: [
        { text: 'b = 10 mg = 0,0981 m/s², selama 60 detik:', formula: 's = ½ × 0,0981 × 60² = <b>177 m</b>' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Ukuran sensor adalah contoh, bukan data satu cip tertentu. Gaya listrik antarjari, medan di tepi jari, dan derau rangkaian tidak dihitung. Salah letak dihitung untuk satu sumbu dengan b yang tetap; pada kenyataannya b juga berubah pelan-pelan.'],
    },
  ],
  tryThis: [
    'Sisir: pada 8 g, naikkan frekuensi alami dari 2 menjadi 4 kHz. Pergeserannya menjadi berapa? (Dari 497 menjadi 124 nm, seperempatnya.)',
    'Getaran: f₀ = 2 kHz dan f = 2.000 Hz. Ubah Q dari 0,7 menjadi 5. Berapa kali bacaannya? (Dari 0,7 menjadi 5 kali, tepat sebesar Q.)',
    'Getaran: pada f₀ = 2 kHz, mana yang tepat dalam 10% sampai frekuensi paling tinggi: Q = 0,5, Q = 0,8, atau Q = 2? (Q = 0,8, sampai 1.730 Hz. Yang lain hanya sampai 660 dan 640 Hz.)',
    'Letak: dengan kesalahan 10 mg, gandakan waktunya dari 60 menjadi 120 detik. Berapa salah letaknya? (Dari 177 menjadi 706 m, empat kali.)',
    'Letak: dengan kesalahan 40 mg, berapa salah letak setelah 10 detik? (19,6 m.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'accelerometer',
  title: 'Sensor Gerak di Ponsel',
  summary: 'Miringkan, dorong, dan jatuhkan ponsel simulasi, hitung sudut dari massa pada pegas, lalu lihat mengapa letak yang dihitung sensor cepat meleset.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
