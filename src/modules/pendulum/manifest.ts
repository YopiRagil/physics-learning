import type { LevelConfig, ModuleManifest } from '@/core/types';

// Pendulum module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked the physics and the wording. Ideal pendulum (point mass on a massless, unstretchable string, no friction or air
// resistance) released from rest; the last level is a damped block on a spring pushed by a sinusoidal force.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/small'),
  sliders: [
    { id: 'length', label: 'Panjang tali (L)', kind: 'range', unit: 'm', min: 0.2, max: 2, step: 0.1, default: 1 },
    { id: 'angle', label: 'Sudut awal (θ₀)', kind: 'range', unit: '°', min: 2, max: 15, step: 1, default: 10 },
    { id: 'mass', label: 'Massa beban', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 },
    {
      id: 'body',
      label: 'Benda langit',
      kind: 'choice',
      options: [
        { value: 'bumi', label: 'Bumi' },
        { value: 'bulan', label: 'Bulan' },
        { value: 'mars', label: 'Mars' },
        { value: 'jupiter', label: 'Jupiter' },
      ],
      default: 'bumi',
    },
  ],
  lesson: [
    {
      heading: 'Bandul dan periodenya',
      body: [
        'Bandul sederhana adalah beban kecil yang digantung pada tali ringan. Ditarik ke samping lalu dilepas, beban berayun bolak-balik melewati titik terendahnya. Satu ayunan penuh adalah satu kali pergi dan kembali ke keadaan semula. Waktu untuk satu ayunan penuh disebut periode (T, satuan detik), dan banyaknya ayunan tiap detik disebut frekuensi (f, satuan hertz, Hz).',
        'Keduanya saling berkebalikan, jadi periode 2 s berarti frekuensi 0,5 Hz. Sudut awal (θ₀) adalah sudut simpangan terjauh, diukur dari garis tegak lurus ke bawah.',
      ],
      formulas: ['f = 1 / T'],
    },
    {
      heading: 'Rumus periode bandul',
      body: [
        'Untuk simpangan kecil, periode bandul hanya bergantung pada dua hal: panjang tali dan percepatan gravitasi di tempat bandul digantung. Tali yang lebih panjang membuat ayunan lebih lambat. Gravitasi yang lebih kuat menarik beban kembali lebih cepat sehingga ayunan lebih cepat.',
      ],
      formulas: ['T = 2π √(L / g)'],
      steps: [
        { text: 'Contoh di Bumi: L = 1,0 m, dan g = 9,799 m/s² (hasil hitungan simulasi ini).', formula: 'T = 2π √(1,0 / 9,799) = 2,007 s,  f = 1 / 2,007 = 0,498 Hz' },
        { text: 'Panjang tali 0,5 m dan 2,0 m (empat kali lebih panjang) di Bumi:', formula: 'T = 1,419 s  →  T = 2,839 s' },
        { text: 'Panjang menjadi 4 kali lipat, tetapi periode hanya 2 kali lipat. Periode sebanding dengan akar panjang tali, bukan dengan panjangnya.' },
      ],
    },
    {
      heading: 'Massa beban tidak mengubah periode',
      body: [
        'Rumus periode tidak memuat massa. Beban yang lebih berat memang ditarik gravitasi lebih kuat, tetapi beban itu juga lebih sulit digerakkan (lebih besar kelembamannya). Kedua pengaruh ini tepat saling meniadakan, sama seperti benda berat dan ringan yang jatuh bersamaan.',
        'Ubah massa dari 0,1 sampai 2,0 kg: ukuran beban pada gambar berubah, tetapi periode tetap. Ukuran beban pada gambar hanya tanda massa dan tidak berskala.',
      ],
    },
    {
      heading: 'Mengapa hanya untuk sudut kecil',
      body: [
        'Rumus T = 2π√(L/g) adalah pendekatan yang baik untuk sudut awal kecil. Tingkat ini memakai rumus sudut kecil, jadi periode di layar tidak berubah ketika sudut awal diubah. Pada 15° periode sebenarnya 2,016 s, bukan 2,007 s (selisih 0,4%); tingkat Menengah menunjukkan selisih itu.',
        'Jangan menyimpulkan bahwa periode bandul tidak pernah bergantung pada sudut awal. Pada sudut besar periodenya lebih panjang: pada 90° sekitar 18% lebih panjang. Hal ini dibahas di tingkat Menengah.',
      ],
    },
    {
      heading: 'Bandul di benda langit lain',
      body: [
        'Percepatan gravitasi di permukaan benda langit dihitung dari massa dan jari-jarinya, g = GM/R². Nilai g Bumi yang dipakai di sini (9,799 m/s²) sedikit di bawah nilai standar 9,80665 m/s² karena nilai ini dihitung dari GM/R² dengan jari-jari khatulistiwa tanpa efek rotasi, sedangkan g terukur bervariasi sekitar 9,78 sampai 9,83 m/s² menurut tempat; pada tingkat Menengah dan Lanjut dipakai nilai standar.',
        'Di Bulan g jauh lebih kecil sehingga bandul berayun lebih lambat, bukan lebih cepat. Di Jupiter g lebih besar sehingga bandul berayun lebih cepat.',
      ],
      steps: [
        { text: 'Untuk tali L = 1,0 m, nilai g dan periodenya:', formula: 'Bumi 9,799 m/s²: 2,007 s;  Bulan 1,623 m/s²: 4,932 s;  Mars 3,715 m/s²: 3,260 s;  Jupiter 24,785 m/s²: 1,262 s' },
        { text: 'Perbandingan periode Bulan dengan Bumi sama dengan akar perbandingan g-nya:', formula: 'T<sub>Bulan</sub> / T<sub>Bumi</sub> = √(9,799 / 1,623) = 2,46' },
      ],
    },
    {
      heading: 'Grafik sudut terhadap waktu',
      body: [
        'Sudut bandul terhadap waktu membentuk gelombang kosinus, karena bandul dilepas dari simpangan terjauh. Jarak mendatar satu gelombang penuh pada grafik adalah periode, ditandai batang putih. Grafik ini bukan lintasan bandul: bandul hanya berayun, dan grafik menggambar sudutnya dari waktu ke waktu.',
      ],
      formulas: ['θ = θ₀ · cos(ω t),  ω = √(g / L) = 2π / T'],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Panjang tali dan ukuran beban pada gambar tidak berskala: baca panjang dan massa dari angka di bawah gambar. Garis putus-putus pada bandul menandai simpangan terjauh. Garis putus-putus pada grafik adalah seluruh gerak (empat ayunan) dan garis penuh adalah yang sudah terjadi.',
        'Agar mudah diikuti, waktu pada layar berjalan lebih lambat atau lebih cepat daripada waktu sebenarnya (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Bandul dianggap ideal: beban dianggap satu titik, tali tidak bermassa dan tidak melar, tanpa gesekan dan hambatan udara.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Berapa periode dan frekuensinya? Cocokkah dengan T = 2π√(L/g)?',
    'Ubah massa dari 0,1 sampai 2,0 kg. Apa yang berubah pada gambar, dan apa yang tidak berubah pada periode?',
    'Ubah panjang tali dari 0,5 m menjadi 2,0 m di Bumi. Periode menjadi berapa kali? Mengapa bukan empat kali?',
    'Pilih Bulan dengan panjang tali 1,0 m. Apakah bandul berayun lebih cepat atau lebih lambat daripada di Bumi, dan berapa kali?',
    'Ubah sudut awal dari 2° sampai 15°. Apa yang terjadi pada periode di layar? Apakah itu berarti sudut tidak pernah memengaruhi periode? (Lihat tingkat Menengah.)',
    'Cari panjang tali dengan periode sekitar 2 detik di Bumi. Jawabannya sekitar 0,993 m, jadi ada di antara posisi penggeser 0,9 dan 1,0 m.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/large'),
  sliders: [
    { id: 'length', label: 'Panjang batang (L)', kind: 'range', unit: 'm', min: 0.2, max: 2, step: 0.1, default: 1 },
    { id: 'angle', label: 'Sudut awal (θ₀)', kind: 'range', unit: '°', min: 10, max: 170, step: 5, default: 90 },
  ],
  lesson: [
    {
      heading: 'Bagaimana kalau sudutnya besar?',
      body: [
        'Pada tingkat Dasar, periode bandul T₀ = 2π√(L/g) tidak bergantung pada sudut awal. Itu hanya benar untuk sudut kecil. Di sini sudut awal boleh sampai 170°. Di atas 90° tali akan kendur, jadi beban dipasang pada batang ringan yang kaku. Dua bandul dilepas bersamaan: bandul biru bergerak sebagaimana bandul sebenarnya, bandul oranye mengikuti rumus sudut kecil. Panjang batang sama dan g = 9,81 m/s² (nilai standar 9,80665 m/s²).',
      ],
    },
    {
      heading: 'Gaya pemulih sebenarnya',
      body: [
        'Yang menarik beban kembali ke bawah adalah komponen gaya berat sepanjang lintasan, yaitu mg sin θ. Menurut hukum Newton, mL θ″ = −mg sin θ, dan massa m hilang dari persamaan, jadi massa tetap tidak berpengaruh pada periode.',
        'Rumus sudut kecil memakai sin θ ≈ θ (θ dalam radian). Hampir benar untuk sudut kecil, tetapi makin salah pada sudut besar: gaya pemulih sebenarnya lebih lemah daripada yang diandaikan rumus sudut kecil, sehingga ayunan lebih lambat.',
      ],
      formulas: ['θ″ = −(g / L) · sin θ', 'sin θ ≈ θ  (hanya untuk θ kecil)'],
      steps: [
        { text: 'Perbandingan sin θ dengan θ (θ dalam radian) pada beberapa sudut:', formula: '15°: 0,989;  30°: 0,955;  60°: 0,827;  90°: 0,637;  120°: 0,413;  150°: 0,191;  170°: 0,059' },
        { text: 'Pada 90°, gaya pemulih sebenarnya hanya sekitar 64% dari yang diandaikan rumus sudut kecil, dan pada 170° hanya sekitar 6%.' },
      ],
    },
    {
      heading: 'Periode sebenarnya',
      body: [
        'Periode bandul sebenarnya dapat dihitung secara eksak. Hasilnya memakai fungsi K, yaitu integral eliptik lengkap jenis pertama, yang nilainya dihitung oleh program. Penurunannya tidak dibahas di sini; yang penting adalah hasilnya dan perbandingannya dengan rumus sudut kecil.',
        'Bila θ₀ mendekati nol, K mendekati π/2 sehingga hasil eksak menjadi T₀. Makin besar θ₀, makin besar K dan makin panjang periodenya. Mendekati 180° (bandul hampir tegak di atas) periodenya tumbuh tanpa batas.',
      ],
      formulas: ['T = 4 √(L / g) · K(k),  k = sin(θ₀ / 2)', 'T ≈ T<sub>0</sub> (1 + θ₀² / 16)  (hanya perkiraan kasar, θ₀ dalam radian)'],
      steps: [
        { text: 'Untuk L = 1,0 m dan g = 9,80665 m/s², periode sudut kecil T₀ = 2,006 s. Periode sebenarnya pada beberapa sudut awal:', formula: '10°: 2,010 s (+0,19%);  30°: 2,041 s (+1,74%);  60°: 2,153 s (+7,3%);  90°: 2,368 s (+18,0%)' },
        { text: 'Lebih lanjut:', formula: '120°: 2,755 s (+37,3%);  150°: 3,536 s (+76,2%);  170°: 4,894 s (+143,9%, rasio T / T₀ = 2,44)' },
        { text: 'Perkiraan kasar T ≈ T₀(1 + θ₀²/16) cukup baik untuk sudut sedang: pada 30° memberi +1,71% (eksak +1,74%). Pada 90° memberi +15,4%, sudah meleset dari +18,0%.' },
      ],
    },
    {
      heading: 'Dua bandul berdampingan',
      body: [
        'Karena periode sebenarnya lebih panjang, bandul oranye (sudut kecil) selalu mendahului bandul biru. Dalam satu periode sebenarnya, bandul oranye sudah menyelesaikan T/T₀ ayunan, yaitu lebih dari satu. Kelebihan itu disebut beda fase dan dihitung sebagai (T/T₀ − 1) × 360°.',
      ],
      steps: [
        { text: 'Pada θ₀ = 90° dan L = 1,0 m, T/T₀ = 1,180:', formula: 'beda fase = 0,180 × 360° = 64,9° tiap periode sebenarnya' },
        { text: 'Simulasi berjalan tiga periode sebenarnya (7,105 s). Bandul oranye sudah menyelesaikan 3,54 ayunan, jadi mendahului sekitar 195°: hampir berlawanan arah dengan bandul biru.' },
      ],
    },
    {
      heading: 'Amplitudo dan periode: apa yang benar',
      body: [
        'Tiga hal perlu dibedakan. Massa beban tidak mengubah periode pada sudut berapa pun. Sudut awal tidak mengubah periode hanya untuk sudut kecil. Panjang tali dan g selalu mengubah periode, tetapi perbandingan T/T₀ hanya bergantung pada sudut awal, bukan pada panjang tali: ubah L dan lihat bahwa T/T₀ tidak berubah.',
        'Pada θ₀ = 90° dan L = 2,0 m misalnya, T₀ = 2,837 s dan T = 3,349 s, perbandingannya tetap 1,180.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Kurva kecil di bawah menunjukkan T/T₀ untuk setiap sudut awal dari 10° sampai 170°; titik dan garis putus-putus menandai sudut yang kamu pilih. Kurva itu tidak bergantung pada panjang tali.',
        'Panjang tali pada gambar tidak berskala: baca panjang dari angka di bawah gambar. Waktu pada layar berjalan lebih lambat atau lebih cepat daripada waktu sebenarnya (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Pada sudut besar bandul bergerak sangat lambat di dekat puncak lintasan, itu bagian dari gerak yang sebenarnya. Bandul dianggap ideal: tanpa gesekan dan hambatan udara.',
      ],
    },
  ],
  tryThis: [
    'Atur sudut awal 10° lalu tekan Mulai. Bisakah kamu melihat perbedaan kedua bandul? Berapa perbandingan T / T₀?',
    'Atur sudut awal 90°. Bandul mana yang lebih dulu menyelesaikan ayunan, dan berapa persen periode sebenarnya lebih panjang?',
    'Naikkan sudut awal ke 120°, 150°, lalu 170°. Bagaimana perbandingan T / T₀ berubah, dan bagaimana gerak bandul biru di dekat puncak lintasan?',
    'Ubah panjang tali dari 1,0 m menjadi 2,0 m pada 90°. Periode berubah, tetapi apakah perbandingan T / T₀ ikut berubah?',
    'Pada sudut awal berapa periode sebenarnya sekitar 5% lebih panjang daripada rumus sudut kecil? (Sekitar 50°.) Cocokkah dengan kurva?',
    'Cari dengan kurva: sudut awal berapa yang membuat T / T₀ kira-kira 1,5? Periksa dengan angka di layar (jawabannya ada di antara 130° dan 135°).',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/resonance'),
  sliders: [
    { id: 'mass', label: 'Massa balok', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 },
    { id: 'k', label: 'Konstanta pegas (k)', kind: 'range', unit: 'N/m', min: 5, max: 50, step: 5, default: 20 },
    { id: 'zeta', label: 'Rasio redaman (ζ)', kind: 'range', unit: '', min: 0.02, max: 0.6, step: 0.02, default: 0.1 },
    { id: 'ratio', label: 'Frekuensi pendorong / alami (ω / ω₀)', kind: 'range', unit: '', min: 0.2, max: 2, step: 0.05, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Getaran paksa',
      body: [
        'Getaran yang dibahas di tingkat sebelumnya dibiarkan bergetar sendiri. Di sini balok pada pegas, dengan redaman, didorong terus-menerus oleh gaya yang berubah secara sinus: F = F₀ cos(ωt), dengan F₀ = 1 N dan ω frekuensi sudut pendorong (rad/s). Contoh sehari-hari: mendorong ayunan secara berulang. Balok mulai dari diam di titik seimbang.',
        'Persamaan geraknya (hukum Newton dengan gaya pegas, gaya redaman, dan gaya pendorong) dan bentuk yang dibagi dengan massa:',
      ],
      formulas: ['m x″ + b x′ + k x = F₀ cos(ωt)', 'x″ + 2γ x′ + ω₀² x = (F₀ / m) cos(ωt)'],
      steps: [
        { text: 'Frekuensi sudut alami (frekuensi getaran bila tidak didorong dan tidak teredam), laju peluruhan, dan rasio redaman:', formula: 'ω₀ = √(k / m),  γ = b / (2m),  ζ = γ / ω₀ = b / (2√(m k))' },
        { text: 'Rasio ζ membandingkan redaman dengan redaman kritis bₖ = 2√(m k) (lihat tingkat Lanjut modul Getaran). Simulasi ini hanya memakai ζ di bawah 1, yaitu balok yang masih berosilasi bila dibiarkan.' },
      ],
    },
    {
      heading: 'Transien dan keadaan tunak',
      body: [
        'Gerak balok adalah jumlah dua bagian. Bagian pertama adalah getaran tunak: balok bergetar pada frekuensi pendorong, bukan frekuensi alaminya, dengan amplitudo A yang tetap. Bagian kedua adalah transien: getaran alami yang tersisa dari keadaan awal dan meluruh seperti e^(−γt).',
        'Keadaan tunak tidak langsung tercapai. Pada awal gerak, kedua bagian itu bergabung dan simpangan bisa melebihi A, pada redaman kecil hampir sampai dua kali A. Garis putus-putus ungu pada grafik menandai ±A. Makin kecil redamannya, makin lama transien bertahan. Tepat di ω₀ amplitudo justru tumbuh perlahan menuju A.',
      ],
      formulas: ['x(t) = A cos(ωt − δ) + e<sup>−γt</sup> (C<sub>1</sub> cos ω<sub>d</sub>t + C<sub>2</sub> sin ω<sub>d</sub>t),  ω<sub>d</sub> = √(ω₀² − γ²)'],
      steps: [
        { text: 'Transien tinggal kurang dari 1% setelah t = 5/γ. Contoh m = 0,5 kg, k = 20 N/m (ω₀ = 6,325 rad/s) dengan ζ = 0,1:', formula: 'γ = 0,632 s⁻¹,  5/γ = 7,9 s' },
        { text: 'Dengan ζ = 0,02 (redaman 5 kali lebih kecil):', formula: 'γ = 0,126 s⁻¹,  5/γ = 39,5 s' },
        { text: 'Pada redaman sekecil itu simulasi berhenti sebelum transien benar-benar habis (paling lama 30 periode pendorong; pada ζ = 0,02 ini terjadi bila ω/ω₀ di atas sekitar 0,75), dan layar menyebutkannya. Konstanta C₁ dan C₂ ditentukan oleh syarat awal: dari diam di titik seimbang.' },
      ],
    },
    {
      heading: 'Amplitudo tunak dan beda fase',
      body: [
        'Memasukkan x = A cos(ωt − δ) ke persamaan gerak dan menyamakan suku cosinus dan sinus memberikan amplitudo dan beda fase keadaan tunak:',
      ],
      formulas: [
        'A = (F₀ / m) / √((ω₀² − ω²)² + (2γω)²)',
        'tan δ = 2γω / (ω₀² − ω²),  δ antara 0° dan 180°',
      ],
      steps: [
        { text: 'Contoh m = 0,5 kg, k = 20 N/m, ζ = 0,1 (b = 0,632 N·s/m). Simpangan statis F₀/k = 0,0500 m, yaitu simpangan bila gaya 1 N diberikan pelan-pelan. Hasil tiap ω/ω₀ (A, perbandingan dengan F₀/k, dan beda fase):', formula: '0,2: 0,0520 m, 1,04, 2,4°;  0,5: 0,0661 m, 1,32, 7,6°;  0,9: 0,1910 m, 3,82, 43,5°' },
        { text: 'Lanjutan:', formula: '1,0: 0,2500 m, 5,00, 90,0°;  1,1: 0,1644 m, 3,29, 133,7°;  1,5: 0,0389 m, 0,78, 166,5°;  2,0: 0,0165 m, 0,33, 172,4°' },
        { text: 'Pada frekuensi pendorong yang sangat rendah, A mendekati F₀/k: balok mengikuti gaya seolah-olah pelan-pelan. Pada frekuensi tinggi, balok tidak sempat mengikuti dan A kecil.' },
      ],
    },
    {
      heading: 'Beda fase: dari 0° ke 180°',
      body: [
        'Beda fase δ menyatakan seberapa jauh simpangan tertinggal dari gaya (panah hijau). Beda fase tidak tetap: pada frekuensi rendah δ mendekati 0° (simpangan hampir searah dengan gaya), tepat 90° ketika ω = ω₀ (untuk redaman berapa pun), lalu mendekati 180° pada frekuensi tinggi (simpangan hampir berlawanan arah dengan gaya).',
        'Pada ω = ω₀ dan δ = 90°, kecepatan balok selalu searah dengan gaya sehingga gaya terus memberi energi. Itulah mengapa amplitudo bisa besar di sekitar frekuensi ini: amplitudo kecepatan dan daya yang diserap tepat maksimum di ω₀, sedangkan yang puncaknya sedikit di bawah ω₀ hanyalah amplitudo simpangan.',
      ],
    },
    {
      heading: 'Resonansi',
      body: [
        'Resonansi di sini berarti amplitudo simpangan tunak mencapai puncak sebagai fungsi frekuensi pendorong (sebagian buku menyebut ω = ω₀ sebagai resonansi; untuk redaman kecil keduanya hampir sama). Puncak itu tidak tepat di ω₀ untuk semua redaman: letaknya di ω_r yang sedikit di bawah ω₀, dan selisihnya makin besar bila redaman makin besar. Puncak ada hanya bila 2γ² < ω₀², yaitu ζ < 1/√2 ≈ 0,707, dan semua pengaturan ζ pada simulasi ini memenuhinya.',
      ],
      formulas: ['ω<sub>r</sub> = √(ω₀² − 2γ²) = ω₀ √(1 − 2ζ²)', 'A<sub>maks</sub> = (F₀ / m) / (2γ √(ω₀² − γ²))'],
      steps: [
        { text: 'Dari rumus A, amplitudo terbesar terjadi ketika penyebut terkecil. Dengan u = ω², bentuk (ω₀² − u)² + 4γ²u terkecil saat turunannya nol:', formula: '−2(ω₀² − u) + 4γ² = 0  →  u = ω₀² − 2γ²' },
        { text: 'Contoh m = 0,5 kg, k = 20 N/m, ζ = 0,1: ω₀ = 6,325 rad/s, ω_r = 6,261 rad/s (ω_r/ω₀ = 0,990), puncak 0,2513 m, sedangkan pada ω = ω₀ amplitudonya 0,2500 m.' },
        { text: 'Dengan ζ = 0,6 (redaman besar) puncaknya jauh dari ω₀ dan rendah:', formula: 'ω<sub>r</sub> / ω₀ = 0,529,  puncak 0,0521 m (1,04 F₀/k),  pada ω₀: 0,0417 m (0,83 F₀/k)' },
        { text: 'Dengan ζ = 0,02 puncaknya hampir tepat di ω₀ (ω_r/ω₀ = 0,9996) dan sangat tinggi:', formula: 'A = 1,25 m pada ω₀ (25 kali F₀/k)' },
      ],
    },
    {
      heading: 'Faktor kualitas Q',
      body: [
        'Faktor kualitas Q = ω₀/(2γ) = 1/(2ζ) menyatakan seberapa tajam resonansinya. Pada ω = ω₀, amplitudo tunak sama dengan Q kali simpangan statis. Makin kecil redaman, makin besar Q: puncak makin tinggi, makin sempit, dan transien makin lama.',
      ],
      formulas: ['Q = ω₀ / (2γ) = 1 / (2ζ),  A(ω₀) = Q · F₀ / k'],
      steps: [
        { text: 'ζ = 0,1 memberi Q = 5, sehingga A(ω₀) = 5 × 0,0500 = 0,250 m, cocok dengan tabel di atas.' },
        { text: 'ζ = 0,02 memberi Q = 25, sehingga A(ω₀) = 25 × 0,0500 = 1,25 m. Untuk k = 5 N/m, simpangan statis 0,200 m dan A(ω₀) = 5,0 m. Simpangan sebesar itu hanya mungkin dalam model; pegas nyata sudah menyimpang dari hukum Hooke atau rusak.' },
      ],
    },
    {
      heading: 'Resonansi: bagus atau buruk?',
      body: [
        'Resonansi tidak selalu merusak dan tidak selalu bagus; yang menentukan adalah redaman dan tujuan kita. Pada ayunan, mendorong tepat sekali tiap ayunan (frekuensi pendorong sama dengan frekuensi alami) membuat ayunan membesar dengan dorongan kecil, dan itu memang yang diinginkan. Penala pada radio memanfaatkan prinsip yang sama pada rangkaian listrik, untuk memilih satu stasiun dari banyak sinyal.',
        'Pada bangunan dan jembatan, getaran yang membesar tidak diinginkan. Contoh yang sering disebut adalah jembatan pejalan kaki Millennium Bridge di London, yang bergoyang menyamping saat banyak orang melintas pada tahun 2000 dan diperbaiki dengan memasang peredam; mekanisme rincinya lebih rumit daripada satu balok pada satu pegas. Cara umum mengurangi masalah seperti ini adalah menjauhkan frekuensi alami dari frekuensi gangguan atau menambah redaman, sama seperti menaikkan ζ pada simulasi.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Panah hijau di atas balok menunjukkan gaya pendorong: panjangnya sebanding dengan gaya (terpanjang saat F = F₀) dan mengarah ke arah gaya. Bandingkan arah panah dengan arah gerak balok untuk melihat beda fase. Gerak balok dihitung dari rumus tertutup, bukan dari integrasi numerik.',
        'Skala simpangan balok pada gambar berubah menurut pengaturan supaya balok selalu muat di layar; batang skala di kanan gambar menunjukkan berapa meter yang diwakilinya. Grafik di tengah menunjukkan x(t) dari diam, dan kurva di bawah adalah amplitudo tunak untuk ω/ω₀ dari 0,2 sampai 2,0 dengan titik oranye di pengaturanmu serta garis putus-putus di puncaknya.',
        'Waktu pada layar diperlambat atau dipercepat supaya simulasi selesai dalam sekitar 12 detik (ditulis di bawah gambar), tetapi semua angka dalam detik simulasi. Model ini linear dan hanya berlaku untuk redaman di bawah kritis; gaya redaman dianggap sebanding dengan kecepatan.',
      ],
    },
  ],
  tryThis: [
    'Tekan Mulai dengan pengaturan awal. Perhatikan grafik: kapan geraknya menjadi teratur? Cocokkah amplitudo akhir dengan nilai A di layar?',
    'Atur ω/ω₀ = 1,0 dan ζ = 0,02. Berapa Q dan amplitudo A? Berapa lama transiennya dibandingkan dengan ζ = 0,1? (Skala gambar ikut berubah: bandingkan angka A dan batang skala, bukan besar gerakan di layar.)',
    'Atur ζ = 0,6 dan geser ω/ω₀ dari 0,2 sampai 2,0. Di mana puncak kurva resonansi? Cocokkah dengan ω_r/ω₀ = 0,529 (antara posisi penggeser 0,50 dan 0,55)?',
    'Dengan ζ = 0,1, bandingkan beda fase δ pada ω/ω₀ = 0,5, 1,0, dan 1,5. Pada nilai berapa δ tepat 90°?',
    'Pada ω/ω₀ = 1,0 dan ζ = 0,1, bandingkan A dengan Q × F₀/k. Lalu naikkan k dari 20 menjadi 50 N/m. Berapa amplitudo A yang baru (bandingkan dengan A = F₀ / (2ζk))?',
    'Dengan ζ = 0,1, bandingkan A pada ω/ω₀ = 1,0 dengan amplitudo puncak di layar. Hampir sama, tetapi puncaknya di ω_r = 0,990 ω₀, yaitu antara posisi penggeser 0,95 dan 1,00.',
  ],
};

const manifest: ModuleManifest = {
  id: 'pendulum',
  title: 'Bandul dan Resonansi',
  summary: 'Ukur periode bandul dan lihat mengapa sudut besar mengubahnya, lalu dorong balok pada pegas dan lihat resonansi.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
