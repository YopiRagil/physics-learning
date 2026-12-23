import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-electric-motor-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/hoist'),
  sliders: [range('voltage', 'Tegangan sumber (V)', 'V', 12, 36, 1, 24), range('mass', 'Massa beban (m)', 'kg', 0, 12, 0.5, 4)],
  lesson: [
    {
      heading: 'Listrik menjadi gerak',
      body: [
        'Motor listrik mengubah energi listrik menjadi gerak. Di dalamnya, kawat berarus berada di medan magnet, sehingga mendapat gaya yang memutar poros. Kipas, pompa air, bor, dan motor listrik memakai prinsip ini.',
        'Di sini motor menggulung tali untuk mengangkat beban. Tekan Mulai.',
      ],
    },
    {
      heading: 'Tidak semua energi menjadi gerak',
      body: [
        'Kumparan motor punya hambatan, jadi sebagian energi berubah menjadi panas. Efisiensi menunjukkan berapa persen daya listrik yang benar-benar dipakai untuk mengangkat beban.',
      ],
      formulas: ['P<sub>listrik</sub> = V I', 'P<sub>angkat</sub> = m g v', 'P<sub>panas</sub> = I² R', 'efisiensi = P<sub>angkat</sub> / P<sub>listrik</sub> × 100%'],
    },
    {
      heading: 'Beban lebih berat, arus lebih besar',
      body: [
        'Beban yang lebih berat butuh gaya putar lebih besar, dan motor mendapatkannya dengan menarik arus lebih besar. Panasnya naik dengan kuadrat arus, sehingga motor menjadi lebih lambat dan lebih boros.',
        'Bila beban terlalu berat, motor macet. Arusnya paling besar dan semua energi menjadi panas. Karena itu motor yang macet bisa terbakar.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: 24 V dengan beban 4 kg.'],
      steps: [
        { text: 'Daya listrik, dengan arus 3,27 A:', formula: 'P = 24 × 3,27 = 78,5 W' },
        { text: 'Daya untuk mengangkat, dengan laju 1,18 m/s:', formula: 'P = 4 × 9,81 × 1,18 = 46,4 W' },
        { text: 'Sisanya menjadi panas:', formula: '3,27² × 3 = 32,1 W' },
        { text: 'Efisiensi:', formula: '46,4 / 78,5 × 100% = 59,1%' },
      ],
    },
  ],
  tryThis: [
    'Gandakan beban menjadi 8 kg. Berapa laju dan efisiensinya sekarang? (0,37 m/s dan 18,3%)',
    'Cari beban paling berat yang masih terangkat pada 12 V.',
    'Naikkan tegangan ke 36 V dengan beban 4 kg. Mengapa arusnya tidak berubah tetapi bebannya naik lebih cepat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/backemf'),
  sliders: [
    range('voltage', 'Tegangan sumber (V)', 'V', 12, 36, 1, 24),
    range('resistance', 'Hambatan kumparan (R)', 'Ω', 1, 6, 0.5, 3),
    range('torque', 'Torsi rem (τ)', 'N·m', 0, 6, 0.2, 1),
  ],
  lesson: [
    {
      heading: 'Motor juga sebuah generator',
      body: [
        'Rotor yang berputar di medan magnet menginduksikan tegangan, sama seperti generator. Menurut hukum Lenz, tegangan ini melawan sumbernya, sehingga disebut GGL balik (ε). Besarnya sebanding dengan laju putar.',
      ],
      formulas: ['ε = k ω', 'V = k ω + I R', 'τ = k I'],
    },
    {
      heading: 'Lonjakan arus saat dinyalakan',
      body: [
        'Saat baru dinyalakan rotor masih diam, jadi GGL baliknya nol. Hanya hambatan kumparan yang membatasi arus, sehingga arusnya sangat besar. Begitu rotor makin cepat, GGL balik naik dan arus turun.',
        'Tekan Mulai: garis biru adalah GGL balik, dan daerah kuning adalah sisa tegangan untuk kumparan. Lampu rumah yang meredup sebentar saat pompa menyala berasal dari lonjakan arus seperti ini.',
      ],
    },
    {
      heading: 'Kapan lajunya tetap?',
      body: [
        'Laju menjadi tetap saat torsi motor sama dengan torsi rem. Arus akhirnya ditentukan oleh rem, bukan oleh tegangan. Tegangan dan hambatan menentukan lajunya.',
      ],
      formulas: ['I = τ<sub>rem</sub> / k', 'ω = (V − I R) / k', 'efisiensi = k ω / V'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: 24 V, 3 Ω, rem 1 N·m, dengan k = 0,6 N·m/A.'],
      steps: [
        { text: 'Arus saat baru dinyalakan:', formula: 'I = 24 / 3 = 8 A' },
        { text: 'Arus pada laju tetap:', formula: 'I = 1 / 0,6 = 1,67 A' },
        { text: 'GGL balik dan laju:', formula: 'ε = 24 − 1,67 × 3 = 19 V, ω = 19 / 0,6 = 31,7 rad/s' },
        { text: 'Efisiensi:', formula: '19 / 24 = 79,2%' },
      ],
    },
    {
      heading: 'Daya terbesar bukan efisiensi terbesar',
      body: [
        'Daya mekanik τ ω terbesar saat torsinya setengah torsi macet, yaitu 2,4 N·m pada pengaturan awal. Saat itu GGL balik tepat setengah tegangan sumber, dan efisiensinya hanya 50%.',
      ],
    },
  ],
  tryThis: [
    'Lepaskan rem (0 N·m). Berapa arus dan GGL balik akhirnya?',
    'Atur rem 2,4 N·m, lalu 2,2 dan 2,6. Kapan daya mekaniknya terbesar?',
    'Kecilkan hambatan menjadi 1 Ω. Apa untung dan ruginya bagi motor?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/rotating'),
  sliders: [
    range('frequency', 'Frekuensi listrik (f)', 'Hz', 10, 60, 1, 50),
    range('slip', 'Slip rotor (s)', '%', 0, 10, 1, 4),
    {
      id: 'supply',
      label: 'Kumparan yang diberi arus',
      kind: 'choice',
      options: [
        { value: 'three', label: 'Tiga fase' },
        { value: 'one', label: 'Satu fase saja' },
      ],
      default: 'three',
    },
  ],
  lesson: [
    {
      heading: 'Memutar medan tanpa bagian yang bergerak',
      body: [
        'Motor pabrik, lift, dan banyak kendaraan listrik memakai listrik tiga fase. Tiga pasang kumparan dipasang berselisih 120°, dan arusnya juga berselisih 120°. Masing-masing medannya hanya bolak-balik, tetapi jumlahnya berputar.',
        'Tekan Mulai: panah berwarna adalah medan tiap fase, dan panah putih adalah jumlahnya.',
      ],
    },
    {
      heading: 'Mengapa kuat medannya tetap?',
      body: ['Jumlahkan komponen ketiga medan. Dengan identitas trigonometri, semua suku yang bergetar saling menghapus dan tersisa vektor yang panjangnya tetap 1,5 kali medan satu kumparan.'],
      formulas: [
        'B<sub>x</sub> = B₁ [cos ωt + cos(ωt − 120°) cos 120° + cos(ωt − 240°) cos 240°] = 1,5 B₁ cos ωt',
        'B<sub>y</sub> = B₁ [cos(ωt − 120°) sin 120° + cos(ωt − 240°) sin 240°] = 1,5 B₁ sin ωt',
      ],
    },
    {
      heading: 'Laju sinkron dan slip',
      body: [
        'Medan berputar satu kali tiap periode untuk satu pasang kutub (p = 1). Motor dengan p pasang kutub berputar p kali lebih lambat.',
        'Pada motor induksi, arus di rotor timbul karena rotor tertinggal dari medan. Bila lajunya sama, tidak ada perubahan fluks, tidak ada arus, dan tidak ada torsi. Ketertinggalan ini disebut slip, biasanya beberapa persen.',
      ],
      formulas: ['n<sub>s</sub> = 60 f / p', 's = (n<sub>s</sub> − n) / n<sub>s</sub>', 'f<sub>rotor</sub> = s f'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Listrik 50 Hz seperti di Indonesia, satu pasang kutub, slip 4%.'],
      steps: [
        { text: 'Laju sinkron:', formula: 'n<sub>s</sub> = 60 × 50 / 1 = 3.000 putaran/menit' },
        { text: 'Laju rotor:', formula: 'n = 3.000 × (1 − 0,04) = 2.880 putaran/menit' },
        { text: 'Frekuensi arus di rotor:', formula: '0,04 × 50 = 2 Hz' },
      ],
    },
    {
      heading: 'Bila hanya satu fase',
      body: [
        'Satu kumparan memberi medan yang bolak-balik pada satu garis. Medan ini sama dengan dua medan berputar yang berlawanan arah dan sama kuat, sehingga rotor yang diam tidak tahu harus berputar ke mana. Motor satu fase di kipas dan pompa rumah memakai kumparan bantu, sering dengan kapasitor, untuk mulai berputar.',
      ],
    },
  ],
  tryThis: [
    'Pilih "Satu fase saja". Bagaimana gerak panah putih sekarang?',
    'Ubah frekuensi dari 50 menjadi 25 Hz. Apa yang terjadi pada laju rotor? Inilah cara kerja pengatur laju motor.',
    'Berapa laju sinkron motor 50 Hz dengan dua pasang kutub? (1.500 putaran/menit)',
  ],
};

const manifest: ModuleManifest = {
  id: 'electric-motor',
  title: 'Motor Listrik',
  summary: 'Angkat beban dengan motor, lihat mengapa arusnya melonjak saat dinyalakan, dan pahami medan berputar motor tiga fase.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
