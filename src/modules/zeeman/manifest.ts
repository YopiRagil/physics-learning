// Draft lesson text: needs review by a physics reviewer before public release. See docs/specs/2026-12-30-zeeman-design.md.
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
  scene: () => import('./scenes/lamp'),
  sliders: [
    choice('topic', 'Yang diamati', [['lamp', 'Lampu di antara magnet'], ['spot', 'Bintik Matahari']]),
    range('field', 'Lampu: medan magnet', 'T', 0, 3, 0.25, 1.5),
    choice('tool', 'Lampu: spektroskop', [['sharp', 'Sangat tajam'], ['plain', 'Kurang tajam']]),
    range('spot', 'Bintik: medan di pusatnya', 'T', 0, 0.4, 0.05, 0.3),
  ],
  lesson: [
    { heading: 'Lampu, magnet, dan satu garis merah', body: [
      'Lampu gas tidak memancarkan semua warna. Bila cahayanya diurai spektroskop, yang tampak hanya beberapa garis tipis. Di sini kita mengamati satu garis merah dari lampu kadmium.',
      'Nyalakan magnet di kedua sisi lampu. Satu garis itu berubah menjadi tiga garis yang sangat berdekatan. Matikan magnetnya, dan garisnya kembali satu.',
    ] },
    { heading: 'Mengapa baru ketahuan tahun 1896', body: [
      'Michael Faraday pernah mencari pengaruh magnet pada cahaya lampu, tetapi tidak melihat apa-apa. Pieter Zeeman mengulanginya pada tahun 1896 dengan alat yang jauh lebih tajam, lalu melihat garisnya melebar. Pengaruh ini sekarang disebut efek Zeeman.',
      'Coba pilih spektroskop yang kurang tajam. Garisnya memang melebar, tetapi baru tampak terpisah bila medannya kuat.',
    ] },
    { heading: 'Medan dua kali, jarak dua kali', body: ['Jarak garis luar ke garis tengah sebanding dengan kuat medan. Satuannya pikometer (pm), yaitu seperseribu nanometer.'], steps: [
      { text: 'Untuk garis merah kadmium, tiap 1 tesla menggeser 19,35 pm.', formula: '19,35 × 1,5 = <b>29 pm</b>' },
      { text: 'Panjang gelombangnya sendiri 643.800 pm.', formula: '643.800 ÷ 29 = sekitar <b>22.000</b>' },
      { text: 'Jadi warnanya hanya berubah satu bagian dari 22.000. Mata kita tidak bisa melihat bedanya.' },
    ] },
    { heading: 'Mengukur magnet yang tidak bisa disentuh', body: [
      'Tidak ada yang bisa menaruh alat ukur di Matahari. Pada tahun 1908, George Ellery Hale mengamati cahaya bintik Matahari dan melihat garisnya terbelah. Ia membandingkannya dengan garis di laboratorium, lalu tahu bahwa bintik Matahari adalah tempat bermedan magnet kuat.',
      'Pada gambar bintik, celah alat bergerak melewati bintik. Garis gelap dari atom besi paling lebar terbelah tepat di pusat bintik.',
    ], steps: [
      { text: 'Garis besi ini bergeser 46,4 pm tiap tesla. Geserannya terbaca 13,9 pm.', formula: '13,9 ÷ 46,4 = <b>0,3 T</b>' },
      { text: 'Medan Bumi sekitar 0,00005 T.', formula: '0,3 ÷ 0,00005 = <b>6.000 kali</b>' },
    ] },
    { heading: 'Keselamatan', body: ['Jangan melihat Matahari langsung, apalagi lewat alat pembesar tanpa filter khusus. Mata bisa rusak permanen. Magnet kuat juga bisa menjepit jari.'] },
  ],
  tryThis: [
    'Dengan spektroskop sangat tajam, cari medan terkecil yang memisahkan garisnya. (0,5 T; pada 0,25 T garisnya hanya melebar.)',
    'Ganti ke spektroskop kurang tajam. Berapa medan terkecil yang dibutuhkan sekarang? (1,75 T.)',
    'Ubah medan lampu dari 1 T ke 2 T. Menjadi berapa jaraknya? (Dari 19,4 menjadi 38,7 pm, dua kali.)',
    'Pada Bintik Matahari, cari medan pusat terkecil yang membuat garis besinya terbelah. (0,25 T, geserannya 11,6 pm.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/why'),
  sliders: [
    choice('topic', 'Yang diamati', [['levels', 'Tangga energi'], ['view', 'Arah melihat']]),
    range('field', 'Medan magnet', 'T', 0, 3, 0.25, 1.5),
    range('angle', 'Arah melihat: sudut dari medan', '°', 0, 90, 15, 90),
    choice('filter', 'Arah melihat: filter polarisasi', [['none', 'Tanpa filter'], ['along', 'Sejajar medan'], ['across', 'Tegak lurus medan']]),
  ],
  lesson: [
    { heading: 'Tingkat energi menjadi tangga', body: [
      'Elektron yang beredar berperilaku seperti magnet kecil. Di medan magnet, energinya bergantung pada arah edarnya. Arah itu hanya boleh beberapa macam, ditandai bilangan bulat m.',
      'Akibatnya satu tingkat energi terbelah menjadi tangga dengan jarak anak tangga yang sama, μ_B × B. Huruf μ_B adalah magneton Bohr, 9,274 × 10⁻²⁴ J/T.',
    ], formulas: ['E = E<sub>0</sub> + m μ<sub>B</sub> B', 'μ<sub>B</sub> = e h / (4π m<sub>e</sub>)'], steps: [
      { text: 'Medan 1,5 T, dengan μ_B = 57,88 µeV per tesla.', formula: '57,88 × 1,5 = <b>86,8 µeV</b>' },
      { text: 'Bandingkan dengan energi foton merahnya, 1,93 eV.', formula: '1,93 ÷ 0,0000868 = sekitar <b>22.000 kali</b> lebih besar' },
    ] },
    { heading: 'Sembilan loncatan, tiga warna', body: [
      'Tingkat atas kadmium terbelah lima dan tingkat bawahnya terbelah tiga. Aturan loncatan hanya membolehkan m tetap atau berubah satu, jadi ada sembilan loncatan.',
      'Karena jarak anak tangga di atas dan di bawah sama, sembilan loncatan itu hanya punya tiga besar energi: tetap, lebih besar μ_B × B, atau lebih kecil μ_B × B. Itulah tiga garisnya.',
    ], formulas: ['Δλ = λ² μ<sub>B</sub> B / (h c) = λ² e B / (4π m<sub>e</sub> c)'], steps: [
      { text: 'Untuk λ = 643,8 nm dan B = 1,5 T.', formula: 'Δλ = <b>29 pm</b>' },
      { text: 'Alat ukurnya harus mampu membedakan', formula: 'λ/Δλ = 643.800 ÷ 29 = <b>22.000</b>' },
    ] },
    { heading: 'Dilihat dari samping atau searah medan', body: [
      'Lorentz menjelaskannya dengan muatan yang bergerak. Satu muatan bergetar sejajar medan. Dua lagi berputar mengelilingi medan ke arah yang berlawanan. Gaya magnet mempercepat yang satu dan memperlambat yang lain.',
      'Muatan yang bergetar tidak memancarkan cahaya ke arah getarnya. Jadi bila kita melihat searah medan, garis tengah hilang dan tinggal dua garis luar yang bergetar melingkar. Dari samping, ketiganya tampak dan bergetar lurus.',
    ], formulas: ['garis tengah: I = sin² θ', 'tiap garis luar: I = ½ (1 + cos² θ)'], steps: [
      { text: 'Melihat miring 45°.', formula: 'tengah <b>50%</b>, tiap garis luar <b>75%</b>' },
      { text: 'Jumlah ketiganya sama ke segala arah.', formula: 'sin² θ + 1 + cos² θ = 2' },
    ] },
    { heading: 'Petunjuk bahwa muatannya negatif', body: ['Saat medan mengarah ke pengamat, cahaya yang gelombangnya lebih pendek berputar berlawanan arah jarum jam. Itu hanya cocok bila muatan yang bergerak di dalam atom negatif. Muatan itu elektron.'] },
    { heading: 'Batasnya', body: ['Pola tiga garis yang rapi ini hanya muncul bila spin elektron-elektronnya saling meniadakan, seperti pada garis merah kadmium ini. Garis kuning natrium memberi pola yang lebih rumit. Lihat tingkat Lanjut.'] },
  ],
  tryThis: [
    'Pada Tangga energi, tekan Mulai dan hitung loncatan yang menghasilkan garis kuning. (Tiga dari sembilan.)',
    'Naikkan medan dari 1 T ke 3 T. Apa yang terjadi pada daya pisah yang dibutuhkan? (Turun dari 33.000 menjadi 11.000, sepertiganya.)',
    'Pada Arah melihat, atur sudut ke 0°. Berapa garis yang tersisa? (Dua. Garis tengah hilang.)',
    'Pada sudut 90°, pasang filter sejajar medan, lalu tegak lurus. Garis mana yang lolos? (Sejajar: hanya garis tengah. Tegak lurus: hanya dua garis luar.)',
    'Pada sudut 0°, coba kedua filter. Mengapa terangnya tidak berubah? (Tetap 50% untuk kedua arah, karena getarannya melingkar.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/sodium'),
  sliders: [
    choice('topic', 'Yang diamati', [['vector', 'Faktor g'], ['weak', 'Garis kuning natrium'], ['strong', 'Medan sangat kuat']]),
    choice('state', 'Faktor g: tingkat', [['p3', '3p dengan J = 3/2'], ['p1', '3p dengan J = 1/2'], ['s', '3s dengan J = 1/2']]),
    choice('line', 'Garis kuning: yang mana', [['d1', 'D1 (589,592 nm)'], ['d2', 'D2 (588,995 nm)']]),
    range('field', 'Garis kuning: medan', 'T', 0, 2, 0.25, 1),
    range('strong', 'Medan sangat kuat', 'T', 0, 150, 10, 40),
  ],
  lesson: [
    { heading: 'Spin mengacaukan pola tiga garis', body: [
      'Garis kuning natrium terdiri atas dua garis, D1 dan D2. Di medan magnet, D1 terbelah menjadi empat dan D2 menjadi enam. Dulu ini disebut efek Zeeman anomali karena tidak ada yang bisa menjelaskannya.',
      'Penyebabnya spin elektron. Untuk momentum sudut yang sama, spin menghasilkan momen magnet sekitar dua kali lebih besar daripada gerak edar. Jadi momen total tidak lagi searah dengan momentum sudut total J.',
    ] },
    { heading: 'Faktor g Landé', body: ['Edar L dan spin S berputar cepat mengelilingi J, sedangkan J berputar pelan mengelilingi medan. Yang terasa hanya rata-ratanya, yaitu bagian momen yang searah J. Bagian itu dinyatakan dengan faktor g, yang berbeda untuk tiap tingkat.'], formulas: [
      'g = 1 + [J(J+1) + S(S+1) − L(L+1)] / [2J(J+1)]',
      'E = E<sub>0</sub> + g m μ<sub>B</sub> B',
    ], steps: [
      { text: 'Tingkat 3s: L = 0, J = 1/2.', formula: 'g = 1 + (0,75 + 0,75) / 1,5 = <b>2</b>' },
      { text: 'Tingkat 3p dengan J = 1/2: L = 1.', formula: 'g = 1 + (0,75 + 0,75 − 2) / 1,5 = <b>2/3</b>' },
      { text: 'Tingkat 3p dengan J = 3/2.', formula: 'g = 1 + (3,75 + 0,75 − 2) / 7,5 = <b>4/3</b>' },
    ] },
    { heading: 'Empat garis dan enam garis', body: ['Karena jarak anak tangga atas dan bawah berbeda, loncatan yang dulu berimpit sekarang terpisah. Geseran tiap garis adalah selisih g × m tingkat atas dan bawah, dikalikan geseran normal.'], steps: [
      { text: 'Geseran normal D1 pada 1 T.', formula: 'λ² μ<sub>B</sub> B / (h c) = <b>16,2 pm</b>' },
      { text: 'D1: garis pada ±2/3 dan ±4/3 kali geseran normal.', formula: '±<b>10,8 pm</b> dan ±<b>21,6 pm</b>, sama terang' },
      { text: 'D2: garis pada ±1/3, ±1, dan ±5/3 kali.', formula: 'terangnya 4 : 3 : 1 dilihat dari samping' },
    ] },
    { heading: 'Medan yang mengalahkan ikatan L dan S', body: [
      'L dan S saling terikat oleh gaya magnet di dalam atom sendiri. Pada natrium, ikatan itu memisahkan kedua tingkat 3p sejauh 17,196 per cm. Bila medan luar lebih kuat, L dan S lepas dan masing-masing mengikuti medan luar. Ini disebut efek Paschen–Back.',
      'Empat dari sepuluh garis meredup karena loncatan cahaya tidak bisa membalik spin. Enam garis yang tersisa berkumpul menjadi tiga kelompok, mirip pola tiga garis yang sederhana. Kelompok luar tetap berupa dua garis berdekatan.',
    ], formulas: [
      'H = A L·S + μ<sub>B</sub> B (L<sub>z</sub> + 2S<sub>z</sub>)',
      'medan kuat: E ≈ μ<sub>B</sub> B (m<sub>L</sub> + 2m<sub>S</sub>) + A m<sub>L</sub> m<sub>S</sub>',
    ], steps: [
      { text: 'Medan yang energinya menyamai ikatan itu.', formula: '17,196 ÷ 0,4669 = <b>36,8 T</b>' },
      { text: 'Bandingkan: magnet tetap terkuat di laboratorium sekitar 45 T.' },
    ] },
    { heading: 'Yang disederhanakan', body: ['Faktor spin elektron sebenarnya 2,0023, di sini dibulatkan menjadi 2. Spin inti natrium membelah garis lebih halus lagi, dan pada medan sangat kuat ada pengaruh tambahan yang sebanding dengan B². Keduanya tidak dihitung.'] },
  ],
  tryThis: [
    'Pada Faktor g, pilih tingkat 3s. Mengapa momennya tidak bergoyang? (Tidak ada gerak edar, jadi seluruhnya spin yang searah J, dengan g = 2.)',
    'Pada Garis kuning natrium, bandingkan D1 dan D2 pada 1 T. Mana yang garisnya paling lebar terpencar? (D2: ±27 pm, D1: ±21,6 pm.)',
    'Cari medan yang membuat garis terluar D1 bergeser sekitar 32 pm. (1,5 T memberi 32,5 pm.)',
    'Pada Medan sangat kuat, cari medan terkecil pada slider yang sudah disebut medan kuat. (60 T, saat μ_B × B sekitar 1,63 kali jarak D1–D2.)',
    'Naikkan medan dari 0 ke 150 T. Berapa bagian cahaya di enam garis yang bertahan? (Naik dari 66,7% menjadi 99,1%.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'zeeman',
  title: 'Efek Zeeman: Magnet yang Membelah Warna',
  summary: 'Belah satu garis warna menjadi tiga dengan magnet, ukur medan bintik Matahari dari cahayanya, lalu temukan jejak spin elektron di garis kuning natrium.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
