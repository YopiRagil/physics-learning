import type { LevelConfig, ModuleManifest } from '@/core/types';

// Aerodynamics module manifest: lift of a wing (thin-airfoil C_L = 2 pi alpha), air drag and terminal speed, and the drag of an
// aircraft in level flight. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked
// the physics and the wording. Formulas come from core/physics/aerodynamics.ts; coefficients are rounded textbook values
// (illustrative, see docs/specs/2026-12-21-aerodynamics-design.md). Numbers in the lessons match the screen. Dasar and
// Menengah are animated; Lanjut is a static scene.

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/lift'),
  sliders: [
    { id: 'speed', label: 'Laju udara (v)', kind: 'range', unit: 'm/s', min: 10, max: 100, step: 5, default: 50 },
    { id: 'angle', label: 'Sudut serang (α)', kind: 'range', unit: '°', min: 0, max: 12, step: 1, default: 4 },
    { id: 'mass', label: 'Massa pesawat (sayap 16 m², permukaan laut)', kind: 'range', unit: 'kg', min: 600, max: 1200, step: 100, default: 800 },
  ],
  lesson: [
    {
      heading: 'Gaya angkat sayap',
      body: [
        'Sayap pesawat membelokkan aliran udara ke bawah. Menurut hukum III Newton, bila sayap mendorong udara ke bawah, udara mendorong sayap ke atas dengan gaya yang sama besar. Udara di atas sayap mengalir lebih cepat dan tekanannya lebih rendah daripada udara di bawah sayap (ingat hukum Bernoulli di modul fluida dinamis). Selisih tekanan ini menghasilkan gaya angkat L yang tegak lurus arah angin relatif.',
        'Angin relatif adalah aliran udara yang dirasakan sayap. Bila pesawat terbang mendatar ke kanan di udara diam, sayap merasakan angin dari depan dengan laju yang sama.',
      ],
    },
    {
      heading: 'Tekanan dinamis',
      body: [
        'Besaran yang menentukan seberapa kuat udara "menekan" sayap adalah tekanan dinamis q. Nilainya sebanding dengan massa jenis udara ρ dan kuadrat laju v. Laju dua kali lipat membuat q empat kali lipat.',
      ],
      formulas: ['q = ½ ρ v<sup>2</sup>'],
    },
    {
      heading: 'Rumus gaya angkat',
      body: [
        'Gaya angkat sebanding dengan tekanan dinamis q, luas sayap S, dan koefisien gaya angkat C_L. Koefisien ini bergantung pada bentuk sayap dan sudut serang α, yaitu sudut antara garis tali busur sayap (garis putus yang ikut miring bersama sayap) dan arah angin relatif (garis tipis mendatar).',
        'Untuk sayap tipis yang simetris, teori sayap tipis memberi C_L = 2πα dengan α dalam radian. Pada α = 0° sayap simetris tidak menghasilkan gaya angkat. Rumus ini hanya berlaku kira-kira pada sudut kecil; modul ini memakainya sampai 12°. Pada sudut yang lebih besar sayap nyata bisa kehilangan gaya angkat (stall), dan itu tidak dimodelkan.',
      ],
      formulas: ['L = q S C<sub>L</sub> = ½ ρ v<sup>2</sup> S C<sub>L</sub>', 'C<sub>L</sub> = 2π α (α dalam radian)'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: v = 50 m/s, α = 4°, massa 800 kg, sayap S = 16 m², udara permukaan laut ρ = 1,225 kg/m³.'],
      steps: [
        { text: 'Tekanan dinamis:', formula: 'q = ½ × 1,225 × 50<sup>2</sup> = 1.531 Pa' },
        { text: 'Koefisien gaya angkat (4° = 0,0698 rad):', formula: 'C<sub>L</sub> = 2π × 0,0698 = 0,4386 (di layar dibulatkan 0,439)' },
        { text: 'Gaya angkat:', formula: 'L = 1.531 Pa × 16 m² × 0,4386 = 10,7 kN' },
        { text: 'Berat pesawat (g = 9,80665 m/s² ≈ 9,81 m/s²):', formula: 'W = mg ≈ 800 kg × 9,81 m/s² = 7,85 kN' },
        { text: 'Perbandingan L/W = 1,37: gaya angkat lebih besar daripada berat.' },
      ],
    },
    {
      heading: 'Laju agar gaya angkat sama dengan berat',
      body: [
        'Pada terbang mendatar yang tunak, gaya angkat sama dengan berat. Dengan menyamakan L dan W, kita dapat laju yang diperlukan pada sudut serang tertentu. Makin kecil sudut serang, makin besar laju yang diperlukan.',
      ],
      formulas: ['v = √(2W / (ρ S C<sub>L</sub>))'],
      steps: [
        { text: 'Pada α = 4° dan 800 kg (W = 7.845 N):', formula: 'v = √(2 × 7.845 N / (1,225 × 16 × 0,439)) = 42,7 m/s' },
        { text: 'Pada α = 8°, C_L dua kali lebih besar, sehingga laju yang diperlukan turun menjadi 30,2 m/s.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Tekan Mulai untuk melihat udara mengalir melewati potongan sayap. Lintasan butir udara dihitung dari aliran ideal tanpa gesekan, jadi hanya ilustrasi. Perhatikan bahwa udara di atas sayap mengalir lebih cepat dan sampai di belakang lebih dulu; kedua aliran itu tidak tiba bersamaan.',
        'Luas sayap 16 m² dan massa 600 sampai 1.200 kg adalah angka ilustratif untuk pesawat kecil, bukan data satu pesawat. Massa jenis udara diambil dari atmosfer standar di permukaan laut, bukan cuaca nyata hari itu. Panjang panah gaya memakai satu skala (lihat batang skala 10 kN); panah gaya angkat yang lebih dari kira-kira 29 kN dipotong supaya tetap muat.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa tekanan dinamis q, koefisien C_L, dan gaya angkat L?',
    'Naikkan sudut serang dari 4° ke 8°. Berapa gaya angkat sekarang, dan berapa kali lipat?',
    'Kembali ke 4°, lalu naikkan laju dari 50 m/s ke 100 m/s. Berapa gaya angkat? Mengapa menjadi empat kali?',
    'Atur sudut serang 0°. Berapa gaya angkat? Mengapa?',
    'Pada 4° dan 800 kg, cari laju terkecil di slider (kelipatan 5 m/s) yang membuat L lebih besar daripada W. Bandingkan dengan laju L = W di layar.',
    'Kembali ke 50 m/s dan 4°, lalu ubah massa ke 1.200 kg. Berapa L/W, dan berapa laju agar L = W?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/drag'),
  sliders: [
    {
      id: 'shape',
      label: 'Bentuk benda',
      kind: 'choice',
      options: [
        { value: 'sphere', label: 'Bola (C_d ≈ 0,47)' },
        { value: 'disc', label: 'Cakram datar tegak lurus aliran (C_d ≈ 1,17)' },
        { value: 'teardrop', label: 'Bentuk tetesan (C_d ≈ 0,04)' },
      ],
      default: 'sphere',
    },
    { id: 'diameter', label: 'Diameter (D)', kind: 'range', unit: 'cm', min: 2, max: 40, step: 2, default: 10 },
    { id: 'mass', label: 'Massa (m)', kind: 'range', unit: 'kg', min: 0.1, max: 10, step: 0.1, default: 0.1 },
  ],
  lesson: [
    {
      heading: 'Hambatan udara',
      body: [
        'Benda yang bergerak di udara harus mendorong udara di depannya. Akibatnya benda mendapat gaya hambat F yang arahnya berlawanan dengan arah gerak. Untuk benda yang cukup besar dan cukup cepat, gaya ini sebanding dengan kuadrat laju.',
        'Koefisien hambat C_d bergantung pada bentuk benda. A adalah luas penampang depan, yaitu luas bayangan benda bila dilihat dari arah aliran. Untuk bola dan cakram berdiameter D, A = πD²/4.',
      ],
      formulas: ['F = ½ ρ v<sup>2</sup> C<sub>d</sub> A', 'A = π D<sup>2</sup> / 4'],
    },
    {
      heading: 'Laju terminal',
      body: [
        'Benda yang dijatuhkan dari diam mula-mula hanya ditarik beratnya, jadi lajunya bertambah. Makin cepat benda jatuh, makin besar gaya hambat. Akhirnya gaya hambat sama dengan berat, gaya total nol, dan laju tidak bertambah lagi. Laju ini disebut laju terminal v_t.',
        'Dengan hambatan kuadrat, laju setelah waktu t mengikuti fungsi tanh: mula-mula naik hampir seperti jatuh bebas, lalu mendekati v_t pelan-pelan tanpa pernah tepat mencapainya. Karena itu layar memakai t₉₅, waktu sampai laju mencapai 95 % v_t.',
        'Tekan Mulai untuk menjatuhkan benda dari diam. Panah berat tetap, sedangkan panah gaya hambat tumbuh sampai hampir sama panjang. Titik putih pada grafik menunjukkan laju pada saat itu.',
      ],
      formulas: [
        'v<sub>t</sub> = √(2 m g / (ρ C<sub>d</sub> A))',
        'v(t) = v<sub>t</sub> tanh(g t / v<sub>t</sub>)',
        't<sub>95</sub> = (v<sub>t</sub> / g) atanh(0,95)',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: bola, D = 10 cm, m = 0,1 kg, C_d ≈ 0,47, udara permukaan laut ρ = 1,225 kg/m³.'],
      steps: [
        { text: 'Luas penampang depan:', formula: 'A = π × 0,10<sup>2</sup> / 4 = 0,00785 m²' },
        { text: 'Laju terminal:', formula: 'v<sub>t</sub> = √(2 × 0,1 × 9,81 / (1,225 × 0,47 × 0,00785)) ≈ 20,8 m/s' },
        { text: 'Waktu mencapai 95 % v_t:', formula: 't<sub>95</sub> = 3,89 s' },
        { text: 'Setelah 2 s laju baru 15,3 m/s. Pada laju terminal gaya hambat sama dengan berat, 0,981 N.' },
      ],
    },
    {
      heading: 'Bentuk benda',
      body: [
        'Dengan diameter dan massa yang sama, bentuk menentukan C_d. Cakram datar yang menghadang aliran punya C_d besar (1,17), sehingga laju terminalnya hanya 13,2 m/s. Bentuk tetesan yang ramping punya C_d sangat kecil (0,04), dan laju terminalnya 71,4 m/s. Nilai C_d ini adalah nilai buku teks yang dibulatkan.',
        'Laju terminal sebanding dengan akar massa dan berbanding terbalik dengan diameter. Massa empat kali lipat membuat v_t dua kali lipat; diameter dua kali lipat membuat v_t setengahnya.',
      ],
    },
    {
      heading: 'Bilangan Reynolds',
      body: [
        'C_d tidak benar-benar tetap. Nilainya bergantung pada bilangan Reynolds Re, yang membandingkan efek kelembaman dan kekentalan aliran. ν adalah viskositas kinematik udara, sekitar 1,5 × 10⁻⁵ m²/s.',
        'Nilai C_d di modul ini wajar kira-kira untuk Re di atas 10³. Bola halus mengalami krisis hambatan di sekitar Re 3 × 10⁵: aliran di permukaannya berubah dan C_d turun tajam. Karena itu, khusus untuk bola, layar memberi peringatan bila Re lebih dari 2 × 10⁵. Batas ini patokan modul, bukan batas yang tajam.',
        'Cakram datar dan bentuk tetesan tidak mengalami krisis hambatan yang tajam. Di atas 2 × 10⁵ layar hanya mencatat bahwa C_d-nya dianggap kira-kira tetap.',
      ],
      formulas: ['Re = v D / ν'],
      steps: [{ text: 'Pada pengaturan awal:', formula: 'Re = 20,8 × 0,10 / (1,5 × 10<sup>−5</sup>) = 1,39 × 10<sup>5</sup>' }],
    },
    {
      heading: 'Catatan model',
      body: [
        'Udara dianggap diam, dengan massa jenis dan viskositas atmosfer standar di permukaan laut. Gaya apung udara diabaikan. Di atas sekitar 100 m/s udara mulai termampatkan, dan efek ini tidak dimodelkan; layar memberi tanda bila v_t melewati batas itu. Bila v_t melebihi laju bunyi (sekitar 340 m/s), model ini tidak berlaku lagi. Beberapa kombinasi slider, misalnya benda 2 cm bermassa 10 kg, jauh lebih padat daripada bahan nyata mana pun (bahan terpadat, osmium, sekitar 22.600 kg/m³).',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa laju terminal, t₉₅, dan bilangan Reynolds?',
    'Ganti bentuk ke cakram datar. Berapa laju terminal dan t₉₅ sekarang?',
    'Pilih bentuk tetesan. Berapa laju terminal dan bilangan Reynolds-nya? Mengapa tidak muncul peringatan krisis hambatan walaupun Re di atas 2 × 10⁵?',
    'Kembali ke bola D = 10 cm, lalu naikkan massa dari 0,1 kg ke 0,4 kg. Berapa kali lipat v_t? Peringatan apa yang muncul?',
    'Bola 0,1 kg: ubah diameter dari 10 cm ke 20 cm. Berapa laju terminal sekarang?',
    'Bola D = 10 cm dengan massa 1,0 kg: berapa v_t dan Re? Mengapa muncul peringatan krisis hambatan?',
    'Pada pengaturan awal, berapa gaya hambat ketika benda sudah mencapai laju terminal? Mengapa sama dengan berat?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/flight'),
  sliders: [
    { id: 'speed', label: 'Laju udara (v)', kind: 'range', unit: 'm/s', min: 30, max: 120, step: 5, default: 60 },
    { id: 'altitude', label: 'Ketinggian (h, atmosfer standar)', kind: 'range', unit: 'm', min: 0, max: 6000, step: 500, default: 0 },
    { id: 'mass', label: 'Massa pesawat (sayap 16 m²)', kind: 'range', unit: 'kg', min: 600, max: 1200, step: 100, default: 800 },
  ],
  lesson: [
    {
      heading: 'Empat gaya saat terbang mendatar',
      body: [
        'Pesawat yang terbang lurus mendatar dengan laju tetap berada dalam keseimbangan: gaya angkat L sama dengan berat W, dan gaya dorong T dari mesin sama dengan hambatan D. Jadi untuk tiap laju, sayap harus menghasilkan C_L tertentu supaya L = W.',
      ],
      formulas: ['L = W, sehingga C<sub>L</sub> = W / (q S)', 'T = D = q S C<sub>D</sub>'],
    },
    {
      heading: 'Hambatan parasit dan hambatan induksi',
      body: [
        'Hambatan pesawat terdiri dari dua bagian. Hambatan parasit berasal dari gesekan dan bentuk badan pesawat; koefisiennya C_D0 tetap, sehingga hambatan ini naik sebanding dengan v². Hambatan induksi adalah "harga" gaya angkat: makin besar C_L, makin besar hambatan ini.',
        'Karena C_L harus naik ketika laju turun (supaya L tetap sama dengan W), hambatan induksi justru sebanding dengan 1/v². Faktor k = 1/(πeAR) bergantung pada rasio aspek sayap AR dan faktor efisiensi e. Di modul ini C_D0 = 0,030, e = 0,8, dan AR = 8, sehingga k = 0,04974: angka ilustratif untuk pesawat kecil.',
      ],
      formulas: [
        'C<sub>D</sub> = C<sub>D0</sub> + k C<sub>L</sub><sup>2</sup>',
        'D<sub>parasit</sub> = q S C<sub>D0</sub>, D<sub>induksi</sub> = q S k C<sub>L</sub><sup>2</sup>',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: v = 60 m/s, ketinggian 0 m (ρ = 1,225 kg/m³), massa 800 kg (W = 7.845 N, di layar 7,85 kN), S = 16 m².'],
      steps: [
        { text: 'Tekanan dinamis:', formula: 'q = ½ × 1,225 × 60<sup>2</sup> = 2.205 Pa' },
        { text: 'Koefisien gaya angkat yang diperlukan:', formula: 'C<sub>L</sub> = 7.845 N / (2.205 Pa × 16 m²) = 0,2224 (di layar 0,222)' },
        { text: 'Koefisien hambat:', formula: 'C<sub>D</sub> = 0,030 + 0,04974 × 0,2224<sup>2</sup> = 0,0325' },
        { text: 'Hambatan:', formula: 'D = 2.205 Pa × 16 m² × 0,0325 = 1,15 kN' },
        { text: 'Hambatan parasit 1,06 kN dan hambatan induksi 86,8 N. Perbandingan L/D = C_L / C_D = 6,85.' },
      ],
    },
    {
      heading: 'Kurva U dan laju hambatan minimum',
      body: [
        'Karena hambatan parasit naik dengan v² dan hambatan induksi turun dengan 1/v², hambatan total membentuk kurva U. Hambatan paling kecil terjadi tepat ketika keduanya sama besar. Pada laju itu L/D mencapai nilai maksimumnya.',
      ],
      formulas: [
        'v<sub>min D</sub> = √( (2W / (ρ S)) √(k / C<sub>D0</sub>) )',
        '(L/D)<sub>maks</sub> = 1 / (2 √(C<sub>D0</sub> k))',
      ],
      steps: [
        { text: 'Pada 0 m dan 800 kg:', formula: 'v<sub>min D</sub> = 32,1 m/s, (L/D)<sub>maks</sub> = 12,9' },
        { text: 'Pada 30 m/s hambatannya 612 N (parasit 265 N, induksi 347 N), sedangkan pada 100 m/s hambatannya 2,97 kN.' },
      ],
    },
    {
      heading: 'Pengaruh ketinggian',
      body: [
        'Makin tinggi, udara makin renggang. Atmosfer standar di troposfer memberi massa jenis dari suhu yang turun dengan laju a = 0,0065 K/m (6,5 K tiap kilometer) (T₀ = 288,15 K di permukaan laut; R = 287,053 J/(kg·K) adalah konstanta gas udara kering). Pada 3.000 m massa jenisnya 0,909 kg/m³ dan pada 6.000 m 0,660 kg/m³.',
        'Dengan udara lebih renggang, sayap harus memakai C_L lebih besar pada laju yang sama. Pada 60 m/s di 3.000 m, C_L = 0,300 dan hambatannya 902 N. Pada 30 m/s di 6.000 m, C_L yang diperlukan 1,65, di atas batas model 1,32 (C_L pada 12°), sehingga layar memberi peringatan.',
      ],
      formulas: ['ρ = ρ<sub>0</sub> (1 − a h / T<sub>0</sub>)<sup>g/(R a) − 1</sup>'],
    },
    {
      heading: 'Catatan model',
      body: [
        'Koefisien C_D0, e, AR, luas sayap, dan massa adalah angka ilustratif yang dibulatkan, bukan data satu pesawat. Stall, mesin dan baling-baling, serta efek kompresi udara tidak dimodelkan. Atmosfer standar tidak sama dengan cuaca nyata hari itu. Modul ini menjelaskan fisika, bukan cara menerbangkan pesawat.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, berapa C_L, hambatan total, dan L/D?',
    'Turunkan laju ke 30 m/s. Berapa hambatan parasit dan induksi? Mana yang lebih besar?',
    'Pada 0 m dan 800 kg, cari laju di slider dengan hambatan terkecil. Bandingkan dengan laju hambatan minimum di layar.',
    'Naikkan laju ke 120 m/s. Berapa kali lipat hambatan parasit dibanding pada 60 m/s?',
    'Atur 60 m/s dan ketinggian 3.000 m. Berapa massa jenis udara, C_L, dan hambatan?',
    'Pada 30 m/s dan 800 kg, naikkan ketinggian sedikit demi sedikit. Pada ketinggian berapa peringatan C_L > 1,32 mulai muncul?',
    'Pada 6.000 m dan 800 kg, cari laju di slider dengan hambatan terkecil. Mengapa lebih besar daripada di permukaan laut?',
  ],
};

const manifest: ModuleManifest = {
  id: 'aerodynamics',
  title: 'Aerodinamika: Gaya Angkat dan Hambatan Udara',
  summary:
    'Atur laju, sudut serang, bentuk benda, dan ketinggian untuk melihat gaya angkat sayap, hambatan udara, kecepatan terminal, dan hambatan pesawat saat terbang mendatar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
