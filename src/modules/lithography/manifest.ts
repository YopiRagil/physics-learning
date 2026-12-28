import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-28-lithography-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/print'),
  sliders: [
    range('exposure', 'Banyak cahaya', '%', 40, 260, 10, 100),
    choice('step', 'Langkah yang dilihat', [['coat', 'Lapisi'], ['expose', 'Sinari'], ['develop', 'Kembangkan'], ['etch', 'Etsa'], ['strip', 'Buang sisa']], 'expose'),
    choice('shape', 'Pola topeng', [['lines', 'Garis'], ['posts', 'Kotak']]),
    range('layers', 'Jumlah lapis', '', 1, 3, 1, 1),
  ],
  lesson: [
    {
      heading: 'Mencetak dengan cahaya',
      body: [
        'Bagian-bagian di dalam cip terlalu kecil untuk dipotong atau dipasang satu per satu. Semuanya dicetak sekaligus memakai cahaya. Cara ini disebut litografi.',
        'Cahaya melewati topeng, yaitu kaca yang sebagian ditutup logam. Lensa lalu mengecilkan bayangannya ke wafer, kepingan silikon tipis tempat cip dibuat.',
      ],
      steps: [{ text: 'Garis 400 nm di topeng, diperkecil 4 kali:', formula: '400 nm / 4 = 100 nm di wafer' }],
    },
    {
      heading: 'Lima langkah',
      body: [
        'Lapisi: wafer diberi lapisan peka cahaya. Sinari: bagian yang kena cahaya jadi mudah larut. Kembangkan: bagian itu dilarutkan sehingga hilang.',
        'Etsa: lapisan biru yang tidak tertutup dikikis. Buang sisa: lapisan peka dibersihkan dan tinggal pola biru.',
        'Tekan Mulai untuk melihat semuanya berurutan. Ada juga lapisan peka yang bekerja terbalik: yang kena cahaya justru bertahan.',
      ],
    },
    {
      heading: 'Cahayanya harus pas',
      body: [
        'Tepi bayangan tidak benar-benar tajam. Di antara terang dan gelap, cahayanya berubah perlahan. Batas garis ada di tempat cahaya tepat cukup untuk membuat lapisan peka larut.',
        'Bila cahayanya kurang, celah terlalu sempit atau tidak terbuka sama sekali. Bila berlebihan, cahaya di tepi ikut melarutkan garis sehingga garisnya menipis.',
      ],
      steps: [
        { text: 'Cahaya 100%:', formula: 'garis 100 nm, pas' },
        { text: 'Cahaya 80%:', formula: 'garis 127 nm, terlalu lebar' },
        { text: 'Cahaya 150%:', formula: 'garis 63 nm, terlalu tipis' },
      ],
    },
    {
      heading: 'Lapis demi lapis',
      body: [
        'Cip dibangun seperti gedung bertingkat. Setelah satu lapis jadi, celahnya diisi bahan penyekat dan diratakan. Lalu lima langkah tadi diulang dengan topeng lain.',
        'Cip modern memerlukan puluhan lapis. Setiap topeng harus tepat di atas pola di bawahnya.',
      ],
    },
    {
      heading: 'Keselamatan',
      body: ['Litografi memakai cahaya ultraungu, yang merusak mata dan kulit. Bahan untuk mengembangkan dan mengetsa juga berbahaya. Proses ini hanya dikerjakan di pabrik dan laboratorium khusus, jadi jangan dicoba sendiri.'],
    },
  ],
  tryThis: [
    'Banyak cahaya berapa saja di slider yang membuat garisnya pas? (90%, 100%, dan 110%.)',
    'Mulai dari berapa persen celahnya terbuka? (70%. Garisnya masih terlalu lebar, 151 nm.)',
    'Naikkan cahaya sampai semua garis hilang. Berapa persen? (250%.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/resolve'),
  sliders: [
    choice('topic', 'Percobaan', [['orders', 'Garis terkecil'], ['water', 'Udara atau air'], ['focus', 'Kedalaman fokus']]),
    choice('light', 'Garis dan fokus: cahaya', [['g', '436 nm'], ['i', '365 nm'], ['krf', '248 nm'], ['arf', '193 nm'], ['wet', '193 nm lewat air'], ['euv', 'EUV 13,5 nm']], 'arf'),
    range('na', 'NA lensa', '', 0.3, 1.35, 0.01, 0.9),
    range('half', 'Garis: lebar garis', 'nm', 5, 400, 5, 110),
    choice('aim', 'Garis: arah cahaya', [['straight', 'Lurus'], ['tilted', 'Miring']]),
    range('shift', 'Fokus: wafer bergeser', 'nm', -300, 300, 10, 0),
  ],
  lesson: [
    {
      heading: 'Topeng menyebarkan cahaya',
      body: [
        'Garis-garis rapat di topeng bekerja seperti kisi. Cahaya yang lewat terpecah menjadi beberapa berkas, yang disebut orde: 0 lurus, lalu +1 dan −1 ke samping. Makin rapat garisnya, makin lebar sebarannya.',
        'Orde 0 saja hanya memberi cahaya rata. Pola baru muncul bila sedikitnya dua orde masuk lensa lalu bertemu lagi di wafer. Jadi lensa harus cukup lebar untuk menangkapnya.',
      ],
      formulas: ['sin θ<sub>m</sub> = m λ / (2 CD)'],
    },
    {
      heading: 'Garis terkecil',
      body: [
        'NA (bukaan numerik) menyatakan seberapa miring cahaya yang masih bisa dikumpulkan lensa. CD adalah lebar garis, di sini sama dengan lebar celahnya. Faktor k₁ bergantung pada cara menyinari.',
        'Dengan cahaya lurus, orde +1 dan −1 harus masuk bersama. Itu berarti k₁ sedikitnya 0,5. Bila cahayanya dimiringkan, orde 0 lewat satu sisi lensa dan satu orde lain lewat sisi seberangnya. Batasnya turun menjadi 0,25. Untuk sekali cetak, tidak ada cara yang lebih baik lagi.',
      ],
      formulas: ['CD = k₁ λ / NA', 'k₁ ≥ 0,25'],
      steps: [
        { text: '193 nm, NA 0,90, cahaya lurus:', formula: 'CD = 0,5 × 193 / 0,90 = 107 nm' },
        { text: 'Cahaya miring:', formula: 'CD = 0,25 × 193 / 0,90 = 54 nm' },
        { text: 'EUV 13,5 nm, NA 0,33, cahaya lurus:', formula: 'CD = 0,5 × 13,5 / 0,33 = 20,5 nm' },
      ],
    },
    {
      heading: 'Air di bawah lensa',
      body: [
        'NA = n sin θ. Di udara n = 1, jadi NA tidak bisa mencapai 1. Cahaya yang lebih miring memantul kembali ke dalam kaca lensa.',
        'Bila celah antara lensa dan wafer diisi air murni (n = 1,44 untuk cahaya 193 nm), cahaya itu bisa keluar. Di dalam air panjang gelombangnya juga memendek menjadi 134 nm. Alat yang memakai air mencapai NA 1,35.',
      ],
      formulas: ['NA = n sin θ'],
      steps: [
        { text: 'NA 1,35 di dalam air:', formula: 'sin θ = 1,35 / 1,44 → θ = 69,6°' },
        { text: 'Garis terkecil:', formula: 'CD = 0,25 × 193 / 1,35 = 36 nm' },
      ],
    },
    {
      heading: 'Kedalaman fokus',
      body: [
        'Bayangan hanya tajam di sekitar satu ketinggian. Lensa dengan NA besar mengumpulkan cahaya yang sangat miring, sehingga bayangannya cepat buram bila wafer naik atau turun.',
        'Karena NA dikuadratkan, memperbesar NA lebih merugikan kedalaman daripada menguntungkan ukuran garis. Itu sebabnya wafer harus sangat rata.',
      ],
      formulas: ['DOF = k₂ n λ / NA²'],
      steps: [
        { text: '193 nm, NA 0,90, di udara:', formula: 'DOF = 193 / 0,81 = 238 nm, jadi ±119 nm' },
        { text: '193 nm lewat air, NA 1,35:', formula: 'DOF = 1,44 × 193 / 1,82 = 152 nm' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus kedalaman fokus ini hanya taksiran, terutama untuk NA besar. Nilai k₂ = 1 memakai syarat beda lintasan seperempat gelombang.',
        'Tidak semua gabungan di slider pernah dibuat. Alat EUV yang ada memakai NA 0,33 dan 0,55. EUV diserap udara, air, dan kaca, jadi jalurnya hampa dan "lensanya" berupa cermin.',
        'Nama seperti "3 nm" pada cip adalah nama generasi. Itu bukan ukuran garis yang sebenarnya.',
      ],
    },
  ],
  tryThis: [
    'Pada "Garis terkecil" dengan 193 nm dan NA 0,90, garis terkecil berapa di slider yang tercetak dengan cahaya lurus, dan dengan cahaya miring? (110 nm dan 55 nm.)',
    'Pada NA 0,33 dengan cahaya lurus, cahaya mana yang bisa mencetak garis 30 nm? (Hanya EUV 13,5 nm.)',
    'Pada "Kedalaman fokus", geser wafer 100 nm. Bandingkan 193 nm NA 0,90 dengan 193 nm lewat air NA 1,35. (Yang pertama masih tajam, yang kedua buram.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/image'),
  sliders: [
    choice('topic', 'Yang dilihat', [['aerial', 'Bayangan di wafer'], ['double', 'Cetak ganda'], ['mirrors', 'Cermin EUV'], ['noise', 'Derau foton']]),
    range('half', 'Bayangan: lebar garis', 'nm', 30, 120, 2, 76),
    choice('aim', 'Bayangan: arah cahaya', [['straight', 'Lurus'], ['tilted', 'Miring']]),
    range('defocus', 'Bayangan: meleset dari fokus', 'nm', 0, 150, 10, 0),
    range('dose', 'Bayangan dan derau: dosis', 'mJ/cm²', 10, 80, 5, 30),
    range('overlay', 'Cetak ganda: meleset', 'nm', 0, 12, 1, 0),
    range('mirrors', 'EUV: jumlah cermin', '', 4, 14, 1, 10),
  ],
  lesson: [
    {
      heading: 'Bayangan sebagai jumlah gelombang',
      body: [
        'Setiap orde yang masuk lensa tiba di wafer sebagai gelombang datar. Terang di satu titik adalah kuadrat dari jumlah gelombangnya. Orde yang tidak masuk lensa tidak ikut dijumlahkan, sehingga tepi garis yang tajam di topeng menjadi lengkungan halus.',
        'Untuk garis dan celah yang sama lebar, a₀ = 1/2 dan a₁ = a₋₁ = 1/π. Orde 2 bernilai nol.',
      ],
      formulas: ['I(x) = |Σ a<sub>m</sub> e<sup>iφ<sub>m</sub></sup>|²', 'kontras = (I<sub>maks</sub> − I<sub>min</sub>) / (I<sub>maks</sub> + I<sub>min</sub>)'],
      steps: [
        { text: 'Cahaya miring, dua orde:', formula: 'kontras = 2 a₀ a₁ / (a₀² + a₁²) = 91%' },
        { text: 'Cahaya lurus, tiga orde, tepat di fokus:', formula: 'kontras = 100%' },
      ],
    },
    {
      heading: 'Mengapa cahaya dimiringkan',
      body: [
        'Bila wafer meleset dari fokus, setiap orde menempuh jarak tambahan yang bergantung pada kemiringannya. Pada cahaya lurus, orde 0 dan ±1 menjadi tidak serempak dan kontrasnya jatuh.',
        'Bila cahaya disetel miring tepat untuk jarak garisnya, orde 0 dan pasangannya sama miring terhadap sumbu lensa. Keduanya tertunda sama besar, jadi kontrasnya tidak berubah. Setelan ini hanya cocok untuk satu jarak garis.',
      ],
      steps: [
        { text: 'Garis 76 nm, lurus, meleset 40 nm:', formula: 'kontras 70%, garis 85 nm' },
        { text: 'Garis 76 nm, miring, meleset berapa pun di slider:', formula: 'kontras 91%, garis 73 nm' },
      ],
    },
    {
      heading: 'Batas larut menentukan lebar garis',
      body: [
        'Lapisan peka bereaksi seperti saklar: larut bila energi cahayanya melewati batas. Menaikkan dosis sama saja dengan menurunkan batas itu terhadap terangnya bayangan. Garisnya menipis.',
        'Makin curam bayangan di tepi garis, makin kecil pengaruh salah dosis.',
      ],
      steps: [{ text: 'Garis 40 nm, miring, dosis 25, 30, dan 35 mJ/cm²:', formula: '44, 38, dan 34 nm' }],
    },
    {
      heading: 'Cetak ganda',
      body: [
        'Garis dan celah 20 nm memerlukan k₁ = 0,14 pada 193 nm lewat air. Itu mustahil dengan sekali cetak. Jalan keluarnya: cetak garis nomor ganjil dulu, lalu garis nomor genap di celahnya. Tiap cetakan dua kali lebih longgar, k₁ = 0,28.',
        'Harganya adalah ketepatan. Bila cetakan kedua meleset 5 nm, celah di satu sisi tinggal 15 nm dan di sisi lain menjadi 25 nm.',
      ],
    },
    {
      heading: 'EUV: cermin yang boros',
      body: [
        'Cahaya 13,5 nm diserap hampir semua bahan, termasuk kaca. Karena itu dipakai cermin dari puluhan pasang lapisan tipis. Pantulan dari tiap pasang saling menguatkan bila tebalnya memenuhi syarat Bragg.',
        'Cermin seperti itu memantulkan sekitar 70%. Setelah sepuluh cermin hampir tidak ada yang tersisa, jadi sumber cahayanya harus sangat kuat.',
      ],
      formulas: ['m λ = 2 d cos θ', 'sisa = 0,70<sup>N</sup>'],
      steps: [
        { text: 'Datang tegak lurus, m = 1:', formula: 'd = 13,5 / 2 = 6,75 nm' },
        { text: 'Sepuluh cermin:', formula: '0,70¹⁰ = 2,8%' },
      ],
    },
    {
      heading: 'Derau foton',
      body: [
        'Cahaya datang sebagai butir. Satu foton EUV membawa 92 eV, sekitar 14 kali foton 193 nm. Untuk dosis yang sama, jumlahnya 14 kali lebih sedikit.',
        'Jumlah foton di setiap petak kecil berbeda-beda secara acak, dengan simpangan √N. Tepi garis jadi bergerigi. Dosis yang lebih besar meratakannya, tetapi tiap wafer perlu waktu lebih lama.',
      ],
      formulas: ['ΔN / N = 1 / √N'],
      steps: [
        { text: 'EUV 30 mJ/cm², petak 5 × 5 nm, 20% terserap:', formula: 'N = 102, derau 9,9%' },
        { text: '193 nm, dosis yang sama:', formula: 'N = 1.457, derau 2,6%' },
      ],
    },
    {
      heading: 'Batas model',
      body: ['Hitungan bayangan memakai cahaya tanpa polarisasi dan topeng yang sangat tipis. Pada NA 1,35, polarisasi sebenarnya berpengaruh besar. Penyebaran zat di dalam lapisan peka dan elektron yang dilepaskan foton EUV juga mengaburkan tepi, tetapi tidak dihitung. Batas larut, dosis 30 mJ/cm², dan serapan 20% adalah nilai contoh.'],
    },
  ],
  tryThis: [
    'Pada "Bayangan di wafer" dengan garis 76 nm dan cahaya lurus, mulai meleset berapa garisnya hilang? Lalu coba cahaya miring. (50 nm. Dengan cahaya miring garisnya bertahan.)',
    'Pada "Cermin EUV", dengan berapa cermin cahaya yang sampai mulai kurang dari 5%? (9 cermin, 4%.)',
    'Pada "Derau foton", dosis terkecil berapa di slider yang membuat derau EUV di bawah 8%? (50 mJ/cm², 7,7%.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'lithography',
  title: 'Litografi: Mencetak Cip dengan Cahaya',
  summary: 'Cetak pola cip dengan cahaya, topeng, dan lensa, cari garis terkecil yang masih mungkin, lalu lihat mengapa EUV butuh cermin dan banyak foton.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
