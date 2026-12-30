// Learner text is a DRAFT: a physics reviewer must check it before public release (reviewed: false). See docs/specs/2026-12-30-casimir-design.md.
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
  scene: () => import('./scenes/mirrors'),
  sliders: [
    choice('topic', 'Yang diamati', [['near', 'Mendekatkan dua cermin'], ['paper', 'Ditimbang dengan kertas']]),
    range('gap', 'Celah', 'nm', 50, 1000, 50, 200),
    range('side', 'Sisi cermin', 'cm', 1, 5, 1, 1),
  ],
  lesson: [
    { heading: 'Tarikan tanpa muatan dan tanpa magnet', body: [
      'Letakkan dua cermin logam yang rata di ruang hampa. Keduanya tidak bermuatan listrik dan bukan magnet. Bila celahnya sangat sempit, keduanya tetap saling menarik.',
      'Hendrik Casimir meramalkannya pada tahun 1948. Karena itu namanya efek Casimir.',
    ] },
    { heading: 'Mengapa kita tidak pernah merasakannya', body: [
      'Celahnya harus jauh lebih sempit daripada tebal rambut. Satu nanometer (nm) adalah sepersejuta milimeter, dan tarikan ini baru terasa pada celah ratusan nanometer.',
      'Tarikannya berubah sangat tajam. Bila celahnya tinggal setengah, tarikannya menjadi 16 kali lebih kuat.',
    ], steps: [
      { text: 'Celah 200 nm, cermin 1 cm × 1 cm.', formula: 'tarikan = <b>81,3 µN</b>, setara berat 8,29 mg' },
      { text: 'Celah 100 nm, cermin yang sama.', formula: '81,3 × 16 = 1.300 µN = <b>1,3 mN</b>' },
    ] },
    { heading: 'Berapa lembar kertas?', body: ['Selembar kertas biasa menekan sekitar 0,785 Pa, yaitu beratnya dibagi luasnya. Pada celah 200 nm, tarikan Casimir 0,813 Pa. Jadi cermin itu hampir tepat menahan selembar kertas seluas cerminnya.'], steps: [
      { text: 'Celah 100 nm.', formula: '13 ÷ 0,785 = <b>16,6 lembar</b>' },
    ] },
    { heading: 'Dari mana tarikannya?', body: [
      'Dalam fisika kuantum, medan listrik dan magnet tidak pernah benar-benar diam, bahkan di ruang hampa yang gelap dan dingin. Di celah sempit, hanya getaran tertentu yang muat. Perbedaan dengan ruang di luar inilah yang tampak sebagai tarikan.',
      'Ada cara pandang lain yang hasilnya sama: muatan di dalam kedua logam terus bergerak sedikit dan saling memengaruhi. Ini gaya van der Waals pada jarak yang cukup jauh sehingga waktu tempuh cahaya ikut berpengaruh. Jadi keduanya bukan dua gaya yang berbeda.',
    ] },
    { heading: 'Bukan sumber energi gratis', body: ['Saat kedua cermin mendekat, memang ada energi yang keluar, seperti batu yang jatuh. Untuk mengulanginya, cermin harus dipisahkan lagi, dan itu membutuhkan energi yang paling sedikit sama besar. Efek Casimir tidak bisa menjadi mesin yang menghasilkan energi terus-menerus.'] },
  ],
  tryThis: [
    'Pada Mendekatkan dua cermin, bandingkan tekanan pada celah 200 nm dan 100 nm. (0,813 Pa dan 13 Pa: 16 kali.)',
    'Dengan celah 200 nm, ubah sisi cermin dari 1 cm ke 2 cm. Apa yang berubah? (Tekanannya tetap, gayanya 4 kali karena luasnya 4 kali.)',
    'Pada Ditimbang dengan kertas, cari celah terbesar yang masih menahan satu lembar. (200 nm: 1,04 lembar. Pada 250 nm hanya 0,424 lembar.)',
    'Berapa lembar yang tertahan pada celah 50 nm? (265 lembar, tetapi hanya untuk cermin sempurna. Logam sungguhan jauh lebih sedikit.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/modes'),
  sliders: [
    choice('topic', 'Yang diamati', [['fit', 'Gelombang yang muat'], ['sum', 'Selisih dua jumlah'], ['closer', 'Pangkat empat']]),
    range('gap', 'Celah', 'nm', 200, 1000, 50, 600),
    range('half', 'Gelombang yang muat: setengah gelombang', 'nm', 100, 1000, 50, 300),
    range('reach', 'Selisih: batas halus di gelombang ke-', '', 1, 8, 1, 3),
    range('factor', 'Pangkat empat: celah dibagi', '', 1, 3, 0.5, 2),
  ],
  lesson: [
    { heading: 'Hanya yang muat', body: [
      'Di permukaan cermin sempurna, medan listrik yang sejajar cermin harus nol. Jadi gelombang di celah harus diam di kedua ujungnya, seperti senar gitar.',
      'Syaratnya: celah berisi 1, 2, 3, atau lebih setengah gelombang yang utuh. Di luar cermin, semua panjang gelombang boleh.',
    ], formulas: ['a = n λ/2, dengan n = 1, 2, 3, ...'], steps: [
      { text: 'Celah 600 nm, setengah gelombang 300 nm.', formula: '600 ÷ 300 = <b>2</b>, muat' },
      { text: 'Celah 600 nm, setengah gelombang 250 nm.', formula: '600 ÷ 250 = <b>2,4</b>, tidak muat' },
    ] },
    { heading: 'Energi titik nol', body: ['Menurut fisika kuantum, setiap gelombang yang boleh ada masih punya energi walaupun tidak ada cahaya. Besarnya setengah dari energi satu foton gelombang itu.'], formulas: [
      'E<sub>n</sub> = ½ ħω<sub>n</sub> = (πħc / 2a) n',
    ] },
    { heading: 'Mengurangkan dua jumlah besar', body: [
      'Jumlah energi semua gelombang tidak terbatas, baik di celah maupun di luar. Yang bisa diukur hanya selisihnya. Caranya: redam gelombang yang sangat pendek dengan batas halus, hitung kedua jumlah, kurangkan, lalu geser batasnya makin jauh.',
      'Batas itu masuk akal, karena cermin sungguhan tidak memantulkan gelombang yang sangat pendek. Selisihnya ternyata menuju satu angka, −1/24, berapa pun jauhnya batas.',
    ], steps: [
      { text: 'Batas di sekitar gelombang ke-1.', formula: '0,4603 − 0,5 = <b>−0,0397</b>' },
      { text: 'Batas di sekitar gelombang ke-3.', formula: '4,4586 − 4,5 = <b>−0,0414</b>' },
      { text: 'Batas di sekitar gelombang ke-8.', formula: '31,9584 − 32 = <b>−0,0416</b>' },
    ], formulas: ['E(a) = −πħc / 24a (satu dimensi)', 'F = −πħc / 24a²'] },
    { heading: 'Dari satu dimensi ke dunia kita', body: ['Di ruang tiga dimensi, gelombang bisa juga miring dan punya dua arah getar. Bila semuanya dihitung dengan cara yang sama, hasilnya sebanding dengan 1/a⁴. Tanda minus berarti menarik.'], formulas: [
      'P = −π² ħ c / (240 a⁴)',
    ], steps: [
      { text: 'Celah 1 µm.', formula: 'P = 1,3 × 10<sup>−27</sup> ÷ (10<sup>−6</sup>)⁴ = 0,0013 Pa = <b>1,3 mPa</b>' },
      { text: 'Celah menjadi setengahnya.', formula: '2⁴ = <b>16 kali</b>, jadi 20,8 mPa' },
    ] },
    { heading: 'Apakah ini bukti energi ruang hampa?', body: ['Belum tentu. Gaya yang sama bisa dihitung sebagai tarikan van der Waals antara muatan di kedua logam, tanpa memakai energi titik nol. Para fisikawan sepakat tentang besar gayanya, tetapi masih membahas apa artinya bagi ruang hampa.'] },
  ],
  tryThis: [
    'Pada Gelombang yang muat dengan celah 600 nm, cari semua setengah gelombang di penggeser yang muat. (100, 150, 200, 300, dan 600 nm.)',
    'Dengan setengah gelombang 300 nm, perlebar celah dari 600 nm. Pada celah berapa gelombangnya muat lagi? (900 nm, dengan n = 3.)',
    'Pada Selisih dua jumlah, geser batas dari 1 ke 8. Jumlahnya membesar berapa kali, dan selisihnya berubah seberapa? (Jumlahnya sekitar 69 kali, selisihnya hanya dari −0,0397 ke −0,0416.)',
    'Pada Pangkat empat, bagi celah dengan 3. Berapa kali tarikannya? (81 kali.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/measure'),
  sliders: [
    choice('topic', 'Yang diamati', [['sphere', 'Bola di atas pelat'], ['spring', 'Pelat yang ditahan pegas'], ['stick', 'Menempel lalu dilepas']]),
    range('gap', 'Bola: celah', 'nm', 100, 1000, 50, 200),
    range('radius', 'Bola: jari-jari', 'µm', 10, 200, 10, 100),
    range('rest', 'Pegas: celah bebas', 'nm', 150, 500, 50, 200),
    range('stiffness', 'Pegas: kekakuan', 'N/m', 0.05, 3, 0.05, 1),
    range('side', 'Pegas: sisi pelat', 'µm', 50, 200, 50, 100),
    range('rough', 'Pegas: tinggi tonjolan', 'nm', 30, 100, 10, 50),
  ],
  lesson: [
    { heading: 'Mengapa memakai bola', body: [
      'Dua pelat sulit dibuat sejajar pada celah sekecil ini. Bola tidak punya masalah itu: selalu ada satu titik terdekat. Bila celahnya jauh lebih kecil daripada jari-jari bola, bola bisa dianggap sebagai banyak cincin datar kecil, lalu tarikannya dijumlahkan.',
    ], formulas: ['F = π³ ħ c R / (360 a³), untuk a ≪ R', 'koreksi pertama ≈ −0,85 a/R'], steps: [
      { text: 'Bola 100 µm, celah 200 nm.', formula: 'F = <b>34 pN</b>' },
      { text: 'Celah 100 nm.', formula: '2³ = 8 kali, jadi <b>272 pN</b>' },
      { text: 'Koreksi pada celah 200 nm.', formula: '0,85 × 0,2 ÷ 100 = <b>0,17%</b>' },
    ] },
    { heading: 'Pengukuran yang pernah dilakukan', body: [
      'Tahun 1997, Lamoreaux memakai bandul puntir dan permukaan lengkung berlapis logam pada celah 0,6 sampai 6 µm. Kecocokan yang dilaporkan sekitar 5%, tetapi kemudian ada yang mempersoalkan koreksinya.',
      'Tahun 1998, Mohideen dan Roy memakai mikroskop gaya atom dengan bola pada celah 0,1 sampai 0,9 µm. Tahun 2002, Bressi dan rekan mengukur dua permukaan sejajar pada 0,5 sampai 3 µm, dengan ketelitian 15%.',
    ] },
    { heading: 'Logam dan suhu sungguhan', body: [
      'Medan masuk sedikit ke dalam logam, jadi logam sungguhan bukan cermin sempurna dan tarikannya lebih lemah. Untuk emas, skala jaraknya sekitar 136 nm. Bila celahnya tidak jauh lebih besar daripada itu, rumus di sini memberi hasil yang terlalu besar.',
      'Pada celah beberapa mikrometer, getaran panas dari medan ikut menarik. Pengukuran tahun 2011 dengan emas pada 0,7 sampai 7 µm menemukan pengaruh ini. Cara terbaik menghitung logam pada suhu ruang masih diperdebatkan.',
      'Listrik statis yang tersisa di permukaan juga menarik, jadi harus diukur dan dikurangkan.',
    ] },
    { heading: 'Pegas yang kalah', body: ['Gantung satu pelat pada pegas dengan celah bebas d. Tarikan Casimir naik sebagai 1/a⁴, sedangkan gaya pegas hanya naik lurus. Pelat bisa diam hanya bila kedua gaya sama besar di suatu celah.'], formulas: [
      'k (d − a) = π² ħ c A / (240 a⁴)',
      'k (d − a) a⁴ paling besar pada a = 4d/5',
      'k<sub>min</sub> = (5⁵/4⁴) × π² ħ c A / (240 d⁵)',
    ], steps: [
      { text: 'Pelat 100 µm × 100 µm, celah bebas 200 nm.', formula: 'k<sub>min</sub> = <b>0,496 N/m</b>' },
      { text: 'Celah bebas dua kali lebih lebar.', formula: '0,496 ÷ 2⁵ = <b>0,0155 N/m</b>' },
    ] },
    { heading: 'Komponen mikro yang lengket', body: [
      'Sakelar dan sensor mikro punya bagian bergerak yang sangat dekat satu sama lain. Bila sudah bersentuhan, celah yang tersisa hanya setinggi tonjolan permukaannya, jadi tarikannya jauh lebih kuat daripada saat menggantung. Pegas yang mampu menahan dari jauh bisa saja tidak mampu melepaskannya.',
      'Efek Casimir hanya salah satu penyebabnya. Lapisan air tipis, listrik statis, dan ikatan permukaan juga bisa membuat komponen menempel.',
    ] },
  ],
  tryThis: [
    'Pada Bola di atas pelat, pakai celah 200 nm lalu 100 nm. Mengapa tarikannya 8 kali, bukan 16 kali? (Bola memakai pangkat tiga: daerah terdekatnya ikut mengecil saat celah menyempit.)',
    'Cari setelan yang membuat rumus bola paling kasar. (Celah 1.000 nm dan jari-jari 10 µm: koreksi sekitar 8,5%.)',
    'Pada Pelat yang ditahan pegas dengan celah bebas 200 nm dan pelat 100 µm, cari kekakuan terkecil yang masih menahan. (0,5 N/m, pelat berhenti pada 164 nm. Pada 0,45 N/m pelat menempel.)',
    'Pada Menempel lalu dilepas dengan setelan awal, naikkan tonjolan sampai pelat terlepas. (100 nm belum cukup dengan 1 N/m. Dengan 2 N/m, 90 nm sudah cukup.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'casimir',
  title: 'Efek Casimir: Tarikan dari Ruang Hampa',
  summary: 'Dekatkan dua cermin tak bermuatan di ruang hampa, cari gelombang yang muat di celahnya, lalu lihat pegas kecil yang kalah oleh tarikannya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
