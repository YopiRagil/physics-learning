import { FLUIDS, LIQUIDS, SPHERES } from '@/core/physics/surface';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Surface tension and viscosity module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a
// physics reviewer has checked the physics and the wording. Liquid, fluid and sphere data are rounded textbook values near
// 20 °C; contact angles are typical assumed values for clean glass; g = 9.80665 m/s². Numbers in the lessons come from
// core/physics/surface.ts. Dasar and Menengah are static scenes; Lanjut is a finite run of 5 time constants (Mulai/Ulang).
const liquidChoice: LevelConfig['sliders'][number] = {
  id: 'liquid',
  label: 'Cairan',
  kind: 'choice',
  options: LIQUIDS.map((l) => ({ value: l.id, label: l.name })),
  default: 'water',
};

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/capillary'),
  sliders: [
    liquidChoice,
    { id: 'radius', label: 'Jari-jari pipa (r)', kind: 'range', unit: 'mm', min: 0.2, max: 2, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Permukaan cairan seperti kulit tipis',
      body: [
        'Di dalam cairan, setiap molekul ditarik oleh molekul tetangganya ke segala arah sehingga tarikannya saling meniadakan. Molekul di permukaan hanya punya tetangga di bawah dan di samping, jadi ia ditarik ke dalam. Akibatnya permukaan cairan bertingkah seperti selaput yang menegang dan cenderung sekecil mungkin.',
        'Besaran yang mengukur ini disebut tegangan permukaan γ (gamma): gaya per satuan panjang garis pada permukaan. Satuannya newton per meter (N/m). Air pada sekitar 20 °C punya γ sekitar 0,0728 N/m, etanol 0,0223 N/m, dan raksa 0,485 N/m (nilai buku teks yang dibulatkan).',
      ],
      formulas: ['γ = F / L'],
    },
    {
      heading: 'Membasahi atau tidak: sudut kontak',
      body: [
        'Di tempat cairan menyentuh dinding, molekul cairan juga ditarik oleh dinding. Bila tarikan dinding kaca lebih kuat daripada tarikan antarmolekul cairan, cairan membasahi kaca dan permukaannya melengkung naik di dinding (cekung). Bila lebih lemah, permukaannya melengkung turun (cembung).',
        'Kemiringan itu diukur dengan sudut kontak θ antara dinding dan permukaan cairan. Simulasi ini memakai nilai yang lazim untuk kaca bersih: 0° untuk air dan etanol (membasahi sempurna) dan 140° untuk raksa (tidak membasahi). Sudut kontak nyata bergantung pada kebersihan kaca, jadi angka ini adalah anggapan, bukan hasil ukur.',
      ],
    },
    {
      heading: 'Kenaikan kapiler',
      body: [
        'Pipa kaca yang sangat sempit disebut pipa kapiler. Celupkan ke air: air di dalamnya naik lebih tinggi daripada permukaan air di luar. Tegangan permukaan menarik cairan sepanjang keliling pipa, dan cairan naik sampai berat kolom cairan sama dengan tarikan itu.',
      ],
      steps: [
        { text: 'Gaya ke atas dari tegangan permukaan bekerja sepanjang keliling pipa (2πr), dan hanya komponen tegak cos θ yang mengangkat:', formula: 'F = γ × 2πr × cos θ' },
        { text: 'Berat kolom cairan setinggi h di dalam pipa berjari-jari r:', formula: 'W = ρ × πr² h × g' },
        { text: 'Pada keseimbangan F = W. Bagi kedua ruas dengan πr:', formula: '2 γ cos θ = ρ g r h' },
        { text: 'Hasilnya disebut hukum Jurin:', formula: '<b>h = 2 γ cos θ / (ρ g r)</b>' },
        { text: 'Bila θ lebih dari 90°, cos θ negatif dan h negatif: permukaan di dalam pipa justru turun di bawah permukaan luar. Itulah yang terjadi pada raksa.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: air (γ = 0,0728 N/m, ρ = 998 kg/m³, θ = 0°) dan r = 0,5 mm = 0,0005 m.'],
      steps: [
        { text: 'Pembilang:', formula: '2 γ cos θ = 2 × 0,0728 × 1 = 0,1456 N/m' },
        { text: 'Penyebut:', formula: 'ρ g r = 998 × 9,80665 × 0,0005 = 4,89 N/m²' },
        { text: 'Tinggi kapiler:', formula: 'h = 0,1456 / 4,89 = 0,0298 m = 29,8 mm' },
        { text: 'Raksa dengan r = 0,5 mm: cos 140° = −0,766, jadi h = 2 × 0,485 × (−0,766) / (13.534 × 9,80665 × 0,0005) = −0,0112 m = −11,2 mm. Permukaan raksa di dalam pipa 11,2 mm di bawah permukaan luar.' },
        { text: 'Etanol dengan r = 0,5 mm: h = 11,5 mm. Etanol lebih ringan daripada air, tetapi tegangan permukaannya jauh lebih kecil, jadi naiknya lebih rendah.' },
      ],
    },
    {
      heading: 'Pipa sempit, kenaikan tinggi',
      body: [
        'h sebanding 1/r. Pipa yang lebih lebar tidak menaikkan air lebih tinggi; justru sebaliknya. Keliling pipa (yang menarik) sebanding r, sedangkan berat kolom sebanding r², jadi pada pipa sempit, tarikan yang kecil pun cukup mengangkat kolom yang tinggi. Rumus ini paling tepat untuk pipa yang sangat sempit; pada jari-jari mendekati 2 mm hasilnya hanya perkiraan.',
        'Tinggi kapiler juga tidak ditentukan bahan pipa saja: ia bergantung pada γ, ρ, dan sudut kontak cairan, serta jari-jari pipa.',
      ],
      steps: [
        { text: 'Air dengan r = 1,0 mm: h = 14,9 mm, setengah dari 29,8 mm pada r = 0,5 mm.' },
        { text: 'Air dengan r = 0,2 mm: h = 74,4 mm. Dengan r = 2,0 mm: h = 7,44 mm.' },
        { text: 'Hasil kali h × r tetap untuk cairan yang sama, sekitar 14,9 mm² untuk air. Grafik di kanan layar menunjukkan kurva h terhadap r ini.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tinggi h digambar dengan skala tetap (1 cm = 20 satuan gambar, batang skala di kiri atas), sama untuk semua pengaturan. Lebar pipa dan lengkung meniskus tidak berskala: pipa nyata berjari-jari 0,5 mm jauh lebih tipis daripada gambarnya. h diukur dari permukaan luar sampai titik terendah (air) atau tertinggi (raksa) meniskus.',
        'Contoh sehari-hari yang sering dikaitkan dengan gaya kapiler adalah air yang merambat naik pada kertas tisu atau kain, yang di dalamnya ada celah-celah sangat sempit.',
      ],
    },
  ],
  tryThis: [
    'Pilih Air dan geser r dari 0,5 mm ke 1,0 mm. Berapa kali h berubah? Apa yang terjadi bila r dibuat 0,2 mm?',
    'Pada r = 0,5 mm, bandingkan Air dan Etanol. Mana yang naik lebih tinggi, dan besaran apa yang paling menentukan?',
    'Pilih Raksa. Mengapa h bernilai negatif? Lihat sudut kontak dan cos θ di layar.',
    'Untuk Air, hitung h × r pada tiga nilai r yang berbeda. Apa yang kamu temukan?',
    'Cari jari-jari pipa yang membuat air naik sekitar 15 mm. Cocokkah dengan hitunganmu dari rumus?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/drop'),
  sliders: [
    {
      id: 'kind',
      label: 'Jenis',
      kind: 'choice',
      options: [
        { value: 'drop', label: 'Tetes' },
        { value: 'bubble', label: 'Gelembung sabun' },
      ],
      default: 'drop',
    },
    liquidChoice,
    { id: 'radius', label: 'Jari-jari (R)', kind: 'range', unit: 'mm', min: 0.5, max: 5, step: 0.5, default: 1 },
  ],
  lesson: [
    {
      heading: 'Tekanan di dalam tetes',
      body: [
        'Permukaan tetes cairan menegang seperti kulit balon yang ditarik ke segala arah. Selaput yang melengkung itu menekan ke dalam, jadi tekanan di dalam tetes lebih besar daripada tekanan udara di luar. Selisihnya disebut beda tekanan ΔP.',
        'Bayangkan tetes dibelah dua. Tekanan dalam mendorong setengah tetes menjauh dengan gaya ΔP kali luas lingkaran belahan πR². Tegangan permukaan menahannya sepanjang keliling belahan 2πR. Tetes dianggap bulat sempurna (tetes kecil atau melayang).',
      ],
      steps: [
        { text: 'Gaya dorong dari beda tekanan pada bidang belahan:', formula: 'F<sub>tekanan</sub> = ΔP × πR²' },
        { text: 'Gaya tahan dari tegangan permukaan sepanjang keliling:', formula: 'F<sub>tegangan</sub> = γ × 2πR' },
        { text: 'Keduanya sama besar pada keseimbangan, sehingga:', formula: '<b>ΔP = 2 γ / R</b>  (tetes, satu permukaan)' },
      ],
    },
    {
      heading: 'Gelembung sabun: dua permukaan',
      body: [
        'Gelembung sabun adalah selaput cairan tipis dengan udara di kedua sisinya. Selaput itu punya dua permukaan, luar dan dalam, dan keduanya menegang. Pada belahan gelembung, tegangan bekerja di dua keliling, jadi gaya tahannya dua kali.',
      ],
      steps: [
        { text: 'Gaya tahan dua permukaan:', formula: 'F<sub>tegangan</sub> = 2 × γ × 2πR' },
        { text: 'Disamakan dengan ΔP × πR²:', formula: '<b>ΔP = 4 γ / R</b>  (gelembung sabun, dua permukaan)' },
        { text: 'Gelembung sabun nyata dibuat dari larutan sabun yang tegangan permukaannya kira-kira sepertiga air (nilai buku teks yang dibulatkan). Simulasi memakai γ cairan yang dipilih hanya untuk membandingkan rumus.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: tetes air (γ = 0,0728 N/m) dengan R = 1,0 mm = 0,001 m.'],
      steps: [
        { text: 'Beda tekanan tetes:', formula: 'ΔP = 2 × 0,0728 / 0,001 = 145,6 Pa' },
        { text: 'Tekanan udara di permukaan laut sekitar 101.325 Pa, jadi 145,6 Pa hanya sekitar 0,14% dari tekanan udara. Kecil, tetapi nyata.' },
        { text: 'Tetes air dengan R = 2,0 mm: ΔP = 72,80 Pa, setengahnya. Dengan R = 0,5 mm: ΔP = 291,2 Pa, dua kali.' },
        { text: 'Gelembung dengan γ air dan R = 1,0 mm: ΔP = 4 × 0,0728 / 0,001 = 291,2 Pa, dua kali tetes yang sama besar.' },
        { text: 'Tetes raksa dengan R = 1,0 mm: ΔP = 2 × 0,485 / 0,001 = 970,0 Pa, karena tegangan permukaan raksa besar.' },
      ],
    },
    {
      heading: 'Tetes kecil, tekanan besar',
      body: [
        'ΔP sebanding 1/R. Tetes atau gelembung yang lebih kecil punya beda tekanan lebih besar, bukan lebih kecil. Permukaan yang lebih melengkung menekan lebih kuat. Grafik di kanan layar menunjukkan kurva ΔP terhadap R; sumbu tegaknya disesuaikan dengan nilai terbesar pada setiap pengaturan.',
        'Karena itu, bila dua gelembung sabun yang berbeda ukuran dihubungkan dengan pipa, udara mengalir dari gelembung kecil (tekanan lebih besar) ke gelembung besar: yang kecil mengempis dan yang besar membesar.',
      ],
    },
    {
      heading: 'Kawat geser pada selaput',
      body: [
        'Tegangan permukaan juga bisa diukur dengan bingkai kawat berbentuk U dan sebatang kawat yang bisa digeser. Bila bingkai dicelup ke larutan sabun, selaput di antara kawat menarik kawat geser ke arah bingkai. Karena selaput punya dua permukaan, gaya tariknya dua kali γ kali panjang kawat L.',
        'Pada pilihan Gelembung sabun, layar menunjukkan bingkai ini dengan L = 0,1 m sebagai ilustrasi.',
      ],
      formulas: ['F = 2 γ L'],
      steps: [
        { text: 'Dengan γ air (skematis; selaput sabun nyata sekitar sepertiganya, kira-kira 0,005 N) dan L = 0,1 m:', formula: 'F = 2 × 0,0728 × 0,1 = 0,01456 N' },
        { text: 'Gaya ini tidak bergantung pada jari-jari R; ia hanya bergantung pada γ dan L.' },
      ],
    },
  ],
  tryThis: [
    'Pilih Tetes dan Air. Geser R dari 1,0 mm ke 2,0 mm. Berapa kali ΔP berubah?',
    'Dengan cairan dan R yang sama, ganti Tetes ke Gelembung sabun. Berapa kali ΔP berubah, dan mengapa?',
    'Bandingkan tetes Air, Etanol, dan Raksa pada R = 1,0 mm. Urutkan dari ΔP terkecil sampai terbesar.',
    'Cari R yang membuat tetes air punya ΔP sekitar 29 Pa. Cocokkah dengan ΔP = 2γ / R?',
    'Pada Gelembung sabun, apakah gaya F pada kawat berubah bila R digeser? Jelaskan dari rumusnya.',
    'Dua gelembung sabun, R = 1,0 mm dan R = 5,0 mm, dihubungkan dengan pipa. Ke mana udara mengalir?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/stokes'),
  sliders: [
    {
      id: 'sphere',
      label: 'Bahan bola',
      kind: 'choice',
      options: SPHERES.map((s) => ({ value: s.id, label: s.name })),
      default: 'steel',
    },
    { id: 'radius', label: 'Jari-jari bola (r)', kind: 'range', unit: 'mm', min: 0.5, max: 5, step: 0.5, default: 2 },
    {
      id: 'fluid',
      label: 'Fluida',
      kind: 'choice',
      options: FLUIDS.map((f) => ({ value: f.id, label: f.name })),
      default: 'glycerol',
    },
  ],
  lesson: [
    {
      heading: 'Viskositas: kekentalan fluida',
      body: [
        'Fluida yang mengalir terdiri atas lapisan-lapisan yang bergeser satu terhadap lainnya. Gesekan antarlapisan itu disebut viskositas atau kekentalan, dengan lambang η (eta) dan satuan pascal sekon (Pa·s). Makin besar η, makin kental fluidanya.',
        'Nilai buku teks yang dibulatkan pada sekitar 20 °C: air sekitar 0,001 Pa·s, minyak zaitun sekitar 0,081 Pa·s, dan gliserol murni sekitar 1,41 Pa·s, lebih dari seribu kali air. Viskositas cairan sangat bergantung pada suhu; simulasi memakai satu suhu saja.',
      ],
    },
    {
      heading: 'Hukum Stokes',
      body: [
        'Bola berjari-jari r yang bergerak pelan dengan laju v di dalam fluida kental mengalami gaya hambat yang melawan geraknya. George Stokes menurunkan besarnya untuk aliran yang lambat dan teratur di sekitar bola:',
      ],
      formulas: ['F<sub>s</sub> = 6 π η r v'],
      steps: [
        { text: 'Gaya hambat ini sebanding dengan laju v. Ia hanya berlaku bila bilangan Reynolds kecil (lihat bagian bawah); untuk benda besar atau cepat di fluida encer, gaya hambatnya jauh berbeda.' },
      ],
    },
    {
      heading: 'Laju terminal',
      body: [
        'Bola dilepas dari diam. Tiga gaya bekerja padanya: berat ke bawah, gaya apung (hukum Archimedes) ke atas, dan gaya hambat Stokes ke atas. Mula-mula v = 0 sehingga gaya hambat nol dan bola dipercepat. Makin cepat bola, makin besar gaya hambat, sampai ketiga gaya seimbang dan bola jatuh dengan laju tetap, yaitu laju terminal vt.',
      ],
      steps: [
        { text: 'Berat bola bermassa jenis ρb dan volume (4/3)πr³:', formula: 'W = ρ<sub>b</sub> (4/3) π r³ g' },
        { text: 'Gaya apung sama dengan berat fluida yang dipindahkan:', formula: 'F<sub>A</sub> = ρ<sub>f</sub> (4/3) π r³ g' },
        { text: 'Pada laju terminal, berat sama dengan gaya apung ditambah gaya hambat:', formula: 'W = F<sub>A</sub> + F<sub>s</sub>  →  (ρ<sub>b</sub> − ρ<sub>f</sub>) (4/3) π r³ g = 6 π η r v<sub>t</sub>' },
        { text: 'Selesaikan untuk vt:', formula: '<b>v<sub>t</sub> = 2 r² (ρ<sub>b</sub> − ρ<sub>f</sub>) g / (9 η)</b>' },
        { text: 'vt sebanding r²: bola dua kali lebih besar jatuh empat kali lebih cepat. Ia juga sebanding beda massa jenis, dan berbanding terbalik dengan η. Jadi bola yang lebih berat tidak selalu jatuh lebih cepat: bola yang sama jatuh jauh lebih lambat di fluida yang lebih kental.' },
      ],
    },
    {
      heading: 'Seberapa cepat laju terminal tercapai?',
      body: [
        'Sebelum seimbang, hukum Newton untuk bola bermassa m memberi persamaan pertama di bawah. Penyelesaiannya adalah laju yang naik secara eksponensial menuju vt, dengan konstanta waktu τ. Simulasi mengabaikan massa fluida yang ikut terseret bola, jadi τ ini adalah perkiraan sederhana (untuk kaca di gliserol, τ nyata sekitar 25 persen lebih panjang).',
      ],
      formulas: ['m dv/dt = (W − F<sub>A</sub>) − 6 π η r v', 'v(t) = v<sub>t</sub> (1 − e<sup>−t/τ</sup>)', 'τ = m / (6 π η r) = 2 ρ<sub>b</sub> r² / (9 η)'],
      steps: [
        { text: 'Setelah 1τ laju mencapai 63,2% vt, setelah 3τ 95,0%, dan setelah 5τ 99,3%. Satu putaran simulasi berlangsung 5τ.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: bola baja (ρb = 7.800 kg/m³) berjari-jari r = 2,0 mm = 0,002 m di dalam gliserol (ρf = 1.261 kg/m³, η = 1,41 Pa·s).'],
      steps: [
        { text: 'Laju terminal:', formula: 'v<sub>t</sub> = 2 × 0,002² × (7.800 − 1.261) × 9,80665 / (9 × 1,41) = 0,0404 m/s' },
        { text: 'Konstanta waktu:', formula: 'τ = 2 × 7.800 × 0,002² / (9 × 1,41) = 0,00492 s = 4,92 ms' },
        { text: 'Laju terminal hampir tercapai dalam sekitar 5τ ≈ 25 ms, sangat singkat. Setelah 1τ, v = 0,0256 m/s.' },
        { text: 'Bila r diperkecil menjadi 1,0 mm, vt = 0,0101 m/s, seperempatnya, karena vt sebanding r².' },
        { text: 'Bola kaca berjari-jari 2,0 mm di gliserol: vt = 0,00766 m/s, jauh lebih lambat daripada baja karena beda massa jenisnya lebih kecil.' },
      ],
    },
    {
      heading: 'Bilangan Reynolds: kapan Stokes berlaku?',
      body: [
        'Hukum Stokes dianggap berlaku hanya bila aliran di sekitar bola lambat dan teratur, yaitu bila gaya kental jauh lebih penting daripada kelembaman fluida. Ukurannya adalah bilangan Reynolds Re, angka tanpa satuan. Rumus Stokes biasanya dianggap cukup baik bila Re jauh di bawah 1; simulasi menandai Re lebih dari 1 sebagai tidak berlaku.',
        'Bila Re besar, gaya hambat nyata lebih besar daripada 6πηrv, jadi bola nyata jatuh lebih lambat daripada angka rumus Stokes. Simulasi tetap menampilkan angka hasil rumus, tetapi dengan tanda jelas bahwa angka itu bukan laju nyata.',
      ],
      formulas: ['Re = ρ<sub>f</sub> v 2r / η'],
      steps: [
        { text: 'Pengaturan awal (baja 2,0 mm di gliserol):', formula: 'Re = 1.261 × 0,0404 × 0,004 / 1,41 = 0,145' },
        { text: 'Re di bawah 1, jadi rumus Stokes dapat dipakai sebagai perkiraan kasar (makin dekat 1, makin meleset).' },
        { text: 'Baja 2,0 mm di air: rumus memberi vt = 59,3 m/s dan Re = 2,37 × 10⁵, jauh di atas 1. Angka 59,3 m/s tidak masuk akal sebagai laju bola nyata; rumus Stokes tidak berlaku di sini.' },
        { text: 'Baja 0,5 mm di minyak zaitun: vt = 0,0463 m/s dan Re = 0,522, masih di bawah 1. Baja 2,0 mm di minyak zaitun: Re = 33,4, tidak berlaku.' },
        { text: 'Baja di gliserol tetap di bawah batas sampai r = 3,5 mm (Re = 0,775); pada r = 4,0 mm Re = 1,16.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tekan Mulai untuk melepas bola. Grafik menggambar v(t) dari 0 sampai 5τ, dengan sumbu tegak sampai vt. Gerak bola di tabung digambar ternormalkan: dalam setiap putaran bola menempuh jarak gambar yang sama, jadi gambar tidak menunjukkan laju nyata dan tidak bisa dipakai untuk membandingkan pengaturan. Waktu di layar dipercepat atau diperlambat dan layar menyebutkan berapa kali.',
        'Panah merah, biru, dan kuning adalah berat, gaya apung, dan gaya hambat, digambar relatif terhadap berat bola. Saat laju terminal tercapai, panjang panah biru ditambah panah kuning sama dengan panjang panah merah. Tabung dianggap jauh lebih lebar daripada bola (pengaruh dinding diabaikan).',
        'Cara ini dipakai untuk mengukur viskositas: jatuhkan bola yang diketahui ukuran dan massa jenisnya, ukur laju terminalnya, lalu hitung η dari rumus vt, asalkan Re kecil.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (baja 2,0 mm di gliserol), tekan Mulai. Berapa vt, τ, dan Re? Apakah rumus Stokes berlaku?',
    'Gandakan r dari 2,0 mm ke 4,0 mm. Berapa kali vt berubah? Apa yang terjadi pada Re?',
    'Ganti fluida ke Air dengan bola baja 2,0 mm. Mengapa layar menandai hasilnya tidak berlaku, dan apakah 59,3 m/s masuk akal?',
    'Bandingkan baja dan kaca berjari-jari 2,0 mm di gliserol. Mana yang lebih cepat, dan besaran apa yang menentukan?',
    'Cari jari-jari terbesar bola baja di gliserol yang masih memberi Re ≤ 1.',
    'Pada minyak zaitun, cari satu pengaturan yang masih memenuhi Re ≤ 1. Berapa vt-nya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'surface',
  title: 'Tegangan Permukaan dan Viskositas',
  summary:
    'Kenaikan kapiler, tekanan di dalam tetes dan gelembung sabun, serta bola yang jatuh di fluida kental menurut hukum Stokes dan batas berlakunya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
