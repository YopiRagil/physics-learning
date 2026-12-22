import { SOLIDS } from '@/core/physics/atom';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Bohr atom and energy bands module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Numbers in the lessons come from core/physics/atom.ts
// (hydrogen ionisation energy 13.5984 eV from constants.ts, a0 and h c from CODATA 2018, band gaps are rounded textbook
// values near 300 K). Menengah is animated; Dasar and Lanjut are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/levels'),
  sliders: [
    { id: 'n', label: 'Tingkat energi (n)', kind: 'range', unit: '', min: 1, max: 6, step: 1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Atom hidrogen',
      body: [
        'Atom hidrogen adalah atom paling sederhana: satu proton di inti dan satu elektron di sekitarnya. Proton bermuatan positif dan elektron bermuatan negatif, jadi keduanya saling tarik-menarik dengan gaya listrik.',
        'Pada tahun 1913 Niels Bohr mengusulkan model sederhana: elektron hanya boleh berada pada orbit-orbit tertentu, yang diberi nomor n = 1, 2, 3, dan seterusnya. Di antara orbit-orbit itu elektron tidak pernah berada. Nomor n disebut bilangan kuantum utama.',
      ],
    },
    {
      heading: 'Jari-jari orbit',
      body: [
        'Orbit terkecil (n = 1) punya jari-jari yang disebut jari-jari Bohr, a₀, sekitar 0,05292 nm (1 nm = 10⁻⁹ m). Orbit berikutnya lebih besar sebanding dengan n kuadrat.',
      ],
      formulas: ['r<sub>n</sub> = n² a<sub>0</sub>,   a<sub>0</sub> = 0,05292 nm'],
      steps: [
        { text: 'Untuk n = 2:', formula: 'r<sub>2</sub> = 2² × 0,05292 nm = 0,2117 nm' },
        { text: 'Untuk n = 3, r = 9 a₀ = 0,4763 nm, dan untuk n = 6, r = 36 a₀ = 1,9050 nm. Orbit keenam 36 kali lebih besar daripada orbit pertama.' },
        { text: 'Gambar orbit di layar tidak berskala; jika berskala, orbit n = 6 tidak akan muat di layar ketika orbit n = 1 masih terlihat.' },
      ],
    },
    {
      heading: 'Energi tingkat',
      body: [
        'Setiap orbit punya energi tertentu, yang disebut tingkat energi. Acuan nol dipilih pada keadaan ketika elektron sudah lepas dari atom (atom terionisasi). Elektron yang masih terikat punya energi lebih kecil daripada nol, jadi energinya negatif.',
        'Energi negatif tidak berarti elektron tidak punya energi. Artinya kita harus memberi energi sebesar nilai itu untuk melepaskan elektron sampai energinya nol.',
      ],
      formulas: ['E<sub>n</sub> = −13,60 eV / n²'],
      steps: [
        { text: 'Satuan eV (elektronvolt) adalah energi yang didapat satu elektron ketika dipercepat tegangan 1 volt: 1 eV = 1,602 × 10⁻¹⁹ J.' },
        { text: 'Keadaan dasar n = 1:', formula: 'E<sub>1</sub> = −13,60 eV / 1 = −13,60 eV' },
        { text: 'Untuk n = 2:', formula: 'E<sub>2</sub> = −13,60 eV / 4 = −3,40 eV' },
        { text: 'Untuk n = 3, 4, 5, dan 6 energinya −1,51 eV, −0,85 eV, −0,54 eV, dan −0,38 eV.' },
        { text: 'Jadi untuk melepas elektron dari keadaan dasar diperlukan 13,60 eV, tetapi dari n = 2 cukup 3,40 eV.' },
      ],
    },
    {
      heading: 'Diagram tingkat energi',
      body: [
        'Diagram di kanan menggambar setiap tingkat sebagai garis mendatar, dengan skala energi yang sebanding. Garis putus-putus paling atas adalah E = 0 (ionisasi). Panah kuning menunjukkan energi yang diperlukan untuk melepas elektron dari tingkat terpilih.',
        'Tingkat-tingkatnya makin rapat ke atas. Selisih energi n = 1 dan n = 2 adalah 10,20 eV, sedangkan selisih n = 5 dan n = 6 hanya sekitar 0,17 eV. Karena itu, di diagram hanya tingkat 1 sampai 3 dan tingkat terpilih yang diberi label.',
      ],
    },
    {
      heading: 'Batas model Bohr',
      body: [
        'Model Bohr hanya gambaran. Elektron tidak benar-benar mengorbit inti seperti planet mengitari Matahari; mekanika kuantum menggambarkan elektron sebagai awan kemungkinan. Model ini cocok untuk hidrogen (dan ion dengan satu elektron), tetapi tidak untuk atom berelektron banyak.',
        'Yang tetap benar dan penting: energi elektron dalam atom hanya boleh bernilai tertentu (diskret). Dari sinilah garis spektrum atom berasal, yang dibahas di tingkat Menengah.',
      ],
    },
  ],
  tryThis: [
    'Geser n dari 1 ke 2. Berapa kali jari-jari orbit bertambah? Berapa kali energinya (nilai mutlaknya) berkurang?',
    'Pada n berapa elektron cukup diberi kurang dari 1 eV untuk lepas dari atom?',
    'Bandingkan jarak garis n = 1 dan n = 2 di diagram dengan jarak garis n = 5 dan n = 6. Berapa selisih energinya masing-masing?',
    'Berapa jari-jari orbit n = 6 dalam nanometer, dan berapa kali jari-jari Bohr?',
    'Mengapa energi tingkat ditulis negatif? Apa arti E = 0 pada diagram?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/spectrum'),
  sliders: [
    { id: 'from', label: 'Tingkat awal (n awal)', kind: 'range', unit: '', min: 1, max: 6, step: 1, default: 3 },
    { id: 'to', label: 'Tingkat akhir (n akhir)', kind: 'range', unit: '', min: 1, max: 6, step: 1, default: 2 },
  ],
  lesson: [
    {
      heading: 'Loncatan elektron dan foton',
      body: [
        'Elektron bisa pindah dari satu tingkat ke tingkat lain. Bila turun ke tingkat yang lebih rendah, atom memancarkan satu foton (pemancaran atau emisi). Bila naik, atom harus menyerap satu foton (penyerapan atau absorpsi). Energi foton sama dengan selisih energi kedua tingkat.',
        'Panjang gelombang foton dihitung dari energinya dengan h c, hasil kali konstanta Planck dan laju cahaya, yang bernilai 1239,84 eV·nm.',
      ],
      formulas: [
        'E<sub>foton</sub> = |E<sub>akhir</sub> − E<sub>awal</sub>|',
        'λ = h c / E<sub>foton</sub>,   h c = 1239,84 eV·nm',
      ],
    },
    {
      heading: 'Contoh: garis merah hidrogen',
      body: ['Ambil pengaturan awal: elektron turun dari n = 3 ke n = 2.'],
      steps: [
        { text: 'Energi kedua tingkat adalah E₃ = −1,51 eV dan E₂ = −3,40 eV. Selisihnya:', formula: 'E<sub>foton</sub> = |(−3,40) − (−1,51)| eV = 1,89 eV' },
        { text: 'Panjang gelombangnya (dihitung dari energi tanpa pembulatan, 1,8887 eV):', formula: 'λ = 1239,84 / 1,8887 = 656,5 nm' },
        { text: 'Panjang gelombang 656,5 nm adalah cahaya tampak berwarna merah. Inilah garis merah terkenal pada spektrum hidrogen (di udara, nilainya sekitar 656,3 nm).' },
      ],
    },
    {
      heading: 'Contoh: ultraungu yang tidak tampak',
      steps: [
        { text: 'Turun dari n = 2 ke n = 1:', formula: 'E<sub>foton</sub> = |(−13,60) − (−3,40)| eV = 10,20 eV' },
        { text: 'Panjang gelombangnya:', formula: 'λ = 1239,84 / 10,1988 = 121,6 nm' },
        { text: 'Foton ini ultraungu, lebih pendek dari batas cahaya tampak (sekitar 380 nm), jadi tidak terlihat oleh mata. Energi foton yang besar berarti panjang gelombangnya pendek.' },
      ],
    },
    {
      heading: 'Deret spektrum',
      body: [
        'Semua loncatan yang berakhir di tingkat yang sama membentuk satu deret. Yang berakhir di n = 1 disebut deret Lyman (semuanya ultraungu), di n = 2 deret Balmer, dan di n = 3 deret Paschen (inframerah). Deret yang berakhir di n = 4 dan seterusnya juga ada, tetapi tidak dibahas di sini.',
        'Di deret Balmer, empat garis pertama dalam simulasi ini tampak: 656,5 nm (merah, dari n = 3), 486,3 nm (biru, dari n = 4), 434,2 nm (ungu, dari n = 5), dan 410,3 nm (ungu, dari n = 6). Makin tinggi n awal, makin rapat garisnya.',
        'Strip di bawah gambar memakai sumbu panjang gelombang logaritmik dari 80 nm sampai 10.000 nm, supaya garis ultraungu dan inframerah muat bersama. Strip menampilkan semua loncatan ke tingkat yang lebih rendah dari dua tingkat terpilih, dari tingkat di atasnya sampai n = 6. Daerah berwarna menandai cahaya tampak.',
        'Tekan Mulai untuk mengulang loncatan itu. Garis putih pada strip makin jelas setiap kali ada satu foton lagi: garis spektrum terbentuk dari sangat banyak foton yang panjang gelombangnya sama.',
      ],
    },
    {
      heading: 'Penyerapan',
      body: [
        'Atom hanya menyerap foton yang energinya tepat sama dengan selisih dua tingkat. Untuk naik dari n = 2 ke n = 3, atom harus menyerap foton 1,89 eV (656,5 nm), sama persis dengan foton yang dipancarkan ketika turun dari n = 3 ke n = 2. Karena itu garis gelap pada spektrum serapan berada di posisi yang sama dengan garis terang pada spektrum pancaran.',
        'Bila tingkat awal dan akhir sama, tidak ada transisi dan tidak ada foton.',
      ],
    },
    {
      heading: 'Catatan',
      body: [
        'Panjang gelombang dihitung di ruang hampa. Warna yang tampil di layar hanya perkiraan, karena warna sebenarnya bergantung pada layar dan mata. Model Bohr memberi panjang gelombang garis hidrogen dengan sangat mendekati, tetapi tidak berlaku untuk atom berelektron banyak.',
      ],
    },
  ],
  tryThis: [
    'Setel n awal 3 dan n akhir 2. Berapa energi foton dan panjang gelombangnya? Apa warnanya?',
    'Tetapkan n akhir 2 dan naikkan n awal dari 3 sampai 6. Bagaimana energi foton dan panjang gelombangnya berubah? Mana garis yang berwarna biru?',
    'Setel n awal 2 dan n akhir 1. Mengapa foton ini tidak bisa dilihat mata?',
    'Bandingkan 3 → 2 dengan 2 → 3. Apa yang sama dan apa yang berbeda?',
    'Setel n awal 4 dan n akhir 3. Deret apa ini, dan apakah fotonnya tampak? Berapa panjang gelombangnya?',
    'Loncatan mana yang memancarkan foton berenergi paling besar dalam simulasi ini? Berapa panjang gelombangnya?',
  ],
};

const materialChoice: LevelConfig['sliders'][number] = {
  id: 'material',
  label: 'Bahan',
  kind: 'choice',
  options: SOLIDS.map((s) => ({ value: s.id, label: s.name })),
  default: 'silicon',
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/bands'),
  sliders: [
    materialChoice,
    { id: 'temperature', label: 'Suhu (T)', kind: 'range', unit: 'K', min: 200, max: 500, step: 25, default: 300 },
  ],
  lesson: [
    {
      heading: 'Dari tingkat menjadi pita',
      body: [
        'Sebuah atom sendirian punya tingkat energi yang tajam. Dalam zat padat, sangat banyak atom berdekatan dan elektronnya saling memengaruhi. Akibatnya setiap tingkat terpecah menjadi sangat banyak tingkat yang sangat rapat, sehingga bersama-sama membentuk pita energi.',
        'Dua pita yang penting adalah pita valensi, yang pada suhu sangat rendah terisi penuh elektron, dan pita konduksi di atasnya. Di antara keduanya ada daerah energi yang tidak boleh ditempati elektron, yang disebut celah pita, dengan lebar Eg.',
      ],
    },
    {
      heading: 'Konduktor, semikonduktor, dan isolator',
      body: [
        'Elektron di pita yang penuh tidak bisa menghantarkan arus, karena tidak ada keadaan kosong di dekatnya untuk berpindah. Arus memerlukan elektron di pita konduksi (atau keadaan kosong di pita valensi, yang disebut lubang).',
        'Pada konduktor (logam) pita konduksinya sudah terisi sebagian atau bertumpang tindih dengan pita valensi, jadi tidak ada celah. Pada semikonduktor celahnya kecil, sekitar 1 eV (di simulasi ini 0,66 sampai 1,42 eV), sehingga sebagian kecil elektron bisa melompat karena getaran termal. Pada isolator celahnya besar sehingga pada suhu kamar hampir tidak ada elektron yang melompat.',
        'Batas antara semikonduktor dan isolator tidak tajam; buku teks biasanya menyebut sekitar 3 sampai 4 eV. Simulasi ini memakai 3 eV. Intan (karbon murni) dan silikon punya struktur kristal yang sama, tetapi celah intan (5,47 eV) jauh lebih besar daripada celah silikon (1,12 eV), jadi intan adalah isolator.',
      ],
    },
    {
      heading: 'Energi termal kT',
      body: [
        'Ukuran energi getaran termal adalah kT, dengan k konstanta Boltzmann dan T suhu mutlak. Pada suhu kamar kT hanya sekitar 0,026 eV, jauh lebih kecil daripada celah pita mana pun di sini. Tetapi zat padat punya sangat banyak elektron, sehingga sebagian sangat kecil dari mereka tetap bisa melompat.',
      ],
      formulas: ['kT (dalam eV) = k T / e,   k = 1,380649 × 10⁻²³ J/K,   e = 1,602 × 10⁻¹⁹ C'],
      steps: [
        { text: 'Pada 300 K:', formula: 'kT = 0,02585 eV' },
        { text: 'Untuk silikon, Eg / kT = 1,12 / 0,02585 = 43,3: celahnya sekitar 43 kali energi termal.' },
      ],
    },
    {
      heading: 'Faktor pembawa',
      body: [
        'Jumlah elektron yang melompat ke pita konduksi pada semikonduktor murni sebanding dengan faktor exp(−Eg / 2kT), dikalikan besaran lain yang berubah jauh lebih lambat. Simulasi hanya menampilkan faktor ini, bukan jumlah sebenarnya. Angka 2 muncul karena elektron dan lubang selalu muncul berpasangan (jumlahnya sama), sedangkan hasil kali keduanya sebanding dengan exp(−Eg / kT); jadi masing-masing sebanding dengan exp(−Eg / 2kT).',
        'Karena Eg ada di pangkat eksponen, perubahan kecil pada Eg atau T mengubah faktor ini sangat besar.',
      ],
      formulas: ['faktor = exp(−E<sub>g</sub> / 2kT)'],
      steps: [
        { text: 'Silikon pada 300 K:', formula: 'exp(−1,12 / (2 × 0,02585)) = 3,9 × 10⁻¹⁰' },
        { text: 'Silikon pada 350 K, kT = 0,03016 eV, faktornya 22,1 kali nilai pada 300 K. Jumlah pembawa sebenarnya naik lebih banyak lagi (sekitar 30 kali), karena besaran lain ikut naik dan celahnya sedikit mengecil. Jadi semikonduktor menghantar lebih baik ketika lebih panas.' },
        { text: 'Germanium (Eg = 0,66 eV) pada 300 K punya faktor 2,9 × 10⁻⁶, jauh lebih besar daripada silikon.' },
        { text: 'Intan pada 300 K punya faktor 1,1 × 10⁻⁴⁶, praktis nol: intan adalah isolator.' },
      ],
    },
    {
      heading: 'Panjang gelombang batas',
      body: [
        'Foton juga bisa menaikkan elektron melewati celah, asalkan energinya paling sedikit Eg. Foton dengan panjang gelombang lebih panjang dari batas ini energinya terlalu kecil, sehingga tidak bisa menaikkan elektron melewati celah. Prinsip ini dipakai pada sel surya dan sensor cahaya.',
      ],
      formulas: ['λ<sub>batas</sub> = h c / E<sub>g</sub>'],
      steps: [
        { text: 'Silikon:', formula: 'λ<sub>batas</sub> = 1239,84 / 1,12 = 1.107 nm' },
        { text: 'Batas ini di daerah inframerah, jadi semua cahaya tampak bisa menaikkan elektron di silikon. Untuk galium arsenida batasnya 873 nm dan untuk germanium 1.879 nm.' },
        { text: 'Intan punya batas 227 nm (ultraungu). Cahaya tampak tidak bisa menaikkan elektron di intan, sehingga cahaya tampak tidak diserap dengan cara ini.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Nilai Eg adalah nilai buku teks yang dibulatkan untuk suhu sekitar 300 K. Celah sebenarnya sedikit mengecil ketika suhu naik, tetapi simulasi menganggapnya tetap. Jumlah titik kuning di gambar hanya gambaran dengan skala logaritmik, bukan jumlah elektron sebenarnya.',
        'Semikonduktor di perangkat elektronik biasanya diberi sedikit atom lain (doping) supaya jumlah pembawanya jauh lebih besar dan bisa diatur. Doping, dioda, dan LED tidak dimodelkan di sini.',
      ],
    },
  ],
  tryThis: [
    'Pilih silikon dan naikkan suhu dari 300 K ke 350 K. Berapa kali faktor pembawa bertambah?',
    'Pada 300 K, bandingkan faktor pembawa germanium, silikon, dan galium arsenida. Bahan mana yang paling mudah menghantar karena panas?',
    'Pilih intan. Berapa faktor pembawanya pada 300 K? Apakah menaikkan suhu ke 500 K membuatnya menjadi penghantar yang baik?',
    'Berapa panjang gelombang batas silikon? Apakah cahaya merah 650 nm bisa menaikkan elektron melewati celahnya?',
    'Turunkan suhu silikon ke 200 K. Apa yang terjadi pada titik kuning dan pada faktor relatif terhadap 300 K?',
    'Mengapa intan dan silikon berbeda golongan meskipun struktur kristalnya sama?',
  ],
};

const manifest: ModuleManifest = {
  id: 'atom',
  title: 'Atom Bohr dan Pita Energi Zat Padat',
  summary:
    'Tingkat energi atom hidrogen menurut model Bohr, garis spektrum dari loncatan elektron, dan pita energi yang membedakan semikonduktor dan isolator.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
