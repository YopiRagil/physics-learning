// Roche limit and planetary rings. Physics: src/core/physics/roche.ts, sources: docs/specs/2026-12-28-roche-design.md.
import type { ModuleManifest, Slider } from '../../core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, name]) => ({ value, label: name })), default: options[0][0] });

const manifest: ModuleManifest = {
  id: 'roche',
  title: 'Batas Roche dan Cincin Planet',
  summary: 'Lihat mengapa cincin Saturnus tidak menyatu menjadi bulan, kapan sebuah bulan tercerai oleh planetnya, dan siapa yang membuat celah di cincin.',
  levels: {
    dasar: {
      reviewed: false,
      scene: () => import('./scenes/rings'),
      sliders: [
        choice('topic', 'Yang dilihat', [['rings', 'Cincin Saturnus'], ['tear', 'Bulan yang mendekat']]),
        range('piece', 'Jarak bongkahan kuning (Cincin Saturnus)', 'ribu km', 75, 135, 1, 90),
        range('moon', 'Jarak bulan (Bulan yang mendekat)', 'ribu km', 90, 200, 10, 100),
      ],
      lesson: [
        {
          heading: 'Cincin bukan piringan padat',
          body: [
            'Dari jauh, cincin Saturnus tampak seperti piringan yang mulus. Dari dekat, cincin itu bongkahan es yang tidak terhitung jumlahnya. Ukurannya dari sekitar 1 cm sampai beberapa puluh meter.',
            'Setiap bongkahan mengorbit Saturnus sendiri-sendiri, seperti bulan yang sangat kecil. Cincin utamanya sangat tipis: umumnya hanya sekitar 10 meter, padahal lebarnya puluhan ribu kilometer.',
          ],
        },
        {
          heading: 'Yang dalam lebih cepat',
          body: [
            'Makin dekat ke Saturnus, makin kuat tarikan gravitasinya. Supaya tidak jatuh, bongkahan di sana harus bergerak lebih cepat. Jalurnya juga lebih pendek.',
            'Bongkahan di jarak 90 ribu km berputar sekali dalam 7,7 jam. Yang di jarak 135 ribu km perlu 14,1 jam.',
            'Andai cincin itu piringan padat, bagian luarnya justru bergerak paling cepat, seperti pinggir komidi putar. Pengamatan menunjukkan sebaliknya. Jadi cincin itu pasti terdiri dari bagian yang terpisah.',
          ],
        },
        {
          heading: 'Bulan yang terlalu dekat',
          body: [
            'Planet menarik sisi dekat sebuah bulan lebih kuat daripada sisi jauhnya. Akibatnya bulan itu ditarik memanjang. Ini sama dengan gaya yang membuat pasang surut laut di Bumi.',
            'Makin dekat, makin kuat tarikan memanjang itu. Pada jarak tertentu, gravitasi bulan sendiri tidak sanggup lagi menyatukan dirinya. Jarak itu disebut batas Roche, dari nama ilmuwan Prancis Édouard Roche.',
            'Untuk bulan contoh dari tumpukan es yang longgar, batasnya sekitar 135 ribu km dari pusat Saturnus. Di dalam batas itu bulannya tercerai. Bongkahan yang dalam mendahului, yang luar tertinggal, dan lama-lama semuanya melingkar menjadi cincin.',
          ],
        },
        {
          heading: 'Kenapa cincinnya tidak menjadi bulan lagi',
          body: [
            'Hampir seluruh cincin utama Saturnus berada di dalam batas ini. Bongkahannya boleh bersentuhan, tetapi tarikan pasut terus memisahkannya sehingga tidak tumbuh menjadi satu bulan besar.',
            'Dari mana cincin itu berasal masih diteliti. Salah satu gagasan memang bulan es yang tercerai, tetapi belum ada kepastian.',
          ],
        },
      ],
      tryThis: [
        'Pilih Cincin Saturnus dan geser bongkahan kuning ke 75 ribu km. Berapa lama satu putarannya? (5,8 jam)',
        'Geser bongkahan kuning ke 135 ribu km. Mana yang menang, kuning atau merah muda? (Tidak ada. Jaraknya sama, jadi lajunya juga sama.)',
        'Pilih Bulan yang mendekat, lalu mulai dari 200 ribu km dan turunkan 10 ribu km setiap kali. Di jarak berapa bulannya pertama kali tercerai? (130 ribu km; di 140 ribu km masih utuh)',
        'Di jarak 100 ribu km, tekan Mulai dan perhatikan bagian mana yang mendahului. (Bagian yang dekat dengan Saturnus)',
      ],
    },
    menengah: {
      reviewed: false,
      scene: () => import('./scenes/limit'),
      sliders: [
        choice('topic', 'Yang dilihat', [['pull', 'Pasut lawan gravitasi'], ['strength', 'Batu yang kuat']]),
        choice('planet', 'Planet', [['saturn', 'Saturnus'], ['earth', 'Bumi'], ['mars', 'Mars']]),
        range('distance', 'Jarak dari pusat planet', 'jari-jari planet', 1.1, 4, 0.05, 2),
        range('density', 'Massa jenis bulan atau batu', 'kg/m³', 500, 5000, 100, 800),
        choice('spin', 'Putaran bulan', [['still', 'Tidak berputar'], ['locked', 'Muka tetap ke planet']]),
        choice('size', 'Garis tengah batu (Batu yang kuat)', [['1', '1 m'], ['100', '100 m'], ['10000', '10 km'], ['500000', '500 km']]),
      ],
      lesson: [
        {
          heading: 'Dua tarikan yang berlawanan',
          body: [
            'Ambil sebuah batu lepas di permukaan bulan, di sisi yang menghadap planet. Gravitasi bulan menariknya ke bawah. Tarikan pasut planet menariknya menjauh dari bulan.',
            'Pasut adalah selisih gravitasi planet antara batu itu dan pusat bulan. Cara menghitungnya ada di modul Pasang Surut. Hasil perkiraannya, jika bulan jauh lebih kecil daripada jaraknya, tampak di bawah.',
          ],
          formulas: ['g<sub>bulan</sub> = G m / r²', 'g<sub>pasut</sub> ≈ 2 G M r / d³'],
        },
        {
          heading: 'Menurunkan batas untuk bola kaku',
          steps: [
            { text: 'Tepat di batas, kedua tarikan sama besar.', formula: 'G m / r² = 2 G M r / d³' },
            { text: 'G hilang. Pindahkan d ke satu sisi.', formula: 'd³ = 2 (M / m) r³' },
            { text: 'Tulis massa dengan massa jenis. Planet: M = (4/3)π ρ<sub>p</sub> R³. Bulan: m = (4/3)π ρ<sub>b</sub> r³.', formula: 'd³ = 2 (ρ<sub>p</sub> / ρ<sub>b</sub>) R³' },
            { text: 'Jari-jari bulan r ikut hilang. Ambil akar pangkat tiga.', formula: 'd = 1,26 R (ρ<sub>p</sub> / ρ<sub>b</sub>)<sup>1/3</sup>' },
            { text: 'Contoh: Saturnus 687 kg/m³ dan bulan es berongga 800 kg/m³.', formula: 'd = 1,26 × (687 / 800)<sup>1/3</sup> R = 1,2 R' },
          ],
          body: ['Ukuran bulan tidak berpengaruh. Bulan besar mempunyai gravitasi lebih kuat, tetapi pasut di permukaannya juga lebih kuat dengan perbandingan yang sama.'],
        },
        {
          heading: 'Kenapa ada beberapa angka k',
          body: [
            'Bentuk rumusnya selalu sama, yaitu d = k R ∛(ρ_p/ρ_b). Angka k bergantung pada bulan seperti apa yang dibayangkan.',
            'k = 1,26: bola kaku yang tidak berputar. Bentuknya tidak pernah berubah, yang terlepas hanya batu di permukaannya.',
            'k = 1,44: bola kaku yang mukanya selalu menghadap planet. Putarannya menambah dorongan keluar, sehingga angka 2 di rumus menjadi 3.',
            'k = 2,44: bulan cair atau tumpukan longgar yang bebas berubah bentuk. Pasut membuatnya lonjong. Ujungnya jadi lebih jauh dari pusat, gravitasinya di sana melemah, lalu ia makin lonjong. Karena itu ia tercerai jauh lebih awal. Angka ini perlu hitungan bentuk elips dan tidak kita turunkan di sini. Sumber lain menulis 2,42 sampai 2,46.',
            'Bulan sungguhan ada di antara keduanya, karena batuan mempunyai kekuatan dan gesekan. Jadi batas Roche bukan garis yang tajam.',
          ],
        },
        {
          heading: 'Kenapa kita dan satelit tidak tercerai',
          body: [
            'Satelit di orbit rendah berada jauh di dalam batas Roche Bumi, dan kita bahkan berdiri di permukaannya. Semuanya tetap utuh karena tidak disatukan oleh gravitasinya sendiri. Yang menahan adalah ikatan antaratom di dalam bahannya, yaitu kekuatan bahan.',
            'Tarikan pasut di dalam sebuah batu bertambah dengan kuadrat ukurannya. Batu 1 m hampir tidak merasakannya. Batu ratusan kilometer bisa mengalami tarikan yang melewati kekuatan batuan.',
          ],
          formulas: ['S ≈ ½ ρ r (g<sub>pasut</sub> − g<sub>batu</sub>), sebanding dengan r²'],
        },
        {
          heading: 'Contoh nyata: Phobos',
          body: [
            'Phobos, bulan Mars, mengorbit sekitar 2,77 jari-jari Mars dari pusatnya, dengan massa jenis kira-kira 1.900 kg/m³. Itu sudah di dalam batas bulan longgar, 3,11 jari-jari, tetapi masih di luar batas bola kaku, 1,61 jari-jari.',
            'Phobos perlahan mendekati Mars. Satu penelitian memperkirakan ia pecah menjadi cincin dalam 20 sampai 40 juta tahun. Perkiraan lain memberi waktu yang berbeda.',
          ],
        },
      ],
      tryThis: [
        'Saturnus, 800 kg/m³, tidak berputar. Turunkan jarak dari 2. Di jarak berapa batu pertama kali terangkat? (1,15 jari-jari, sebab batas bola kakunya 1,2)',
        'Ganti putaran menjadi Muka tetap ke planet. Berapa batas bola kakunya sekarang? (1,37 jari-jari)',
        'Pilih Bumi dan 3.300 kg/m³, mirip Bulan. Berapa batas bulan longgarnya? (2,9 jari-jari Bumi, kira-kira 18 ribu km. Bulan berada sekitar 384 ribu km, jadi aman.)',
        'Pilih Mars, 1.900 kg/m³, dan jarak 2,75, mirip Phobos. Apa yang tertulis di status? (Batu tetap jatuh, tetapi bulan yang longgar tercerai.)',
        'Pilih Batu yang kuat, Bumi, 3.000 kg/m³, jarak 1,1, tidak berputar. Garis tengah mana saja yang bertahan? (1 m, 100 m, dan 10 km. Yang 500 km pecah, tarikannya 139 MPa.)',
      ],
    },
    lanjut: {
      reviewed: false,
      scene: () => import('./scenes/dynamics'),
      sliders: [
        choice('topic', 'Yang dilihat', [['shear', 'Geseran Kepler'], ['resonance', 'Resonansi dengan Mimas'], ['gap', 'Bulan kecil di celah']]),
        range('radius', 'Jarak dari Saturnus (Geseran Kepler)', 'ribu km', 75, 135, 1, 117),
        range('spacing', 'Beda jarak dua bongkahan (Geseran Kepler)', 'km', 1, 100, 1, 10),
        range('ring', 'Jarak dari Saturnus (Resonansi)', 'ribu km', 112, 122, 0.1, 116.9),
        choice('moon', 'Bulan kecil (Bulan di celah)', [['pan', 'Pan'], ['daphnis', 'Daphnis']]),
        range('edge', 'Jarak aliran dari bulan (Bulan di celah)', 'km', 10, 200, 5, 160),
      ],
      lesson: [
        {
          heading: 'Geseran Kepler',
          body: ['Laju sudut orbit turun dengan jarak: Ω = √(G M / a³). Dua bongkahan yang bertetangga jadi perlahan saling menjauh di sepanjang orbit. Turunkan Ω terhadap a untuk mendapat besarnya.'],
          formulas: ['dΩ/da = −(3/2) Ω / a', 'beda laju ≈ (3/2) Ω Δr'],
          steps: [
            { text: 'Di jarak 117 ribu km, satu putaran 11,3 jam.', formula: 'Ω = 2π / T = 1,54 × 10⁻⁴ rad/s' },
            { text: 'Untuk beda jarak 10 km:', formula: '(3/2) × 1,54 × 10⁻⁴ × 10.000 = 2,31 m/s' },
            { text: 'Itu 199 km sehari. Yang dalam menyusul satu putaran penuh dalam sekitar 10,1 tahun.' },
          ],
        },
        {
          heading: 'Cincin yang melebar',
          body: [
            'Karena geseran ini, bongkahan bertetangga terus bergesekan dan bertabrakan pelan. Yang dalam lebih cepat, jadi ia mendorong yang luar ke depan dan dirinya direm.',
            'Bongkahan yang direm turun ke orbit lebih dalam. Yang didorong naik ke orbit lebih luar. Cincin pun melebar ke dua arah sambil kehilangan energi, sedangkan momentum sudut totalnya tetap. Pelebaran ini tidak dihitung dalam simulasi.',
          ],
        },
        {
          heading: 'Resonansi 2:1 dengan Mimas',
          body: [
            'Setiap kali sebuah bongkahan menyusulnya, Mimas memberi bongkahan itu dorongan kecil. Modul Planet memakai gagasan yang sama untuk celah di sabuk asteroid. Di sini kita lihat ke mana dorongan-dorongan itu mengarah.',
            'Jika bongkahan berputar tepat dua kali selama satu putaran Mimas, pertemuannya selalu di tempat yang sama di orbit. Dorongannya searah dan menumpuk. Jika tidak tepat, tempat bertemunya bergeser dan dorongannya akhirnya saling menghapus.',
          ],
          formulas: ['a = a<sub>Mimas</sub> / 2<sup>2/3</sup> = 185.540 / 1,587 = 116.880 km'],
          steps: [
            { text: 'Tepi luar cincin B yang teramati ada di sekitar 117.570 km. Hitungan sederhana kita meleset hampir 700 km.' },
            { text: 'Penyebab utamanya: Saturnus pepat karena berputar cepat. Gravitasi tambahan di sekitar khatulistiwanya mempercepat orbit yang dekat, sehingga letak resonansi bergeser keluar.' },
            { text: 'Resonansi ini menahan tepi luar cincin B, yaitu awal Celah Cassini. Celah itu lebarnya sekitar 4.500 km dan tidak benar-benar kosong. Resonansinya sendiri jauh lebih sempit, jadi keseluruhan lebar celah belum dijelaskan olehnya saja.' },
          ],
        },
        {
          heading: 'Bulan kecil yang menjaga celah',
          body: [
            'Pan mengorbit di dalam Celah Encke, Daphnis di dalam Celah Keeler. Gravitasi sebuah bulan mengalahkan pasut planet hanya sampai jari-jari Hill. Rumusnya lahir dari keseimbangan yang sama dengan batas Roche.',
            'Bongkahan yang orbitnya lebih dekat dari sekitar 3,5 jari-jari Hill tidak bisa lewat dengan tenang: orbitnya diacak, lalu jalur itu kosong. Bongkahan yang lebih jauh lewat dengan selamat, tetapi lalu bergoyang. Goyangan itu tampak sebagai gelombang di tepi celah.',
            'Tepi dalam celah bergerak lebih cepat daripada bulannya, jadi gelombangnya ada di depan bulan. Tepi luar tertinggal, jadi gelombangnya ada di belakang.',
          ],
          formulas: ['r<sub>H</sub> = a (m / 3M)<sup>1/3</sup>', 'jalur tersapu ≈ 2√3 r<sub>H</sub>', 'λ = 3π x', 'goyangan ≈ 2,24 (m / M) (a / x)² a'],
          steps: [
            { text: 'Pan, massa sekitar 4,95 × 10¹⁵ kg:', formula: 'r<sub>H</sub> = 19,1 km, jalur tersapu 66 km' },
            { text: 'Setengah lebar Celah Encke sekitar 163 km, jauh lebih lebar daripada jalur itu. Dorongan kecil dari banyak putaran ikut melebarkan celah sampai diimbangi oleh pelebaran cincin.' },
            { text: 'Bulan di luar tepi cincin bekerja serupa: ia mendorong bongkahan menjauh dan menjaga tepinya tetap tajam. Karena itu disebut bulan gembala.' },
          ],
        },
      ],
      tryThis: [
        'Geseran Kepler: di 117 ribu km, ubah beda jarak dari 10 menjadi 100 km. Apa yang terjadi dengan waktu menyusulnya? (Turun dari 10,1 tahun menjadi 1,01 tahun, kira-kira sepersepuluhnya)',
        'Resonansi: cari jarak dengan perbandingan paling dekat 2 : 1. (116,9 ribu km; tempat bertemunya hanya bergeser 0,2° setiap kali)',
        'Resonansi: geser ke 112 ribu km. Berapa jumlah dorongan terbesarnya? (2,8, padahal ada 40 pertemuan)',
        'Bulan di celah: untuk Pan, turunkan jarak aliran. Di jarak berapa aliran mulai tersapu? (65 km, sebab batasnya 66 km)',
        'Pilih Daphnis dan jarak 20 km, dekat tepi celah aslinya. Berapa goyangannya? (1,7 km)',
      ],
    },
  },
};

export default manifest;
