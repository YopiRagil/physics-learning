// All modules shown on the home page. Add one entry per module: its manifest is loaded on demand with `load`.
import type { ModuleManifest } from './types';

export interface ModuleEntry {
  id: string;
  title: string;
  summary: string;
  /** Loads the manifest (a separate chunk per module, so a module page only downloads its own text and scenes). */
  load: () => Promise<{ default: ModuleManifest }>;
}

export const MODULES: ModuleEntry[] = [
  {
    id: 'linear-motion',
    title: 'Gerak Lurus',
    summary: 'Jalankan mobil dan lihat grafik posisinya terbentuk, dari kecepatan tetap, percepatan tetap, sampai dua mobil yang berkejaran.',
    load: () => import('@/modules/linear-motion/manifest'),
  },
  {
    id: 'gravity',
    title: 'Hukum Gravitasi',
    summary: 'Lihat bagaimana massa dan jarak mengubah gaya tarik gravitasi, dari benda jatuh sampai orbit.',
    load: () => import('@/modules/gravity/manifest'),
  },
  {
    id: 'projectile',
    title: 'Gerak Parabola',
    summary: 'Tendang bola dan lihat gerak vertikal dan horizontalnya terpisah, lalu bersatu menjadi parabola.',
    load: () => import('@/modules/projectile/manifest'),
  },
  {
    id: 'fluid-statics',
    title: 'Fluida Statis',
    summary: 'Celupkan benda ke dalam cairan, lihat apakah terapung atau tenggelam, dan pelajari tekanan cairan serta asal gaya apung.',
    load: () => import('@/modules/fluid-statics/manifest'),
  },
  {
    id: 'fluid-dynamics',
    title: 'Fluida Dinamis',
    summary: 'Lihat air mengalir di pipa yang menyempit, bagaimana tekanannya berubah (Bernoulli), dan berapa jauh pancaran dari tangki berlubang.',
    load: () => import('@/modules/fluid-dynamics/manifest'),
  },
  {
    id: 'newton',
    title: 'Hukum Newton',
    summary: 'Dorong balok dan lihat bagaimana gaya, massa, dan gesekan menentukan geraknya, dari lantai licin sampai dua benda bertali.',
    load: () => import('@/modules/newton/manifest'),
  },
  {
    id: 'energy',
    title: 'Kerja dan Energi',
    summary: 'Lihat energi kinetik dan potensial saling bertukar, kerja oleh gaya dan gesekan, dan energi pada pegas yang bergetar.',
    load: () => import('@/modules/energy/manifest'),
  },
  {
    id: 'waves',
    title: 'Gelombang',
    summary: 'Lihat gelombang berjalan, penjumlahan dua gelombang (interferensi), dan pola terang-gelap dari celah ganda.',
    load: () => import('@/modules/waves/manifest'),
  },
  {
    id: 'electrostatics',
    title: 'Listrik Statis',
    summary: 'Lihat gaya Coulomb antar dua muatan, medan listrik dari beberapa muatan, dan elektron yang dipercepat lalu dibelokkan oleh tegangan.',
    load: () => import('@/modules/electrostatics/manifest'),
  },
  {
    id: 'quantum',
    title: 'Fisika Kuantum Awal',
    summary: 'Lihat cahaya melepaskan elektron dari logam (foton), loncatan elektron pada atom hidrogen, dan elektron yang membentuk pola gelombang di celah ganda.',
    load: () => import('@/modules/quantum/manifest'),
  },
  {
    id: 'magnetism',
    title: 'Medan Magnet dan Induksi',
    summary: 'Lihat partikel bermuatan berputar dalam medan magnet, GGL pada kumparan yang berputar (generator), dan batang yang ditarik di atas rel dengan hukum Lenz.',
    load: () => import('@/modules/magnetism/manifest'),
  },
  {
    id: 'sound',
    title: 'Bunyi dan Gelombang Berdiri',
    summary: 'Lihat bunyi sebagai rapatan dan renggangan udara, gelombang berdiri pada dawai dengan simpul dan perut, dan nada dari pipa terbuka dan tertutup.',
    load: () => import('@/modules/sound/manifest'),
  },
  {
    id: 'vibration',
    title: 'Getaran dan Gerak Harmonik',
    summary: 'Lepaskan balok pada pegas dan lihat periodenya, pertukaran energinya, dan bagaimana redaman membuat getaran mereda.',
    load: () => import('@/modules/vibration/manifest'),
  },
  {
    id: 'momentum',
    title: 'Momentum dan Tumbukan',
    summary: 'Lihat momentum yang kekal pada tumbukan satu garis, sudut arah dua bola biliar sesudah bertumbukan, dan sudut pantul serta gaya saat bola menumbuk lantai.',
    load: () => import('@/modules/momentum/manifest'),
  },
  {
    id: 'thermo',
    title: 'Kalor dan Termodinamika',
    summary: 'Lihat es dipanaskan menjadi air dan uap, kalor berpindah dari logam panas ke air (asas Black), dan gas dalam silinder pada empat proses (hukum pertama termodinamika).',
    load: () => import('@/modules/thermo/manifest'),
  },
  {
    id: 'optics',
    title: 'Optik Geometri',
    summary: 'Lihat cahaya memantul dan membias menurut hukum Snell, pemantulan sempurna dan sudut kritis, serta bayangan yang dibentuk lensa dan cermin lengkung.',
    load: () => import('@/modules/optics/manifest'),
  },
  {
    id: 'circular',
    title: 'Gerak Melingkar',
    summary: 'Lihat benda pada tali berputar, mobil yang tergelincir di tikungan datar, dan tikungan miring yang membantu mobil melaju lebih cepat.',
    load: () => import('@/modules/circular/manifest'),
  },
  {
    id: 'circuits',
    title: 'Rangkaian Listrik DC',
    summary: 'Ubah tegangan dan hambatan, susun resistor seri dan paralel, lalu selesaikan rangkaian dua baterai dengan hukum Kirchhoff.',
    load: () => import('@/modules/circuits/manifest'),
  },
  {
    id: 'rotation',
    title: 'Rotasi Benda Tegar',
    summary: 'Seimbangkan jungkat-jungkit dengan torsi, putar benda dengan torsi tetap, dan adu cincin, silinder, dan bola menuruni bidang miring.',
    load: () => import('@/modules/rotation/manifest'),
  },
  {
    id: 'ac',
    title: 'Arus Bolak-Balik dan RLC',
    summary: 'Lihat tegangan dan arus bolak-balik pada resistor, induktor, dan kapasitor, lalu rangkaian RLC seri dengan fasor dan resonansinya.',
    load: () => import('@/modules/ac/manifest'),
  },
  {
    id: 'gas',
    title: 'Gas Ideal dan Teori Kinetik',
    summary: 'Lihat molekul gas memantul di dalam kotak, dari sanalah tekanan dan suhu muncul, dan lihat sebaran laju molekulnya.',
    load: () => import('@/modules/gas/manifest'),
  },
  {
    id: 'pendulum',
    title: 'Bandul dan Resonansi',
    summary: 'Ayunkan bandul di berbagai planet dan sudut, lalu dorong balok pada pegas dan lihat resonansinya.',
    load: () => import('@/modules/pendulum/manifest'),
  },
  {
    id: 'relativity',
    title: 'Relativitas Khusus',
    summary: 'Lihat jam yang bergerak berdetak lebih lambat, pesawat yang memendek, dan energi yang tak terhingga menuju laju cahaya.',
    load: () => import('@/modules/relativity/manifest'),
  },
  {
    id: 'em',
    title: 'Gelombang Elektromagnetik dan Spektrum',
    summary: 'Geser frekuensi dari gelombang radio sampai sinar gamma, lihat medan listrik dan magnet menjalar bersama, dan intensitas dari sumber titik.',
    load: () => import('@/modules/em/manifest'),
  },
  {
    id: 'nuclear',
    title: 'Fisika Inti dan Radioaktivitas',
    summary: 'Lihat inti meluruh satu per satu pada waktu acak tetapi mengikuti hukum waktu paruh, energi ikat inti, dan aktivitas sampel.',
    load: () => import('@/modules/nuclear/manifest'),
  },
  {
    id: 'capacitor',
    title: 'Kapasitor dan Rangkaian RC',
    summary: 'Ubah luas, jarak, dan bahan keping kapasitor, lihat pengisian dan pengosongan lewat resistor, dan masukkan dielektrik.',
    load: () => import('@/modules/capacitor/manifest'),
  },
  {
    id: 'elasticity',
    title: 'Elastisitas dan Hukum Hooke',
    summary: 'Tarik pegas dan kawat, lihat tegangan, regangan, dan modulus Young, lalu susun dua pegas seri atau paralel.',
    load: () => import('@/modules/elasticity/manifest'),
  },
  {
    id: 'statics',
    title: 'Statika dan Keseimbangan Benda Tegar',
    summary: 'Seimbangkan jungkat-jungkit, hitung gaya tumpuan balok, dan cari seberapa kasar lantai agar tangga tidak tergelincir.',
    load: () => import('@/modules/statics/manifest'),
  },
  {
    id: 'surface',
    title: 'Tegangan Permukaan dan Viskositas',
    summary: 'Lihat air naik di pipa kecil, tekanan dalam tetes dan gelembung, dan bola yang jatuh perlahan di fluida kental.',
    load: () => import('@/modules/surface/manifest'),
  },
  {
    id: 'measurement',
    title: 'Pengukuran, Vektor, dan Ketidakpastian',
    summary: 'Jumlahkan vektor dengan komponen, ukur dengan alat berbeda, dan lihat bagaimana ketidakpastian merambat ke hasil.',
    load: () => import('@/modules/measurement/manifest'),
  },
  {
    id: 'atom',
    title: 'Atom Bohr dan Pita Energi Zat Padat',
    summary: 'Lihat tingkat energi dan garis spektrum hidrogen, lalu celah pita yang membedakan konduktor, semikonduktor, dan isolator.',
    load: () => import('@/modules/atom/manifest'),
  },
  {
    id: 'doppler',
    title: 'Efek Doppler, Desibel, dan Layangan',
    summary: 'Dengar nada berubah saat sumber atau pengamat bergerak, hitung taraf intensitas bunyi dalam desibel, dan lihat layangan dua nada.',
    load: () => import('@/modules/doppler/manifest'),
  },
  {
    id: 'transformer',
    title: 'Transformator dan Transmisi Daya',
    summary: 'Ubah jumlah lilitan untuk menaikkan atau menurunkan tegangan, lihat rugi daya, dan mengapa listrik dikirim pada tegangan tinggi.',
    load: () => import('@/modules/transformer/manifest'),
  },
  {
    id: 'diffraction',
    title: 'Difraksi, Kisi, dan Lapisan Tipis',
    summary: 'Lihat pola cahaya melewati celah tunggal dan kisi, serta warna yang muncul dari interferensi lapisan tipis.',
    load: () => import('@/modules/diffraction/manifest'),
  },
  {
    id: 'carnot',
    title: 'Mesin Kalor dan Siklus Carnot',
    summary: 'Atur suhu panas dan dingin, lihat batas efisiensi mesin kalor, aliran energinya, dan siklus Carnot pada diagram tekanan-volume.',
    load: () => import('@/modules/carnot/manifest'),
  },
  {
    id: 'heat-transfer',
    title: 'Perpindahan Kalor: Konduksi, Konveksi, dan Radiasi',
    summary: 'Lihat kalor mengalir lewat batang dan dinding, hilang ke udara sekitar, dan dipancarkan benda panas sebagai radiasi.',
    load: () => import('@/modules/heat-transfer/manifest'),
  },
  {
    id: 'polarization',
    title: 'Polarisasi Cahaya, Hukum Malus, dan Sudut Brewster',
    summary: 'Putar polarisator dan lihat cahaya meredup menurut hukum Malus, dan pantulan yang terpolarisasi di sudut Brewster.',
    load: () => import('@/modules/polarization/manifest'),
  },
  {
    id: 'diode',
    title: 'Dioda dan Penyearah',
    summary: 'Lihat kurva arus-tegangan dioda, titik kerjanya bersama resistor, dan penyearah setengah gelombang dengan kapasitor penyaring.',
    load: () => import('@/modules/diode/manifest'),
  },
  {
    id: 'inductor',
    title: 'Induktor dan Rangkaian RL',
    summary: 'Hitung induktansi solenoid, lihat arus naik pada rangkaian RL dengan tetapan waktu L/R, dan GGL saat arus diputus.',
    load: () => import('@/modules/inductor/manifest'),
  },
  {
    id: 'optical-instruments',
    title: 'Alat Optik: Lup, Mikroskop, dan Teleskop',
    summary: 'Atur panjang fokus lensa dan lihat perbesaran lup, mikroskop majemuk, dan teleskop bias.',
    load: () => import('@/modules/optical-instruments/manifest'),
  },
  {
    id: 'electric-potential',
    title: 'Potensial Listrik, Energi, dan Hukum Gauss',
    summary: 'Lihat potensial dan medan muatan titik, penjumlahan potensial dua muatan, dan medan bola bermuatan dengan hukum Gauss.',
    load: () => import('@/modules/electric-potential/manifest'),
  },
  {
    id: 'magnetic-field',
    title: 'Medan Magnet Arus, Gaya pada Kawat, dan Motor Listrik',
    summary: 'Hitung medan magnet kawat berarus, gaya pada kawat dalam medan magnet, dan torsi pada kumparan motor.',
    load: () => import('@/modules/magnetic-field/manifest'),
  },
  {
    id: 'transistor',
    title: 'Transistor: Saklar dan Penguat',
    summary: 'Lihat arus basis mengendalikan arus kolektor, transistor sebagai saklar, dan penguat isyarat kecil.',
    load: () => import('@/modules/transistor/manifest'),
  },
  {
    id: 'relative-motion',
    title: 'Gerak Relatif: Perahu di Sungai dan Hujan dari Mobil',
    summary: 'Jumlahkan dan kurangkan kecepatan dari kerangka acuan berbeda: dua kendaraan, perahu menyeberangi sungai, dan hujan yang dilihat dari mobil.',
    load: () => import('@/modules/relative-motion/manifest'),
  },
  {
    id: 'op-amp',
    title: 'Penguat Operasional: Membalik, Tak Membalik, dan Lebar Pita',
    summary: 'Atur resistor umpan balik dan lihat penguatan, pemotongan keluaran di dekat rel catu, dan batas lebar pita.',
    load: () => import('@/modules/op-amp/manifest'),
  },
  {
    id: 'eye',
    title: 'Mata, Cacat Mata, dan Kacamata',
    summary: 'Lihat akomodasi lensa mata, lalu atur titik jauh dan titik dekat untuk menghitung kekuatan lensa kacamata dalam dioptri.',
    load: () => import('@/modules/eye/manifest'),
  },
  {
    id: 'charged-particle',
    title: 'Partikel Bermuatan di Medan Listrik dan Magnet',
    summary: 'Atur medan dan tegangan untuk penyaring kecepatan, spektrometer massa, dan siklotron.',
    load: () => import('@/modules/charged-particle/manifest'),
  },
  {
    id: 'aerodynamics',
    title: 'Aerodinamika: Gaya Angkat dan Hambatan Udara',
    summary: 'Atur laju, sudut serang, bentuk benda, dan ketinggian untuk melihat gaya angkat sayap, hambatan udara, kecepatan terminal, dan hambatan pesawat saat terbang mendatar.',
    load: () => import('@/modules/aerodynamics/manifest'),
  },
  {
    id: 'digital-logic',
    title: 'Rangkaian Logika Digital: Gerbang, Penjumlah, dan Inverter CMOS',
    summary: 'Atur masukan gerbang, bilangan penjumlah biner, dan tegangan inverter CMOS untuk melihat tabel kebenaran, penjumlahan bit demi bit, kurva transfer, batas derau, dan daya dinamis.',
    load: () => import('@/modules/digital-logic/manifest'),
  },
  {
    id: 'hall-effect',
    title: 'Efek Hall: Tegangan Hall dan Pembawa Muatan',
    summary: 'Atur bahan, arus, medan magnet, dan tebal keping untuk melihat tegangan Hall, jenis dan konsentrasi pembawa muatan, mobilitas, serta sensitivitas sensor medan magnet.',
    load: () => import('@/modules/hall-effect/manifest'),
  },
  {
    id: 'laser',
    title: 'Laser dan Emisi Terstimulasi: Inversi Populasi dan Ambang Laser',
    summary: 'Atur populasi atom, laju pompa, cermin, dan panjang rongga untuk melihat emisi terstimulasi, inversi populasi pada rubi dan Nd:YAG, ambang laser, dan daya keluar.',
    load: () => import('@/modules/laser/manifest'),
  },
  {
    id: 'coriolis',
    title: 'Gaya Coriolis dan Kerangka Berputar: Gaya Semu pada Meja Putar dan Bumi',
    summary: 'Atur putaran meja, laju benda, lintang, dan gradien tekanan untuk melihat gaya sentrifugal dan gaya Coriolis, lintasan melengkung di kerangka berputar, lingkaran inersia, pendulum Foucault, dan angin geostrofik.',
    load: () => import('@/modules/coriolis/manifest'),
  },
  {
    id: 'cosmology',
    title: 'Hukum Hubble dan Kosmologi Dasar: Pemuaian Alam Semesta, Usia, dan Jarak',
    summary: 'Atur laju pemuaian, jarak galaksi, kerapatan materi, dan pergeseran merah untuk melihat hukum Hubble, usia alam semesta, faktor skala, dan jarak komoving, luminositas, serta diameter sudut.',
    load: () => import('@/modules/cosmology/manifest'),
  },
  {
    id: 'thermal-expansion',
    title: 'Pemuaian Zat: Panjang, Volume, Air, dan Bimetal',
    summary: 'Atur bahan, suhu, dan ukuran untuk melihat pemuaian batang dan pelat, cairan yang tumpah dari wadah, keanehan air di dekat 4 °C, dan lengkung keping bimetal.',
    load: () => import('@/modules/thermal-expansion/manifest'),
  },
  {
    id: 'simple-machines',
    title: 'Pesawat Sederhana: Tuas, Bidang Miring, dan Katrol',
    summary: 'Atur beban, lengan, sudut, gesekan, dan jumlah tali penopang untuk melihat gaya kuasa, keuntungan mekanis, usaha, dan efisiensi pada tuas, bidang miring, dan katrol.',
    load: () => import('@/modules/simple-machines/manifest'),
  },
  {
    id: 'temperature-scales',
    title: 'Skala Suhu dan Termometer: Celsius, Reamur, Fahrenheit, dan Kelvin',
    summary: 'Ubah suhu untuk melihat empat skala berdampingan, kalibrasi termometer dengan dua titik tetap, dan garis tekanan termometer gas yang menuju nol mutlak.',
    load: () => import('@/modules/temperature-scales/manifest'),
  },
  {
    id: 'air-pressure',
    title: 'Tekanan Udara dan Bejana Berhubungan: Barometer dan Manometer',
    summary: 'Atur zat cair, ketinggian, dan tekanan gas untuk melihat bejana berhubungan, tinggi kolom barometer, tekanan udara di ketinggian, dan selisih tinggi pada manometer.',
    load: () => import('@/modules/air-pressure/manifest'),
  },
  {
    id: 'solar-system',
    title: 'Bumi, Bulan, dan Matahari: Musim, Fase Bulan, dan Gerhana',
    summary: 'Pilih hari, lintang, umur Bulan, dan jarak Bulan untuk melihat musim dan panjang siang, fase Bulan, dan kapan terjadi gerhana Matahari.',
    load: () => import('@/modules/solar-system/manifest'),
  },
  {
    id: 'compton',
    title: 'Efek Compton: Hamburan Foton oleh Elektron',
    summary: 'Atur sumber foton, energi, dan sudut hamburan untuk melihat pergeseran panjang gelombang, energi foton hambur, pental elektron, dan batasnya.',
    load: () => import('@/modules/compton/manifest'),
  },
  {
    id: 'dispersion',
    title: 'Dispersi Cahaya dan Pelangi: Prisma, Tetes Air, dan Busur di Langit',
    summary: 'Lihat cahaya putih terurai di prisma, ikuti satu sinar di dalam tetes air, dan atur tinggi Matahari untuk melihat pelangi utama dan pelangi kedua.',
    load: () => import('@/modules/dispersion/manifest'),
  },
  {
    id: 'tunneling',
    title: 'Sumur Potensial dan Terowongan Kuantum',
    summary: 'Kurung elektron dalam sumur untuk melihat tingkat energinya, lalu atur penghalang dan lihat gelombang elektron menembusnya.',
    load: () => import('@/modules/tunneling/manifest'),
  },
  {
    id: 'mach',
    title: 'Kerucut Mach dan Gelombang Kejut: Lebih Cepat dari Bunyi',
    summary: 'Percepat sumber bunyi sampai melewati laju bunyi, lihat muka gelombang membentuk kerucut Mach, hitung dentuman sonik di tanah, dan bandingkan sisi depan dan belakang gelombang kejut.',
    load: () => import('@/modules/mach/manifest'),
  },
  {
    id: 'hohmann',
    title: 'Transfer Orbit Hohmann: Pindah Orbit dengan Dua Pembakaran',
    summary: 'Pindahkan satelit dari orbit rendah ke orbit tinggi dengan dua pembakaran, bandingkan dengan transfer bi-elips, lalu rancang perjalanan dari Bumi ke Venus, Mars, Jupiter, atau Saturnus.',
    load: () => import('@/modules/hohmann/manifest'),
  },
  {
    id: 'brownian',
    title: 'Gerak Brown dan Difusi: Partikel Acak yang Menyebar Teratur',
    summary: 'Lepaskan 60 partikel di air, minyak, atau gliserol, bandingkan satu lintasan acak dengan rata-rata banyak lintasan, dan hitung berapa lama difusi menempuh jarak seukuran sel sampai satu sentimeter.',
    load: () => import('@/modules/brownian/manifest'),
  },
  {
    id: 'household-electricity',
    title: 'Listrik Rumah Tangga: kWh, Biaya, dan MCB',
    summary: 'Hitung biaya listrik alat di rumah, lihat mengapa MCB putus, dan berapa daya yang hilang menjadi panas di kabel.',
    load: () => import('@/modules/household-electricity/manifest'),
  },
  {
    id: 'energy-sources',
    title: 'Sumber Energi dan Energi Terbarukan',
    summary: 'Lihat bagaimana listrik dibuat, hitung daya surya, angin, dan air, lalu bandingkan emisi tiap sumber.',
    load: () => import('@/modules/energy-sources/manifest'),
  },
  {
    id: 'greenhouse',
    title: 'Efek Rumah Kaca dan Pemanasan Global',
    summary: 'Atur gas rumah kaca dan pantulan Bumi, lihat keseimbangan energi, dan hitung kenaikan suhu akibat CO₂.',
    load: () => import('@/modules/greenhouse/manifest'),
  },
];

/** URL of a module page, relative to the site root (always ends with a slash, see next.config.ts). */
export const moduleHref = (id: string): string => `/modules/${id}/`;
