import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-colloid-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/glasses'),
  sliders: [
    choice('topic', 'Percobaan', [['light', 'Sinari dengan senter'], ['stand', 'Diamkan']]),
    range('drops', 'Air susu: banyak tetes', 'tetes', 1, 8, 1, 3),
    range('grain', 'Air tanah: besar butir', 'µm', 5, 50, 5, 20),
    range('depth', 'Tinggi air', 'cm', 6, 14, 1, 10),
  ],
  lesson: [
    {
      heading: 'Tiga gelas',
      body: [
        'Aduk gula, sedikit susu, dan sedikit tanah ke dalam tiga gelas air. Air gula tetap bening. Air susu dan air tanah menjadi keruh. Bedanya ada pada besar butir yang tercampur di dalamnya.',
        'Gula terurai menjadi molekul, kira-kira 1 nanometer (nm). Itu sepersejuta milimeter. Campuran seperti ini disebut larutan. Butir lemak susu ratusan kali lebih besar, tetapi masih terlalu kecil untuk dilihat mata. Campuran ini disebut koloid. Butir tanah lebih besar lagi, dan campurannya disebut suspensi.',
      ],
    },
    {
      heading: 'Senter menunjukkan bedanya',
      body: [
        'Pilih Sinari dengan senter. Di air susu, butir-butirnya membelokkan sebagian cahaya ke samping, ke mata kita. Berkas cahayanya jadi terlihat. Ini disebut efek Tyndall. Di air gula, molekulnya terlalu kecil. Cahaya yang dibelokkan terlalu sedikit untuk terlihat.',
        'Tambah tetes susu. Makin banyak butir, makin banyak cahaya yang tersebar, dan makin sedikit yang sampai ke dasar.',
      ],
      formulas: ['cahaya tersebar + cahaya yang sampai ke dasar = 100%'],
    },
    {
      heading: 'Diamkan, siapa yang turun?',
      body: [
        'Pilih Diamkan. Butir tanah lebih padat daripada air, jadi perlahan turun ke dasar. Air di atasnya menjadi jernih. Butir yang dua kali lebih lebar turun empat kali lebih cepat.',
        'Butir susu tetap melayang. Butirnya sangat kecil, sehingga dorongan molekul air dari segala arah terus mengaduknya. Lemak sedikit lebih ringan daripada air, jadi arahnya malah naik, tetapi hanya sekitar 1 mm sehari.',
      ],
      steps: [
        { text: 'Butir 20 µm turun 0,405 mm tiap detik. Tinggi air 10 cm sama dengan 100 mm.', formula: 'waktu = 100 mm ÷ 0,405 mm/detik' },
        { text: 'Hasilnya 247 detik.', formula: 'waktu = 4,1 menit' },
      ],
    },
    {
      heading: 'Di sekitar kita',
      body: [
        'Kabut adalah koloid: titik-titik air di udara. Karena itu sorot lampu mobil terlihat jelas saat berkabut. Cat, tinta, agar-agar, dan asap juga koloid.',
        'Coba sendiri dengan senter kecil di ruang gelap. Jangan memakai laser, dan jangan mengarahkan cahaya ke mata.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Semua butir tanah dianggap bulat dan sama besar. Tanah sungguhan berisi pasir yang turun dalam hitungan detik dan lempung yang melayang berhari-hari. Susu sungguhan juga berisi protein, tidak hanya lemak. Banyak cahaya yang tersebar per tetes adalah angka contoh.',
      ],
    },
  ],
  tryThis: [
    'Sinari dengan senter. Gelas mana yang berkasnya tidak terlihat? (air gula)',
    'Ubah susu dari 1 tetes menjadi 8 tetes. Berapa persen cahaya yang tersebar? (22,1% menjadi 86,5%)',
    'Diamkan butir tanah 20 µm di air 10 cm. Berapa lama sampai jernih? (4,1 menit)',
    'Ganti butirnya menjadi 10 µm. Jadi berapa kali lebih lama? (4 kali, menjadi 16,5 menit)',
    'Butir sebesar apa yang jernih dalam waktu kurang dari 1 menit di air 10 cm? (45 µm ke atas)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/height'),
  sliders: [
    choice('topic', 'Lihat', [['profile', 'Sebaran ketinggian'], ['race', 'Turun lawan menyebar']]),
    choice('material', 'Bahan partikel', [['plastic', 'Polistirena'], ['silica', 'Silika'], ['gold', 'Emas']]),
    range('size', 'Diameter partikel', 'nm', 20, 1000, 20, 200),
    choice('pull', 'Tarikan', [['1', 'Gravitasi (1 g)'], ['100', 'Pemusing 100 g'], ['1000', 'Pemusing 1.000 g']]),
  ],
  lesson: [
    {
      heading: 'Dua gerak yang berlawanan',
      body: [
        'Partikel yang lebih padat daripada air ditarik ke bawah. Pada saat yang sama, molekul air terus menumbuknya sehingga ia bergerak acak. Ini gerak Brown, yang dibahas di modul Gerak Brown. Gerak acak membuat partikel menyebar dari tempat yang padat ke tempat yang jarang, jadi melawan pengendapan.',
        'Akhirnya tercapai keseimbangan. Setiap saat, partikel yang turun sama banyak dengan yang naik.',
      ],
    },
    {
      heading: 'Panjang skala ℓ',
      body: [
        'Pada keseimbangan, jumlah partikel berkurang secara eksponensial dengan ketinggian, seperti udara di atmosfer. Setiap naik sejauh ℓ, jumlahnya tinggal 37%. Di sini kT adalah energi khas gerak panas, dan Δm adalah massa partikel dikurangi massa air yang digantikannya.',
        'Jean Perrin menghitung butir getah di bawah mikroskop pada awal abad ke-20. Dari sebaran ketinggiannya ia memperoleh bilangan Avogadro, dan hasil itu ikut meyakinkan orang bahwa atom benar-benar ada.',
      ],
      formulas: ['n(h) = n<sub>0</sub> e<sup>−h/ℓ</sup>', 'ℓ = kT / (Δm g)', 'Δm = (π d³/6)(ρ_p − ρ_air)'],
      steps: [
        { text: 'Polistirena 200 nm: volumenya 4,19 × 10⁻²¹ m³ dan selisih massa jenisnya 53 kg/m³.', formula: 'Δm = 2,22 × 10⁻¹⁹ kg' },
        { text: 'Pada 25 °C, kT = 4,12 × 10⁻²¹ J.', formula: 'ℓ = 4,12 × 10⁻²¹ / (2,22 × 10⁻¹⁹ × 9,81) = 1,89 mm' },
      ],
    },
    {
      heading: 'Ukuran yang menentukan',
      body: [
        'Δm sebanding dengan d³. Partikel yang dua kali lebih lebar punya ℓ delapan kali lebih pendek. Itu sebabnya partikel puluhan nanometer bisa tetap tersebar, sedangkan partikel beberapa mikrometer menumpuk di dasar.',
        'Bahan yang lebih padat juga memperpendek ℓ. Emas 40 nm sudah punya ℓ 0,684 mm, padahal polistirena sebesar itu ℓ-nya puluhan sentimeter.',
      ],
    },
    {
      heading: 'Siapa yang lebih cepat?',
      body: [
        'Pilih Turun lawan menyebar. Laju turun berasal dari hukum Stokes, yang dibahas di modul Tegangan Permukaan dan Viskositas. Waktu turun sebanding dengan h, tetapi waktu menyebar sebanding dengan h². Jadi hasilnya juga bergantung pada tinggi wadah. Kedua waktu itu berhubungan lewat ℓ = D/v.',
      ],
      formulas: ['v = Δm g / (3π η d)', 't_turun = h/v', 't_sebar = h²/(2D)', 'D = kT / (3π η d)'],
    },
    {
      heading: 'Pemusing (sentrifus)',
      body: [
        'Pemusing memutar tabung sangat cepat sehingga tarikannya setara ratusan atau ribuan kali g. ℓ mengecil dan laju turun membesar dengan kelipatan yang sama. Polistirena 200 nm perlu 89,2 hari untuk turun 1 cm di meja, tetapi hanya 21,4 jam di pemusing 100 g.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Partikel dianggap bulat, sama besar, dan sangat encer. Bila padat, partikel saling menghalangi dan tidak bisa menumpuk lebih rapat daripada ukurannya sendiri. Tarikan pemusing dianggap sama di seluruh tabung. Airnya dianggap benar-benar tenang; beda suhu kecil saja sudah menimbulkan aliran yang mengaduk partikel.',
      ],
    },
  ],
  tryThis: [
    'Polistirena 200 nm pada gravitasi biasa. Berapa ℓ-nya? (1,89 mm)',
    'Ubah diameternya menjadi 100 nm. Berapa kali ℓ membesar? (8 kali, menjadi 15,1 mm)',
    'Ganti bahan menjadi silika 100 nm. Berapa bagian yang ada di separuh atas? (0,2%)',
    'Turun lawan menyebar, polistirena, 1 g. Mulai diameter berapa turun lebih cepat? (160 nm)',
    'Naikkan tarikan dari 1 g ke 1.000 g. Berapa kali ℓ mengecil? (1.000 kali)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/dlvo'),
  sliders: [
    choice('topic', 'Lihat', [['energy', 'Dua partikel mendekat'], ['clump', 'Menggumpal'], ['river', 'Sungai bertemu laut']]),
    range('salt', 'Garam (dua topik pertama)', 'mM', 5, 200, 5, 10),
    range('volts', 'Potensial permukaan (negatif)', 'mV', 15, 60, 5, 30),
    range('radius', 'Jari-jari partikel', 'nm', 25, 200, 25, 100),
  ],
  lesson: [
    {
      heading: 'Mengapa tidak langsung menempel?',
      body: [
        'Partikel koloid terus bertabrakan karena gerak Brown. Pada jarak dekat ada gaya tarik van der Waals. Tanpa penghalang, setiap tabrakan akan menempelkan dua partikel, lalu gumpalannya membesar dan mengendap.',
        'Penghalangnya sering berupa muatan. Permukaan partikel di air biasanya bermuatan dan dikelilingi awan ion berlawanan tanda. Saat dua awan bertumpang tindih, partikel saling menolak. Teori yang menjumlahkan tarikan dan tolakan ini disebut DLVO, dari Derjaguin, Landau, Verwey, dan Overbeek.',
      ],
    },
    {
      heading: 'Tarik ditambah tolak',
      body: [
        'Untuk dua bola berjari-jari a dengan celah h yang jauh lebih kecil daripada a, tarikannya sebanding dengan 1/h. A adalah konstanta Hamaker. Di sini dipakai 1,3 × 10⁻²⁰ J, contoh untuk polistirena di air. Tolakannya meluruh secara eksponensial. ψ adalah potensial permukaan.',
        'Jumlah keduanya bisa membentuk bukit energi. Energi gerak panas hanya beberapa kT, jadi bukit puluhan kT hampir tidak pernah terlewati.',
      ],
      formulas: ['V(h) = Z e<sup>−κh</sup> − A a/(12 h)', 'Z = 32π ε a (kT/e)² tanh²(eψ/4kT)'],
      steps: [
        { text: 'Garam 10 mM, −30 mV, jari-jari 100 nm: awan ionnya setebal 3,04 nm.', formula: 'V_puncak = 38,9 kT' },
        { text: 'Garam dinaikkan menjadi 100 mM: awan ionnya tinggal 0,96 nm.', formula: 'V_puncak = 6,35 kT' },
      ],
    },
    {
      heading: 'Garam menipiskan awan ion',
      body: [
        'Tebal awan ion disebut panjang Debye, 1/κ. Makin banyak garam, makin tipis awannya, dan makin dekat partikel bisa mendekat sebelum ditolak. Di jarak sedekat itu tarikan sudah kuat, jadi bukitnya merendah.',
        'Pada garam kritis, puncak bukit tepat nol. Di atas kadar itu, tidak ada lagi bukit di atas nol yang menahan partikel. Untuk contoh −30 mV nilainya 147 mM. Nilai ini tidak bergantung pada jari-jari, karena tarikan dan tolakan sama-sama sebanding dengan a.',
      ],
      formulas: ['1/κ = 0,304 nm / √c (garam 1:1, 25 °C, c dalam mol/L)', 'garam kritis: κ = 12 Z/(e A a), dengan e = 2,718'],
    },
    {
      heading: 'Seberapa cepat menggumpal?',
      body: [
        'Pilih Menggumpal. Bila semua pertemuan menempel, waktu sampai jumlah gumpalan tinggal separuh hanya ditentukan oleh difusi (Smoluchowski). Bukit energi memperlambatnya dengan faktor W, yaitu banyaknya pertemuan untuk satu kali menempel (Fuchs).',
        'Kata stabil di sini berarti lambat. Koloid dengan bukit tinggi tetap akan menggumpal, tetapi waktunya bisa jauh lebih lama daripada umur manusia.',
      ],
      formulas: ['t<sub>½</sub> = W × 3η / (4 kT n)', 'W kira-kira sebanding dengan e<sup>V<sub>puncak</sub>/kT</sup>'],
    },
    {
      heading: 'Muara dan delta',
      body: [
        'Pilih Sungai bertemu laut. Lempung halus di air sungai saling menolak dan tetap melayang. Begitu bercampur air laut, garam menghapus bukitnya. Lempung menggumpal, turun lebih cepat, dan ikut membentuk endapan muara.',
        'Garam bukan satu-satunya sebab. Air sungai juga melambat di muara, sehingga pasir dan lanau turun tanpa perlu menggumpal. Zat dari makhluk hidup pun bisa merekatkan lumpur. Peran tiap sebab berbeda di setiap sungai.',
        'Pengolahan air memakai gagasan serupa: ion bermuatan besar seperti aluminium ditambahkan agar kotoran halus menggumpal dan mudah disaring.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Potensial permukaan dianggap tetap saat garam berubah. Rumusnya memakai pendekatan celah kecil dan awan ion yang sedikit bertumpang tindih, jadi hanya perkiraan bila 1/κ mendekati jari-jari. Pada celah di bawah 1 nm, molekul air dan kekasaran permukaan ikut berpengaruh.',
        'Lempung berbentuk lempeng, bukan bola, dan air laut juga mengandung kalsium dan magnesium. Jadi angka garam kritis di sini tidak bisa dipakai untuk sungai tertentu. Banyak koloid lain dijaga oleh lapisan molekul, bukan oleh muatan.',
      ],
    },
  ],
  tryThis: [
    'Dua partikel mendekat dengan garam 10 mM, −30 mV, dan 100 nm. Berapa tinggi bukitnya? (38,9 kT)',
    'Naikkan garamnya. Mulai berapa tidak ada lagi bukit di atas nol? (150 mM pada slider; garam kritisnya 147 mM)',
    'Ubah jari-jari dari 100 nm menjadi 50 nm pada garam 10 mM. Berapa kali bukitnya berubah? (menjadi separuh, 19,5 kT)',
    'Menggumpal dengan garam 90 mM. Berapa lama sampai tinggal separuh? (56 detik, dengan W = 8,25)',
    'Sungai bertemu laut. Mulai potensial berapa lumpurnya tidak menggumpal cepat di laut? (−45 mV, garam kritisnya 651 mM)',
  ],
};

const manifest: ModuleManifest = {
  id: 'colloid',
  title: 'Koloid: Melayang atau Menggumpal',
  summary: 'Mengapa susu tetap keruh tetapi air berlumpur menjadi jernih, bagaimana gerak Brown melawan gravitasi, dan mengapa garam membuat partikel menggumpal.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
