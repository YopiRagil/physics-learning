import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-archery-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/aim'),
  sliders: [
    {
      id: 'tool',
      label: 'Alat',
      kind: 'choice',
      options: [
        { value: 'bow', label: 'Busur' },
        { value: 'sling', label: 'Ketapel' },
      ],
      default: 'bow',
    },
    range('draw', 'Jarak tarikan', 'cm', 10, 60, 5, 50),
    range('stiffness', 'Kekakuan', 'N/m', 100, 300, 10, 250),
    range('mass', 'Massa anak panah atau bola', 'g', 15, 50, 5, 25),
  ],
  lesson: [
    {
      heading: 'Menyimpan energi dengan menarik',
      body: [
        'Saat busur ditarik, lengannya melengkung. Pada ketapel, karetnya meregang. Keduanya bekerja seperti pegas: energi dari ototmu disimpan di dalamnya, lalu dilepas sekaligus.',
        'Tekan Mulai untuk melihat energinya berpindah dari tarikan ke gerak.',
      ],
    },
    {
      heading: 'Mengapa tidak dilempar saja?',
      body: ['Tangan menarik pelan-pelan, kira-kira satu detik. Tali busur mengembalikan energi itu hanya dalam sekitar seperseratus detik. Energinya sama, tetapi dilepas jauh lebih cepat.'],
    },
    {
      heading: 'Ditarik dua kali lebih jauh',
      body: ['Makin jauh ditarik, makin besar juga gaya yang diperlukan. Karena jarak dan gayanya sama-sama bertambah, energinya naik lebih cepat daripada tarikannya.'],
      formulas: ['E = ½ k x²'],
      steps: [
        { text: 'Tarikan 25 cm, kekakuan 250 N/m:', formula: '½ × 250 × 0,25² = 7,8 J' },
        { text: 'Tarikan 50 cm:', formula: '½ × 250 × 0,5² = 31,3 J' },
        { text: 'Tarikannya dua kali, energinya:', formula: 'empat kali' },
      ],
    },
    {
      heading: 'Tidak semua menjadi gerak',
      body: ['Lengan busur, tali, dan karet ikut bergerak, dan sebagian energi menjadi getaran, bunyi, dan panas. Di sini 70% energinya sampai ke anak panah atau bola.'],
      steps: [
        { text: 'Dari 31,3 J, yang menjadi energi gerak:', formula: '70% × 31,3 = 21,9 J' },
        { text: 'Laju anak panah 25 g:', formula: 'v = √(2 × 21,9 / 0,025) = 41,8 m/s' },
      ],
    },
    {
      heading: 'Selalu turun sedikit',
      body: ['Begitu lepas, anak panah jatuh seperti benda lain. Dengan laju 41,8 m/s, jarak 10 m ditempuh dalam 0,24 s, dan selama itu ia turun 28 cm. Karena itu pemanah mengarahkan anak panahnya sedikit ke atas. Makin cepat anak panahnya, makin sedikit turunnya.'],
    },
    {
      heading: 'Berlatih dengan aman',
      body: ['Panahan adalah olahraga. Berlatihlah di lapangan panahan bersama pelatih, dan jangan pernah mengarahkan busur atau ketapel ke orang atau hewan. Busur juga tidak boleh dilepas tanpa anak panah, karena energinya kembali ke busur dan bisa merusaknya.'],
    },
  ],
  tryThis: [
    'Ubah tarikan dari 50 menjadi 25 cm. Menjadi berapa bagian energinya, dan apa yang terjadi pada anak panahnya?',
    'Pada setelan awal, naikkan massa anak panah dari 25 menjadi 50 g. Energi geraknya tetap, tetapi berapa lajunya sekarang?',
    'Dengan kekakuan 250 N/m dan massa 25 g, berapa tarikan terpendek yang masih mengenai papan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/curve'),
  sliders: [
    range('force', 'Gaya pada tarikan penuh', 'N', 50, 200, 10, 150),
    range('draw', 'Jarak tarikan', 'cm', 30, 60, 5, 50),
    range('arrow', 'Massa anak panah', 'g', 15, 50, 5, 20),
    range('limbs', 'Massa semu lengan busur', 'g', 0, 20, 1, 8),
  ],
  lesson: [
    {
      heading: 'Kurva tarikan',
      body: [
        'Setiap busur punya kurva tarikan, yaitu grafik gaya terhadap jarak tarikan. Untuk busur sederhana kurvanya hampir lurus: makin jauh, makin berat.',
        'Tekan Mulai untuk menarik busur dan melihat luas di bawah garisnya bertambah.',
      ],
    },
    {
      heading: 'Luas adalah energi',
      body: ['Gayanya berubah selama ditarik, jadi kerjanya tidak bisa dihitung dengan gaya terbesar × jarak. Yang benar adalah luas di bawah kurva. Untuk garis lurus dari nol, bentuknya segitiga.'],
      formulas: ['E = ½ F x'],
      steps: [{ text: 'Gaya 150 N, tarikan 50 cm:', formula: 'E = ½ × 150 × 0,5 = 37,5 J' }],
    },
    {
      heading: 'Lengan busur ikut bergerak',
      body: ['Saat tali maju, lengan busur dan tali juga harus dipercepat. Pengaruhnya seperti ada massa tambahan yang menempel pada anak panah. Massa itu disebut massa semu, m<sub>s</sub>.'],
      formulas: ['v = √[2E / (m + m<sub>s</sub>)]', 'efisiensi = m / (m + m<sub>s</sub>)'],
      steps: [
        { text: 'Anak panah 20 g, massa semu 8 g:', formula: 'v = √(75 / 0,028) = 51,8 m/s' },
        { text: 'Efisiensinya:', formula: '20 / 28 = 71%' },
        { text: 'Energi gerak anak panah:', formula: '71% × 37,5 = 26,8 J' },
      ],
    },
    {
      heading: 'Panah ringan atau berat?',
      body: ['Anak panah yang ringan lebih cepat, tetapi mengambil bagian energi yang lebih kecil. Anak panah yang berat lebih lambat, tetapi membawa lebih banyak energi.'],
      steps: [
        { text: '15 g:', formula: '57,1 m/s, efisiensi 65%' },
        { text: '40 g:', formula: '39,5 m/s, efisiensi 83%' },
      ],
    },
    {
      heading: 'Mengapa tidak boleh terlalu ringan?',
      body: ['Energi yang tidak dibawa anak panah tertinggal di busur sebagai getaran. Anak panah yang terlalu ringan, apalagi tanpa anak panah, membuat hampir semua energinya kembali ke lengan busur. Busur bisa rusak dan melukai pemanah.'],
    },
  ],
  tryThis: [
    'Kurangi gaya dari 150 menjadi 80 N. Energi dan lajunya turun. Mana yang turun lebih banyak?',
    'Setel massa semu ke 0. Berapa efisiensinya, dan mengapa busur sungguhan tidak bisa begitu?',
    'Cari dua cara mendapatkan 30 J dengan gaya yang berbeda.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/types'),
  sliders: [
    {
      id: 'kind',
      label: 'Jenis busur',
      kind: 'choice',
      options: [
        { value: 'long', label: 'Busur lurus' },
        { value: 'recurve', label: 'Recurve' },
        { value: 'compound', label: 'Compound' },
      ],
      default: 'compound',
    },
    range('peak', 'Gaya puncak', 'N', 100, 250, 10, 200),
    range('letOff', 'Pengurangan gaya (compound)', '%', 50, 85, 5, 70),
    range('arrow', 'Massa anak panah', 'g', 20, 40, 5, 25),
  ],
  lesson: [
    {
      heading: 'Gaya sama, energi berbeda',
      body: [
        'Kekuatan pemanah membatasi gaya puncak, dan panjang lengannya membatasi tarikan. Dengan dua batas yang sama, energi yang tersimpan masih bisa berbeda. Semuanya bergantung pada bentuk kurva di antaranya.',
        'Tekan Mulai untuk menarik dan melepas busur yang dipilih.',
      ],
      formulas: ['E = ∫ F dx'],
    },
    {
      heading: 'Busur lurus dan recurve',
      body: ['Gaya busur lurus naik terus, dan menjelang tarikan penuh naiknya makin curam. Ujung busur recurve melengkung ke depan, sehingga sejak awal gayanya sudah lebih besar. Luas di bawah kurvanya bertambah.'],
      steps: [
        { text: 'Busur lurus, 200 N dan 50 cm:', formula: 'E = 46,3 J' },
        { text: 'Recurve:', formula: 'E = 54,2 J' },
      ],
    },
    {
      heading: 'Roda busur compound',
      body: ['Di ujung busur compound ada roda yang porosnya tidak di tengah, sering disebut cam. Saat berputar, lengan tuas di sisi tali dan di sisi kabel berubah. Mula-mula pemanah kalah tuas, sehingga gayanya cepat mencapai puncak. Menjelang akhir pemanah menang tuas, dan gaya di tali turun walaupun lengan busur sedang paling tegang.'],
      formulas: ['F<sub>tali</sub> r<sub>tali</sub> = F<sub>kabel</sub> r<sub>kabel</sub>'],
    },
    {
      heading: 'Pengurangan gaya',
      body: ['Turunnya gaya di akhir tarikan disebut let-off, umumnya 65–80%. Pemanah bisa membidik lebih lama tanpa cepat lelah.'],
      steps: [
        { text: 'Puncak 200 N, pengurangan 70%:', formula: 'ditahan 30% × 200 = 60 N' },
        { text: 'Energi yang tersimpan:', formula: 'E = 77 J, 1,66 kali busur lurus' },
      ],
    },
    {
      heading: 'Tuas tidak menciptakan energi',
      body: ['Roda hanya mengubah pembagian gaya di sepanjang tarikan. Energinya tetap berasal dari kerja pemanah. Menahan busur compound terasa ringan, tetapi untuk sampai ke sana pemanah sudah bekerja lebih banyak daripada pada busur lurus.'],
    },
    {
      heading: 'Laju dan percepatan',
      body: ['Laju lepas mengikuti energi dan massa yang ikut bergerak. Percepatan di awal mengikuti gaya saat ditahan. Pada busur lurus dan recurve, anak panah dihentak paling kuat tepat saat dilepas. Pada compound dorongannya mulai lembut, sehingga anak panah tidak terlalu melengkung.'],
      formulas: ['v = √[2E / (m + m<sub>s</sub>)]', 'a<sub>awal</sub> = F<sub>tahan</sub> / (m + m<sub>s</sub>)'],
      steps: [
        { text: 'Anak panah 25 g, busur lurus:', formula: 'v = 50,0 m/s' },
        { text: 'Recurve:', formula: 'v = 57,3 m/s' },
        { text: 'Compound:', formula: 'v = 71,6 m/s' },
      ],
    },
    {
      heading: 'Di arena',
      body: ['Olimpiade sampai 2024 hanya memakai recurve. Nomor campuran untuk busur compound ditambahkan untuk Olimpiade 2028.'],
    },
  ],
  tryThis: [
    'Bandingkan energi ketiga busur pada gaya puncak yang sama. Mana yang luasnya paling besar?',
    'Naikkan pengurangan gaya dari 50 menjadi 85%. Apa yang terjadi pada gaya tahan dan energinya?',
    'Pilih busur lurus, lalu cari gaya puncak yang energinya mendekati 54 J. Berapa kali gaya puncak recurve pada setelan awal?',
  ],
};

const manifest: ModuleManifest = {
  id: 'archery',
  title: 'Busur Panah dan Ketapel',
  summary: 'Tarik busur dan lihat energinya berpindah ke anak panah, hitung energi dari luas kurva tarikan, lalu bandingkan busur lurus, recurve, dan compound.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
