import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Hohmann transfer module manifest: raising a satellite orbit with two burns, the cost against the radius ratio (with the
// bi-elliptic alternative), and the transfer from the Earth to another planet with its phase angle and launch windows.
// Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the
// wording. Formulas come from core/physics/hohmann.ts; see docs/specs/2026-12-23-hohmann-design.md. Numbers in the lessons match
// the screen. Dasar and Lanjut are looping animations; Menengah is static.

const low: Slider = { id: 'low', label: 'Tinggi orbit awal (h₁)', kind: 'range', unit: 'km', min: 200, max: 2000, step: 100, default: 400 };
const high: Slider = { id: 'high', label: 'Tinggi orbit tujuan (h₂)', kind: 'range', unit: 'km', min: 2500, max: 40000, step: 500, default: 36000 };
const r1: Slider = { id: 'r1', label: 'Tinggi orbit awal (h₁)', kind: 'range', unit: 'km', min: 200, max: 2000, step: 100, default: 400 };
const ratio: Slider = { id: 'ratio', label: 'Rasio jari-jari orbit (r₂/r₁)', kind: 'range', unit: '×', min: 1.1, max: 20, step: 0.1, default: 6.2 };
const target: Slider = {
  id: 'target',
  label: 'Planet tujuan',
  kind: 'choice',
  options: [
    { value: 'venus', label: 'Venus' },
    { value: 'mars', label: 'Mars' },
    { value: 'jupiter', label: 'Jupiter' },
    { value: 'saturn', label: 'Saturn' },
  ],
  default: 'mars',
};
const leo: Slider = { id: 'leo', label: 'Tinggi orbit parkir di Bumi', kind: 'range', unit: 'km', min: 200, max: 1000, step: 100, default: 300 };

const dasar: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/transfer'),
  sliders: [low, high],
  lesson: [
    {
      heading: 'Bagaimana satelit pindah ke orbit yang lebih tinggi?',
      body: [
        'Satelit di orbit lingkaran terus bergerak mengelilingi Bumi tanpa menyalakan mesin. Untuk pindah ke orbit yang lebih tinggi, satelit harus mengubah lajunya. Perubahan laju ini ditulis Δv (dibaca "delta v"). Makin besar Δv, makin banyak bahan bakar yang dibutuhkan.',
        'Cara dasarnya memakai dua kali pembakaran mesin yang singkat. Di antara keduanya, satelit meluncur tanpa mesin menyusuri setengah elips. Cara ini disebut transfer Hohmann, dari Walter Hohmann yang menuliskannya pada tahun 1925. Tekan Mulai untuk melihatnya.',
      ],
    },
    {
      heading: 'Elips yang menyentuh dua lingkaran',
      body: [
        'Elips transfer menyentuh orbit awal di titik terdekatnya dari Bumi (perigee) dan menyentuh orbit tujuan di titik terjauhnya (apogee). Karena hanya bersentuhan, arah gerak satelit di kedua titik itu sama dengan arah gerak di lingkarannya. Mesin cukup menambah laju, tidak perlu membelokkan satelit.',
        'Pembakaran 1 menambah laju di orbit awal. Satelit jadi terlalu cepat untuk lingkaran itu, sehingga lintasannya melebar dan sisi seberangnya naik sampai setinggi orbit tujuan.',
        'Pembakaran 2 menambah laju di apogee. Tanpa pembakaran ini, satelit akan kembali turun menyusuri setengah elips yang digambar titik-titik.',
      ],
    },
    {
      heading: 'Mengapa satelit melambat saat naik?',
      body: [
        'Selama meluncur di elips, mesin mati dan hanya gravitasi Bumi yang bekerja. Gravitasi menarik satelit ke arah Bumi, jadi satelit yang menjauh kehilangan laju, seperti bola yang dilempar ke atas. Energi kinetiknya berubah menjadi energi potensial. Lihat panah laju yang makin pendek selama satelit naik.',
        'Akibatnya, laju di orbit tinggi lebih kecil daripada di orbit rendah, padahal mesin dua kali menambah laju. Walaupun begitu, energi totalnya bertambah, karena energi potensialnya naik lebih banyak daripada energi kinetik yang hilang.',
      ],
    },
    {
      heading: 'Contoh: dari 400 km ke 36.000 km',
      body: [
        'Jarak dalam rumus orbit selalu diukur dari pusat Bumi, jadi tinggi orbit ditambah jari-jari Bumi, 6.378,1 km.',
      ],
      formulas: ['r = R<sub>Bumi</sub> + h', 'v<sub>lingkaran</sub> = √(μ / r),  μ = G M<sub>Bumi</sub>', 'Δv total = Δv<sub>1</sub> + Δv<sub>2</sub>'],
      steps: [
        { text: 'Jari-jari kedua orbit:', formula: 'r<sub>1</sub> = 6.378,1 + 400 = 6.778,1 km,  r<sub>2</sub> = 6.378,1 + 36.000 = 42.378,1 km' },
        { text: 'Laju di kedua orbit lingkaran:', formula: 'v<sub>1</sub> = 7,669 km/s,  v<sub>2</sub> = 3,067 km/s' },
        { text: 'Pembakaran 1 menaikkan laju dari 7,669 menjadi 10,070 km/s:', formula: 'Δv<sub>1</sub> = 2,401 km/s' },
        { text: 'Sampai di apogee, laju satelit tinggal 1,611 km/s. Pembakaran 2 menaikkannya menjadi 3,067 km/s:', formula: 'Δv<sub>2</sub> = 1,456 km/s' },
        { text: 'Jumlah keduanya:', formula: 'Δv total = 3,857 km/s' },
        { text: 'Perjalanan di setengah elips berlangsung 5,326 jam. Setengah sumbu panjang elipsnya 24.578,1 km dan eksentrisitasnya 0,7242, cukup lonjong.' },
      ],
    },
    {
      heading: 'Orbit geostasioner',
      body: [
        'Pada tinggi sekitar 35.786 km di atas ekuator dan bergerak searah rotasi Bumi (ke timur), satelit mengelilingi Bumi sekali dalam sekitar 23,93 jam, sama dengan waktu Bumi berputar sekali terhadap bintang. Dilihat dari permukaan Bumi, satelit seperti diam di langit. Slider 36.000 km sudah dekat dengan tinggi itu; periodenya 24,116 jam.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Pembakaran dianggap sesaat dan tepat searah gerak, kedua orbit berbentuk lingkaran dan sebidang, dan hanya gravitasi Bumi yang bekerja. Pembakaran nyata berlangsung beberapa waktu, dan orbit nyata sedikit elips.',
        'Seluruh animasi memakai satu percepatan waktu, jadi gerak yang tampak lebih cepat di layar memang lebih cepat. Satelit digambar jauh lebih besar dari ukuran aslinya. Jarak dan ukuran Bumi digambar dengan skala yang sama, sehingga orbit setinggi 400 km tampak hampir menempel pada permukaan Bumi.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (400 km ke 36.000 km), berapa Δv₁, Δv₂, dan Δv total? Pembakaran mana yang lebih besar?',
    'Bandingkan laju di orbit awal dan orbit tujuan. Mana yang lebih besar, padahal mesin dua kali menambah laju?',
    'Atur h₁ = 200 km dan h₂ = 2.500 km. Berapa lama transfernya, dan seberapa lonjong elipsnya (lihat eksentrisitas)?',
    'Atur h₁ = 2.000 km dan h₂ = 40.000 km. Apakah Δv total lebih kecil atau lebih besar daripada pengaturan awal?',
    'Ikuti satelit selama di setengah elips. Berapa lajunya tepat setelah pembakaran 1 dan tepat sebelum pembakaran 2?',
    'Kurangkan v₂ dari v₁ pada pengaturan awal. Apakah hasilnya sama dengan Δv total? Mengapa tidak?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'ratio',
  scene: () => import('./scenes/ratio'),
  sliders: [r1, ratio],
  lesson: [
    {
      heading: 'Persamaan vis-viva',
      body: [
        'Laju benda di orbit dapat dihitung di titik mana pun dari jaraknya ke pusat Bumi (r) dan setengah sumbu panjang orbitnya (a). Persamaan ini berasal dari kekekalan energi: jumlah energi kinetik dan energi potensial gravitasi tetap selama mesin mati.',
        'Untuk lingkaran, a = r, sehingga persamaannya kembali menjadi laju orbit lingkaran.',
      ],
      formulas: ['v = √(μ (2/r − 1/a))', 'lingkaran (a = r):  v = √(μ / r)', 'μ<sub>Bumi</sub> = 3,986 × 10<sup>14</sup> m³/s²'],
    },
    {
      heading: 'Menghitung Δv₁ dan Δv₂',
      body: [
        'Elips transfer menyentuh kedua lingkaran, jadi panjang sumbunya r₁ + r₂. Laju di kedua ujung elips dihitung dengan vis-viva, lalu dibandingkan dengan laju lingkarannya.',
      ],
      formulas: [
        'a = (r<sub>1</sub> + r<sub>2</sub>) / 2',
        'Δv<sub>1</sub> = √(μ (2/r<sub>1</sub> − 1/a)) − √(μ/r<sub>1</sub>)',
        'Δv<sub>2</sub> = √(μ/r<sub>2</sub>) − √(μ (2/r<sub>2</sub> − 1/a))',
        't = π √(a³/μ)  (setengah periode elips)',
      ],
      steps: [
        { text: 'Pengaturan awal, h₁ = 400 km dan rasio 6,2:', formula: 'r<sub>1</sub> = 6.778,1 km,  r<sub>2</sub> = 6,2 × 6.778,1 = 42.024,2 km,  a = 24.401,2 km' },
        { text: 'Di perigee, laju lingkaran 7,669 km/s dan laju elips 10,064 km/s:', formula: 'Δv<sub>1</sub> = 2,395 km/s' },
        { text: 'Di apogee, laju elips 1,623 km/s dan laju lingkaran 3,080 km/s:', formula: 'Δv<sub>2</sub> = 1,457 km/s' },
        { text: 'Jumlahnya dan perbandingannya dengan v₁:', formula: 'Δv total = 3,852 km/s,  Δv total / v<sub>1</sub> = 0,5023' },
        { text: 'Lama transfernya 5,268 jam.' },
      ],
    },
    {
      heading: 'Mengapa rasio jari-jari yang penting?',
      body: [
        'Jika semua laju dibagi v₁, nilai μ dan r₁ saling menghapus. Yang tersisa hanya rasio q = r₂/r₁. Jadi satu grafik berlaku untuk semua orbit awal, bahkan untuk benda pusat lain. Geser h₁: Δv dalam km/s berubah, tetapi titik di grafik tetap di tempatnya.',
      ],
      formulas: ['Δv<sub>1</sub>/v<sub>1</sub> = √(2q/(1 + q)) − 1', 'Δv<sub>2</sub>/v<sub>1</sub> = (1/√q) (1 − √(2/(1 + q)))'],
      steps: [
        { text: 'Nilai Δv total / v₁ untuk rasio 1,1; 2; 5; 10; dan 20:', formula: '0,0465; 0,2845; 0,4800; 0,5298; 0,5347' },
        { text: 'Kurva naik cepat di awal, lalu hampir datar. Puncaknya yang landai, sekitar 0,5363, berada di dekat rasio 15,58. Setelah itu kurva turun sedikit: Δv₁ masih bertambah, tetapi Δv₂ berkurang lebih cepat.' },
      ],
    },
    {
      heading: 'Transfer bi-elips: tiga pembakaran',
      body: [
        'Ada cara lain dengan tiga pembakaran. Pembakaran pertama membawa satelit ke titik antara yang lebih jauh dari orbit tujuan. Di sana pembakaran kedua menaikkan perigee sampai setinggi orbit tujuan. Saat satelit kembali turun ke r₂, pembakaran ketiga mengurangi laju supaya orbitnya menjadi lingkaran.',
        'Di titik yang sangat jauh, laju satelit kecil, sehingga perigee dapat dinaikkan dengan Δv yang kecil. Kurva jingga menunjukkan batas ketika titik antaranya sangat jauh.',
        'Di bawah rasio sekitar 11,94, transfer Hohmann selalu membutuhkan Δv lebih kecil. Di antara 11,94 dan 15,58, bi-elips lebih hemat hanya bila titik antaranya cukup jauh. Di atas sekitar 15,58, semua titik antara yang lebih jauh dari r₂ lebih hemat daripada Hohmann. Kedua angka batas ini dicari secara numerik.',
      ],
    },
    {
      heading: 'Hemat Δv, mahal waktu',
      body: [
        'Penghematannya kecil, sedangkan waktu tempuhnya jauh lebih lama karena satelit harus pergi ke titik antara lalu kembali. Contoh berikut memakai h₁ = 400 km dan rasio 20.',
      ],
      steps: [
        { text: 'Hohmann:', formula: 'Δv total / v<sub>1</sub> = 0,5347,  Δv total = 4,101 km/s,  lama 26,243 jam' },
        { text: 'Bi-elips dengan titik antara sejauh 10 × r₂:', formula: 'Δv total / v<sub>1</sub> = 0,5117,  Δv total = 3,924 km/s,  lama sekitar 1.667 jam (sekitar 69,5 hari)' },
        { text: 'Bi-elips dengan titik antara sangat jauh: Δv total / v₁ mendekati 0,5068, tetapi waktunya menjadi tak terbatas. Nilai ini hanya batas teori.' },
        { text: 'Jadi Δv berkurang sekitar 4%, sedangkan waktunya sekitar 64 kali lebih lama. Mana yang lebih baik bergantung pada kebutuhan misi.' },
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Orbit dianggap lingkaran dan sebidang, pembakaran dianggap sesaat, dan hanya gravitasi Bumi yang bekerja. Untuk orbit yang sangat jauh dari Bumi, gravitasi Bulan dan Matahari sebenarnya ikut berpengaruh dan tidak dihitung di sini. Semua hasil dihitung sebelum pembulatan, jadi angka terakhir bisa berbeda satu dari hitungan ulang dengan angka di layar. Mengubah kemiringan bidang orbit juga membutuhkan Δv tambahan yang tidak dibahas.',
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, periksa bahwa Δv total dibagi v₁ memberi 0,5023.',
    'Ubah h₁ dari 400 km ke 2.000 km dengan rasio tetap 6,2. Angka mana yang berubah dan angka mana yang tetap?',
    'Atur rasio 2 lalu 10. Apakah Δv total ikut menjadi lima kali lipat?',
    'Atur rasio 11 lalu 13. Kurva mana yang lebih rendah di gambar yang diperbesar pada tiap rasio?',
    'Di sekitar rasio berapa Δv total / v₁ Hohmann paling besar, dan berapa nilainya? Perhatikan bahwa puncaknya sangat landai.',
    'Atur rasio 20. Berapa selisih Δv total / v₁ antara Hohmann dan bi-elips dengan titik antara sangat jauh?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/planets'),
  sliders: [target, leo],
  lesson: [
    {
      heading: 'Transfer Hohmann mengelilingi Matahari',
      body: [
        'Cara yang sama dipakai untuk perjalanan antarplanet, tetapi benda pusatnya sekarang Matahari. Orbit awal adalah orbit Bumi dan orbit tujuan adalah orbit planet yang dipilih. Wahana menyusuri setengah elips yang menyentuh kedua orbit itu.',
        'Untuk planet luar (Mars, Jupiter, Saturn), wahana harus lebih cepat dari Bumi saat berangkat, jadi Δv₁ positif. Untuk Venus, wahana harus lebih lambat dari Bumi supaya jatuh mendekati Matahari, jadi Δv₁ negatif.',
      ],
      formulas: ['a = (r<sub>Bumi</sub> + r<sub>tujuan</sub>) / 2', 't = π √(a³/μ<sub>Matahari</sub>)', 'μ<sub>Matahari</sub> = 1,3271244 × 10<sup>20</sup> m³/s²'],
      steps: [
        { text: 'Bumi ke Mars, dengan jari-jari orbit 1,000 AU dan 1,524 AU:', formula: 'a = 1,262 AU,  e = 0,2075,  t = 258,8 hari' },
        { text: 'Laju Bumi 29,784 km/s dan laju elips saat berangkat 32,729 km/s:', formula: 'Δv<sub>1</sub> = +2,944 km/s' },
        { text: 'Laju elips saat tiba 21,482 km/s dan laju Mars 24,130 km/s:', formula: 'Δv<sub>2</sub> = +2,648 km/s,  Δv total = 5,592 km/s' },
      ],
    },
    {
      heading: 'Sudut fase: berangkat pada saat yang tepat',
      body: [
        'Wahana selalu tiba di sisi seberang Matahari, 180° dari titik berangkat. Planet tujuan harus berada di titik itu pada saat yang sama. Selama perjalanan planet bergerak, jadi saat berangkat posisinya harus sudah dihitung.',
        'Sudut fase adalah sudut planet tujuan di depan Bumi pada saat berangkat, dilihat dari Matahari. Nilai negatif berarti planet berada di belakang Bumi.',
      ],
      formulas: ['sudut fase = 180° − 360° × t / T<sub>tujuan</sub>'],
      steps: [
        { text: 'Mars mengelilingi Matahari dalam 686,9 hari. Selama 258,8 hari Mars bergerak sejauh:', formula: '360° × 258,85 / 686,88 = 135,7°' },
        { text: 'Jadi saat wahana berangkat, Mars harus berada di depan Bumi sejauh:', formula: '180° − 135,7° = 44,3°' },
        { text: 'Untuk Venus sudutnya −54,0°. Venus bergerak lebih cepat dari Bumi, jadi saat wahana berangkat, Venus masih di belakang Bumi, lalu menyusul.' },
        { text: 'Untuk Jupiter 97,2° dan untuk Saturn 106,1°. Planet yang jauh bergerak lambat, jadi harus sudah jauh di depan.' },
      ],
    },
    {
      heading: 'Jendela peluncuran dan periode sinodis',
      body: [
        'Susunan Bumi dan planet tujuan yang tepat tidak terjadi setiap hari. Waktu sampai susunan yang sama terulang disebut periode sinodis. Jika satu kesempatan terlewat, kesempatan berikutnya datang satu periode sinodis kemudian.',
      ],
      formulas: ['1 / T<sub>sinodis</sub> = |1/T<sub>Bumi</sub> − 1/T<sub>tujuan</sub>|'],
      steps: [
        { text: 'Untuk Mars 780,1 hari, sekitar dua tahun lebih 50 hari.' },
        { text: 'Untuk Venus 583,9 hari, Jupiter 398,9 hari, dan Saturn 378,0 hari. Planet yang jauh hanya berpindah sedikit dalam setahun (Jupiter sekitar 30°, Saturn sekitar 12°), jadi Bumi hanya perlu sedikit lebih dari satu putaran untuk kembali ke susunan yang sama.' },
      ],
    },
    {
      heading: 'Berangkat dari orbit parkir di Bumi',
      body: [
        'Δv₁ adalah laju wahana terhadap Bumi setelah lepas jauh dari gravitasi Bumi. Laju ini disebut v∞. Wahana biasanya berangkat dari orbit parkir rendah, jadi pembakarannya harus cukup untuk lepas dari Bumi dan masih menyisakan v∞.',
        'Energi kekal selama wahana menjauh, sehingga laju tepat setelah pembakaran dapat dihitung dari v∞ dan laju lepas di orbit parkir.',
      ],
      formulas: ['v<sub>∞</sub> = |Δv<sub>1</sub>|', 'Δv<sub>parkir</sub> = √(v<sub>∞</sub>² + 2μ<sub>Bumi</sub>/r) − √(μ<sub>Bumi</sub>/r)'],
      steps: [
        { text: 'Ke Mars dari orbit parkir 300 km, r = 6.678,1 km dan v∞ = 2,944 km/s:', formula: 'Δv<sub>parkir</sub> = 11,316 − 7,726 = 3,590 km/s' },
        { text: 'Untuk sekadar lepas dari Bumi (v∞ = 0) dari orbit yang sama dibutuhkan 3,200 km/s. Tambahan 0,390 km/s saja sudah memberi v∞ = 2,944 km/s, karena menambah laju saat wahana sedang cepat menambah energi kinetik lebih banyak. Ini disebut efek Oberth.' },
        { text: 'Dari orbit parkir 600 km, pembakaran ke Mars menjadi 3,529 km/s. Angka ini lebih kecil, tetapi Δv untuk mencapai orbit parkir yang lebih tinggi tidak ikut dihitung.' },
      ],
    },
    {
      heading: 'Perbandingan empat tujuan',
      body: ['Semua angka berikut memakai orbit parkir 300 km. Urutannya: lama transfer, Δv total terhadap Matahari, dan pembakaran dari orbit parkir.'],
      steps: [
        { text: 'Venus:', formula: '146,1 hari;  5,202 km/s;  3,482 km/s' },
        { text: 'Mars:', formula: '258,8 hari;  5,592 km/s;  3,590 km/s' },
        { text: 'Jupiter:', formula: '997,9 hari;  14,437 km/s;  6,299 km/s' },
        { text: 'Saturn:', formula: '2.222,9 hari;  15,736 km/s;  7,288 km/s' },
        { text: 'Ke Saturn dengan cara ini wahana terbang sekitar 6 tahun.' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Orbit planet dianggap lingkaran dan sebidang. Orbit nyata sedikit elips dan bidangnya sedikit berbeda, jadi lama perjalanan dan Δv yang sebenarnya berubah dari satu jendela peluncuran ke jendela berikutnya.',
        'Gravitasi planet tujuan tidak dihitung, begitu juga pembakaran untuk masuk ke orbit planet itu (penangkapan). Karena itu Δv₂ di layar bukan pembakaran yang benar-benar dilakukan di dekat planet, dan Δv total di layar bukan anggaran misi.',
        'Jarak rata-rata planet dari Matahari adalah nilai buku teks yang dibulatkan. Semua hasil dihitung sebelum pembulatan, jadi angka terakhir bisa berbeda satu dari hitungan ulang dengan angka di layar. Skala gambar berbeda untuk tiap tujuan, dan ukuran benda diperbesar.',
      ],
    },
  ],
  tryThis: [
    'Pilih Mars dan tekan Mulai. Apakah wahana dan Mars tiba di titik yang sama pada saat yang sama? Berapa hari perjalanannya?',
    'Pilih Venus. Mengapa Δv₁ negatif, dan di mana Venus berada saat wahana berangkat?',
    'Bandingkan periode sinodis Mars dan Saturn. Tujuan mana yang lebih sering memberi kesempatan berangkat?',
    'Naikkan orbit parkir dari 300 km ke 600 km dengan tujuan Mars. Berapa perubahan pembakaran dari orbit parkir?',
    'Pilih Jupiter. Hitung sudut Jupiter bergerak selama perjalanan dari 180° dikurangi sudut fasenya.',
    'Perhatikan panah laju wahana menuju Saturn. Di mana wahana paling cepat dan di mana paling lambat?',
  ],
};

const manifest: ModuleManifest = {
  id: 'hohmann',
  title: 'Transfer Orbit Hohmann: Pindah Orbit dengan Dua Pembakaran',
  summary:
    'Naikkan orbit satelit lewat setengah elips, bandingkan Δv untuk berbagai rasio orbit, dan kirim wahana ke Venus, Mars, Jupiter, atau Saturn pada saat yang tepat.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
