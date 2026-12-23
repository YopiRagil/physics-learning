import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Earth, Moon and Sun module manifest: seasons and day length from the axial tilt, the phases of the Moon, and the geometry of solar
// eclipses. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the
// wording. Formulas come from core/physics/solar-system.ts (see docs/specs/2026-12-22-solar-system-design.md). Numbers in the lessons
// match the screen. All levels are static scenes.

const day: Slider = { id: 'day', label: 'Hari ke berapa dalam setahun', kind: 'range', unit: '', min: 1, max: 365, step: 1, default: 172 };
const latitude: Slider = { id: 'latitude', label: 'Lintang (utara positif, selatan negatif)', kind: 'range', unit: '°', min: -75, max: 75, step: 1, default: -6 };
const age: Slider = { id: 'age', label: 'Umur Bulan', kind: 'range', unit: 'hari', min: 0, max: 29.5, step: 0.5, default: 7 };
const moon: Slider = {
  id: 'moon',
  label: 'Jarak Bulan',
  kind: 'choice',
  options: [
    { value: 'perigee', label: 'Terdekat (perigee)' },
    { value: 'mean', label: 'Rata-rata' },
    { value: 'apogee', label: 'Terjauh (apogee)' },
  ],
  default: 'mean',
};
const node: Slider = { id: 'node', label: 'Sudut Bulan dari simpul (u)', kind: 'range', unit: '°', min: 0, max: 20, step: 0.5, default: 0 };

const ROUNDING = 'Hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu menghitung dari angka yang sudah dibulatkan.';

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/seasons'),
  sliders: [day, latitude],
  lesson: [
    {
      heading: 'Dua gerak Bumi',
      body: [
        'Bumi berputar pada sumbunya. Satu putaran memakan waktu sekitar satu hari. Gerak ini disebut rotasi dan menyebabkan siang dan malam.',
        'Bumi juga bergerak mengelilingi Matahari. Satu keliling memakan waktu sekitar satu tahun. Gerak ini disebut revolusi.',
        'Sumbu Bumi tidak tegak. Sumbu itu miring 23,44° dari garis tegak lurus bidang orbit. Sepanjang tahun, sumbu menunjuk ke arah yang hampir sama. Lihat panah merah di gambar orbit.',
      ],
    },
    {
      heading: 'Musim terjadi karena sumbu Bumi miring',
      body: [
        'Sekitar 21 Juni, belahan utara condong ke arah Matahari. Sekitar 21 Desember, belahan selatan yang condong ke arah Matahari.',
        'Di belahan yang condong ke Matahari, Matahari tampak lebih tinggi saat tengah hari dan siangnya lebih panjang daripada di lintang yang sama di belahan lain. Permukaan tanah menerima lebih banyak energi, jadi udaranya lebih hangat.',
        'Sekitar 21 Maret dan 23 September, kedua belahan disinari hampir sama. Saat itu siang dan malam hampir sama panjang. Peristiwa ini disebut ekuinoks.',
      ],
    },
    {
      heading: 'Bukan karena jarak ke Matahari',
      body: [
        'Banyak orang mengira musim terjadi karena Bumi mendekat dan menjauh dari Matahari. Itu keliru.',
        'Bumi justru paling dekat dengan Matahari pada awal Januari. Saat itu belahan utara mengalami musim dingin.',
        'Ada bukti lain. Pada tanggal yang sama, jarak kedua belahan ke Matahari praktis sama. Namun musim di belahan utara dan selatan berlawanan.',
      ],
    },
    {
      heading: 'Menghitung tinggi Matahari',
      body: [
        'Tinggi Matahari adalah sudut antara garis ufuk dan arah Matahari. Nilainya 0° di ufuk dan 90° tepat di atas kepala. Nilai negatif berarti Matahari berada di bawah ufuk.',
        'Deklinasi Matahari (δ, dibaca "delta") adalah lintang tempat Matahari tepat di atas kepala saat tengah hari. Nilainya berubah dari sekitar −23,4° sampai +23,4° dalam setahun.',
        'Lintang tempat ditulis φ (dibaca "fi"). Lintang utara positif dan lintang selatan negatif. Tanda | | berarti selisihnya selalu diambil positif.',
      ],
      formulas: ['Tinggi Matahari tengah hari = 90° − |φ − δ|'],
      steps: [
        { text: 'Tanggal 21 Juni, δ = +23,45°. Di lintang 6° LS:', formula: '90° − |−6° − 23,45°| = 60,55°' },
        { text: 'Tanggal 21 Desember, δ = −23,42°. Di lintang 6° LS:', formula: '90° − |−6° − (−23,42°)| = 72,58°' },
        { text: 'Di lintang 50° LU pada 21 Juni:', formula: '90° − |50° − 23,45°| = 63,45°' },
        { text: 'Di lintang 50° LU pada 21 Desember:', formula: '90° − |50° − (−23,42°)| = 16,58°' },
        { text: 'Di lintang 50° LU perbedaannya jauh lebih besar daripada di lintang 6° LS.' },
      ],
    },
    {
      heading: 'Panjang siang',
      body: [
        'Panjang siang adalah waktu dari Matahari terbit sampai terbenam. Di dekat ekuator, panjang siang hampir tetap sepanjang tahun.',
        'Makin jauh dari ekuator, makin besar perubahannya. Di dekat kutub, Matahari bisa tidak terbenam sepanjang hari (siang polar) atau tidak terbit sama sekali (malam polar).',
      ],
      steps: [
        { text: 'Lintang 6° LS:', formula: '21 Juni: 11 jam 39 menit; 21 Desember: 12 jam 21 menit' },
        { text: 'Lintang 50° LU:', formula: '21 Juni: 16 jam 9 menit; 21 Desember: 7 jam 51 menit' },
        { text: 'Lintang 70° LU:', formula: '21 Juni: 24 jam (siang polar); 21 Desember: 0 jam (malam polar)' },
      ],
    },
    {
      heading: 'Bagaimana dengan Indonesia?',
      body: [
        'Indonesia berada di dekat ekuator. Tinggi Matahari dan panjang siang tidak banyak berubah, jadi suhunya relatif tetap sepanjang tahun.',
        'Musim hujan dan musim kemarau terutama berkaitan dengan angin muson, yang tidak dibahas di modul ini.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Orbit Bumi digambar sebagai lingkaran, dan ukuran benda tidak menurut skala. Orbit yang sebenarnya sedikit lonjong.',
        'Gambar Bumi memperlihatkan kedua kutub dan arah Matahari sekaligus. Di gambar itu sumbu tampak miring sebesar δ. Saat ekuinoks sumbu tampak tegak karena miringnya ke arah samping, bukan karena kemiringannya hilang.',
        'Panjang siang dihitung untuk pusat Matahari. Matahari sebenarnya dianggap terbit saat tepi atasnya terlihat, dan udara membelokkan cahayanya. Jadi siang yang sebenarnya beberapa menit lebih panjang, dan di dekat lingkaran kutub bisa lebih dari satu jam. Karena itu batas siang polar dan malam polar yang sebenarnya sedikit bergeser.',
        'Deklinasi dihitung untuk tahun biasa (365 hari) dengan rumus pendekatan. Karena rumusnya pendekatan, δ pada 21 sampai 23 Juni terbaca 23,45° sampai 23,46°, sedikit di atas kemiringan sumbu 23,44°. Tanggal ekuinoks dan titik balik Matahari bisa bergeser sekitar satu hari dari tahun ke tahun.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (hari ke-172, lintang −6°), berapa tinggi Matahari saat tengah hari dan berapa panjang siangnya?',
    'Ubah ke hari ke-355. Belahan mana yang kini condong ke Matahari? Berapa panjang siang di lintang −6°?',
    'Atur lintang 50°. Bandingkan tinggi Matahari dan panjang siang pada hari ke-172 dan hari ke-355.',
    'Pada hari ke-172, geser lintang ke utara. Mulai lintang berapa Matahari tidak terbenam?',
    'Pilih hari ke-80, lalu geser lintang dari −75° ke 75°. Apakah panjang siangnya banyak berubah?',
    'Di lintang −6°, cari dua tanggal saat tinggi Matahari tengah hari paling dekat dengan 90°.',
    'Pada hari ke-172, atur lintang −75°. Mengapa tinggi Mataharinya negatif?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/phases'),
  sliders: [age],
  lesson: [
    {
      heading: 'Mengapa bentuk Bulan tampak berubah?',
      body: [
        'Bulan tidak menghasilkan cahaya sendiri. Kita melihat Bulan karena permukaannya memantulkan cahaya Matahari.',
        'Separuh Bulan yang menghadap Matahari selalu terang. Separuh lainnya gelap. Ini berlaku setiap saat, kecuali ketika terjadi gerhana Bulan.',
        'Bulan mengelilingi Bumi, jadi kita melihat bagian terang itu dari arah yang berubah-ubah. Bentuk terang yang tampak dari Bumi disebut fase Bulan.',
        'Fase Bulan bukan disebabkan oleh bayangan Bumi. Bayangan Bumi mengenai Bulan hanya saat gerhana Bulan.',
        'Saat purnama, Bulan biasanya lewat sedikit di atas atau di bawah bayangan Bumi karena orbitnya miring. Kemiringan ini tidak terlihat pada gambar dari atas.',
      ],
    },
    {
      heading: 'Umur Bulan dan elongasi',
      body: [
        'Umur Bulan adalah waktu sejak Bulan baru. Dari satu Bulan baru ke Bulan baru berikutnya rata-rata 29,53 hari. Waktu ini disebut bulan sinodis.',
        'Elongasi (E) adalah sudut antara arah Matahari dan arah Bulan, dilihat dari Bumi. Di modul ini E dihitung terus dari 0° sampai 360° mengikuti gerak Bulan.',
      ],
      formulas: ['E = 360° × umur / 29,53 hari'],
      steps: [
        { text: 'Umur 7 hari:', formula: 'E = 360° × 7 / 29,53 = 85,3°' },
        { text: 'Umur 14,5 hari:', formula: 'E = 360° × 14,5 / 29,53 = 176,8°' },
      ],
    },
    {
      heading: 'Berapa bagian yang tampak terang?',
      body: [
        'Saat E = 0°, sisi terang membelakangi kita, jadi Bulan tidak tampak terang. Saat E = 180°, sisi terang menghadap kita sepenuhnya.',
      ],
      formulas: ['Bagian terang = (1 − cos E) / 2'],
      steps: [
        { text: 'Umur 3,5 hari (E = 42,7°):', formula: '(1 − cos 42,7°) / 2 = 13,2 %' },
        { text: 'Umur 7 hari (E = 85,3°):', formula: '(1 − cos 85,3°) / 2 = 45,9 %' },
        { text: 'Umur 10 hari (E = 121,9°):', formula: '(1 − cos 121,9°) / 2 = 76,4 %' },
        { text: 'Umur 14,5 hari (E = 176,8°):', formula: '(1 − cos 176,8°) / 2 = 99,9 %' },
      ],
    },
    {
      heading: 'Delapan nama fase',
      body: [
        'Urutannya: Bulan baru, sabit awal, kuartal awal, cembung awal, purnama, cembung akhir, kuartal akhir, sabit akhir, lalu kembali ke Bulan baru.',
        'Dari Bulan baru ke purnama, bagian terang bertambah. Setelah purnama, bagian terang berkurang.',
        'Pada kuartal awal dan kuartal akhir, kira-kira separuh wajah Bulan tampak terang. Disebut kuartal karena Bulan sudah menempuh seperempat atau tiga perempat putarannya.',
        'Di layar, setiap nama berlaku untuk rentang elongasi 45°. Karena itu nama "Purnama" sudah muncul saat bagian terangnya 96,5 %, dan "Kuartal awal" muncul dari 35,5 % sampai 66,9 %.',
      ],
    },
    {
      heading: 'Kapan Bulan terbit?',
      body: [
        'Bulan baru berada searah dengan Matahari, jadi terbit bersama Matahari sekitar pukul 06.00. Purnama berada di arah berlawanan, jadi terbit saat Matahari terbenam, sekitar pukul 18.00.',
        'Dari satu hari ke hari berikutnya, Bulan terbit rata-rata sekitar 50 menit lebih lambat.',
        'Di layar, umur yang bertambah tepat 1 hari menggeser jam terbit sekitar 49 menit. Bedanya muncul karena jarak antara dua kali terbit sedikit lebih lama dari 24 jam.',
      ],
      formulas: ['Jam terbit ≈ 06:00 + 24 jam × umur / 29,53 hari'],
      steps: [
        { text: 'Umur 7 hari:', formula: 'sekitar 11:41' },
        { text: 'Umur 14,5 hari:', formula: 'sekitar 17:47' },
        { text: 'Umur 22 hari:', formula: 'sekitar 23:53' },
        { text: 'Pada kuartal awal, Bulan terbit sekitar tengah hari. Itu sebabnya Bulan sering terlihat pada sore hari.' },
      ],
    },
    {
      heading: 'Mengapa 29,53 hari, bukan 27,32 hari?',
      body: [
        'Bulan mengelilingi Bumi satu putaran penuh terhadap bintang-bintang dalam 27,32 hari. Waktu ini disebut bulan sideris.',
        'Selama itu Bumi juga bergerak mengelilingi Matahari sejauh hampir 27°. Arah Matahari dilihat dari Bumi ikut berubah, jadi Bulan perlu sekitar 2,2 hari lagi untuk kembali searah dengan Matahari.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Orbit Bulan dianggap lingkaran dan Bulan bergerak dengan laju tetap. Orbit yang sebenarnya lonjong, jadi waktu setiap fase bisa bergeser beberapa jam sampai lebih dari setengah hari.',
        'Jam terbit adalah perkiraan untuk pengamat di khatulistiwa saat ekuinoks, dalam waktu Matahari setempat. Jam di tempatmu bisa berbeda.',
        'Wajah Bulan digambar seperti terlihat dari belahan bumi utara dengan arah utara di atas. Dari belahan bumi selatan gambarnya tampak terbalik, dan di dekat khatulistiwa tampak rebah.',
        'Ukuran dan jarak pada gambar orbit tidak menurut skala.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (umur 7 hari), apa nama fasenya dan berapa persen bagian yang terang?',
    'Geser umur Bulan dari 0 hari. Pada umur berapa bagian terangnya pertama kali lebih dari 50 %?',
    'Cari dua umur Bulan dengan bagian terang paling besar. Sekitar pukul berapa Bulan terbit pada kedua umur itu?',
    'Bandingkan umur 10 hari dan 19,5 hari. Bagian terangnya hampir sama. Apa yang berbeda pada wajah Bulan dan jam terbitnya?',
    'Atur umur 22 hari. Mengapa Bulan pada fase ini tidak terlihat pada awal malam?',
    'Perhatikan gambar kiri pada beberapa umur. Apakah separuh Bulan yang terang selalu menghadap Matahari?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/eclipse'),
  sliders: [moon, node],
  lesson: [
    {
      heading: 'Kapan gerhana Matahari terjadi?',
      body: [
        'Gerhana Matahari terjadi saat Bulan berada di antara Matahari dan Bumi, lalu menutupi Matahari bagi sebagian tempat di Bumi. Posisi ini hanya mungkin pada saat Bulan baru.',
        'Bulan baru terjadi rata-rata setiap 29,53 hari, tetapi gerhana Matahari tidak terjadi setiap bulan. Penyebabnya adalah orbit Bulan yang miring.',
      ],
    },
    {
      heading: 'Ukuran sudut: mengapa Bulan bisa menutup Matahari',
      body: [
        'Ukuran sudut adalah besar sudut yang dibentuk sebuah benda di mata kita. Satuannya di sini menit busur (′). Satu derajat sama dengan 60′.',
        'Jari-jari Matahari sekitar 400 kali jari-jari Bulan, tetapi jaraknya juga sekitar 389 kali lebih jauh. Karena itu keduanya tampak hampir sama besar di langit.',
      ],
      formulas: ['Jari-jari sudut = asin(R / d)'],
      steps: [
        { text: 'Matahari pada jarak rata-rata (R = 695.700 km, d = 149.597.870,7 km):', formula: '15,99′' },
        { text: 'Bulan terdekat (d = 363.300 km):', formula: 'asin(1.737,4 / 363.300) = 16,44′' },
        { text: 'Bulan pada jarak rata-rata (d = 384.400 km):', formula: 'asin(1.737,4 / 384.400) = 15,54′' },
        { text: 'Bulan terjauh (d = 405.500 km):', formula: 'asin(1.737,4 / 405.500) = 14,73′' },
        { text: 'Dalam model ini, hanya Bulan yang terdekat tampak lebih besar daripada Matahari.' },
      ],
    },
    {
      heading: 'Orbit Bulan miring 5,145°',
      body: [
        'Bidang orbit Bumi mengelilingi Matahari disebut ekliptika. Orbit Bulan miring 5,145° terhadap bidang itu. Titik tempat orbit Bulan memotong ekliptika disebut simpul (node).',
        'Bila Bulan baru terjadi u derajat dari simpul, Bulan berada di atas atau di bawah ekliptika. Dilihat dari pusat Bumi, jarak sudut pusat Bulan ke pusat Matahari kira-kira sama dengan jarak Bulan ke ekliptika.',
      ],
      formulas: ['Jarak dari pusat Bumi = asin(sin 5,145° × sin u)'],
      steps: [
        { text: 'Untuk u = 5°:', formula: '26,87′' },
        { text: 'Untuk u = 12°:', formula: '64,10′' },
        { text: 'Untuk u = 20°:', formula: '105,46′' },
        { text: 'Jarak terbesar terjadi pada u = 90°, yaitu 5,145° atau 308,7′. Ini jauh lebih besar daripada ukuran kedua piringan.' },
      ],
    },
    {
      heading: 'Paralaks: tempat pengamat berpengaruh',
      body: [
        'Bulan cukup dekat, jadi posisinya di langit tampak bergeser bila pengamat berpindah tempat di Bumi. Pergeseran terbesar terhadap pandangan dari pusat Bumi disebut paralaks horizontal.',
        'Matahari jauh lebih jauh, jadi pergeserannya sangat kecil dan diabaikan di sini.',
        'Tempat terbaik adalah tempat di Bumi yang melihat pusat Bulan sedekat mungkin dengan pusat Matahari. Bila jarak dari pusat Bumi lebih kecil daripada paralaks, ada tempat yang melihat kedua pusat berimpit.',
      ],
      formulas: ['Paralaks = asin(R<sub>Bumi</sub> / d)', 'Jarak dari tempat terbaik = jarak dari pusat Bumi − paralaks (paling kecil 0)'],
      steps: [
        { text: 'Paralaks untuk Bulan terdekat, rata-rata, dan terjauh:', formula: '60,36′; 57,04′; 54,07′' },
        { text: 'Jarak rata-rata dengan u = 12°:', formula: '64,10′ − 57,04′ = 7,06′' },
      ],
    },
    {
      heading: 'Total, cincin, atau sebagian',
      body: [
        'Bandingkan jarak kedua pusat dari tempat terbaik (s) dengan jari-jari sudut Matahari dan Bulan.',
        'Gerhana total: piringan Bulan lebih besar dan menutup seluruh Matahari. Gerhana cincin: piringan Bulan lebih kecil dan seluruhnya di dalam piringan Matahari. Gerhana sebagian: kedua piringan hanya bertumpang tindih. Bila tidak bersentuhan, tidak ada gerhana.',
      ],
      formulas: [
        'Total atau cincin: s ≤ |r<sub>Bulan</sub> − r<sub>Matahari</sub>|',
        'Tidak ada gerhana: s ≥ r<sub>Bulan</sub> + r<sub>Matahari</sub>',
      ],
      steps: [
        { text: 'Bulan terdekat, u = 0°: s = 0,00′ dan Bulan lebih besar.', formula: 'Gerhana total, tertutup 100,0 %' },
        { text: 'Jarak rata-rata, u = 0°: s = 0,00′ dan Bulan lebih kecil.', formula: 'Gerhana cincin, tertutup (15,54 / 15,99)<sup>2</sup> = 94,5 %' },
        { text: 'Bulan terjauh, u = 0°: cincinnya lebih tebal.', formula: 'Gerhana cincin, tertutup 84,9 %' },
        { text: 'Jarak rata-rata, u = 12°: s = 7,06′.', formula: 'Gerhana sebagian, tertutup 69,7 %' },
        { text: 'Jarak rata-rata, u = 18°: s = 38,23′, lebih besar daripada jumlah kedua jari-jari.', formula: 'Tidak ada gerhana' },
      ],
    },
    {
      heading: 'Mengapa tidak setiap Bulan baru?',
      body: [
        'Dalam model ini, gerhana hanya terjadi bila Bulan baru berada dalam sekitar 16° sampai 17,5° dari simpul, tergantung jarak Bulan. Di luar rentang itu, Bulan lewat terlalu jauh di atas atau di bawah Matahari.',
        'Matahari tampak bergerak sekitar 1° per hari sepanjang ekliptika, jadi Matahari berada di dekat salah satu simpul hanya sekitar dua kali setahun. Pada masa itulah gerhana bisa terjadi.',
      ],
    },
    {
      heading: 'Catatan model',
      body: [
        'Orbit Bulan dianggap lingkaran dengan jarak yang kamu pilih, dan Matahari berada pada jarak rata-rata. Jarak terdekat dan terjauh memakai nilai khas yang dibulatkan; nilai sebenarnya berubah sedikit dari satu putaran ke putaran berikutnya.',
        'Ukuran Bulan dihitung dari pusat Bumi. Dari permukaan Bumi, Bulan bisa sekitar 1,7 % lebih dekat, jadi tampak sedikit lebih besar.',
        'Lintasan bayangan Bulan di permukaan Bumi tidak dihitung. Batas u di sini mendekati batas yang sebenarnya, tetapi tidak bisa dipakai untuk meramalkan gerhana.',
        'Gerhana Bulan tidak dibahas di modul ini.',
        ROUNDING,
      ],
    },
  ],
  tryThis: [
    'Pada pengaturan awal (jarak rata-rata, u = 0°), jenis gerhana apa yang terjadi? Mengapa bukan gerhana total?',
    'Biarkan u = 0°, lalu pilih jarak terdekat dan terjauh. Bandingkan jenis gerhana dan persen Matahari yang tertutup.',
    'Pilih jarak terdekat. Berapa u terbesar pada slider yang masih memberi gerhana total?',
    'Pada jarak rata-rata, naikkan u sedikit demi sedikit. Mulai u berapa tidak ada gerhana?',
    'Atur jarak rata-rata dan u = 12°. Kurangkan paralaks dari jarak pusat dilihat dari pusat Bumi, lalu cocokkan dengan jarak dari tempat terbaik.',
    'Pada u = 5°, jarak dari pusat Bumi tidak nol. Mengapa jarak dari tempat terbaik tetap 0,00′?',
  ],
};

const manifest: ModuleManifest = {
  id: 'solar-system',
  title: 'Bumi, Bulan, dan Matahari: Musim, Fase Bulan, dan Gerhana',
  summary: 'Lihat bagaimana kemiringan sumbu Bumi menyebabkan musim, mengapa bentuk Bulan tampak berubah, dan kapan Bulan menutup Matahari.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
