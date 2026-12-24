// Quantum harmonic oscillator. Learner-facing text is a DRAFT: `reviewed` stays false until a physics checker approves it.
// Sources and reference numbers: docs/specs/2026-12-24-quantum-oscillator-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, unit, kind: 'range', min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, name]) => ({ value, label: name })), default: options[0][0] });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bowl'),
  sliders: [
    choice('thing', 'Yang ada di lembah', [['ball', 'Bola biasa'], ['quantum', 'Partikel kuantum']]),
    range('energy', 'Energi yang ditawarkan', 'langkah', 0, 5.5, 0.1, 3),
  ],
  lesson: [
    {
      heading: 'Bola di lembah',
      body: [
        'Lepaskan bola di sisi lembah. Bola turun, naik di sisi seberang, lalu kembali lagi. Benda yang tergantung pada pegas bergerak dengan pola yang sama.',
        'Bola biasa boleh punya energi berapa pun. Beri energi sedikit, ayunannya kecil. Beri energi nol, bola diam di dasar.',
      ],
    },
    {
      heading: 'Partikel yang sangat kecil lain ceritanya',
      body: [
        'Pilih "Partikel kuantum". Untuk partikel sekecil atom, energinya hanya boleh berada di anak tangga tertentu. Di antara dua anak tangga tidak ada tempat.',
        'Semua anak tangga di lembah ini berjarak sama. Jarak itu kita sebut satu langkah.',
      ],
      steps: [
        { text: 'Anak tangga yang ada:', formula: '0,5; 1,5; 2,5; 3,5; … langkah' },
        { text: 'Ditawarkan 3 langkah, yang dipunyai:', formula: '2,5 langkah' },
        { text: 'Ditawarkan 3,5 langkah, yang dipunyai:', formula: '3,5 langkah' },
      ],
    },
    {
      heading: 'Tidak pernah benar-benar diam',
      body: [
        'Turunkan energinya sampai 0. Bola biasa diam di dasar, tetapi partikel kuantum tetap punya 0,5 langkah. Energi yang tidak bisa diambil ini disebut energi titik nol.',
        'Sebabnya, partikel tidak bisa sekaligus berada tepat di satu titik dan tepat diam. Kalau tempatnya dibatasi, geraknya tidak bisa nol.',
      ],
    },
    {
      heading: 'Di mana partikelnya?',
      body: [
        'Setiap pengukuran menemukan partikel di satu titik, dan titik berikutnya bisa berbeda. Tekan Mulai untuk mengumpulkan 240 pengukuran.',
        'Pada anak tangga terbawah, partikel paling sering ditemukan di tengah. Pada anak tangga yang lebih tinggi ada jalur yang hampir kosong di antara jalur yang ramai.',
        'Sebagian titik jatuh sedikit di luar tepi anak tangga. Bola biasa tidak punya cukup energi untuk sampai ke sana.',
      ],
    },
    {
      heading: 'Contoh di alam',
      body: ['Helium cair tidak membeku pada tekanan udara biasa, sedingin apa pun. Atomnya ringan dan saling tarik dengan lemah, sehingga gerak titik nolnya cukup untuk mencegah susunan padat terbentuk.'],
    },
    {
      heading: 'Mengapa ayunan taman tidak bertangga?',
      body: ['Sebenarnya bertangga juga, tetapi langkahnya terlalu kecil. Untuk ayunan yang bolak-balik sekali tiap detik, satu langkah hanya sekitar 7 × 10⁻³⁴ joule. Tidak ada alat yang bisa merasakannya.'],
    },
  ],
  tryThis: [
    'Pilih partikel kuantum dan geser energi pelan-pelan dari 0 ke 5,5. Pada angka berapa saja energinya melompat? (1,5; 2,5; 3,5; 4,5; dan 5,5 langkah.)',
    'Beri energi 0. Bandingkan bola biasa dengan partikel kuantum. Mana yang masih bergerak?',
    'Pada anak tangga ke-2 (energi 1,5 langkah), di mana partikel hampir tidak pernah ditemukan? (Di tengah lembah.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/molecule'),
  sliders: [
    choice('molecule', 'Molekul', [['co', 'CO'], ['hcl', 'HCl'], ['dcl', 'DCl'], ['h2', 'H₂'], ['d2', 'D₂']]),
    choice('graph', 'Grafik', [['levels', 'Tingkat energi'], ['chance', 'Peluang jarak']]),
    range('n', 'Tingkat awal n', '', 0, 4, 1, 0),
    range('light', 'Panjang gelombang cahaya', 'µm', 2, 5, 0.05, 4.6),
  ],
  lesson: [
    {
      heading: 'Molekul sebagai pegas kuantum',
      body: ['Dua atom dalam satu molekul terikat seperti dua bola yang dihubungkan pegas. Ikatannya bisa merenggang dan merapat dengan frekuensi f. Karena sangat kecil, energi getarnya bertingkat.'],
      formulas: ['E<sub>n</sub> = (n + ½) h f, n = 0, 1, 2, …', 'f = (1/2π) √(k/μ)', 'μ = m₁ m₂ / (m₁ + m₂)'],
      steps: [
        { text: 'CO, f = 65,05 THz:', formula: 'hf = 0,269 eV' },
        { text: 'Energi titik nol CO:', formula: '½ × 0,269 = 0,135 eV' },
        { text: 'Tingkat n = 2:', formula: '2,5 × 0,269 = 0,673 eV' },
      ],
    },
    {
      heading: 'Naik tangga dengan cahaya inframerah',
      body: [
        'Semua anak tangga berjarak hf. Foton yang energinya tepat hf bisa diserap dan menaikkan molekul satu tingkat. Foton yang energinya berbeda lewat begitu saja.',
        'Bila frekuensi foton sama dengan frekuensi getaran, panjang gelombangnya λ = c/f.',
      ],
      formulas: ['λ = c / f'],
      steps: [
        { text: 'CO:', formula: 'λ = 4,61 µm' },
        { text: 'HCl:', formula: 'λ = 3,34 µm' },
      ],
    },
    {
      heading: 'Mengapa H₂ tidak menyerap?',
      body: [
        'Cahaya mendorong muatan. Pada CO dan HCl, kedua ujung molekul muatannya sedikit berbeda, sehingga getarannya bisa didorong cahaya. Pada H₂ kedua ujungnya sama, jadi getarannya tidak mengubah sebaran muatan ke kiri atau ke kanan.',
        'Karena alasan yang sama, N₂ dan O₂ hampir tidak menyerap inframerah. Itu sebabnya kedua gas utama udara ini bukan gas rumah kaca.',
      ],
    },
    {
      heading: 'Mengganti isotop',
      body: ['Deuterium (D) adalah hidrogen yang massanya sekitar dua kali lipat. Ikatannya sama kaku, karena kekakuan ditentukan oleh elektron. Yang berubah hanya massanya, jadi getarannya melambat.'],
      steps: [
        { text: 'Massa tereduksi HCl dan DCl:', formula: '0,980 u dan 1,904 u' },
        { text: 'Ramalan perbandingan frekuensi:', formula: '√(0,980/1,904) = 0,717' },
        { text: 'Hasil ukur:', formula: '64,3 THz / 89,7 THz = 0,717' },
        { text: 'Kekakuan ikatan keduanya:', formula: 'k ≈ 516 N/m' },
      ],
    },
    {
      heading: 'Peluang jarak antaratom',
      body: [
        'Pilih grafik "Peluang jarak". Pegas biasa paling lama berada di dekat titik balik, karena di sana geraknya paling pelan. Pada n = 0, molekul kuantum malah paling sering ditemukan di jarak seimbang.',
        'Pada n yang lebih besar, puncak tertingginya bergeser ke dekat titik balik, dan pola kuantum mulai menyerupai pola pegas biasa.',
        'Grafik biru sedikit melewati titik balik. Pada n = 0, peluang ditemukan di luar titik balik sekitar 16%.',
      ],
      formulas: ['titik balik: ± √(2n + 1) x₀, x₀ = √(ħ / 2πf μ)'],
      steps: [
        { text: 'CO, x₀ = 4,8 pm, n = 0:', formula: '± 4,8 pm dari jarak 113 pm' },
        { text: 'CO, n = 4:', formula: '± √9 × 4,8 = ± 14,3 pm' },
      ],
    },
    {
      heading: 'Pada suhu ruang',
      body: ['Pada 300 K, kT hanya sekitar 0,026 eV, jauh di bawah 0,269 eV. Hampir semua molekul CO berada di n = 0, dan hanya sekitar 3 dari 100.000 yang berada di n = 1.'],
    },
    {
      heading: 'Batas model',
      body: ['Ikatan asli bukan pegas sempurna. Makin renggang, makin lemah, dan akhirnya putus. Akibatnya anak tangga asli makin rapat ke atas. Garis serapan CO yang terukur ada di sekitar 4,67 µm, bukan 4,61 µm. Untuk HCl sekitar 3,47 µm, bukan 3,34 µm.'],
    },
  ],
  tryThis: [
    'Pilih HCl dan cari panjang gelombang yang diserap. (3,35 µm.)',
    'Ganti HCl dengan DCl. Ke arah mana panjang gelombang yang cocok bergeser, dan mengapa? (Menjadi 4,65 µm, karena massanya lebih besar sehingga frekuensinya turun.)',
    'Pada CO, tingkat n berapa yang pertama kali energinya lebih dari 1 eV? (n = 4, sekitar 1,21 eV.)',
    'Pilih grafik "Peluang jarak" dan naikkan n dari 0 ke 4. Berapa banyak puncak yang muncul? (Selalu n + 1.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/phase'),
  sliders: [
    choice('state', 'Keadaan', [['packet', 'Paket gelombang'], ['level', 'Tingkat murni']]),
    choice('graph', 'Grafik', [['spread', 'Ketidakpastian'], ['shares', 'Isi tingkat']]),
    range('start', 'Paket: letak awal', 'x₀', 0, 4, 0.5, 2.5),
    range('width', 'Paket: lebar awal', 'kali', 0.5, 2, 0.25, 1),
    range('n', 'Tingkat murni: n', '', 0, 4, 1, 1),
  ],
  lesson: [
    {
      heading: 'Persamaan dan fungsi gelombangnya',
      body: ['Energi potensial ½mω²x² dimasukkan ke persamaan Schrödinger. Penyelesaiannya adalah polinom Hermite H<sub>n</sub> dikali fungsi Gauss. Satuan panjang alaminya x₀, dan ω = 2πf.'],
      formulas: ['−(ħ²/2m) ψ″ + ½mω²x² ψ = E ψ', 'ψ<sub>n</sub> ∝ H<sub>n</sub>(x/x₀) e<sup>−x²/2x₀²</sup>', 'x₀ = √(ħ/mω)', 'E<sub>n</sub> = (n + ½)ħω'],
    },
    {
      heading: 'Peta letak dan momentum',
      body: [
        'Gerak bola biasa bisa digambar sebagai satu titik di bidang dengan sumbu letak dan momentum. Pada osilator, titik itu berputar membentuk lingkaran bila satuannya x₀ dan ħ/x₀.',
        'Keadaan kuantum tidak bisa berupa satu titik. Gambarnya adalah bukit yang punya luas. Bukit di layar adalah fungsi Wigner. Bila dijumlahkan sepanjang arah momentum, hasilnya peluang letak |ψ|².',
      ],
    },
    {
      heading: 'Paket yang tidak melebar',
      body: [
        'Ambil bentuk tingkat terendah, lalu geser ke samping tanpa mengubah lebarnya. Paket ini disebut keadaan koheren. Pusatnya berayun persis seperti bola biasa dan lebarnya tidak pernah berubah. Schrödinger menemukannya pada tahun 1926.',
        'Paket di ruang bebas selalu melebar. Di lembah parabola tidak, sebab setiap bagian paket kembali dalam waktu yang sama.',
      ],
      formulas: ['⟨x⟩ = x_awal cos ωt', 'Δx = x₀/√2, Δp = ħ/(√2 x₀)', 'Δx Δp = ħ/2'],
    },
    {
      heading: 'Paket yang bernapas',
      body: [
        'Ubah lebar awalnya. Sekarang bukitnya lonjong, dan ikut berputar. Saat lonjongnya searah sumbu letak, Δx besar dan Δp kecil. Seperempat ayunan kemudian keduanya bertukar.',
        'Jadi Δx melebar dan menyempit dua kali dalam satu ayunan. Hasil kali ΔxΔp naik di antara kedua keadaan itu, dan tidak pernah turun di bawah ħ/2.',
      ],
      steps: [
        { text: 'Lebar awal 2 kali, Δx berubah antara:', formula: '1,41 x₀ dan 0,35 x₀' },
        { text: 'ΔxΔp berubah antara:', formula: '0,50 ħ dan 1,06 ħ' },
      ],
    },
    {
      heading: 'Operator tangga',
      body: [
        'Letak dan momentum bisa digabung menjadi dua operator. Yang satu menaikkan satu anak tangga, yang lain menurunkan satu anak tangga. Dengan keduanya, semua tingkat bisa didapat tanpa menyelesaikan persamaan diferensial.',
        'Di anak tangga terbawah, operator penurun memberi nol. Itulah sebabnya tangganya berhenti di ½ħω.',
      ],
      formulas: ['â = (x/x₀ + i p x₀/ħ) / √2', 'â ψ<sub>n</sub> = √n ψ<sub>n−1</sub>', 'â† ψ<sub>n</sub> = √(n+1) ψ<sub>n+1</sub>', 'E = ħω(â†â + ½)'],
      steps: [
        { text: 'Dari n = 3 naik ke n = 4:', formula: 'â†ψ₃ = √4 ψ₄ = 2ψ₄' },
        { text: 'Turun kembali:', formula: 'âψ₄ = √4 ψ₃ = 2ψ₃' },
        { text: 'Dikerjakan berurutan:', formula: 'ââ†ψ₃ = 4ψ₃, sedangkan â†âψ₃ = 3ψ₃' },
      ],
    },
    {
      heading: 'Isi keadaan koheren',
      body: ['Keadaan koheren adalah campuran banyak tingkat. Peluang setiap tingkat mengikuti sebaran Poisson dan tidak berubah selama berayun. Yang berubah hanya fase tiap tingkat, dan dari situlah geraknya muncul.'],
      formulas: ['â ψ<sub>α</sub> = α ψ<sub>α</sub>, |α| = x_awal/(√2 x₀)', 'P<sub>n</sub> = e<sup>−⟨n⟩</sup> ⟨n⟩ⁿ / n!, ⟨n⟩ = |α|²'],
      steps: [
        { text: 'Letak awal 2 x₀:', formula: '⟨n⟩ = 2² / 2 = 2' },
        { text: 'Peluang n = 1 dan n = 2:', formula: 'sama-sama 27,1%' },
        { text: 'Energi rata-rata:', formula: '(2 + ½)ħω = 2,5 ħω' },
      ],
    },
    {
      heading: 'Tingkat murni dan nilai negatif',
      body: [
        'Pilih "Tingkat murni". Gambarnya berupa cincin yang diam, sementara bola klasik dengan energi yang sama terus berputar. Tingkat dengan energi yang pasti tidak berayun.',
        'Untuk n = 1 ke atas ada daerah jingga yang nilainya negatif. Peluang tidak mungkin negatif, jadi fungsi Wigner bukan peluang biasa. Nilai negatif adalah tanda keadaan yang tidak bisa ditiru oleh kumpulan bola klasik.',
      ],
      formulas: ['Δx Δp = (n + ½)ħ'],
    },
    {
      heading: 'Di mana dipakai',
      body: ['Setiap warna gelombang cahaya di dalam sebuah rongga juga berperilaku seperti osilator kuantum, dan n-nya adalah banyak foton. Cahaya laser yang ideal digambarkan oleh keadaan koheren. Detektor gelombang gravitasi memakai cahaya yang ketidakpastiannya dibuat lonjong, seperti paket yang bernapas, untuk mengurangi derau.'],
    },
  ],
  tryThis: [
    'Cari lebar awal yang membuat ΔxΔp tetap 0,50 ħ sepanjang waktu. (1 kali.)',
    'Pilih grafik "Isi tingkat" dan lebar awal 1. Pada letak awal berapa tingkat n = 1 dan n = 2 sama terisi? (2 x₀.)',
    'Pasang letak awal 0 dan lebar awal 2, lalu lihat isi tingkatnya. Tingkat mana yang kosong? (Semua n ganjil, karena bentuk paketnya simetris.)',
    'Pada tingkat murni, n berapa yang memberi ΔxΔp = 3,5 ħ? (n = 3.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'quantum-oscillator',
  title: 'Osilator Harmonik Kuantum',
  summary: 'Bandingkan bola di lembah dengan partikel yang energinya bertangga, naikkan getaran molekul dengan cahaya inframerah, lalu ikuti paket gelombang yang berayun tanpa melebar.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
