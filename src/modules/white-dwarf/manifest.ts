// Learner text is a DRAFT: a physics reviewer must check it before public release (reviewed: false).
// Numbers in the lessons are computed with core/physics/white-dwarf.ts; sources are in docs/specs/2026-12-30-white-dwarf-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';
const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({ id, label, kind: 'choice', options: options.map(([v, text]) => ({ value: v, label: text })), default: value });
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/ember'),
  sliders: [
    choice('topic', 'Percobaan', [['size', 'Sisa bintang'], ['spoon', 'Menimbang sesendok'], ['cool', 'Mendingin']]),
    range('mass', 'Massa katai putih', 'M☉', 0.5, 1.2, 0.1, 0.6),
    range('age', 'Mendingin: umur akhir', 'miliar tahun', 0.5, 13.5, 0.5, 10),
  ],
  lesson: [
    {
      heading: 'Yang tertinggal dari sebuah bintang',
      body: [
        'Bintang seperti Matahari bersinar karena reaksi inti di tengahnya. Ketika bahan bakarnya habis, bintang mengembang, lalu lapisan luarnya lepas ke angkasa.',
        'Yang tertinggal adalah inti yang panas dan sangat padat, kebanyakan karbon dan oksigen. Benda ini disebut katai putih. Katai artinya kerdil.',
        'Matahari juga akan menjadi katai putih, sekitar 5 miliar tahun lagi.',
      ],
    },
    {
      heading: 'Seberat bintang, sebesar planet',
      body: [
        'Katai putih bermassa 0,6 kali Matahari punya garis tengah sekitar 17.700 km. Itu hanya 1,39 kali garis tengah Bumi, padahal massanya sekitar 200.000 kali massa Bumi.',
        'Ada yang aneh: katai putih yang lebih berat malah lebih kecil. Pada massa 1,2 kali Matahari, garis tengahnya hanya sekitar 8.300 km. Alasannya dibahas di tingkat Menengah.',
      ],
    },
    {
      heading: 'Sesendok yang beratnya berton-ton',
      body: [
        'Massa sebesar itu dalam bola sekecil itu membuat bahannya sangat padat. Satu sendok teh (5 mililiter) dari katai 0,6 massa Matahari bermassa sekitar 2,1 ton, kira-kira seberat satu mobil besar. Sesendok air hanya 5 gram.',
      ],
      formulas: [
        'massa = massa jenis × isi',
      ],
      steps: [
        { text: 'Massa jenis rata-rata katai 0,6 massa Matahari sekitar 412 ton tiap liter. Satu sendok teh isinya 0,005 liter.', formula: '412 ton/L × 0,005 L ≈ 2,1 ton' },
      ],
    },
    {
      heading: 'Bara yang mendingin',
      body: [
        'Katai putih tidak punya bahan bakar lagi. Ia bersinar hanya karena masih panas, seperti bara yang diangkat dari api.',
        'Pendinginannya sangat lambat. Dalam hitungan sederhana, katai 0,6 massa Matahari bersuhu sekitar 8.400 K setelah 1 miliar tahun, dan sekitar 3.800 K setelah 10 miliar tahun. Warnanya berubah dari putih kebiruan menjadi putih, kuning, lalu jingga.',
        'Makin dingin, makin sedikit panas yang dipancarkan, jadi pendinginannya makin lambat.',
      ],
    },
    {
      heading: 'Batas gambaran',
      body: [
        'Ukuran dihitung untuk bola yang sudah dingin. Umur dari hitungan sederhana ini bisa meleset miliaran tahun pada katai yang tua. Warna di gambar adalah perkiraan, dan sendok katai putih hanya khayalan: tanpa himpitan gravitasi bintangnya, bahan itu akan mengembang dengan dahsyat.',
      ],
    },
  ],
  tryThis: [
    'Pada Sisa bintang, geser massa sampai katai putih hampir sama besar dengan Bumi. Berapa massanya? (0,9 kali massa Matahari: garis tengahnya 1,01 kali Bumi.)',
    'Naikkan massa dari 0,6 ke 1,2. Apakah bolanya membesar atau mengecil? (Mengecil, dari sekitar 17.700 km menjadi 8.300 km.)',
    'Pada Menimbang sesendok, berapa balok 1 ton yang diperlukan untuk katai bermassa 1,2? (40 balok, karena isi sendoknya 39,4 ton.)',
    'Pada Mendingin dengan massa 0,6, kapan suhu katai turun di bawah suhu Matahari, sekitar 5.800 K? (Pada umur 3 miliar tahun suhunya sekitar 5.700 K.)',
  ],
};
const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/squeeze'),
  sliders: [
    choice('topic', 'Percobaan', [['radius', 'Massa dan jari-jari'], ['gas', 'Elektron terdesak']]),
    range('mass', 'Massa dan jari-jari: massa', 'M☉', 0.2, 1.5, 0.05, 0.6),
    range('density', 'Elektron: pangkat massa jenis (10ˣ kg/m³)', '', 6, 12, 0.5, 9),
  ],
  lesson: [
    {
      heading: 'Apa yang menahan katai putih?',
      body: [
        'Bintang biasa ditahan oleh tekanan gas panas. Katai putih mendingin, tetapi tidak runtuh. Penahannya adalah elektron.',
        'Dua elektron tidak bisa menempati keadaan yang sama. Bila ruangnya dipersempit, elektron terpaksa mengisi keadaan dengan momentum yang makin besar. Elektron yang bergerak cepat menekan ke segala arah, walaupun bahannya dingin. Ini disebut tekanan degenerasi.',
      ],
      formulas: [
        'P ∝ ρ<sup>5/3</sup> (elektron lambat)',
      ],
    },
    {
      heading: 'Makin berat, makin kecil',
      body: [
        'Tambahkan massa, dan gravitasi menghimpit lebih kuat. Bola harus mengecil supaya elektronnya lebih terdesak dan tekanannya cukup.',
        'Untuk elektron yang lambat, jari-jari sebanding dengan massa pangkat −1/3. Dua kali lebih berat berarti jari-jarinya 0,79 kali semula.',
      ],
      formulas: [
        'R ∝ M<sup>−1/3</sup>',
      ],
      steps: [
        { text: 'Gravitasi memerlukan tekanan di pusat yang sebanding dengan M²/R⁴.', formula: 'P ∝ M<sup>2</sup> / R<sup>4</sup>' },
        { text: 'Tekanan elektron lambat sebanding dengan massa jenis pangkat 5/3, dan massa jenis sebanding dengan M/R³.', formula: 'P ∝ M<sup>5/3</sup> / R<sup>5</sup>' },
        { text: 'Samakan keduanya, lalu sederhanakan.', formula: 'R ∝ M<sup>−1/3</sup>' },
      ],
    },
    {
      heading: 'Batas Chandrasekhar',
      body: [
        'Elektron tidak bisa melebihi laju cahaya. Pada massa jenis 10⁹ kg/m³ elektron tercepat sudah mencapai 63% laju cahaya, dan pada 10¹⁰ kg/m³ sekitar 87%. Tekanannya lalu naik lebih lambat, mendekati pangkat 4/3.',
        'Pada pangkat 4/3, tekanan elektron sebanding dengan 1/R⁴. Tekanan yang diminta gravitasi juga sebanding dengan 1/R⁴, jadi mengecil tidak lagi menolong. Hanya ada satu massa yang bisa seimbang. Itulah batas massa.',
        'Hitungan di halaman ini memberi batas 1,46 massa Matahari. Dengan koreksi untuk bahan yang nyata, nilai yang biasa dipakai sekitar 1,4 sampai 1,44. Subrahmanyan Chandrasekhar menemukan batas ini sekitar tahun 1930.',
      ],
      formulas: [
        'P ∝ ρ<sup>4/3</sup> (elektron hampir secepat cahaya)',
        'M<sub>batas</sub> ≈ 1,4 M☉',
      ],
    },
    {
      heading: 'Dicocokkan dengan bintang sungguhan',
      body: [
        'Sirius B, pasangan bintang paling terang di langit malam, bermassa 1,018 kali Matahari. Hitungan ini memberi jari-jari sekitar 5.580 km. Pengukuran dengan teleskop Hubble memberi 0,0081 jari-jari Matahari, sekitar 5.630 km.',
      ],
    },
    {
      heading: 'Batas gambaran',
      body: [
        'Kurva dihitung dengan menjumlahkan lapisan demi lapisan dari pusat ke permukaan, untuk karbon dan oksigen yang dingin, tidak berputar, dan tanpa relativitas umum. Di dekat batas, penyederhanaan ini paling meleset: inti atom mulai menangkap elektron, dan karbon bisa menyala sebelum batasnya tercapai.',
      ],
    },
  ],
  tryThis: [
    'Pada Massa dan jari-jari, bandingkan massa 0,4 dan 0,8. Berapa kali jari-jarinya mengecil? (Dari 10.970 km menjadi 7.200 km, 0,66 kali. Aturan elektron lambat hanya memberi 0,79 kali.)',
    'Naikkan massa ke 1,4, lalu 1,45. Mengapa jari-jarinya jatuh begitu cepat? (Dari 1.990 km ke 700 km: elektronnya hampir secepat cahaya, jadi tekanannya kewalahan.)',
    'Setel massa 1,5 lalu putar. Apa yang terjadi di ujungnya? (Melewati batas 1,46, tidak ada jari-jari yang seimbang.)',
    'Pada Elektron terdesak, mulai pangkat berapa elektron tercepat melewati 90% laju cahaya? (Pangkat 10,5, yaitu 93%.)',
  ],
};
const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/blast'),
  sliders: [
    choice('topic', 'Percobaan', [['grow', 'Menuju ledakan'], ['light', 'Kurva cahaya'], ['candle', 'Mengukur jarak'], ['compare', 'Dua jenis ledakan']]),
    choice('rate', 'Menuju ledakan: laju gas', [['-8', '10⁻⁸ M☉/tahun'], ['-7', '10⁻⁷ M☉/tahun'], ['-6', '10⁻⁶ M☉/tahun']], '-7'),
    range('start', 'Menuju ledakan: massa awal', 'M☉', 0.8, 1.3, 0.05, 1),
    range('nickel', 'Nikel-56 (kurva cahaya, dua jenis)', 'M☉', 0.3, 0.9, 0.1, 0.6),
    range('trap', 'Kurva cahaya: waktu terjebak', 'hari', 10, 18, 1, 14),
    range('seen', 'Jarak: magnitudo tampak di puncak', '', 8, 20, 0.5, 10),
  ],
  lesson: [
    {
      heading: 'Menuju ledakan tipe Ia',
      body: [
        'Banyak katai putih punya bintang pasangan. Bila keduanya berdekatan, gas dari pasangannya bisa jatuh ke katai. Massanya bertambah, bolanya mengecil, dan pusatnya memadat.',
        'Menjelang batas massa, karbon di pusat mulai bereaksi. Di bintang biasa, gas yang memanas akan mengembang dan mendingin. Di katai putih, tekanannya hampir tidak bergantung pada suhu, jadi tidak ada rem. Reaksinya menjalar dan membakar seluruh bintang dalam hitungan detik.',
        'Jalan persisnya masih diperdebatkan. Kemungkinan lain adalah dua katai putih yang bergabung, atau ledakan yang dipicu dari lapisan luar sebelum batas massa tercapai.',
      ],
      formulas: [
        't = (M<sub>nyala</sub> − M<sub>awal</sub>) / laju',
      ],
      steps: [
        { text: 'Dari 1 massa Matahari sampai 1,396, dengan laju 10⁻⁷ massa Matahari per tahun.', formula: '0,396 / 10<sup>−7</sup> ≈ 3,96 juta tahun' },
      ],
    },
    {
      heading: 'Cahaya dari nikel',
      body: [
        'Ledakannya menghasilkan banyak nikel-56, inti yang tidak stabil. Separuhnya menjadi kobalt-56 dalam 6,1 hari, dan separuh kobalt menjadi besi-56 dalam 77 hari. Energi peluruhan inilah yang membuat supernova bersinar berminggu-minggu.',
        'Mula-mula cahaya terjebak di awan yang padat. Saat awan mengembang, cahaya merembes keluar. Pada puncaknya, cahaya yang keluar sama dengan daya peluruhan saat itu (aturan Arnett).',
        'Dengan 0,6 massa Matahari nikel-56 dan waktu terjebak 14 hari, puncaknya terjadi pada hari ke-16, sekitar 3,5 miliar kali terang Matahari.',
      ],
      formulas: [
        '<sup>56</sup>Ni → <sup>56</sup>Co → <sup>56</sup>Fe',
        'L<sub>puncak</sub> = daya peluruhan pada saat puncak',
      ],
    },
    {
      heading: 'Lilin standar',
      body: [
        'Supernova tipe Ia mencapai terang puncak yang hampir sama, magnitudo mutlak sekitar −19,3. Yang lebih terang meredup lebih lambat, dan hubungan ini dipakai untuk merapikan selisihnya. Jadi terang yang tampak menunjukkan jaraknya.',
        'Pada 1998 dua kelompok peneliti memakai cara ini dan menemukan bahwa pemuaian alam semesta makin cepat.',
      ],
      formulas: [
        'm − M = 5 log<sub>10</sub>(d / 10 pc)',
      ],
      steps: [
        { text: 'Supernova terlihat dengan magnitudo puncak 10.', formula: 'm − M = 10 − (−19,3) = 29,3' },
        { text: 'Ubah menjadi jarak.', formula: 'd = 10 pc × 10<sup>29,3/5</sup> = 10 pc × 10<sup>5,86</sup> ≈ 7,24 juta pc' },
        { text: 'Satu parsec sama dengan 3,26 tahun cahaya.', formula: 'd ≈ 23,6 juta tahun cahaya' },
      ],
    },
    {
      heading: 'Supernova yang lain: inti yang runtuh',
      body: [
        'Bintang yang sangat besar berakhir dengan cara lain. Inti besinya melewati batas massa dan runtuh dalam waktu kurang dari satu detik menjadi bintang neutron atau lubang hitam.',
        'Energinya berasal dari gravitasi, bukan dari pembakaran. Untuk inti 1,4 massa Matahari yang menjadi bola berjari-jari 12 km, hasilnya sekitar 2,6 × 10⁴⁶ J, sekitar 280 kali energi pembakaran 0,6 massa Matahari nikel-56.',
        'Sekitar 99% energi itu pergi bersama neutrino. Sekitar 1% menjadi gerak, dan hanya sekitar 0,01% menjadi cahaya.',
      ],
      formulas: [
        'E ≈ 3GM<sup>2</sup> / (5R)',
      ],
    },
    {
      heading: 'Batas gambaran',
      body: [
        'Kurva cahaya memakai model satu lapis dengan waktu terjebak dan kebocoran sinar gama sebagai nilai contoh. Magnitudo di Kurva cahaya menghitung semua warna, sedangkan −19,3 untuk cahaya biru. Massa jenis saat karbon menyala, 2 × 10¹² kg/m³, juga nilai contoh. Debu di antara bintang, yang membuat supernova tampak lebih redup, tidak dihitung.',
      ],
    },
  ],
  tryThis: [
    'Pada Menuju ledakan, ubah laju dari 10⁻⁷ menjadi 10⁻⁸ M☉ per tahun dengan massa awal 1. Berapa lama sampai menyala? (39,6 juta tahun, 10 kali lebih lama.)',
    'Pada Kurva cahaya dengan waktu terjebak 14 hari, berapa nikel-56 yang membuat puncaknya M = −19,3? (0,7 massa Matahari.)',
    'Naikkan waktu terjebak dari 10 ke 18 hari. Apa yang terjadi pada puncaknya? (Lebih lambat, dari hari ke-13 ke hari ke-20, dan lebih redup.)',
    'Pada Mengukur jarak, naikkan magnitudo tampak dari 10 ke 15. Berapa kali jaraknya? (10 kali, dari 7,24 menjadi 72,4 juta pc.)',
    'Pada Dua jenis ledakan, turunkan nikel-56 menjadi 0,3. Berapa kali energi runtuhan inti dibanding tipe Ia? (Sekitar 550 kali.)',
  ],
};
const manifest: ModuleManifest = { id: 'white-dwarf', title: 'Katai Putih dan Supernova', summary: 'Bola seberat bintang dan sebesar planet, alasan ia tidak runtuh, dan ledakan yang dipakai untuk mengukur jarak galaksi.', levels: { dasar, menengah, lanjut } };
export default manifest;
