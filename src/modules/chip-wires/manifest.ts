import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-chip-wires-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/race'),
  sliders: [
    choice('topic', 'Yang diamati', [['race', 'Balapan dengan detak'], ['inside', 'Di dalam kabel']]),
    range('distance', 'Jarak komponen', 'cm', 5, 30, 1, 15),
    range('frequency', 'Balapan: kecepatan detak', 'GHz', 0.5, 5, 0.5, 3),
    range('current', 'Di dalam kabel: arus', 'mA', 1, 50, 1, 10),
  ],
  lesson: [
    {
      heading: 'Secepat-cepatnya tetap perlu waktu',
      body: [
        'Tidak ada pesan yang bisa bergerak lebih cepat daripada cahaya di ruang hampa, sekitar 300.000 km tiap detik. Bagi kita itu terasa seketika. Bagi prosesor, tidak.',
        'Prosesor 3 GHz berdetak 3 miliar kali tiap detik. Dalam satu detak, cahaya hanya sempat menempuh sekitar 10 cm, kira-kira selebar telapak tangan.',
      ],
      formulas: ['jarak = laju × waktu'],
      steps: [
        { text: 'Lama satu detak pada 3 GHz:', formula: '1 / 3.000.000.000 detik = 0,333 ns = 333 ps' },
        { text: 'Cahaya menempuh 30 cm tiap ns, jadi dalam satu detak:', formula: '30 × 0,333 = 9,99 cm, sekitar 10 cm' },
      ],
    },
    {
      heading: 'Sinyal di papan lebih lambat lagi',
      body: [
        'Sinyal di jalur tembaga menumpang medan listrik di sekitar jalur itu. Medannya berada di bahan papan, bukan di ruang hampa, sehingga lajunya hanya sekitar setengah laju cahaya: kira-kira 15 cm tiap ns.',
        'Pertanyaan dari prosesor harus pergi, lalu jawabannya kembali. Jadi jaraknya dihitung dua kali.',
      ],
      steps: [
        { text: 'Komponen berjarak 15 cm. Sinyal sampai setelah:', formula: '15 / 15 = 1 ns' },
        { text: 'Jawaban tiba setelah 2 ns. Banyak detak pada 3 GHz:', formula: '2 / 0,333 = 6 detak' },
      ],
    },
    {
      heading: 'Mengapa komponen penting diletakkan dekat?',
      body: [
        'Selama menunggu, detak terus lewat. Karena itu bagian yang sering ditanya diletakkan sedekat mungkin, bahkan di dalam cip yang sama.',
        'Menaikkan kecepatan detak tidak membuat sinyal lebih cepat. Detaknya saja yang makin pendek, sehingga makin banyak detak lewat selama menunggu.',
      ],
    },
    {
      heading: 'Apa yang sebenarnya bergerak?',
      body: [
        'Pilih "Di dalam kabel". Elektron sudah ada di sepanjang kabel sebelum sinyal dikirim. Yang melaju cepat adalah perubahan medan listriknya. Begitu medan itu lewat, elektron di tempat itu mulai bergeser.',
        'Geseran elektron pelan sekali, bahkan lebih pelan daripada siput. Mirip selang yang sudah penuh air: keran dibuka, air di ujung langsung keluar, padahal air dari keran belum sampai ke ujung.',
      ],
      steps: [
        { text: 'Arus 10 mA di jalur selebar 0,2 mm dan setebal 35 µm. Laju geser elektron:', formula: '0,105 mm/s' },
        { text: 'Untuk menempuh 15 cm, satu elektron perlu:', formula: '23,8 menit. Sinyalnya hanya 1 ns.' },
      ],
    },
    {
      heading: 'Batas gambar',
      body: [
        'Komponen dianggap langsung menjawab. Memori sungguhan perlu waktu jauh lebih lama untuk mencari datanya, dan itu dibahas di modul Memori Komputer. Balapan diperlambat 3 miliar kali.',
      ],
    },
  ],
  tryThis: [
    'Dengan detak 1 GHz, berapa jarak terjauh supaya jawaban tiba sebelum lewat satu detak? (7 cm.)',
    'Dengan jarak 15 cm, naikkan detak dari 3 GHz ke 5 GHz. Apakah jawaban tiba lebih cepat? (Tidak, tetap 2 ns. Yang berubah banyak detaknya: 6 menjadi 10.)',
    'Pada "Di dalam kabel", berapa arus yang membuat elektron bergeser dua kali lebih cepat daripada pada 10 mA? (20 mA.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/delay'),
  sliders: [
    choice('topic', 'Yang diamati', [['one', 'Satu kabel'], ['race', 'Tiga panjang berlomba']]),
    range('length', 'Panjang kabel', 'mm', 1, 10, 0.5, 5),
    range('width', 'Lebar kabel', 'nm', 100, 500, 50, 200),
    choice('metal', 'Logam', [['copper', 'Tembaga'], ['aluminium', 'Aluminium']]),
    choice('insulation', 'Isolator', [['oxide', 'Oksida silikon'], ['lowk', 'Low-k']]),
  ],
  lesson: [
    {
      heading: 'Kabel yang jauh lebih tipis daripada rambut',
      body: [
        'Kabel di dalam cip bisa selebar beberapa ratus nanometer, ratusan kali lebih tipis daripada rambut. Luas penampangnya sangat kecil, jadi hambatannya besar. Kabel itu juga berdekatan dengan kabel lain, dan pasangan logam yang dipisahkan isolator adalah kapasitor.',
        'Di sini tinggi kabel dibuat dua kali lebarnya.',
      ],
      formulas: ['R = ρ L / (W H)', 'C = c′ L'],
      steps: [
        { text: 'Tembaga, L = 5 mm, W = 200 nm, H = 400 nm:', formula: 'R = 1,68 × 10<sup>−8</sup> × 0,005 / (8 × 10<sup>−14</sup>) = 1.050 Ω' },
        { text: 'Dengan c′ = 0,2 fF tiap µm:', formula: 'C = 0,2 × 5.000 = 1.000 fF' },
      ],
    },
    {
      heading: 'Mengisi sepanjang kabel',
      body: [
        'Supaya ujung kabel terbaca 1, muatan harus mengisi seluruh kapasitansi di sepanjang kabel, dan muatan itu harus melewati hambatan kabel. Bagian dekat pengirim terisi dulu, ujungnya paling akhir. Karena itu tirai tegangan melengkung, tidak berupa muka gelombang yang tegak.',
        'Cara tegangan menyebar ini sama dengan cara panas merambat di batang logam: difusi. Ujungnya mencapai separuh tegangan setelah sekitar 0,38 R C.',
      ],
      formulas: ['t = 0,38 R C'],
      steps: [
        { text: 'R = 1.050 Ω dan C = 1.000 fF:', formula: 't = 0,38 × 1.050 × 10<sup>−12</sup> s = 399 ps' },
        { text: 'Satu detak 3 GHz lamanya 333 ps. Jadi sinyal ini belum sampai dalam satu detak.' },
      ],
    },
    {
      heading: 'Dua kali panjang, empat kali lambat',
      body: [
        'Kabel yang dua kali lebih panjang punya R dua kali dan C dua kali. Tundaannya menjadi empat kali. Lihat "Tiga panjang berlomba": panjang 1 : 2 : 3 memberi tundaan 1 : 4 : 9.',
      ],
      formulas: ['t = 0,38 ρ c′ L² / (W H)'],
      steps: [
        { text: 'L = 5 mm:', formula: '399 ps' },
        { text: 'L = 10 mm:', formula: '1,6 ns, empat kali' },
      ],
    },
    {
      heading: 'Mengecilkan kabel tidak membuatnya cepat',
      body: [
        'Bila lebar, tinggi, dan jarak antarkabel sama-sama dibuat separuhnya, kapasitansi tiap mikrometer tetap, sedangkan penampangnya tinggal seperempat. Untuk panjang yang sama, tundaan menjadi empat kali.',
        'Transistor yang mengecil bisa menjadi lebih cepat (lihat modul MOSFET), tetapi kabel panjang yang mengecil menjadi lebih lambat. Karena itu cip punya banyak lapisan kabel: yang tipis untuk jarak dekat, yang tebal untuk jarak jauh.',
      ],
      steps: [
        { text: 'L = 5 mm, lebar 200 nm menjadi 100 nm:', formula: '399 ps menjadi 1,6 ns' },
      ],
    },
    {
      heading: 'Mengganti bahan',
      body: [
        'Tembaga menghantar lebih baik daripada aluminium, sehingga sejak akhir 1990-an dipakai di kabel cip. Isolator dengan konstanta dielektrik kecil (low-k) mengurangi kapasitansinya.',
        'Kabel tembaga perlu lapisan pelindung supaya atomnya tidak masuk ke silikon. Lapisan itu memakan tempat, jadi untung sebenarnya lebih kecil daripada hitungan ini.',
      ],
      steps: [
        { text: 'L = 5 mm, W = 200 nm, aluminium dan oksida:', formula: '670 ps' },
        { text: 'Tembaga dan oksida (κ = 3,9):', formula: '399 ps' },
        { text: 'Tembaga dan low-k (contoh κ = 2,7):', formula: '276 ps' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus R C melupakan bahwa sinyal tidak bisa lebih cepat daripada cahaya di isolatornya. Untuk kabel yang pendek dan lebar, hitungan R C bisa lebih kecil daripada waktu tempuh cahaya. Simulasi memberi tahu bila itu terjadi. Untuk kabel seperti itu, rumus di sini tidak cukup.',
        'Untuk kabel yang lebih sempit dari sekitar 100 nm, hambatan jenis tembaga juga naik. Itu dibahas di tingkat Lanjut.',
      ],
    },
  ],
  tryThis: [
    'Tembaga dan oksida, lebar 200 nm. Berapa panjang terbesar di penggeser yang ujungnya masih mencapai 50% dalam satu detak 3 GHz (333 ps)? (4,5 mm, tundaannya 323 ps.)',
    'Dengan L = 5 mm dan aluminium, berapa lebar yang menghasilkan tundaan lebih kecil daripada tembaga 200 nm? (300 nm, tundaannya 298 ps.)',
    'Buat L = 2 mm dan W = 500 nm. Apa yang membatasi kabel ini? (Laju cahaya: hitungan R C hanya 10,2 ps, padahal cahaya di isolator itu perlu 13,2 ps.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/repair'),
  sliders: [
    choice('topic', 'Yang diamati', [['repeat', 'Repeater'], ['echo', 'Pantulan di papan'], ['thin', 'Kabel sangat tipis']]),
    range('length', 'Repeater: panjang kabel', 'mm', 2, 8, 1, 6),
    range('parts', 'Repeater: banyak ruas', '', 1, 20, 1, 4),
    range('source', 'Pantulan: hambatan sumber', 'Ω', 10, 100, 10, 20),
    range('load', 'Pantulan: hambatan ujung', 'Ω', 10, 300, 10, 300),
    range('width', 'Kabel tipis: lebar', 'nm', 20, 200, 10, 50),
  ],
  lesson: [
    {
      heading: 'Memotong kabel supaya cepat',
      body: [
        'Tundaan kabel sebanding dengan L². Bila kabel dipotong menjadi k ruas, tiap ruas tundaannya 1/k² dan jumlahnya tinggal 1/k. Di awal tiap ruas dipasang repeater, yaitu penguat yang menegakkan kembali sinyal begitu masukannya melewati separuh tegangan.',
        'Repeater juga perlu waktu: hambatan keluarannya R₀/s harus mengisi kabel dan masukan repeater berikutnya, s C₀. Huruf s adalah ukurannya terhadap repeater terkecil.',
      ],
      formulas: ['t = k [0,69 (R₀/s)(C/k + s C₀) + 0,69 (R/k) s C₀ + 0,38 (R/k)(C/k)]'],
    },
    {
      heading: 'Jumlah dan ukuran terbaik',
      body: [
        'Suku pertama tumbuh bersama k, suku terakhir mengecil dengan k. Dengan membuat turunan t terhadap k dan s sama dengan nol, didapat nilai terbaiknya. Ukuran terbaik s tidak bergantung pada panjang kabel, dan simulasi selalu memakainya.',
      ],
      formulas: ['k = √[0,38 R C / (0,69 R₀ C₀)]', 's = √[R₀ C / (R C₀)]'],
      steps: [
        { text: 'L = 6 mm dan W = 200 nm:', formula: 'R = 1.260 Ω, C = 1.200 fF' },
        { text: 'R₀ = 10 kΩ dan C₀ = 0,5 fF:', formula: 'k = 12,9, dibulatkan 13; s = 138' },
        { text: 'Tanpa dipotong, dengan 4 ruas, dan dengan 13 ruas:', formula: '698 / 277 / 209 ps' },
      ],
    },
    {
      heading: 'Dari L² menjadi L',
      body: [
        'Pada jumlah ruas terbaik, k sebanding dengan L, sehingga tundaan totalnya sebanding dengan L. Sinyal seolah punya laju tetap. Laju itu bergantung pada kabel dan juga pada transistornya.',
        'Bayarannya adalah tempat dan daya: cip besar memakai banyak sekali repeater. Bila repeaternya pembalik (NOT), jumlahnya harus genap supaya logikanya kembali benar.',
      ],
      formulas: ['t<sub>terbaik</sub> ∝ L √(r c′ R₀ C₀)'],
      steps: [
        { text: 'L = 3 mm dengan 6 ruas:', formula: '105 ps, atau 34,9 ps per mm' },
        { text: 'L = 6 mm dengan 13 ruas:', formula: '209 ps, atau 34,8 ps per mm' },
      ],
    },
    {
      heading: 'Jalur papan: saluran transmisi',
      body: [
        'Jalur di papan rangkaian lebar dan tebal, sehingga hambatannya kecil. Di sini induktansi dan kapasitansi per panjang yang berperan, dan sinyal benar-benar merambat sebagai gelombang. Perbandingan tegangan dan arusnya disebut impedansi karakteristik Z₀.',
        'Di ujung, tegangan dan arus harus cocok dengan hambatan Z_L. Bila Z_L tidak sama dengan Z₀, sebagian gelombang dipantulkan.',
      ],
      formulas: ['v = 1/√(L′C′) = c/√ε<sub>ef</sub>', 'Z₀ = √(L′/C′)', 'Γ = (Z<sub>L</sub> − Z₀) / (Z<sub>L</sub> + Z₀)'],
      steps: [
        { text: 'Sumber 20 Ω menaikkan 1 V ke jalur 50 Ω. Gelombang yang berangkat:', formula: '50 / (50 + 20) = 0,714 V' },
        { text: 'Ujung 300 Ω:', formula: 'Γ = 250 / 350 = 0,714' },
        { text: 'Tegangan ujung saat gelombang pertama tiba:', formula: '0,714 × (1 + 0,714) = 1,22 V' },
        { text: 'Tegangan akhirnya:', formula: '300 / 320 = 0,94 V' },
      ],
    },
    {
      heading: 'Berdenging dan cara menghentikannya',
      body: [
        'Pada contoh itu, sumber memantulkan dengan Γ = (20 − 50)/(20 + 50) = −0,429. Tandanya berlawanan dengan ujung, jadi tegangan ujung naik turun beberapa kali di sekitar nilai akhirnya. Rangkaian penerima bisa salah membaca.',
        'Obatnya mencocokkan hambatan: Z_L = Z₀ di ujung, atau hambatan sumber dibuat sama dengan Z₀ supaya pantulan pertama langsung diserap. Pantulan ini setara dengan pantulan gelombang tali di ujung bebas dan ujung tetap.',
      ],
    },
    {
      heading: 'Bila kabel setipis jalan bebas elektron',
      body: [
        'Di tembaga pada suhu ruang, elektron rata-rata menempuh sekitar 39 nm sebelum terhambur. Bila kabel hanya selebar itu, elektron lebih sering menabrak dinding dan batas butir kristal. Hambatan jenisnya naik, walaupun bahannya tetap tembaga.',
        'Rumus di bawah adalah pendekatan, dengan λ = 39 nm, hamburan dinding yang sepenuhnya acak, dan α = (λ/W) × 0,3/0,7 untuk batas butir. Untuk kabel yang lebih sempit dari λ, nilainya hanya perkiraan kasar.',
      ],
      formulas: ['dinding = (3/8) λ (1/W + 1/H)', 'batas butir = 1 / [1 − (3/2)α + 3α² − 3α³ ln(1 + 1/α)] − 1'],
      steps: [
        { text: 'W = 50 nm:', formula: '1 + 0,44 + 0,47 = 1,91 kali, ρ = 3,21 µΩ cm' },
        { text: 'W = 200 nm:', formula: '1 + 0,11 + 0,12 = 1,23 kali' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kabel 200 nm di bagian repeater dihitung dengan hambatan jenis tembaga tebal, jadi sebenarnya sekitar 23% lebih lambat bagian R-nya. Repeater dianggap langsung bekerja saat masukannya 50%, dan penguat sungguhan juga punya kapasitansi keluaran. Jalur papan sungguhan kehilangan sedikit energi, dan tegangannya naik tidak setegak ini.',
      ],
    },
  ],
  tryThis: [
    'Pada "Repeater" dengan L = 4 mm, cari banyak ruas yang paling cepat. (9 ruas, 139 ps.)',
    'Pada "Pantulan di papan", ubah hambatan ujung sampai pantulannya hilang. (50 Ω.)',
    'Biarkan ujung 300 Ω, lalu ubah hambatan sumber supaya tegangan ujung tidak melewati nilai akhirnya. (50 Ω atau lebih. Pada 50 Ω langsung tepat 0,86 V.)',
    'Pada "Kabel sangat tipis", berapa lebar yang membuat hambatan jenisnya sekitar dua setengah kali tembaga tebal? (30 nm.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'chip-wires',
  title: 'Kabel di Dalam Cip',
  summary: 'Balapkan sinyal dengan detak prosesor, lihat mengapa kabel dua kali panjang empat kali lambat, lalu atasi dengan repeater dan ujung yang cocok.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
