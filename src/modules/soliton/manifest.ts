// Draft lesson text: needs review by a physics reviewer before public release. See docs/specs/2026-12-30-soliton-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });

const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({
  id,
  label,
  kind: 'choice',
  options: options.map(([option, text]) => ({ value: option, label: text })),
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chase'),
  sliders: [
    choice('topic', 'Yang diamati', [['chase', 'Mengejar gundukan'], ['race', 'Balapan dua gundukan']]),
    range('depth', 'Kedalaman saluran', 'm', 1, 2, 0.25, 1),
    range('height', 'Tinggi gundukan (balapan: yang di belakang)', 'cm', 10, 40, 5, 30),
    range('front', 'Balapan: tinggi yang di depan', 'cm', 10, 40, 5, 10),
],
  lesson: [
    { heading: 'Gundukan yang dikejar dengan kuda', body: [
      'Pada tahun 1834, John Scott Russell melihat sebuah kapal kanal di Skotlandia berhenti mendadak. Air di depan kapal itu berkumpul menjadi satu gundukan mulus, lalu berjalan sendiri menyusuri saluran.',
      'Russell mengejarnya dengan kuda. Gundukan itu terus melaju tanpa berubah bentuk sampai jauh. Sekarang gelombang tunggal seperti ini disebut soliton.',
    ] },
    { heading: 'Mengapa itu aneh', body: [
      'Gundukan air biasanya melebar. Gundukan itu gabungan banyak gelombang, ada yang panjang dan ada yang pendek, dan lajunya tidak sama. Lama-lama mereka terpisah, jadi gundukannya makin rendah dan meninggalkan riak.',
      'Di gambar, gundukan ungu punya lebar yang sama dengan yang biru, tetapi sepuluh kali lebih rendah. Yang ungu melebar, sedangkan yang biru tetap utuh. Jadi tinggi dan lebar soliton harus pas satu sama lain.',
    ] },
    { heading: 'Yang tinggi lebih cepat', body: ['Soliton air yang lebih tinggi berjalan lebih cepat. Air yang lebih dalam juga membuatnya lebih cepat.'], steps: [
      { text: 'Saluran sedalam 1 m, gundukan 30 cm.', formula: 'c = √(9,81 × 1) × (1 + 0,3/2) = 3,13 × 1,15 = <b>3,6 m/s</b>' },
      { text: 'Gundukan 10 cm di saluran yang sama.', formula: 'c = 3,13 × (1 + 0,1/2) = <b>3,29 m/s</b>' },
      { text: 'Yang tinggi mulai 10 m di belakang. Selisih lajunya 0,313 m/s.', formula: '10 ÷ 0,313 = <b>32 detik</b> untuk menyusul' },
    ] },
    { heading: 'Apakah tsunami itu soliton?', body: ['Umumnya tidak. Tsunami sangat panjang, bisa ratusan kilometer, dan lautnya tidak cukup luas untuk mengubahnya menjadi soliton. Jangan memakai gambar ini untuk menilai bahaya tsunami. Ikuti selalu peringatan resmi.'] },
  ],
  tryThis: [
    'Pada Mengejar gundukan, ubah kedalaman dari 1 m ke 2 m dengan tinggi 30 cm. Apa yang terjadi pada lajunya? (Naik dari 3,6 menjadi 4,76 m/s.)',
    'Pada kedalaman 1 m, bandingkan lebar gundukan 10 cm dan 40 cm. (6,4 m dan 3,2 m: empat kali lebih tinggi, lebarnya setengah.)',
    'Pada Balapan, buat yang di belakang 40 cm dan yang di depan 10 cm. Kapan yang belakang menyusul? (Setelah 21 detik.)',
    'Buat yang di belakang lebih rendah daripada yang di depan. Apakah bisa menyusul? (Tidak pernah, jaraknya makin jauh.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balance'),
  sliders: [
    choice('topic', 'Yang diamati', [['shape', 'Bentuk satu gundukan'], ['effects', 'Matikan satu pengaruh'], ['crash', 'Dua gundukan bertabrakan']]),
    choice('effect', 'Pengaruh yang bekerja', [['both', 'Keduanya'], ['spread', 'Hanya penyebaran'], ['steep', 'Hanya penegakan']]),
    range('depth', 'Kedalaman', 'm', 1, 2, 0.25, 1),
    range('height', 'Dua topik pertama: tinggi', 'm', 0.1, 0.9, 0.05, 0.3),
    range('tall', 'Tabrakan: yang tinggi', 'cm', 20, 40, 5, 40),
    range('low', 'Tabrakan: yang rendah', 'cm', 5, 15, 5, 10),
],
  lesson: [
    { heading: 'Dua pengaruh yang berlawanan', body: [
      'Pengaruh pertama adalah penyebaran. Gelombang pendek berjalan sedikit lebih lambat daripada gelombang panjang, jadi gundukan terurai dan melebar.',
      'Pengaruh kedua adalah penegakan. Bagian yang tinggi berjalan lebih cepat daripada bagian yang rendah, jadi puncaknya mengejar kaki depannya dan sisi depan makin tegak.',
      'Pada soliton, keduanya tepat seimbang di setiap titik. Coba matikan salah satunya, dan bentuknya langsung berubah.',
    ] },
    { heading: 'Bentuk dan laju', body: ['Di air dangkal, keseimbangan itu hanya terjadi pada satu bentuk. Huruf a adalah tinggi gundukan, h kedalaman air, dan sech adalah 1/cosh.'], formulas: [
      'η = a sech²[ κ (x − c t) ]',
      'κ = √(3a / 4h³)',
      'c = √(g h) (1 + a / 2h)',
    ], steps: [
      { text: 'Kedalaman 1 m, tinggi 0,3 m.', formula: 'κ = √(0,9 / 4) = <b>0,474 per m</b>' },
      { text: 'Lebar pada setengah tinggi adalah 1,763/κ.', formula: '1,763 ÷ 0,474 = <b>3,7 m</b>' },
      { text: 'Lajunya.', formula: 'c = 3,13 × 1,15 = <b>3,6 m/s</b>' },
    ] },
    { heading: 'Batasnya', body: [
      'Rumus ini paling tepat untuk gundukan yang rendah. Russell sendiri memakai c = √(g(h + a)), yang hasilnya hampir sama untuk a yang kecil: 3,57 m/s untuk contoh di atas.',
      'Gundukan yang terlalu tinggi akan pecah. Hitungan lama memberi batas a/h sekitar 0,78, dan hitungan lain memberi angka antara 0,7 dan 0,83. Anggap ini batas kasar.',
    ] },
    { heading: 'Bertabrakan lalu utuh lagi', body: ['Saat soliton tinggi menyusul yang rendah, tingginya tidak dijumlahkan seperti gelombang biasa. Setelah berpisah, keduanya kembali ke bentuk semula. Bekasnya hanya geseran tempat: yang tinggi terdorong maju, yang rendah tertinggal.'], formulas: [
      'geseran = (1/κ) ln[ (κ<sub>1</sub> + κ<sub>2</sub>) / (κ<sub>1</sub> − κ<sub>2</sub>) ]',
    ], steps: [
      { text: 'Tinggi 40 cm dan 10 cm di air 1 m. Nilai κ berbanding 2 : 1.', formula: 'ln(3 / 1) = 1,10' },
      { text: 'Yang tinggi, κ = 0,548 per m.', formula: '1,10 ÷ 0,548 = <b>2 m</b> maju' },
      { text: 'Yang rendah, κ = 0,274 per m.', formula: '1,10 ÷ 0,274 = <b>4 m</b> mundur' },
    ] },
  ],
  tryThis: [
    'Pada Bentuk satu gundukan dengan kedalaman 1 m, naikkan tinggi sedikit demi sedikit. Pada tinggi berapa gambarnya pertama kali menyatakan pecah? (0,8 m.)',
    'Dengan tinggi 0,9 m, cari kedalaman terkecil yang membuatnya tidak pecah. (1,25 m, karena 0,9 ÷ 1,25 = 0,72.)',
    'Pada Matikan satu pengaruh, pilih Hanya penegakan dengan kedalaman 1 m. Bandingkan waktu sampai sisi depan tegak untuk tinggi 0,1 m dan 0,3 m. (10,1 detik dan 1,9 detik.)',
    'Pada Tabrakan dengan kedalaman 1 m, ubah tinggi menjadi 20 cm dan 15 cm. Apakah geserannya lebih besar daripada 40 cm dan 10 cm? (Ya: 6,8 m dan 7,9 m, karena keduanya lama berdekatan.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/twist'),
  sliders: [
    choice('topic', 'Yang diamati', [['kink', 'Puntiran rantai bandul'], ['pair', 'Dua puntiran bertemu'], ['pulse', 'Pulsa di serat optik']]),
    range('speed', 'Puntiran: laju', '% batas', 20, 95, 5, 50),
    range('length', 'Puntiran: panjang bandul', 'cm', 5, 20, 5, 10),
    range('width', 'Pulsa: lebar awal', 'ps', 5, 12, 1, 10),
    range('power', 'Pulsa: daya puncak', 'W', 0.1, 2, 0.1, 0.5),
],
  lesson: [
    { heading: 'Puntiran di rantai bandul', body: [
      'Gantung banyak bandul pada satu pita karet, lalu putar ujungnya satu putaran penuh. Puntiran itu berjalan di sepanjang rantai tanpa melebar, dan tidak bisa hilang begitu saja karena kedua ujungnya berbeda satu putaran.',
      'Pita menarik bandul agar searah dengan tetangganya, jadi puntiran ingin melebar. Gravitasi menarik bandul agar menggantung, jadi puntiran ingin menyempit. Lebarnya muncul dari keseimbangan itu.',
    ], formulas: [
      'φ<sub>tt</sub> = c² φ<sub>xx</sub> − (g/l) sin φ',
      'φ = 4 arctan e<sup>(x − vt)/λ</sup>',
      'λ = λ<sub>0</sub> √(1 − v²/c²), λ<sub>0</sub> = c √(l/g)',
    ] },
    { heading: 'Ada batas laju', body: ['Huruf c di sini adalah laju tertinggi di rantai, bukan laju cahaya. Makin dekat ke batas itu, puntiran makin sempit dan energinya makin besar. Rumusnya sama dengan penyusutan panjang dalam relativitas khusus.'], steps: [
      { text: 'Bandul 10 cm dan batas laju contoh 1 m/s.', formula: 'λ<sub>0</sub> = 1 × √(0,1 / 9,81) = 0,101 m = <b>10,1 cm</b>' },
      { text: 'Pada 80% batas laju.', formula: 'λ = 10,1 × √(1 − 0,64) = <b>6,1 cm</b>' },
      { text: 'Energinya dibanding saat diam.', formula: '1 / √(1 − 0,64) = <b>1,67 kali</b>' },
    ] },
    { heading: 'Pulsa cahaya di serat optik', body: [
      'Di serat optik, warna-warna dalam satu pulsa berjalan dengan laju yang sedikit berbeda, jadi pulsanya melebar. Cahaya yang kuat juga sedikit mengubah indeks bias kaca. Pada panjang gelombang yang tepat, pengaruh kedua ini melawan pelebaran.',
      'Bandingkan dua jarak. L<sub>D</sub> adalah jarak yang membuat penyebaran terasa, dan L<sub>NL</sub> jarak yang membuat pengaruh daya terasa. Bila sama, N = 1 dan pulsanya menjadi soliton.',
    ], formulas: [
      'L<sub>D</sub> = T<sub>0</sub>² / |β<sub>2</sub>|, L<sub>NL</sub> = 1 / (γ P<sub>0</sub>)',
      'N² = L<sub>D</sub> / L<sub>NL</sub> = γ P<sub>0</sub> T<sub>0</sub>² / |β<sub>2</sub>|',
    ], steps: [
      { text: 'Pulsa selebar 10 ps pada setengah tinggi.', formula: 'T<sub>0</sub> = 10 ÷ 1,763 = 5,67 ps' },
      { text: 'Serat contoh dengan |β<sub>2</sub>| = 21,7 ps²/km.', formula: 'L<sub>D</sub> = 5,67² ÷ 21,7 = <b>1,48 km</b>' },
      { text: 'Daya untuk N = 1 dengan γ = 1,3 per (W km).', formula: 'P<sub>0</sub> = 1 ÷ (1,3 × 1,48) = <b>0,52 W</b>' },
    ] },
    { heading: 'Yang disederhanakan', body: [
      'Serat sungguhan meredupkan cahaya, jadi daya turun dan keseimbangannya bergeser. Rantai sungguhan punya gesekan, dan bandulnya tidak rapat tanpa celah. Karena itu soliton di alam hanya mendekati gambar ini.',
    ] },
  ],
  tryThis: [
    'Pada Puntiran rantai bandul dengan panjang 10 cm, atur laju ke 80% batas. Berapa lebar puntirannya? (6,1 cm, turun dari 10,1 cm saat diam.)',
    'Cari laju yang membuat energi puntiran sekitar 2 kali energi saat diam. (85% memberi 1,9 kali dan 90% memberi 2,29 kali, jadi di antara keduanya.)',
    'Pada Pulsa di serat optik dengan lebar 5 ps, cari daya yang membuat N paling dekat dengan 1. (2 W memberi N = 0,98. Lebarnya setengah dari 10 ps, dayanya empat kali.)',
    'Dengan lebar 10 ps, naikkan daya ke 2 W lalu putar. Apa yang terjadi? (N = 1,96: pulsa menyempit sampai sekitar 2,4 ps, lalu melebar lagi, berulang-ulang.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'soliton',
  title: 'Soliton: Gelombang yang Tidak Melebar',
  summary: 'Kejar gundukan air yang tidak melebar, matikan salah satu dari dua pengaruh yang menjaganya, lalu temui kerabatnya di rantai bandul dan serat optik.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
