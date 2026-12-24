import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-jet-engine-design.md. Numbers in the lessons match the screen.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({
  id,
  label,
  kind: 'range',
  unit,
  min,
  max,
  step,
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/push'),
  sliders: [
    range('flow', 'Udara yang lewat', 'kg/s', 50, 400, 10, 100),
    range('exit', 'Laju udara keluar', 'm/s', 300, 900, 50, 600),
    range('flight', 'Laju pesawat', 'm/s', 0, 250, 25, 100),
  ],
  lesson: [
    {
      heading: 'Hisap, mampatkan, bakar, sembur',
      body: [
        'Mesin jet menghisap udara dari depan. Kompresor, yaitu deretan bilah yang berputar, memampatkannya. Di ruang pembakar, bahan bakar dinyalakan sehingga udaranya sangat panas dan mengembang. Udara panas itu memutar turbin, lalu menyembur keluar lewat corong di belakang.',
        'Tekan Mulai dan ikuti butir udaranya.',
      ],
    },
    {
      heading: 'Siapa yang memutar kompresor?',
      body: ['Turbin dan kompresor terpasang pada satu poros. Sebagian energi udara panas dipakai turbin untuk memutar kompresor. Jadi selama ada bahan bakar, mesinnya terus menghisap udara sendiri.'],
    },
    {
      heading: 'Seperti balon yang dilepas',
      body: [
        'Balon yang dilepas melesat karena udaranya menyembur ke belakang. Karet balon mendorong udara ke belakang, dan udara mendorong balon ke depan. Ini hukum ketiga Newton.',
        'Mesin jet bekerja dengan cara yang sama. Bedanya, udara balon cepat habis, sedangkan mesin jet terus mengambil udara baru dari depan.',
      ],
    },
    {
      heading: 'Bukan mendorong udara di belakang pesawat',
      body: ['Semburannya tidak perlu menabrak apa pun di belakang. Dorongan sudah terjadi di dalam mesin, saat udara dipercepat. Udara menekan bilah dan dinding mesin ke depan.'],
    },
    {
      heading: 'Berapa dorongannya?',
      body: ['Udara yang masuk sudah punya laju terhadap mesin, yaitu sebesar laju pesawat. Yang dihitung hanya tambahan lajunya.'],
      formulas: ['dorongan = udara tiap detik × (laju keluar − laju pesawat)'],
      steps: [
        { text: '100 kg/s, keluar 600 m/s, pesawat 100 m/s:', formula: '100 × (600 − 100) = 50.000 N = 50 kN' },
        { text: 'Pesawat masih diam:', formula: '100 × 600 = 60 kN' },
        { text: 'Pesawat melaju 250 m/s:', formula: '100 × 350 = 35 kN' },
      ],
    },
    {
      heading: 'Seratus kilogram udara tiap detik',
      body: ['Seratus kilogram udara di dekat tanah memenuhi sekitar 82 m³, kira-kira sebesar ruang kelas yang kecil. Mesin pesawat penumpang seperti CFM56 bahkan menghisap sekitar 300 sampai 480 kg tiap detik saat lepas landas.'],
    },
    {
      heading: 'Mengapa tidak bisa ke antariksa?',
      body: ['Mesin jet membutuhkan oksigen dari udara untuk membakar bahan bakarnya, dan membutuhkan udara untuk disemburkan. Di antariksa tidak ada udara. Roket bisa ke sana karena membawa sendiri pengoksidasinya.'],
    },
    {
      heading: 'Jaga jarak',
      body: ['Hisapan di depan dan semburan di belakang mesin jet sangat berbahaya. Di bandara, ikuti selalu garis dan arahan petugas.'],
    },
  ],
  tryThis: [
    'Naikkan laju pesawat dari 0 menjadi 250 m/s. Mengapa dorongannya berkurang?',
    'Mulai dari setelan awal, cari dua cara mendapatkan 80 kN: ubah udaranya saja, lalu ubah laju keluarnya saja.',
    'Buat dorongannya sekecil mungkin. Setelan apa yang membuat selisih lajunya paling kecil?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bypass'),
  sliders: [
    range('bypass', 'Rasio bypass', '', 0, 12, 1, 5),
    range('force', 'Dorongan yang diperlukan', 'kN', 15, 40, 5, 25),
    range('flight', 'Laju pesawat', 'm/s', 150, 250, 10, 250),
  ],
  lesson: [
    {
      heading: 'Dua jalan bagi udara',
      body: [
        'Pada mesin turbojet, semua udara lewat inti yang panas. Mesin pesawat penumpang sekarang punya kipas besar di depan. Sebagian besar udaranya hanya didorong kipas dan lewat di luar inti. Mesin ini disebut turbofan.',
        'Tekan Mulai, lalu ubah rasio bypass.',
      ],
      formulas: ['rasio bypass = udara di luar inti / udara lewat inti'],
    },
    {
      heading: 'Dorongan yang sama, dua cara',
      body: ['Saat terbang mendatar dengan laju tetap, mesin cukup melawan hambatan udara. Dorongan itu bisa berasal dari sedikit udara yang dipercepat banyak, atau banyak udara yang dipercepat sedikit.'],
      formulas: ['F = ṁ (v<sub>keluar</sub> − v<sub>pesawat</sub>)'],
      steps: [
        { text: 'Rasio 0, 40 kg/s, untuk 25 kN:', formula: 'v<sub>keluar</sub> = 250 + 25.000 / 40 = 875 m/s' },
        { text: 'Rasio 5, 240 kg/s:', formula: 'v<sub>keluar</sub> = 250 + 25.000 / 240 = 354 m/s' },
      ],
    },
    {
      heading: 'Energi yang tertinggal di udara',
      body: ['Mesin harus memberi energi gerak ke udara. Sebagian mendorong pesawat, dan sisanya terbawa semburan yang masih bergerak di belakang. Energi gerak sebanding dengan kuadrat laju, jadi semburan yang kencang membuang lebih banyak.'],
      formulas: ['P<sub>udara</sub> = ½ ṁ (v<sub>keluar</sub>² − v<sub>pesawat</sub>²)', 'P<sub>berguna</sub> = F v<sub>pesawat</sub>'],
      steps: [
        { text: 'Daya berguna:', formula: '25 kN × 250 m/s = 6,25 MW' },
        { text: 'Rasio 0, daya ke udara:', formula: '14,1 MW' },
        { text: 'Rasio 5, daya ke udara:', formula: '7,5 MW' },
      ],
    },
    {
      heading: 'Efisiensi dorong',
      body: ['Perbandingan daya berguna dan daya ke udara bisa disederhanakan menjadi satu rumus. Makin dekat laju keluar dengan laju pesawat, makin tinggi efisiensinya.'],
      formulas: ['η<sub>dorong</sub> = 2 / (1 + v<sub>keluar</sub> / v<sub>pesawat</sub>)'],
      steps: [
        { text: 'Rasio 0:', formula: '2 / (1 + 875 / 250) = 44%' },
        { text: 'Rasio 5:', formula: '2 / (1 + 354 / 250) = 83%' },
        { text: 'Rasio 10:', formula: '2 / (1 + 307 / 250) = 90%' },
      ],
    },
    {
      heading: 'Mengapa tidak tepat 100%?',
      body: ['Efisiensi 100% berarti laju keluar sama dengan laju pesawat. Tetapi saat itu udaranya tidak dipercepat, jadi dorongannya nol. Untuk mendekatinya, mesin harus mendorong udara yang sangat banyak.'],
    },
    {
      heading: 'Bahan bakar',
      body: ['Di sini 45% energi bahan bakar dianggap menjadi energi gerak udara, dan 1 kg bahan bakar menyimpan 43 MJ. Asal bagian 45% itu dibahas di tingkat Lanjut.'],
      steps: [
        { text: 'Rasio 0:', formula: '2.616 kg tiap jam' },
        { text: 'Rasio 5:', formula: '1.405 kg tiap jam, 54%' },
        { text: 'Rasio 10:', formula: '1.295 kg tiap jam, 49%' },
      ],
    },
    {
      heading: 'Mengapa kipasnya tidak dibuat makin besar terus?',
      body: [
        'Lihat grafiknya: dari rasio 0 ke 5 hematnya besar, dari 5 ke 10 tinggal sedikit. Padahal kipas yang lebih besar lebih berat, lebih banyak menahan udara, dan harus muat di bawah sayap. Mesin CFM56 punya rasio 5 sampai 6,5, dan mesin penumpang yang baru bisa sampai 12.',
        'Semburan yang pelan juga jauh lebih senyap. Sebaliknya, pesawat tempur yang harus sangat cepat memakai rasio kecil.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Pada mesin sungguhan, semburan inti lebih kencang daripada udara kipas, dan ukuran intinya ikut berubah. Kerugian kipas dan hambatan rumah mesin tidak dihitung.'],
    },
  ],
  tryThis: [
    'Naikkan rasio bypass dari 0 ke 1, lalu dari 11 ke 12. Mana yang lebih banyak menghemat bahan bakar?',
    'Pada rasio 5, naikkan dorongan dari 25 ke 40 kN. Mengapa efisiensi dorongnya turun?',
    'Pada rasio 0, turunkan laju pesawat dari 250 ke 150 m/s. Mengapa turbojet boros saat terbang pelan?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cycle'),
  sliders: [
    range('ratio', 'Rasio tekanan r', '', 2, 60, 2, 30),
    range('hot', 'Suhu masuk turbin', 'K', 1000, 2000, 50, 1600),
    range('parts', 'Efisiensi kompresor dan turbin', '%', 70, 100, 1, 88),
  ],
  lesson: [
    {
      heading: 'Siklus Brayton',
      body: [
        'Udara di mesin jet melewati empat tahap: dimampatkan, dipanaskan pada tekanan tetap, mengembang lewat turbin dan corong, lalu mendingin di udara luar. Urutan ini disebut siklus Brayton. Berbeda dengan mesin mobil, semua tahap berlangsung bersamaan di tempat yang berlainan.',
        'Tekan Mulai untuk mengikuti butir putih di mesin dan di diagram.',
      ],
    },
    {
      heading: 'Batas tanpa kerugian',
      body: ['Bila kompresor dan turbin sempurna, entropi tidak berubah saat udara dimampatkan dan mengembang. Efisiensinya hanya bergantung pada rasio tekanan r. Untuk udara γ = 1,4, jadi (γ − 1)/γ = 0,286.'],
      formulas: ['T<sub>2</sub> / T<sub>1</sub> = r<sup>(γ − 1)/γ</sup>', 'η<sub>ideal</sub> = 1 − T<sub>1</sub> / T<sub>2</sub> = 1 − r<sup>−(γ − 1)/γ</sup>'],
      steps: [
        { text: 'r = 4:', formula: '32,7%' },
        { text: 'r = 10:', formula: '48,2%' },
        { text: 'r = 30:', formula: '62,2%' },
      ],
    },
    {
      heading: 'Kompresor sungguhan',
      body: ['Gesekan dan pusaran memanaskan udara lebih dari yang perlu. Dengan efisiensi 88%, kerjanya lebih besar dan garis di diagram condong ke kanan karena entropinya naik.'],
      formulas: ['T<sub>2</sub> = T<sub>1</sub> [1 + (r<sup>(γ − 1)/γ</sup> − 1) / η<sub>k</sub>]'],
      steps: [
        { text: 'r = 30, udara luar 288 K:', formula: 'T₂ = 826 K, tanpa kerugian 761 K' },
        { text: 'Kerja kompresor tiap kg udara:', formula: '1,005 × (826 − 288) = 540 kJ' },
      ],
    },
    {
      heading: 'Turbin membayar kompresor',
      body: ['Turbin harus menghasilkan kerja sebesar yang dipakai kompresor. Karena itu suhu gas di turbin turun sebanyak kenaikan suhu di kompresor. Baru sisanya dipakai corong untuk mempercepat gas.'],
      formulas: ['T<sub>3</sub> − T<sub>4</sub> = T<sub>2</sub> − T<sub>1</sub>', 'v = √[2 c<sub>p</sub> (T<sub>4</sub> − T<sub>5</sub>)]'],
      steps: [
        { text: 'Setelah turbin:', formula: 'T₄ = 1.600 − 538 = 1.062 K' },
        { text: 'Setelah corong:', formula: 'T₅ = 650 K' },
        { text: 'Laju semburan:', formula: 'v = √[2 × 1.005 × 412] = 910 m/s' },
      ],
    },
    {
      heading: 'Efisiensi termal',
      body: ['Efisiensi termal adalah energi semburan dibagi kalor dari bahan bakar.'],
      steps: [
        { text: 'Kalor:', formula: '1,005 × (1.600 − 826) = 778 kJ/kg' },
        { text: 'Energi semburan:', formula: '414 kJ/kg' },
        { text: 'Efisiensi:', formula: '414 / 778 = 53%, bukan 62%' },
      ],
    },
    {
      heading: 'Kerugian kecil, akibat besar',
      body: ['Lebih dari separuh energi yang dilepas gas kembali ke kompresor. Jadi sedikit kerugian di kompresor dan turbin langsung memakan sisa yang tidak banyak. Inilah sebabnya mesin jet baru berhasil dibuat pada akhir 1930-an, oleh Frank Whittle di Inggris dan Hans von Ohain di Jerman.'],
      steps: [
        { text: 'Efisiensi bagian 88%:', formula: 'efisiensi termal 53%' },
        { text: '80%:', formula: '42%' },
        { text: '70%:', formula: '7%' },
      ],
    },
    {
      heading: 'Mengapa suhu turbin dinaikkan terus?',
      body: ['Pada siklus ideal suhu turbin tidak memengaruhi efisiensi. Dengan kerugian, pengaruhnya besar, dan setiap kilogram udara juga memberi lebih banyak energi. Bilah turbin modern dibuat dari paduan khusus dan didinginkan dengan udara yang dialirkan lewat saluran kecil di dalamnya.'],
      steps: [
        { text: 'r = 30, 1.200 K:', formula: '41%, semburan 153 kJ/kg' },
        { text: 'r = 30, 1.600 K:', formula: '53%, semburan 414 kJ/kg' },
        { text: 'r = 30, 2.000 K:', formula: '57%, semburan 669 kJ/kg' },
      ],
    },
    {
      heading: 'Dari inti ke kipas',
      body: [
        'Semburan 910 m/s terlalu kencang untuk pesawat penumpang. Karena itu turbofan memasang turbin tambahan yang mengambil sebagian besar energi semburan untuk memutar kipas. Efisiensi seluruhnya adalah hasil kali efisiensi termal dan efisiensi dorong.',
      ],
      formulas: ['η = η<sub>termal</sub> × η<sub>dorong</sub>'],
      steps: [{ text: 'Dengan 45% dan 83% dari tingkat Menengah:', formula: '0,45 × 0,83 = 37%' }],
    },
    {
      heading: 'Batas model',
      body: ['Kalor jenis udara sebenarnya naik pada suhu tinggi, tekanan sedikit turun di ruang pembakar, dan sebagian udara dipakai untuk pendinginan. Semua itu menurunkan hasilnya, jadi angka di sini sedikit terlalu bagus.'],
    },
  ],
  tryThis: [
    'Dengan 1.200 K dan 88%, cari rasio tekanan yang efisiensinya paling tinggi. Mengapa r = 60 lebih buruk?',
    'Dengan r = 30 dan 1.200 K, turunkan efisiensi bagian sedikit demi sedikit. Kapan mesinnya tidak bisa berjalan?',
    'Setel efisiensi bagian 100%, lalu ubah suhu turbin. Apa yang berubah, dan apa yang tetap?',
  ],
};

const manifest: ModuleManifest = {
  id: 'jet-engine',
  title: 'Mesin Jet',
  summary: 'Ikuti udara yang dihisap, dimampatkan, dibakar, dan disemburkan, bandingkan turbojet dengan turbofan, lalu telusuri siklus Brayton di dalam mesinnya.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
