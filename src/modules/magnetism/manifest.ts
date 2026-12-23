import type { LevelConfig, ModuleManifest } from '@/core/types';

// Magnetism and induction module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Ideal models: uniform field, non-relativistic charge,
// square coil with fixed area, frictionless rails with negligible self-inductance.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/lorentz'),
  sliders: [
    {
      id: 'particle',
      label: 'Partikel',
      kind: 'choice',
      options: [
        { value: 'elektron', label: 'Elektron' },
        { value: 'positron', label: 'Positron' },
      ],
      default: 'elektron',
    },
    { id: 'speed', label: 'Kecepatan (v)', kind: 'range', unit: '× 10⁶ m/s', min: 2, max: 6, step: 0.5, default: 4 },
    { id: 'field', label: 'Medan magnet (B)', kind: 'range', unit: 'mT', min: 2, max: 6, step: 0.5, default: 3 },
  ],
  lesson: [
    {
      heading: 'Medan magnet',
      body: [
        'Magnet dan arus listrik menciptakan medan magnet di sekitarnya. Besarnya dinyatakan dengan B, dan satuannya tesla (T). Sebagai gambaran: medan magnet Bumi sekitar 25 sampai 65 µT, magnet kulkas sekitar beberapa mT, dan mesin pemindai MRI 1,5 sampai 3 T. Pada simulasi ini medan seragam B mengarah menjauhi kita, dari kutub N di depan ke kutub S di belakang (panah abu-abu). Di buku, arah ini sering dilambangkan dengan tanda ×.',
      ],
    },
    {
      heading: 'Gaya pada muatan yang bergerak',
      body: [
        'Muatan yang diam tidak merasakan gaya magnet. Muatan yang bergerak (kecuali bila geraknya sejajar medan) merasakan gaya magnet yang tegak lurus terhadap kecepatan dan terhadap medan. Bila kecepatan tegak lurus medan, besarnya:',
      ],
      formulas: ['F = |q| · v · B'],
      steps: [
        { text: 'Arahnya mengikuti aturan tangan kanan untuk muatan positif dan berlawanan untuk muatan negatif. Karena itu elektron dan positron berputar berlawanan arah.' },
      ],
    },
    {
      heading: 'Gerak melingkar',
      body: [
        'Karena gaya magnet selalu tegak lurus terhadap kecepatan, gaya ini tidak melakukan kerja: laju dan energi kinetik partikel tidak berubah, hanya arahnya. Gaya yang selalu tegak lurus kecepatan dan besarnya tetap membuat partikel bergerak melingkar, dengan gaya magnet sebagai gaya sentripetal.',
      ],
      steps: [
        { text: 'Gaya magnet sama dengan gaya sentripetal:', formula: '|q| v B = m v² / r' },
        { text: 'Jari-jari lintasan:', formula: 'r = m v / (|q| B)' },
        { text: 'Periode (waktu satu putaran, keliling dibagi laju):', formula: 'T = 2π r / v = 2π m / (|q| B)' },
        { text: 'Periode tidak bergantung pada kecepatan: partikel yang lebih cepat membuat lingkaran lebih besar tetapi selesai dalam waktu yang sama.' },
        { text: 'Contoh dari simulasi: elektron, v = 4,0 × 10⁶ m/s, B = 3,0 mT:', formula: 'r = (9,109 × 10⁻³¹ · 4,0 × 10⁶) / (1,602 × 10⁻¹⁹ · 3,0 × 10⁻³) = 7,58 mm' },
        { text: 'Periodenya T = 11,9 ns, jadi frekuensi putarnya sekitar 84 MHz. Energi kinetiknya 45,5 eV dan tetap.' },
      ],
    },
    {
      heading: 'Elektron dan positron',
      body: [
        'Positron adalah pasangan antimateri elektron: massanya sama, tetapi muatannya +e. Dengan kecepatan dan medan yang sama, jari-jari dan periodenya sama dengan elektron, tetapi arah putarnya berlawanan. Elektron berputar searah jarum jam, positron berlawanan arah jarum jam (medan masuk bidang).',
      ],
    },
    {
      heading: 'Di mana ini dipakai',
      body: [
        'Spektrometer massa memisahkan partikel bermuatan menurut massanya: dengan v, B, dan muatan yang sama, jari-jari r sebanding dengan m. Siklotron memanfaatkan periode yang tidak bergantung pada laju: partikel dipercepat berulang kali oleh medan listrik yang berganti arah tepat setiap setengah putaran. Medan magnet juga dipakai untuk membelokkan berkas elektron, dan bersama medan listrik dipakai Thomson untuk menentukan e / m elektron (lihat modul Listrik Statis).',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Medan dianggap seragam dan tegak lurus kecepatan, jadi lintasannya lingkaran (pada sudut lain lintasannya heliks). Gerak dihitung non-relativistik (kecepatan paling besar 2% kecepatan cahaya), dan radiasi dari partikel yang dipercepat diabaikan. Elektron mengitari dalam nanodetik, jadi gerak diperlambat 2 × 10⁸ kali supaya terlihat. Panjang panah v dan F tidak sebanding dengan nilainya; hanya arahnya yang menggambarkan.',
      ],
    },
  ],
  tryThis: [
    'Naikkan kecepatan dengan B tetap. Apa yang terjadi pada jari-jari, dan apa yang tidak berubah pada periode (lihat kecepatan putar titik)?',
    'Gandakan B dengan kecepatan tetap. Apa yang terjadi pada jari-jari dan periode? Cocokkan dengan rumus.',
    'Ganti elektron dengan positron. Apa yang berubah pada arah putar, dan apa yang tidak berubah pada jari-jari?',
    'Perhatikan energi kinetik di daftar angka saat kamu mengubah B. Mengapa medan magnet tidak mengubah energi kinetik partikel?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/generator'),
  sliders: [
    { id: 'field', label: 'Medan magnet (B)', kind: 'range', unit: 'T', min: 0.2, max: 1, step: 0.1, default: 0.5 },
    { id: 'turns', label: 'Jumlah lilitan (N)', kind: 'range', unit: '', min: 10, max: 200, step: 10, default: 50 },
    { id: 'frequency', label: 'Frekuensi putar (f)', kind: 'range', unit: 'Hz', min: 0.5, max: 2, step: 0.25, default: 1 },
  ],
  lesson: [
    {
      heading: 'Fluks magnet',
      body: [
        'Fluks magnet (Φ) mengukur banyaknya garis medan yang menembus sebuah luas. Untuk medan seragam B dan bidang seluas A, dengan θ sudut antara medan dan garis tegak lurus (normal) bidang itu:',
      ],
      formulas: ['Φ = B · A · cos θ'],
      steps: [
        { text: 'Satuannya weber (Wb = T·m²). Besar fluks paling besar bila bidang tegak lurus medan (θ = 0° atau 180°), dan nol bila bidang sejajar medan (θ = 90°). Kumparan dengan N lilitan memiliki fluks gandeng N Φ.' },
      ],
    },
    {
      heading: 'Hukum Faraday dan hukum Lenz',
      body: [
        'Faraday menemukan bahwa perubahan fluks magnet menimbulkan gaya gerak listrik (GGL) pada kumparan. GGL timbul karena fluks berubah, bukan karena fluks besar: fluks yang besar tetapi tetap tidak menimbulkan GGL.',
      ],
      formulas: ['ε = −N · dΦ / dt'],
      steps: [
        { text: 'Tanda minus adalah hukum Lenz: arus induksi mengalir dalam arah yang menimbulkan medan magnet yang melawan perubahan fluks. Ini bentuk kekekalan energi.' },
      ],
    },
    {
      heading: 'Generator sederhana',
      body: [
        'Kumparan yang diputar dalam medan magnet mengubah sudut θ terus menerus, sehingga fluksnya terus berubah. Bila diputar dengan frekuensi sudut ω, maka θ = ω t.',
      ],
      steps: [
        { text: 'Fluks gandeng:', formula: 'N Φ = N B A cos ωt' },
        { text: 'GGL adalah negatif turunannya terhadap waktu:', formula: 'ε = N B A ω sin ωt' },
        { text: 'GGL maksimum dan GGL efektif (nilai yang dipakai untuk tegangan listrik bolak-balik):', formula: 'ε<sub>maks</sub> = N B A ω,   ε<sub>ef</sub> = ε<sub>maks</sub> / √2' },
        { text: 'Contoh dari simulasi: N = 50, B = 0,50 T, A = 0,020 m², f = 1,0 Hz sehingga ω = 6,28 rad/s:', formula: 'ε<sub>maks</sub> = 50 · 0,50 · 0,020 · 6,28 = 3,14 V,   ε<sub>ef</sub> = 2,22 V' },
        { text: 'Listrik dari PLN berfrekuensi 50 Hz dan bertegangan efektif sekitar 220 sampai 230 V, jadi arus dari pembangkit berayun 50 kali per detik.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Kumparan digambar sebagai bingkai oranye yang berputar pada porosnya, dan panah kuning n adalah garis normalnya. Medan magnet B mengarah ke kanan. Grafik atas adalah fluks gandeng (cosinus) dan grafik bawah adalah GGL (sinus), dengan jendela waktu 4 detik; garis tegak menandai saat ini.',
        'Perhatikan bahwa GGL nol ketika besar fluks paling besar (kumparan tegak lurus medan, θ = 0° atau 180°; fluks positif atau negatif) dan GGL paling besar ketika fluks nol (kumparan sejajar medan, θ = 90° atau 270°). Di titik fluks maksimum, fluks sedang berhenti naik dan mulai turun, jadi perubahannya nol; di titik fluks nol, perubahannya paling cepat. Kedua grafik berbeda fase 90°.',
      ],
    },
    {
      heading: 'Yang menaikkan GGL',
      body: [
        'ε maksimum sebanding dengan N, B, A, dan ω. Menggandakan jumlah lilitan, medan, atau kecepatan putar menggandakan GGL. Frekuensi putar juga menentukan frekuensi arus bolak-balik yang dihasilkan. Pada simulasi, luas kumparan tetap 0,020 m², sekitar kumparan persegi 14 cm × 14 cm.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Kumparan persegi dengan luas tetap berputar dalam medan seragam, dan yang dihitung hanya GGL (tanpa hambatan atau beban). Pada generator nyata yang melayani beban, arus menimbulkan gaya yang melawan putaran (Lenz), sehingga diperlukan kerja mekanik untuk memutarnya; hal itu dibahas pada bagian Lanjut dengan batang pada rel. Kumparan diputar pelan agar terlihat, dan skala grafik mengikuti nilai puncak sehingga ketinggian grafik tidak menunjukkan besar GGL; bacalah angkanya.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan kumparan. Pada sudut berapa fluks paling besar, dan berapa GGL pada saat itu? Pada sudut berapa GGL paling besar?',
    'Gandakan jumlah lilitan N. Berapa kali GGL maksimum berubah? Coba juga gandakan B dan frekuensi.',
    'Naikkan frekuensi putar dari 0,5 Hz ke 2 Hz. Apa yang terjadi pada GGL maksimum dan pada jumlah gelombang dalam jendela 4 detik?',
    'Mengapa GGL nol saat fluks maksimum, padahal fluks yang besar seharusnya menghasilkan GGL besar? Jelaskan dengan hukum Faraday.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rod'),
  sliders: [
    { id: 'field', label: 'Medan magnet (B)', kind: 'range', unit: 'T', min: 0.5, max: 2, step: 0.25, default: 1 },
    { id: 'resistance', label: 'Hambatan rangkaian (R)', kind: 'range', unit: 'Ω', min: 0.5, max: 2, step: 0.25, default: 1 },
    { id: 'force', label: 'Gaya tarik pada batang (F)', kind: 'range', unit: 'N', min: 1, max: 4, step: 0.5, default: 2 },
  ],
  lesson: [
    {
      heading: 'GGL gerak',
      body: [
        'Sebuah batang konduktor sepanjang l meluncur di atas dua rel yang dihubungkan oleh hambatan R, dalam medan magnet B yang tegak lurus bidang rel. Saat batang bergerak, luas rangkaian bertambah, sehingga fluks berubah.',
      ],
      steps: [
        { text: 'Dalam waktu dt batang bergeser v dt, sehingga luas bertambah l v dt dan fluks bertambah B l v dt:', formula: '|ε| = dΦ / dt = B l v (besarnya)' },
        { text: 'Arus dalam rangkaian:', formula: 'I = ε / R = B l v / R' },
      ],
    },
    {
      heading: 'Gaya magnet melawan gerak',
      body: [
        'Batang yang dialiri arus I di dalam medan B merasakan gaya magnet sebesar Fₘ = B I l. Menurut hukum Lenz, arus induksi mengalir dalam arah yang membuat gaya ini melawan gerak batang.',
      ],
      formulas: ['F<sub>m</sub> = B I l = B² l² v / R'],
      steps: [
        { text: 'Gaya melawan ini makin besar bila batang makin cepat. Karena itu batang yang ditarik dengan gaya tetap tidak bisa dipercepat tanpa batas.' },
      ],
    },
    {
      heading: 'Kecepatan terminal',
      body: [
        'Batang bermassa m ditarik gaya tetap F dari keadaan diam, dan gaya magnet melawan geraknya. Hukum kedua Newton memberi:',
      ],
      steps: [
        { text: 'Persamaan geraknya:', formula: 'm dv/dt = F − B² l² v / R' },
        { text: 'Mula-mula v = 0 sehingga percepatan paling besar. Saat v naik, gaya melawan naik dan percepatan mengecil sampai nol, yaitu ketika F = B² l² v / R. Kecepatan itu disebut kecepatan terminal:', formula: 'v<sub>t</sub> = F R / (B l)²' },
        { text: 'Persamaan di atas dapat diselesaikan dengan memisahkan variabel dan menghasilkan:', formula: 'v(t) = v<sub>t</sub> (1 − e<sup>−t/τ</sup>),   τ = m R / (B l)²' },
        { text: 'Tetapan waktu τ adalah waktu agar kecepatan mencapai 63% dari kecepatan terminal. Contoh dari simulasi: B = 1,0 T, R = 1,0 Ω, F = 2,0 N, m = 1,0 kg, l = 1,0 m memberi vₜ = 2,0 m/s dan τ = 1,0 s.' },
        { text: 'Pada t = 1,0 s: v = 1,26 m/s, jadi ε = 1,26 V, I = 1,26 A, dan Fₘ = 1,26 N.' },
      ],
    },
    {
      heading: 'Energi dan hukum Lenz',
      body: [
        'Usaha gaya tarik tidak hilang. Sebagian menjadi energi kinetik batang, dan selebihnya menjadi panas pada hambatan. Daya listrik yang diubah menjadi panas sama dengan daya yang dilawan gaya magnet, yaitu Fₘ · v.',
      ],
      formulas: ['F · x = ½ m v² + panas', 'P = I² R = F<sub>m</sub> · v'],
      steps: [
        { text: 'Pada kecepatan terminal, Fₘ = F, kecepatan tetap, dan seluruh daya tarik F v menjadi panas. Contoh: F v = 2,0 N · 2,0 m/s = 4,0 W, dan I² R = (2,0 A)² · 1,0 Ω = 4,0 W.' },
        { text: 'Inilah arti hukum Lenz sebagai kekekalan energi. Andaikan gaya magnet membantu gerak, batang akan makin cepat dan menghasilkan arus makin besar tanpa ada sumber energi, yang tidak mungkin.' },
      ],
    },
    {
      heading: 'Kaitan dengan modul lain',
      body: [
        'Ini hukum kedua Newton (modul Hukum Newton) dengan gaya yang bergantung pada kecepatan, mirip hambatan fluida yang menghasilkan kecepatan terminal. Pembukuan energinya sama dengan modul Kerja dan Energi. Pada generator nyata, arus beban menimbulkan gaya yang melawan putaran seperti pada batang ini, dan rem magnetik (rem arus eddy) bekerja dengan prinsip yang sama.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rel tanpa gesekan, batang selalu menyentuh rel, medan seragam dan tegak lurus rel dan batang, dan satu-satunya hambatan adalah R. Induktansi diri rangkaian diabaikan. Batang tetap 1,00 m dan 1,00 kg. Panjang rel pada gambar menyesuaikan jarak yang ditempuh selama 5 detik, dan skala jaraknya ditunjukkan di bawah rel.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan panah kuning (gaya tarik) dan panah merah (gaya magnet). Apa yang terjadi pada panah merah seiring waktu, dan mengapa?',
    'Gandakan hambatan R. Apa yang terjadi pada kecepatan terminal dan tetapan waktu? Cocokkan dengan rumus.',
    'Gandakan medan magnet B. Berapa kali kecepatan terminal berubah, dan berapa kali arus pada kecepatan terminal berubah?',
    'Bandingkan usaha gaya tarik, energi kinetik, dan panas pada akhir 5 detik. Ke mana perginya usaha yang tidak menjadi energi kinetik?',
  ],
};

const manifest: ModuleManifest = {
  id: 'magnetism',
  title: 'Medan Magnet dan Induksi',
  summary: 'Lihat partikel bermuatan berputar dalam medan magnet, GGL pada kumparan yang berputar (generator), dan batang yang ditarik di atas rel dengan hukum Lenz.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
