import type { LevelConfig, ModuleManifest } from '@/core/types';

// Vibration module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked the physics and the wording. Ideal massless spring (Hooke's law), frictionless floor, block released from
// rest; the damped level adds a damping force proportional to the velocity.
const springSliders: LevelConfig['sliders'] = [
  { id: 'mass', label: 'Massa balok', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 },
  { id: 'k', label: 'Konstanta pegas (k)', kind: 'range', unit: 'N/m', min: 5, max: 50, step: 5, default: 20 },
  { id: 'amplitude', label: 'Amplitudo (tarikan awal)', kind: 'range', unit: 'm', min: 0.02, max: 0.2, step: 0.02, default: 0.1 },
];

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/spring'),
  sliders: springSliders,
  lesson: [
    {
      heading: 'Getaran dan periode',
      body: [
        'Getaran adalah gerak bolak-balik di sekitar suatu titik seimbang. Satu getaran penuh adalah satu kali pergi dan kembali ke keadaan semula. Waktu untuk satu getaran penuh disebut periode (T, satuan detik), dan banyaknya getaran tiap detik disebut frekuensi (f, satuan hertz, Hz).',
        'Keduanya saling berkebalikan, jadi periode 0,5 s berarti frekuensi 2 Hz. Simpangan terjauh dari titik seimbang disebut amplitudo (A).',
      ],
      formulas: ['f = 1 / T'],
    },
    {
      heading: 'Pegas dan gaya pemulih',
      body: [
        'Pegas yang ditarik atau ditekan sejauh x dari panjang alaminya mendorong balik dengan gaya yang sebanding dengan x dan berlawanan arah: F = −k x (hukum Hooke). Konstanta pegas k (N/m) menyatakan kekakuannya. Tanda minus berarti gayanya selalu mengarah ke titik seimbang, sehingga disebut gaya pemulih.',
        'Karena gaya pemulih itulah balok yang dilepas dari simpangan A tidak diam, melainkan bergerak ke titik seimbang, melewatinya, berhenti di sisi seberang, lalu kembali: bergetar. Gerak seperti ini disebut gerak harmonik sederhana.',
      ],
      formulas: ['F = −k · x'],
    },
    {
      heading: 'Periode getaran pegas',
      body: [
        'Pada pegas ideal, periodenya hanya bergantung pada massa dan konstanta pegas. Massa yang lebih besar lebih "malas" bergerak sehingga periodenya lebih panjang; pegas yang lebih kaku menarik lebih kuat sehingga periodenya lebih pendek.',
      ],
      formulas: ['T = 2π √(m / k)'],
      steps: [
        { text: 'Contoh: m = 0,5 kg dan k = 20 N/m.', formula: 'T = 2π √(0,5 / 20) = 0,993 s,  f = 1 / 0,993 = 1,007 Hz' },
        { text: 'Naikkan massa menjadi 2,0 kg (4 kali lipat): periode menjadi 2 kali lipat, bukan 4 kali.', formula: 'T = 2π √(2,0 / 20) = 1,987 s' },
      ],
    },
    {
      heading: 'Amplitudo tidak mengubah periode',
      body: [
        'Perhatikan bahwa amplitudo tidak muncul di rumus periode. Tarikan yang lebih jauh membuat balok menempuh jalan lebih panjang, tetapi gaya pemulihnya juga lebih besar sehingga balok bergerak lebih cepat, dan keduanya tepat saling meniadakan. Sifat ini berlaku untuk pegas ideal (hukum Hooke berlaku di seluruh simpangan).',
      ],
    },
    {
      heading: 'Grafik posisi terhadap waktu',
      body: [
        'Posisi balok terhadap waktu membentuk gelombang sinus (kosinus, karena balok dilepas dari simpangan terjauh). Jarak mendatar satu gelombang penuh pada grafik adalah periode. Grafik ini bukan lintasan balok: balok hanya bergerak lurus bolak-balik, dan grafik menggambar posisinya dari waktu ke waktu.',
      ],
      formulas: ['x = A · cos(ω t),  ω = √(k / m) = 2π / T'],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Garis putus-putus pada grafik adalah seluruh gerak (empat getaran), garis penuh adalah yang sudah terjadi, dan batang putih menunjukkan satu periode. Agar mudah diikuti, waktu pada layar berjalan lebih lambat atau lebih cepat dari waktu sebenarnya (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Pegas dianggap ideal dan lantai licin; simulasi mengabaikan gesekan dan massa pegas.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Berapa periode dan frekuensinya? Cocokkah dengan T = 2π√(m/k)?',
    'Ubah amplitudo dari 0,02 sampai 0,20 m. Apa yang berubah pada gambar, dan apa yang tidak berubah pada periode?',
    'Naikkan massa dari 0,5 kg menjadi 2,0 kg (empat kali). Periode menjadi berapa kali? Mengapa bukan empat kali?',
    'Naikkan konstanta pegas dari 20 menjadi 50 N/m. Apakah getarannya makin cepat atau makin lambat, dan mengapa?',
    'Cari pengaturan dengan periode sekitar 2 detik. Ada berapa kombinasi m dan k yang cocok?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/energy'),
  sliders: springSliders,
  lesson: [
    {
      heading: 'Kecepatan dan percepatan pada getaran',
      body: [
        'Bila balok dilepas dari simpangan A, posisinya x = A cos(ωt). Kecepatan dan percepatannya mengikuti dari gerak yang sama, dan keduanya juga berupa gelombang sinus yang bergeser:',
      ],
      formulas: ['x = A cos(ω t)', 'v = −A ω sin(ω t)', 'a = −ω² x'],
      steps: [
        { text: 'Dari hukum Newton dan hukum Hooke: m a = −k x, sehingga', formula: 'a = −(k / m) x = −ω² x' },
        { text: 'Kecepatan terbesar terjadi di titik seimbang (x = 0) dan percepatan terbesar di ujung getaran (x = ±A):', formula: 'v<sub>maks</sub> = A ω,  a<sub>maks</sub> = ω² A' },
        { text: 'Contoh: m = 0,5 kg, k = 20 N/m, A = 0,10 m, jadi ω = √40 = 6,325 rad/s.', formula: 'v<sub>maks</sub> = 0,10 × 6,325 = 0,632 m/s,  a<sub>maks</sub> = 40 × 0,10 = 4,0 m/s²' },
      ],
    },
    {
      heading: 'Energi pada pegas',
      body: [
        'Pegas yang diregangkan menyimpan energi potensial elastik. Balok yang bergerak punya energi kinetik. Tanpa gesekan, jumlah keduanya (energi mekanik) tetap sepanjang getaran.',
      ],
      formulas: ['E<sub>p</sub> = ½ k x²', 'E<sub>k</sub> = ½ m v²', 'E = E<sub>p</sub> + E<sub>k</sub> = ½ k A²'],
      steps: [
        { text: 'Di ujung getaran balok berhenti sesaat (v = 0), jadi seluruh energi adalah energi potensial:', formula: 'E = ½ k A² = ½ × 20 × 0,10² = 0,100 J' },
        { text: 'Di titik seimbang (x = 0) pegas tidak meregang, jadi seluruh energi adalah energi kinetik:', formula: '½ m v<sub>maks</sub>² = ½ × 0,5 × 0,632² = 0,100 J' },
      ],
    },
    {
      heading: 'Kecepatan di sembarang posisi',
      body: ['Dari kekekalan energi, kecepatan di posisi x mana pun dapat dihitung tanpa menunggu waktu:'],
      formulas: ['v = ω √(A² − x²)'],
      steps: [
        { text: 'Contoh: di x = 0,05 m (setengah amplitudo) dengan data yang sama:', formula: 'E<sub>p</sub> = ½ × 20 × 0,05² = 0,025 J,  E<sub>k</sub> = 0,100 − 0,025 = 0,075 J' },
        { text: 'Kecepatannya:', formula: 'v = 6,325 × √(0,10² − 0,05²) = 0,548 m/s' },
      ],
    },
    {
      heading: 'Pertukaran energi',
      body: [
        'Pada grafik, energi potensial (biru) dan energi kinetik (oranye) saling bertukar: ketika satu naik, yang lain turun, dan jumlahnya (garis abu-abu) selalu sama. Tiap energi mencapai maksimum dua kali dalam satu periode, jadi periodenya setengah dari periode getaran.',
        'Energi total sebanding dengan kuadrat amplitudo: amplitudo dua kali lebih besar berarti energi empat kali lebih besar, tetapi periodenya tetap.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Batang di atas gambar selalu selebar penuh dan hanya perbandingan warnanya yang berubah; bandingkan energi total antar pengaturan lewat angka dalam joule. Waktu pada layar diperlambat atau dipercepat (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Pegas dianggap ideal dan lantai licin.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dan perhatikan batang energi. Di posisi mana balok punya energi kinetik terbesar? Di mana energi potensialnya terbesar?',
    'Gandakan amplitudo dari 0,10 menjadi 0,20 m. Energi total menjadi berapa kali? Kecepatan maksimum menjadi berapa kali?',
    'Naikkan massa dari 0,5 menjadi 2,0 kg dengan amplitudo tetap. Apa yang terjadi pada energi total, pada kecepatan maksimum, dan pada periode?',
    'Hentikan simulasi (Jeda) di tengah getaran dan baca x, v, Ep, dan Ek. Apakah Ep + Ek sama dengan ½kA²?',
    'Di posisi mana percepatan bernilai nol, dan di posisi mana nilainya terbesar? Apa hubungannya dengan arah gaya pegas?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/damped'),
  sliders: [
    { id: 'mass', label: 'Massa balok', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 },
    { id: 'k', label: 'Konstanta pegas (k)', kind: 'range', unit: 'N/m', min: 5, max: 50, step: 5, default: 20 },
    { id: 'b', label: 'Koefisien redaman (b)', kind: 'range', unit: 'N·s/m', min: 0, max: 12, step: 0.5, default: 1 },
  ],
  lesson: [
    {
      heading: 'Redaman',
      body: [
        'Getaran sungguhan lama-lama berhenti, karena ada gesekan atau hambatan (misalnya hambatan udara atau oli pada peredam kejut) yang mengambil energi getaran dan mengubahnya menjadi panas. Model sederhananya: gaya redaman sebanding dengan kecepatan dan berlawanan arah dengannya, F = −b v, dengan koefisien redaman b (satuan N·s/m).',
        'Persamaan geraknya (hukum Newton dengan gaya pegas dan gaya redaman), dengan balok dilepas diam dari x₀ = 0,10 m:',
      ],
      formulas: ['m x″ + b x′ + k x = 0'],
    },
    {
      heading: 'Tiga jenis gerak',
      body: [
        'Apa yang terjadi bergantung pada perbandingan b dengan nilai kritis bₖ = 2√(m k). Pakai laju peluruhan γ = b / (2m) dan frekuensi sudut tanpa redaman ω₀ = √(k / m):',
      ],
      steps: [
        { text: 'b < bₖ (kurang teredam): balok berosilasi, amplitudonya menyusut seperti e^(−γt), dan frekuensi sudutnya turun menjadi ω<sub>d</sub> = √(ω₀² − γ²) (hanya sedikit bila redamannya kecil, makin jauh bila b mendekati bₖ).', formula: 'x = x₀ e<sup>−γt</sup> (cos ω<sub>d</sub>t + (γ / ω<sub>d</sub>) sin ω<sub>d</sub>t)' },
        { text: 'b = bₖ (teredam kritis): tidak berosilasi dan kembali ke titik seimbang paling cepat.', formula: 'x = x₀ e<sup>−γt</sup> (1 + γ t)' },
        { text: 'b > bₖ (lewat teredam): tidak berosilasi dan kembali lebih lambat dari kasus kritis. Dengan β = √(γ² − ω₀²):', formula: 'x = x₀ e<sup>−γt</sup> (cosh βt + (γ / β) sinh βt)' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil m = 0,5 kg dan k = 20 N/m, sehingga ω₀ = √40 = 6,325 rad/s dan bₖ = 2√(0,5 × 20) = 6,325 N·s/m.'],
      steps: [
        { text: 'b = 1 N·s/m < bₖ, kurang teredam. Laju peluruhan dan frekuensi sudut getaran:', formula: 'γ = 1 / (2 × 0,5) = 1,00 s⁻¹,  ω<sub>d</sub> = √(40 − 1) = 6,245 rad/s' },
        { text: 'Amplitudo menyusut menjadi 1/e ≈ 37% setelah waktu τ = 1/γ = 2m/b = 1,0 s. Energi sebanding dengan kuadrat amplitudo, jadi kira-kira tinggal e⁻² ≈ 14% pada saat itu.' },
        { text: 'b = 8 N·s/m > bₖ, lewat teredam:', formula: 'γ = 8,00 s⁻¹,  β = √(64 − 40) = 4,90 s⁻¹' },
        { text: 'Contoh kritis tepat: m = 1 kg, k = 25 N/m, b = 10 N·s/m memberi', formula: 'γ = ω₀ = 5 s⁻¹ dan b = 2√(1 × 25) = 10 N·s/m' },
      ],
    },
    {
      heading: 'Mengapa redaman kritis istimewa?',
      body: [
        'Redaman terlalu kecil membuat balok berayun lama sebelum tenang; redaman terlalu besar membuatnya merayap lambat. Redaman kritis adalah nilai yang membuat sistem kembali ke titik seimbang paling cepat tanpa melewatinya, sehingga menjadi acuan perancangan peredam, misalnya pintu yang menutup perlahan atau jarum alat ukur; peredam kejut kendaraan biasanya dirancang mendekati nilai ini.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Garis putus-putus ungu (hanya pada kasus kurang teredam) adalah kurva e^(−γt) yang melewati setiap titik balik getaran; pada redaman yang cukup besar, kurva biru boleh sedikit melewatinya di antara dua titik balik. Lamanya simulasi menyesuaikan pengaturan sampai gerak jauh mengecil (paling lama 12 getaran), dan waktu pada layar diperlambat atau dipercepat supaya selesai dalam sekitar 12 detik (ditulis di bawah gambar); semua angka dalam detik simulasi. Kolom "Energi tersisa" membandingkan energi sekarang dengan energi awal ½kx₀². Gaya redaman dianggap sebanding dengan kecepatan; redaman nyata bisa berbeda.',
      ],
    },
  ],
  tryThis: [
    'Atur b = 0. Apa yang terjadi pada amplitudo dan energi? Bandingkan dengan tingkat Menengah.',
    'Naikkan b perlahan dari 0 sampai 12 sambil memperhatikan kolom "Jenis gerak". Pada b berapa jenisnya berubah menjadi tidak berosilasi? Cocokkah dengan bₖ = 2√(m k)? (Mendekati bₖ, simpangan di sisi seberang sudah terlalu kecil untuk terlihat pada gambar.)',
    'Pakai m = 1,0 kg dan k = 25 N/m, lalu b = 10 N·s/m. Jenis gerak apa yang muncul dan mengapa tepat di batas?',
    'Pada b = 1 N·s/m, berapa lama sampai amplitudo menjadi sekitar 37%? Bandingkan dengan τ = 2m/b.',
    'Bandingkan b = 6,5 dan b = 12 pada massa dan pegas awal. Mana yang kembali ke titik seimbang lebih cepat, dan mengapa?',
  ],
};

const manifest: ModuleManifest = {
  id: 'vibration',
  title: 'Getaran dan Gerak Harmonik',
  summary: 'Lepaskan balok pada pegas dan lihat periodenya, pertukaran energinya, dan bagaimana redaman membuat getaran mereda.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
