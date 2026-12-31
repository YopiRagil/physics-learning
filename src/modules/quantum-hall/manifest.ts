// Draft lesson text: needs review by a physics reviewer before public release. See docs/specs/2026-12-30-quantum-hall-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([option, text]) => ({ value: option, label: text })),
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/stairs'),
  sliders: [
    choice('sheet', 'Keping', [['thin', 'Lembar sangat tipis'], ['thick', 'Keping tebal biasa']]),
    choice('sample', 'Contoh', [['4', 'A (4 × 10¹⁵ elektron/m²)'], ['5', 'B (5 × 10¹⁵ elektron/m²)'], ['6', 'C (6 × 10¹⁵ elektron/m²)']]),
    range('field', 'Medan magnet', 'T', 1, 10, 0.5, 8),
    range('heat', 'Lembar tipis: suhu', 'K', 2, 40, 2, 2),
  ],
  lesson: [
    { heading: 'Medan magnet mendorong arus ke samping', body: [
      'Alirkan arus melalui sebuah keping, lalu beri medan magnet yang tegak lurus keping. Elektron terdorong ke satu tepi, dan muncul tegangan di antara kedua tepi. Ini disebut efek Hall.',
      'Hambatan Hall adalah tegangan ke samping itu dibagi arusnya. Pada keping biasa, hambatan Hall naik lurus bersama medan: medan dua kali, hambatan Hall dua kali.',
    ] },
    { heading: 'Pada lembar tipis yang dingin, garisnya menjadi tangga', body: [
      'Pada tahun 1980, Klaus von Klitzing mengukur lapisan elektron yang sangat tipis pada suhu sangat rendah dan medan kuat. Hambatan Hall-nya tidak naik lurus. Nilainya diam di satu angka, melompat, lalu diam lagi.',
      'Untuk penemuan ini ia menerima Nobel Fisika tahun 1985.',
    ] },
    { heading: 'Angkanya sama di semua lembar', body: ['Tiap lembar contoh punya banyak elektron yang berbeda, jadi lompatannya terjadi pada medan yang berbeda. Tetapi tinggi anak tangganya sama. Semuanya berasal dari satu angka: 25.812,807 ohm.'], steps: [
      { text: 'Bagi angka itu dengan 2.', formula: '25.812,807 ÷ 2 = <b>12.906 Ω</b>' },
      { text: 'Bagi dengan 4.', formula: '25.812,807 ÷ 4 = <b>6.453 Ω</b>' },
      { text: 'Bagi dengan 6.', formula: '25.812,807 ÷ 6 = <b>4.302 Ω</b>' },
    ] },
    { heading: 'Mengapa harus dingin', body: [
      'Panas membuat elektron bergerak acak dan berpindah-pindah tingkat energi. Bila terlalu hangat, tangganya luntur dan kembali menjadi garis lurus. Naikkan suhunya untuk melihatnya.',
      'Suhu 2 K berarti sekitar −271 °C, hampir suhu terendah yang mungkin.',
    ] },
  ],
  tryThis: [
    'Dengan Contoh A pada 2 K, bandingkan hambatan Hall pada 8 T dan 9 T. (Sama, 12,91 kΩ, walau medannya naik.)',
    'Pada 9 T dan 2 K, coba Contoh A, B, dan C. Mana yang tidak berada di anak tangga 12,91 kΩ? (B dan C: B masih sedikit di bawahnya, 12,86 kΩ, dan C baru 10,98 kΩ.)',
    'Naikkan suhu Contoh A sedikit demi sedikit. Pada suhu berapa gambarnya pertama kali menyatakan tidak ada anak tangga yang datar? (6 K.)',
    'Ganti ke Keping tebal biasa. Berapa hambatan Hall Contoh A pada 4 T dan 8 T? (6,24 kΩ dan 12,48 kΩ: tepat dua kali.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/levels'),
  sliders: [
    choice('topic', 'Yang diamati', [['orbit', 'Elektron melingkar'], ['fill', 'Rak tingkat Landau'], ['meters', 'Dua meter hambatan']]),
    range('field', 'Medan magnet', 'T', 2, 10, 0.5, 6),
    range('level', 'Elektron melingkar: tingkat N', '', 0, 4, 1, 1),
    range('density', 'Rak dan meter: elektron', '× 10¹⁵/m²', 4, 6, 0.5, 4),
    range('heat', 'Meter: suhu', 'K', 2, 40, 2, 2),
  ],
  lesson: [
    { heading: 'Elektron berputar, dan energinya bertingkat', body: [
      'Di medan magnet, elektron di dalam lembar bergerak melingkar. Makin kuat medannya, makin cepat putarannya dan makin kecil lingkarannya.',
      'Mekanika kuantum hanya mengizinkan energi tertentu. Tingkat-tingkat ini disebut tingkat Landau, dan jaraknya sama besar. Di sini m* adalah massa efektif elektron di galium arsenida, yaitu 0,067 kali massa elektron bebas.',
    ], formulas: [
      'ω<sub>c</sub> = e B / m*',
      'E = (h/2π) ω<sub>c</sub> (N + ½), N = 0, 1, 2, …',
    ], steps: [
      { text: 'Pada 1 T, jarak antartingkat di galium arsenida.', formula: '(h/2π) e B / m* = <b>1,73 meV</b>' },
      { text: 'Pada 6 T.', formula: '6 × 1,73 = <b>10,37 meV</b>' },
      { text: 'Bandingkan dengan panas pada 2 K.', formula: 'k T = 0,17 meV, sekitar 60 kali lebih kecil' },
    ] },
    { heading: 'Tiap rak punya jumlah tempat yang pasti', body: [
      'Bayangkan tiap tingkat sebagai rak. Jumlah tempatnya hanya bergantung pada medan: e B/h tempat per meter persegi untuk tiap arah spin. Dua arah spin membuatnya 2 e B/h.',
      'Saat medan naik, rak makin luas dan makin tinggi, jadi elektron cukup menempati lebih sedikit rak. Faktor pengisian ν menghitung berapa rak yang terisi, dengan tiap arah spin dihitung sendiri.',
    ], formulas: ['ν = n h / (e B)'], steps: [
      { text: 'Lembar dengan 4 × 10¹⁵ elektron per m² pada 6 T.', formula: 'ν = 4 × 10¹⁵ × 4,136 × 10<sup>−15</sup> ÷ 6 = <b>2,76</b>' },
      { text: 'Tepat dua rak spin (ν = 2) tercapai pada medan ini.', formula: 'B = 4 × 4,136 ÷ 2 = <b>8,27 T</b>' },
    ] },
    { heading: 'Dari rak penuh ke hambatan', body: [
      'Hambatan Hall biasa adalah B/(n e). Masukkan n = ν e B/h, dan medannya hilang dari rumus.',
      'Saat semua rak yang dipakai penuh, elektron tidak punya tempat kosong di dekatnya, jadi tidak bisa terhambur. Karena itu hambatan memanjang hampir nol tepat di anak tangga.',
    ], formulas: ['R<sub>H</sub> = B / (n e) = h / (ν e²)', 'h / e² = 25.812,807 Ω'] },
    { heading: 'Mengapa di sini hanya angka genap', body: [
      'Dua arah spin punya energi yang sedikit berbeda di medan magnet. Di galium arsenida selisihnya jauh lebih kecil daripada jarak antartingkat, jadi gambar ini menyatukannya. Pada sampel yang baik, dingin, dan bermedan kuat, anak tangga ganjil seperti ν = 1 dan 3 juga muncul.',
      'Penjelasan rak penuh ini belum lengkap: rak hanya penuh tepat pada satu nilai medan, padahal anak tangganya lebar. Jawabannya ada di tingkat Lanjut.',
    ] },
  ],
  tryThis: [
    'Pada Elektron melingkar dengan N = 1, ubah medan dari 2 T ke 8 T. Apa yang terjadi pada jari-jarinya? (Dari 31,4 nm menjadi 15,7 nm: medan empat kali, jari-jari setengah.)',
    'Pada Rak tingkat Landau dengan 4 × 10¹⁵ elektron, berapa rak yang dipakai pada 2 T dan pada 9 T? (Lima rak dan satu rak.)',
    'Pada Dua meter hambatan dengan 5 × 10¹⁵ elektron dan 2 K, cari medan antara 4 T dan 6 T yang membuat hambatan memanjang paling kecil. (5 T: di bawah 1 Ω, karena ν = 4,14.)',
    'Tetap pada 5 × 10¹⁵ elektron dan 5 T, naikkan suhu ke 20 K. Apakah masih di anak tangga? (Tidak: hambatan Hall 6,25 kΩ dan hambatan memanjang naik menjadi 42 Ω.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/edges'),
  sliders: [
    choice('topic', 'Yang diamati', [['edge', 'Melompat di tepi'], ['trap', 'Lembar yang berbukit'], ['ohm', 'Patokan ohm']]),
    range('edge', 'Tepi: medan magnet', 'T', 0, 5, 0.5, 2),
    range('bump', 'Tepi: besar rintangan', 'nm', 0, 200, 50, 150),
    range('stuck', 'Bukit: keadaan yang terjebak', '%', 0, 90, 10, 80),
    range('field', 'Bukit: medan magnet', 'T', 4, 10, 0.5, 6),
    choice('material', 'Patokan: bahan', [['gaas', 'Galium arsenida'], ['graphene', 'Grafena']]),
    range('step', 'Patokan: anak tangga ke-', '', 1, 4, 1, 1),
  ],
  lesson: [
    { heading: 'Jalan satu arah di tepi', body: [
      'Di tengah lembar, elektron hanya berputar di tempat. Di tepi, lingkarannya terpotong dinding, jadi elektron memantul dan melompat maju. Di tepi yang satu semua melompat ke kanan, di tepi seberangnya semua ke kiri.',
      'Bila menabrak rintangan, elektron tidak bisa berbalik di tepi yang sama. Medan membelokkannya sampai ia mengitari rintangan itu. Untuk berbalik arah, ia harus menyeberang ke tepi lain. Itu sebabnya arusnya hampir tanpa hambatan.',
      'Gambar ini klasik. Dalam mekanika kuantum, tiap tingkat Landau yang penuh memberi satu jalur tepi untuk tiap arah spin, dan tiap jalur menyumbang hantaran e²/h.',
    ], formulas: ['1 / R<sub>H</sub> = ν × e²/h'], steps: [
      { text: 'Laju elektron contoh 274 km/detik. Jari-jari lingkarannya pada 2 T.', formula: 'r = m* v / (e B) = <b>52 nm</b>' },
      { text: 'Pada 0,5 T.', formula: 'r = <b>209 nm</b>, garis tengahnya hampir selebar lembar 500 nm' },
    ] },
    { heading: 'Mengapa anak tangganya lebar', body: [
      'Lembar sungguhan tidak rata: kotoran di dalam bahan membuat bukit dan lembah energi. Di medan kuat, elektron berjalan mengitari bukit atau lembah dan terjebak di sana. Hanya elektron di sekitar tengah tingkat yang bisa menyeberang dari satu sisi ke sisi lain.',
      'Saat medan diubah, yang mula-mula terisi atau kosong adalah keadaan yang terjebak. Mereka tidak membawa arus menyeberang, jadi hambatan Hall tidak berubah. Jadi kekotoran, selama tidak terlalu banyak, justru membuat anak tangganya lebar. Tanpa keadaan yang terjebak, grafiknya kembali ke garis lurus.',
    ], steps: [
      { text: 'Lembar 5 × 10¹⁵ per m², 80% keadaan terjebak. Anak tangga ν = 4 bertahan dari ν = 4,8 sampai 3,2.', formula: 'B = 20,68 ÷ 4,8 = 4,31 T sampai 20,68 ÷ 3,2 = <b>6,46 T</b>' },
    ] },
    { heading: 'Patokan untuk satu ohm', body: [
      'Karena anak tangganya hanya bergantung pada h dan e, efek ini dipakai laboratorium di seluruh dunia untuk mencocokkan alat ukur hambatan. Sejak 2019, nilai h dan e ditetapkan pasti dalam SI, jadi h/e² juga pasti.',
      'Di grafena, urutan anak tangganya berbeda karena elektronnya berperilaku lain: ν = 2, 6, 10, 14. Nilainya tetap h/(ν e²). Pada tahun 2007 dilaporkan bahwa efek ini di grafena bisa terlihat bahkan pada suhu ruang, dengan medan yang sangat kuat.',
    ], formulas: ['galium arsenida (spin berpasangan): ν = 2, 4, 6, 8', 'grafena: ν = 4 (N + ½) = 2, 6, 10, 14'], steps: [
      { text: 'Anak tangga ν = 2.', formula: '25.812,807 ÷ 2 = <b>12.906,404 Ω</b>' },
      { text: 'Tegangan samping pada arus 40 µA.', formula: '12.906,404 × 40 × 10<sup>−6</sup> = <b>0,516 V</b>' },
    ] },
    { heading: 'Anak tangga pecahan', body: ['Pada tahun 1982, Störmer dan Tsui menemukan anak tangga pada ν pecahan seperti 1/3. Ini tidak bisa dijelaskan dengan elektron yang bergerak sendiri-sendiri. Laughlin menjelaskannya sebagai cairan kuantum yang gangguannya bermuatan pecahan dari e. Ketiganya menerima Nobel Fisika tahun 1998. Simulasi ini tidak mencakupnya.'] },
  ],
  tryThis: [
    'Pada Melompat di tepi dengan rintangan 150 nm, putar sampai selesai pada 0 T lalu pada 2 T. Berapa yang sampai di kanan? (2 dari 8, lalu 8 dari 8.)',
    'Besarkan rintangan menjadi 200 nm dan pakai 1 T. Mengapa ada yang kembali lagi? (Hanya 4 sampai. Celahnya 100 nm, lebih sempit daripada lingkaran selebar 209 nm, jadi elektron bisa menyeberang ke tepi lain.)',
    'Pada Lembar yang berbukit, turunkan keadaan yang terjebak ke 0%. Berapa hambatan Hall pada 6 T? (7,49 kΩ, tepat di garis lurus.)',
    'Dengan medan 6 T, cari persentase terjebak terkecil yang membuat hambatannya diam di 6,45 kΩ. (60%, karena ν = 3,45 dan anak tangganya mulai dari 3,4.)',
    'Pada Patokan ohm, cari anak tangga yang nilainya sama di galium arsenida dan grafena. (ν = 2, anak tangga ke-1. ν = 6 juga sama: ke-3 di galium arsenida, ke-2 di grafena.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'quantum-hall',
  title: 'Efek Hall Kuantum: Hambatan yang Bertangga',
  summary: 'Naikkan medan magnet pada lembar elektron yang tipis dan dingin, lihat hambatannya membentuk anak tangga, lalu cari tahu mengapa nilainya sama di semua sampel.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
