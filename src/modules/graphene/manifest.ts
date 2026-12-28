import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-graphene-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/forms'),
  sliders: [
    choice('topic', 'Percobaan', [['forms', 'Bentuk karbon'], ['peel', 'Mengupas grafit'], ['roll', 'Menggulung lembaran']]),
    choice('form', 'Bentuk karbon', [['graphite', 'Grafit'], ['graphene', 'Grafena'], ['tube', 'Nanotabung'], ['ball', 'Bola C₆₀'], ['diamond', 'Intan']]),
    range('thickness', 'Mengupas: tebal grafit awal', 'mm', 0.1, 2, 0.1, 1),
    range('rings', 'Menggulung: segi enam keliling', '', 6, 16, 1, 10),
  ],
  lesson: [
    {
      heading: 'Satu jenis atom, banyak bentuk',
      body: [
        'Intan dan isi pensil sama-sama tersusun dari karbon. Yang berbeda hanya cara atomnya tersambung.',
        'Di intan tiap atom memegang empat tetangga ke segala arah. Karena itu intan sangat keras.',
        'Di grafit tiap atom memegang tiga tetangga dan membentuk lembaran segi enam. Lembarannya bertumpuk, dan ikatan antarlembar lemah. Itu sebabnya pensil meninggalkan bekas: lapisan grafit tergeser dan menempel di kertas.',
      ],
    },
    {
      heading: 'Grafena: satu lembar saja',
      body: [
        'Satu lapis grafit disebut grafena. Tebalnya hanya satu atom.',
        'Jarak antarlapis di grafit 0,335 nm. Satu nanometer (nm) adalah sepersejuta milimeter. Jadi kita bisa menghitung banyak lapis di grafit setebal 1 mm.',
      ],
      steps: [
        { text: 'Ubah satuannya:', formula: '1 mm = 1.000.000 nm' },
        { text: 'Bagi dengan jarak antarlapis:', formula: '1.000.000 / 0,335 ≈ 2,99 juta lapis' },
      ],
    },
    {
      heading: 'Mengupas dengan pita perekat',
      body: [
        'Pada tahun 2004 peneliti di Manchester mendapat grafena dengan pita perekat. Grafit ditempel di pita, lalu dibelah berulang-ulang.',
        'Tiap belahan membuat lapisannya tinggal separuh. Dari hampir tiga juta lapis, cukup 22 belahan untuk sampai ke satu lapis. Dalam kenyataan belahannya tidak rata, jadi serpihan tertipis harus dicari dengan mikroskop.',
      ],
    },
    {
      heading: 'Digulung menjadi tabung, ditutup menjadi bola',
      body: [
        'Bayangkan lembaran segi enam digulung sampai kedua tepinya bertemu. Hasilnya nanotabung. Makin banyak segi enam di sekelilingnya, makin besar garis tengahnya.',
        'Untuk membuat bola, segi enam saja tidak cukup. Bola C₆₀ punya 60 atom, 20 segi enam, dan 12 segi lima. Polanya sama dengan bola sepak klasik.',
      ],
      steps: [
        { text: '10 segi enam, masing-masing selebar 0,246 nm:', formula: 'keliling 2,46 nm' },
        { text: 'Bagi dengan π:', formula: 'garis tengah 0,78 nm' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Bola dan garis hanya lambang. Atom sungguhan tidak punya tepi yang jelas, dan ikatan bukan batang.',
        'Tabung dan bola sungguhan tidak dibuat dengan menggulung lembaran satu per satu. Keduanya tumbuh langsung dari gas panas yang berisi karbon.',
        'Jangan mencoba membuat serbuk karbon atau menghirupnya. Cukup lihat di layar.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan grafit dan intan. Bentuk mana yang punya jarak antarlapis? (Grafit, 0,335 nm. Intan tidak berlapis.)',
    'Bentuk mana yang ikatannya paling panjang? (Intan, 0,154 nm.)',
    'Pilih Mengupas grafit dan mulai dari 0,1 mm. Berapa belahan yang diperlukan? (19 belahan, dari sekitar 0,3 juta lapis.)',
    'Tebalkan grafit dari 1 mm menjadi 2 mm. Berapa belahan tambahannya? (Hanya satu: 22 menjadi 23.)',
    'Pilih Menggulung lembaran. Berapa segi enam agar garis tengahnya paling dekat dengan 1 nm? (13 segi enam, 1,02 nm.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/strength'),
  sliders: [
    choice('topic', 'Percobaan', [['pull', 'Menarik satu lapis'], ['duel', 'Lawan baja'], ['light', 'Cahaya menembus']]),
    range('load', 'Menarik: tarikan per lebar', 'N/m', 5, 50, 1, 30),
    choice('compare', 'Lawan baja: disamakan', [['thickness', 'Tebalnya'], ['mass', 'Massanya']]),
    range('steel', 'Lawan baja: kekuatan baja (contoh)', 'GPa', 0.4, 2, 0.1, 1),
    range('layers', 'Cahaya: banyak lapis', '', 1, 40, 1, 5),
  ],
  lesson: [
    {
      heading: 'Menarik lembaran setebal satu atom',
      body: [
        'Tegangan adalah gaya dibagi luas penampang. Untuk grafena, tebalnya lebih baik dipisahkan dulu. Kita memakai tarikan per meter lebar, dalam N/m.',
        'Kekakuan grafena yang terukur sekitar 340 N/m. Bila dibagi tebal 0,335 nm, hasilnya setara modulus Young sekitar 1.000 GPa. Baja sekitar 200 GPa.',
      ],
      formulas: ['σ = F / A = (F / lebar) / tebal', '340 N/m / 0,335 nm ≈ 1.015 GPa'],
    },
    {
      heading: 'Sampai putus',
      body: [
        'Mula-mula regangan sebanding dengan tarikan. Pada tarikan besar ikatannya melunak, sehingga kurvanya melengkung. Puncaknya adalah batas putus.',
        'Pada tarikan 30 N/m regangannya 11,5%, padahal garis lurus hanya memberi 8,8%.',
      ],
      formulas: ['tarikan = 340 ε − 690 ε²'],
      steps: [
        { text: 'Puncak kurva:', formula: '41,9 N/m' },
        { text: 'Bagi dengan 0,335 nm:', formula: '125 GPa' },
        { text: 'Makalah asalnya memberi:', formula: '42 N/m, sekitar 130 GPa' },
      ],
    },
    {
      heading: 'Baca angka itu dengan hati-hati',
      body: [
        'Angka 130 GPa diukur dengan menekan membran selebar sekitar satu mikrometer. Lembaran sekecil itu bisa bebas dari cacat.',
        'Lembaran besar punya sambungan butir, lubang, dan robekan, jadi putus pada tegangan yang lebih rendah. Benda sehari-hari tidak menjadi sekuat ini hanya karena diberi grafena.',
      ],
    },
    {
      heading: 'Lawan baja',
      body: [
        'Dengan tebal yang sama, perbandingannya sama dengan perbandingan tegangan putus. Dengan massa yang sama, baja harus lebih tipis karena lebih rapat. Baja setipis itu tidak ada; ini hanya hitungan.',
        'Massa satu lapis bisa dihitung dari kisinya. Satu sel berisi 2 atom karbon dan luasnya 0,0524 nm².',
      ],
      steps: [
        { text: 'Massa satu meter persegi:', formula: '0,76 mg' },
        { text: 'Tebal sama, baja 1 GPa:', formula: 'grafena menahan 125 kali lebih besar' },
        { text: 'Massa sama, baja 1 GPa:', formula: '432 kali lebih besar' },
      ],
    },
    {
      heading: 'Cahaya yang terserap',
      body: [
        'Satu lapis menyerap sekitar 2,3% cahaya tampak. Angka ini hampir tidak bergantung pada warna, dan sama dengan π kali tetapan struktur halus α ≈ 1/137.',
        'Untuk lapisan setebal satu atom, 2,3% itu banyak. Karena itu satu lapis grafena bisa terlihat.',
      ],
      formulas: ['T = (1 − πα)<sup>N</sup>'],
      steps: [
        { text: '1 lapis:', formula: '97,7% lolos' },
        { text: '5 lapis:', formula: '89,1% lolos' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kurva tarikan dianggap sama ke semua arah, dan getaran panas diabaikan. Kekuatan baja di slider hanya contoh; baja sungguhan sangat beragam.',
        'Serapan dihitung per lapis tanpa pantulan. Untuk tumpukan tebal rumus ini makin kasar.',
      ],
    },
  ],
  tryThis: [
    'Naikkan tarikan sedikit demi sedikit. Nilai mana yang pertama kali membuat lembaran putus? (42 N/m, karena batasnya 41,9 N/m.)',
    'Bandingkan regangan pada 10 N/m dan 40 N/m. Apakah menjadi empat kali? (Tidak: 3,1% menjadi 19,4%, lebih dari enam kali.)',
    'Pilih Lawan baja dan ganti tebal sama menjadi massa sama. Berapa tebal bajanya? (Turun dari 0,335 nm menjadi 0,097 nm.)',
    'Dengan tebal sama, pilih baja 2 GPa. Berapa kali grafena masih lebih kuat? (Sekitar 63 kali, separuh dari baja 1 GPa.)',
    'Pilih Cahaya menembus. Berapa lapis agar kurang dari separuh cahaya yang lolos? (30 lapis, lolos 49,9%.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bands'),
  sliders: [
    choice('topic', 'Percobaan', [['zone', 'Pita energi'], ['cone', 'Kerucut Dirac'], ['tube', 'Nanotabung (n, m)']]),
    range('hop', 'Energi lompatan t', 'eV', 2.5, 3.1, 0.1, 2.8),
    range('photon', 'Kerucut: energi foton', 'eV', 0.2, 3, 0.1, 1.6),
    range('n', 'Nanotabung: n', '', 6, 12, 1, 10),
    range('m', 'Nanotabung: m (paling besar n)', '', 0, 12, 1, 0),
  ],
  lesson: [
    {
      heading: 'Lompatan antaratom',
      body: [
        'Tiap atom karbon memakai tiga elektron untuk ikatan di bidang lembaran. Elektron keempat ada di orbital p yang tegak, dan bisa melompat ke atom tetangga. Kekuatan lompatan ditulis t, sekitar 2,8 eV.',
        'Kisi sarang lebah punya dua atom tiap sel, A dan B. Atom A hanya bertetangga dengan B. Jumlah tiga gelombang dari tiga tetangga itu disebut f(k).',
      ],
      formulas: ['f(k) = Σ e<sup>i k·δ<sub>j</sub></sup>, j = 1, 2, 3', 'E = ± t |f(k)|'],
    },
    {
      heading: 'Titik K: tiga gelombang saling meniadakan',
      body: [
        'Di Γ ketiga gelombang sefase, |f| = 3, dan jarak kedua pita 6t. Di M jaraknya 2t.',
        'Di K ketiga gelombang berbeda fase 120°, sehingga jumlahnya nol. Kedua pita bersentuhan di sana, tanpa celah. Di grafena netral pita bawah tepat penuh dan pita atas kosong.',
      ],
      steps: [
        { text: 't = 2,8 eV, di Γ:', formula: 'jarak pita 16,8 eV' },
        { text: 'Di M:', formula: 'jarak pita 5,6 eV' },
        { text: 'Di K:', formula: '0' },
      ],
    },
    {
      heading: 'Kerucut dan laju tetap',
      body: [
        'Di dekat K energi naik lurus dengan jarak k dari titik K. Kemiringannya memberi laju yang tidak bergantung pada energi, sekitar 10⁶ m/s. Ini mirip cahaya, tetapi sekitar 330 kali lebih lambat.',
        'Karena tidak ada celah, foton berenergi rendah pun dapat diserap. Elektron naik tegak dari −E/2 ke +E/2.',
      ],
      formulas: ['E = ± ħ v<sub>F</sub> |k|', 'v<sub>F</sub> = 3 t a<sub>cc</sub> / (2ħ)'],
      steps: [
        { text: 't = 2,8 eV dan a<sub>cc</sub> = 0,142 nm:', formula: 'v<sub>F</sub> = 0,91 × 10⁶ m/s' },
        { text: 'Laju 10⁶ m/s memerlukan:', formula: 't ≈ 3,1 eV' },
      ],
    },
    {
      heading: 'Nanotabung (n, m)',
      body: [
        'Tabung ditentukan oleh vektor yang mengelilinginya: n langkah a₁ dan m langkah a₂. Setelah satu keliling, gelombang elektron harus bertemu dengan dirinya sendiri. Jadi hanya sebagian garis k yang boleh.',
        'Bila salah satu garis itu melewati K, tabungnya tanpa celah. Ini terjadi bila n − m habis dibagi 3. Bila tidak, garis terdekat berjarak 2/(3d) dari K dan muncul celah.',
      ],
      formulas: ['d = a √(n² + nm + m²) / π, a = √3 a<sub>cc</sub> = 0,246 nm', 'E<sub>g</sub> = 2 t a<sub>cc</sub> / d'],
      steps: [
        { text: '(10, 0), selisih 10:', formula: 'd = 0,78 nm, celah 1,02 eV' },
        { text: '(9, 0), selisih 9:', formula: 'd = 0,7 nm, celah 0' },
        { text: '(10, 10), selisih 0:', formula: 'd = 1,36 nm, celah 0' },
      ],
    },
    {
      heading: 'Akibatnya bagi alat elektronik',
      body: [
        'Tanpa celah, arus di grafena sulit dimatikan. Ini penghalang utama untuk saklar digital. Nanotabung semikonduktor punya celah, tetapi jenisnya harus dipilah dan disusun rapi. Keduanya masih menjadi bahan penelitian.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Hanya lompatan ke tetangga terdekat yang dihitung. Tolakan antarelektron, getaran, dan zat di bawah lembaran diabaikan.',
        'Lengkungan dinding diabaikan. Pada tabung n − m kelipatan 3 yang bukan (n, n), lengkungan bisa membuka celah kecil. Untuk tabung yang sangat sempit, rumus celah ini kasar.',
      ],
    },
  ],
  tryThis: [
    'Pilih Pita energi dan ubah t. Titik mana yang jarak pitanya tidak berubah? (K, selalu 0.)',
    'Pilih Kerucut Dirac. Nilai t berapa yang memberi laju paling dekat dengan 10⁶ m/s? (3,1 eV, sekitar 1.003 km/s.)',
    'Turunkan energi foton dari 1,6 menjadi 0,8 eV. Apa yang terjadi pada jarak dari K? (Menjadi separuh, 1,34 menjadi 0,67 per nm.)',
    'Pilih Nanotabung, m = 0. Nilai n mana saja yang tanpa celah? (6, 9, dan 12.)',
    'Dengan n = 10, cari semua m yang memberi celah nol. (m = 1, 4, 7, dan 10.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'graphene',
  title: 'Grafena dan Nanotabung',
  summary: 'Karbon setebal satu atom: kupas dari grafit, tarik sampai putus, lalu gulung menjadi tabung yang bisa bersifat logam atau semikonduktor.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
