import type { LevelConfig, ModuleManifest } from '@/core/types';

// Electrostatics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked the physics and the wording. Point charges in vacuum; the beam scene is non-relativistic with
// a uniform field between the plates and no edge effects.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'r',
  scene: () => import('./scenes/coulomb'),
  sliders: [
    { id: 'q1', label: 'Muatan 1 (q₁)', kind: 'range', unit: 'µC', min: -10, max: 10, step: 1, default: 5 },
    { id: 'q2', label: 'Muatan 2 (q₂)', kind: 'range', unit: 'µC', min: -10, max: 10, step: 1, default: -2 },
    { id: 'r', label: 'Jarak antar muatan (r)', kind: 'range', unit: 'm', min: 0.1, max: 1, step: 0.05, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Muatan listrik',
      body: [
        'Benda bisa memiliki muatan listrik, dan muatan ada dua jenis: positif dan negatif. Benda yang jumlah muatan positif dan negatifnya sama disebut netral. Satuan muatan adalah coulomb (C). Dalam simulasi ini muatan memakai mikrocoulomb: 1 µC = 10⁻⁶ C.',
        'Muatan terkecil yang bisa berdiri sendiri adalah muatan elementer e = 1,602 × 10⁻¹⁹ C. Elektron bermuatan −e dan proton bermuatan +e. Jadi 1 µC setara dengan kelebihan sekitar 6 × 10¹² elektron.',
        'Aturan dasarnya: muatan sejenis saling menolak, dan muatan berlawanan jenis saling menarik.',
      ],
    },
    {
      heading: 'Hukum Coulomb',
      body: [
        'Besar gaya antara dua muatan titik berbanding lurus dengan hasil kali besar muatannya dan berbanding terbalik dengan kuadrat jaraknya. Gaya ini bekerja pada garis yang menghubungkan kedua muatan.',
      ],
      formulas: ['F = k · |q<sub>1</sub>| · |q<sub>2</sub>| / r²', 'k = 8,99 × 10⁹ N·m²/C²'],
      steps: [
        { text: 'Kedua muatan merasakan gaya yang sama besar dan berlawanan arah (hukum ketiga Newton). Arahnya menjauh bila muatannya sejenis dan mendekat bila berlawanan.' },
        { text: 'Contoh dari simulasi: q₁ = +5 µC, q₂ = −2 µC, r = 0,50 m:', formula: 'F = (8,99 × 10⁹ · 5 × 10⁻⁶ · 2 × 10⁻⁶) / (0,50)² = 0,36 N' },
        { text: 'Tanda muatannya berlawanan, jadi gayanya tarik-menarik.' },
      ],
    },
    {
      heading: 'Pengaruh muatan dan jarak',
      body: [
        'Gandakan salah satu muatan dan gayanya ikut menjadi dua kali. Gandakan jarak dan gayanya menjadi seperempat, karena jarak muncul sebagai kuadrat. Pola seperti ini disebut hukum kuadrat terbalik, dan grafik di layar menunjukkan kurvanya: gaya turun cepat saat muatan dijauhkan.',
        'Dari contoh di atas, bila jarak diubah dari 0,50 m menjadi 1,00 m gayanya menjadi 0,36 N / 4 = 0,090 N.',
      ],
    },
    {
      heading: 'Dibandingkan dengan gravitasi',
      body: [
        'Rumusnya mirip hukum gravitasi, F = G m₁ m₂ / r²: sama-sama kuadrat terbalik dan sama-sama berlaku pada garis penghubung. Bedanya, gravitasi selalu menarik, sedangkan gaya listrik bisa menarik atau menolak. Gaya listrik juga jauh lebih kuat. Antara dua proton gaya listriknya sekitar 10³⁶ kali gaya gravitasinya, berapa pun jaraknya. Karena itu gaya listrik yang menentukan sifat atom dan zat, sedangkan gravitasi baru terasa bila massanya sangat besar seperti planet.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Muatan dianggap sebagai titik, diam, dan berada dalam ruang hampa (konstanta k untuk hampa). Bila ada bahan lain di antara muatan, gayanya lebih kecil. Muatan juga biasanya tidak bisa didekatkan tanpa batas: pada benda nyata, muatan menempel pada benda yang punya ukuran.',
      ],
    },
  ],
  tryThis: [
    'Gandakan q₁ dengan jarak tetap. Berapa kali gayanya berubah? Coba juga gandakan q₁ dan q₂ sekaligus.',
    'Gandakan jarak r dengan muatan tetap. Berapa kali gayanya berubah? Cocokkan dengan grafik.',
    'Ubah tanda salah satu muatan. Apa yang berubah pada arah panah, dan apa yang tidak berubah pada besar gaya?',
    'Setel q₁ = 0. Apa yang terjadi pada gaya, dan mengapa?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'x',
  scene: () => import('./scenes/field'),
  sliders: [
    { id: 'q1', label: 'Muatan 1 (q₁) di x = −1 m', kind: 'range', unit: 'µC', min: -10, max: 10, step: 1, default: 4 },
    { id: 'q2', label: 'Muatan 2 (q₂) di x = +1 m', kind: 'range', unit: 'µC', min: -10, max: 10, step: 1, default: -4 },
    { id: 'x', label: 'Titik uji P: posisi x', kind: 'range', unit: 'm', min: -2, max: 2, step: 0.25, default: 0 },
    { id: 'y', label: 'Titik uji P: posisi y', kind: 'range', unit: 'm', min: -1.5, max: 1.5, step: 0.25, default: 1 },
  ],
  lesson: [
    {
      heading: 'Medan listrik',
      body: [
        'Sebuah muatan mengubah ruang di sekitarnya: muatan lain yang diletakkan di sana akan merasakan gaya. Keadaan ruang itu disebut medan listrik. Medan listrik di suatu titik adalah gaya per muatan pada muatan uji positif kecil yang diletakkan di titik itu. Medan ada di titik itu walaupun tidak ada muatan uji.',
      ],
      formulas: ['E = F / q', 'E = k · |q| / r²'],
      steps: [
        { text: 'Satuannya newton per coulomb (N/C). Arah medan adalah arah gaya pada muatan uji positif: menjauhi muatan sumber yang positif dan menuju muatan sumber yang negatif.' },
        { text: 'Rumus E = k |q| / r² didapat dari hukum Coulomb: gaya pada muatan uji q₀ adalah k |q| q₀ / r², lalu dibagi q₀.' },
      ],
    },
    {
      heading: 'Penjumlahan medan (superposisi)',
      body: [
        'Bila ada beberapa muatan sumber, medan total di suatu titik adalah jumlah vektor medan tiap muatan. Jumlah vektor berarti arahnya ikut dihitung: dua medan yang sama besar tetapi berlawanan arah saling meniadakan, dan dua medan yang tegak lurus dijumlahkan dengan komponen.',
      ],
      formulas: ['E = E<sub>1</sub> + E<sub>2</sub>', 'E<sub>x</sub> = E<sub>1x</sub> + E<sub>2x</sub>,   E<sub>y</sub> = E<sub>1y</sub> + E<sub>2y</sub>,   E = √(E<sub>x</sub>² + E<sub>y</sub>²)'],
    },
    {
      heading: 'Contoh dari simulasi',
      steps: [
        { text: 'q₁ = +4 µC di (−1 ; 0) m, q₂ = −4 µC di (+1 ; 0) m, dan titik P di (0 ; 1,0) m. Jarak P ke tiap muatan:', formula: 'r = √(1² + 1²) = 1,41 m' },
        { text: 'Besar medan dari tiap muatan sama:', formula: 'E<sub>1</sub> = E<sub>2</sub> = (8,99 × 10⁹ · 4 × 10⁻⁶) / (1,41)² = 1,80 × 10⁴ N/C' },
        { text: 'E₁ menjauhi q₁ (positif) sehingga mengarah kanan-atas. E₂ menuju q₂ (negatif) sehingga mengarah kanan-bawah. Komponen tegaknya saling meniadakan, komponen mendatarnya menjumlah:', formula: 'E<sub>x</sub> = 2 · 1,80 × 10⁴ · cos 45° = 2,54 × 10⁴ N/C,   E<sub>y</sub> = 0' },
        { text: 'Medan total di P mengarah ke kanan, dari muatan positif ke muatan negatif.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Anak panah ungu adalah medan dari q₁, hijau dari q₂, dan kuning adalah jumlahnya, semuanya digambar di titik uji P dengan skala yang sama. Garis putus melengkapi jajaran genjang: ujung panah kuning adalah ujung dari penjumlahan dua panah lainnya. Panjangnya dibatasi agar muat di layar, angkanya ada di bagian rumus.',
        'Kisi anak panah kecil di seluruh bidang menunjukkan arah medan total di tiap titik. Makin pekat anak panahnya, makin kuat medannya. Di dekat muatan medan sangat kuat, dan kisi tidak digambar terlalu dekat dengan muatan.',
      ],
    },
    {
      heading: 'Muatan di dalam medan',
      body: [
        'Bila sebuah muatan q diletakkan di titik yang medan listriknya E, gaya yang dialaminya adalah F = q E. Muatan positif didorong searah medan dan muatan negatif berlawanan arah medan. Inilah yang dipakai pada bagian Lanjut untuk membelokkan partikel.',
      ],
      formulas: ['F = q · E'],
    },
    {
      heading: 'Batas model',
      body: [
        'Muatan dianggap sebagai titik di dalam ruang hampa, dan semuanya diam. Medan sebuah muatan titik tidak terdefinisi tepat di tempat muatan itu berada (r = 0), jadi bila titik uji berimpit dengan muatan, simulasi menyatakannya. Kisi anak panah hanya ilustrasi arah dan kekuatan relatif, bukan garis medan.',
      ],
    },
  ],
  tryThis: [
    'Setel q₁ = q₂ = +4 µC dan P di (0 ; 0). Berapa medan totalnya? Mengapa kedua medan saling meniadakan di sana?',
    'Dengan q₁ = +4 µC dan q₂ = −4 µC, geser P ke (0 ; 0). Ke arah mana medan menunjuk? Bandingkan besarnya dengan di (0 ; 1,0).',
    'Ubah tanda q₂ menjadi positif lalu amati kisi anak panah. Apa bedanya dengan saat q₂ negatif?',
    'Geser P dekat ke salah satu muatan. Medan siapa yang mendominasi? Apakah medan total hampir sama dengan medan muatan terdekat itu saja?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/beam'),
  sliders: [
    {
      id: 'particle',
      label: 'Partikel',
      kind: 'choice',
      options: [
        { value: 'elektron', label: 'Elektron' },
        { value: 'proton', label: 'Proton' },
      ],
      default: 'elektron',
    },
    { id: 'accelVoltage', label: 'Tegangan pemercepat (V)', kind: 'range', unit: 'V', min: 400, max: 2000, step: 100, default: 800 },
    { id: 'deflectVoltage', label: 'Tegangan pelat pembelok (V_d)', kind: 'range', unit: 'V', min: -100, max: 100, step: 10, default: 40 },
  ],
  lesson: [
    {
      heading: 'Beda potensial dan energi',
      body: [
        'Beda potensial (tegangan) V adalah energi per satuan muatan. Satuannya volt: 1 V = 1 J/C. Sebuah muatan q yang melewati beda potensial V memperoleh (atau melepaskan) energi sebesar |q| V.',
        'Untuk muatan sekecil elektron, joule terlalu besar sebagai satuan. Dipakai satuan elektronvolt (eV): energi yang diperoleh elektron saat melewati beda potensial 1 V.',
      ],
      formulas: ['ΔE = |q| · V', '1 eV = e · 1 V = 1,602 × 10⁻¹⁹ J'],
    },
    {
      heading: 'Dipercepat dari diam',
      body: [
        'Partikel bermuatan yang mulai diam dan dipercepat oleh beda potensial V mendapat energi kinetik sebesar energi yang diperolehnya.',
      ],
      steps: [
        { text: 'Energi kinetik sama dengan energi yang diperoleh:', formula: '½ m v² = |q| V' },
        { text: 'Sehingga kecepatannya:', formula: 'v = √(2 |q| V / m)' },
        { text: 'Contoh dari simulasi: elektron dan V = 800 V. Energinya 800 eV = 1,28 × 10⁻¹⁶ J, dan', formula: 'v = √(2 · 1,602 × 10⁻¹⁹ · 800 / (9,109 × 10⁻³¹)) = 1,68 × 10⁷ m/s' },
        { text: 'Itu sekitar 5,6% kecepatan cahaya, sehingga rumus non-relativistik cukup baik (pada 2000 V selisihnya sekitar 0,3%). Proton sekitar 1836 kali lebih berat, jadi dengan tegangan yang sama kecepatannya sekitar 43 kali lebih kecil.' },
      ],
    },
    {
      heading: 'Medan antara dua pelat',
      body: [
        'Dua pelat sejajar yang diberi beda potensial V_d dan berjarak d menghasilkan medan yang hampir seragam di antara keduanya. Tepi pelat diabaikan di sini.',
      ],
      formulas: ['E = V<sub>d</sub> / d', 'F = |q| · E,   a = |q| E / m'],
      steps: [
        { text: 'Contoh dari simulasi: V_d = 40 V dan d = 2,0 cm memberi', formula: 'E = 40 V / 0,020 m = 2,0 × 10³ V/m' },
        { text: 'Percepatan elektron di dalam pelat:', formula: 'a = (1,602 × 10⁻¹⁹ · 2,0 × 10³) / (9,109 × 10⁻³¹) = 3,5 × 10¹⁴ m/s²' },
        { text: 'Itu puluhan triliun kali percepatan gravitasi (9,8 m/s²), jadi gravitasi pada elektron aman diabaikan.' },
        { text: 'Pelat yang positif menarik muatan negatif dan menolak muatan positif. Pelat atas positif membelokkan elektron ke atas dan proton ke bawah.' },
      ],
    },
    {
      heading: 'Gerak di dalam pelat seperti gerak parabola',
      body: [
        'Di arah mendatar tidak ada gaya, jadi kecepatan mendatar tetap v. Di arah tegak ada percepatan tetap a. Ini sama dengan benda yang ditendang mendatar di bawah gravitasi: lintasan di dalam pelat berbentuk parabola, lalu setelah keluar pelat lintasan menjadi garis lurus.',
      ],
      steps: [
        { text: 'Lama di dalam pelat yang panjangnya ℓ:', formula: 't = ℓ / v' },
        { text: 'Simpangan tegak dan kecepatan tegak saat keluar:', formula: 'y = ½ a t²,   v<sub>y</sub> = a t,   tan θ = v<sub>y</sub> / v' },
        { text: 'Contoh dari simulasi: ℓ = 4,0 cm, jadi t = 2,4 ns, y = 1,0 mm, dan tan θ = 0,050.' },
      ],
    },
    {
      heading: 'Simpangan di layar',
      body: [
        'Setelah keluar pelat partikel bergerak lurus sejauh L sampai layar. Simpangan di layar adalah simpangan saat keluar ditambah L tan θ. Masukkan a = |q| V_d / (m d) dan v² = 2 |q| V / m ke dalam rumus di atas:',
      ],
      steps: [
        { text: 'Simpangan keluar pelat dan kemiringannya:', formula: 'y = V<sub>d</sub> ℓ² / (4 d V),   tan θ = V<sub>d</sub> ℓ / (2 d V)' },
        { text: 'Jumlahnya di layar:', formula: 'Y = y + L tan θ = V<sub>d</sub> ℓ (ℓ/2 + L) / (2 d V)' },
        { text: 'Massa dan besar muatan hilang dari rumus. Contoh dari simulasi dengan L = 10,0 cm:', formula: 'Y = (40 · 0,040 · 0,120) / (2 · 0,020 · 800) = 6,0 mm  (1,0 mm + 5,0 mm)' },
        { text: 'Jadi elektron dan proton yang dipercepat dengan V yang sama dan dibelokkan dengan V_d yang sama simpangannya sama besar, hanya arahnya berlawanan. Hanya waktu tempuhnya yang berbeda: proton jauh lebih lambat. Garis putus pada gambar menunjukkan bahwa lintasan setelah keluar pelat tampak berasal dari titik tengah pelat.' },
      ],
    },
    {
      heading: 'Jembatan ke fisika modern',
      body: [
        'Tabung sinar katoda seperti ini dipakai pada akhir abad ke-19 untuk menunjukkan bahwa sinar katoda adalah partikel bermuatan negatif yang sangat ringan, yaitu elektron. Dengan menggabungkan medan listrik dan magnet, J. J. Thomson (1897) bisa menentukan perbandingan e / m elektron.',
        'Elektronvolt juga menjadi satuan energi di fisika atom: energi untuk melepaskan elektron dari atom hidrogen sekitar 13,6 eV, dan foton cahaya tampak berenergi sekitar 1,8 sampai 3,1 eV. Hubungan energi foton dengan frekuensi cahaya dibahas di jenjang selanjutnya.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Gerak dihitung non-relativistik, dengan medan seragam di dalam pelat tanpa efek tepi dan tanpa tumbukan dengan molekul udara (tabung dianggap hampa). Geometri tabung tetap: celah pemercepat 2,0 cm, pelat sepanjang 4,0 cm berjarak 2,0 cm, dan layar 10,0 cm dari ujung pelat. Rentang tegangan dibatasi supaya partikel tidak menabrak pelat. Gaya antar partikel dan gravitasi diabaikan. Tegangan pemercepat dianggap tetap dan partikel keluar dari diam.',
      ],
    },
  ],
  tryThis: [
    'Naikkan tegangan pemercepat dari 400 V menjadi 1600 V, yaitu empat kali lipat. Apa yang terjadi pada kecepatan dan pada simpangan Y di layar? Cocokkan dengan rumus.',
    'Ganti partikel dari elektron menjadi proton dengan tegangan yang sama. Apa yang berubah pada kecepatan, lama perjalanan, arah simpangan, dan besar simpangan?',
    'Setel V_d = 0. Apa yang terjadi pada lintasan, dan mengapa?',
    'Ubah tanda V_d. Ke arah mana elektron dibelokkan sekarang, dan mengapa?',
  ],
};

const manifest: ModuleManifest = {
  id: 'electrostatics',
  title: 'Listrik Statis',
  summary: 'Lihat gaya Coulomb antar dua muatan, medan listrik dari beberapa muatan, dan elektron yang dipercepat lalu dibelokkan oleh tegangan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
