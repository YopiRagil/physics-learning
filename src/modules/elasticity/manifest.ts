import { MATERIALS } from '@/core/physics/elasticity';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Elasticity module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked the physics and the wording. Only the elastic (reversible) range is modelled. Young's moduli are rounded
// textbook values that depend on the alloy; g = 9.80665 m/s². Numbers in the lessons come from core/physics/elasticity.ts.
// All levels are static scenes.
const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'mass',
  scene: () => import('./scenes/spring'),
  sliders: [
    { id: 'k', label: 'Tetapan pegas (k)', kind: 'range', unit: 'N/m', min: 100, max: 500, step: 20, default: 200 },
    { id: 'mass', label: 'Massa beban (m)', kind: 'range', unit: 'kg', min: 0.1, max: 2, step: 0.1, default: 0.5 },
  ],
  lesson: [
    {
      heading: 'Pegas dan gaya pemulih',
      body: [
        'Tarik sebuah pegas lalu lepaskan: ia kembali ke panjang semula. Sifat ini disebut elastis. Selama pegas ditarik, ia balas menarik dengan gaya yang arahnya melawan pertambahan panjang, yang disebut gaya pemulih.',
        'Di simulasi ini pegas digantung pada langit-langit, dan sebuah balok bermassa m digantung di ujung bawahnya. Pegas dianggap tidak bermassa dan balok diam (setimbang), sehingga tidak ada getaran; getaran dibahas di modul Getaran dan Gerak Harmonik.',
      ],
    },
    {
      heading: 'Hukum Hooke',
      body: [
        'Robert Hooke menemukan bahwa untuk pegas, besar gaya yang menariknya sebanding dengan pertambahan panjangnya x, yaitu selisih panjang pegas sekarang dan panjangnya tanpa beban. Tetapan pembandingnya disebut tetapan pegas k, satuannya newton per meter (N/m).',
        'Makin besar k, makin kaku pegasnya: butuh gaya lebih besar untuk menarik pegas sepanjang x yang sama. k bukan sifat bahan saja: ia bergantung pada bahan dan bentuk pegas (panjang kawat, diameter, jumlah lilitan). Dua pegas dari baja yang sama bisa punya k yang sangat berbeda.',
      ],
      formulas: ['F = k x', 'x = F / k'],
    },
    {
      heading: 'Gaya apa yang menarik pegas?',
      body: [
        'Balok diam, jadi gaya ke atas dari pegas sama besar dengan gaya berat balok ke bawah. Gaya berat adalah massa kali percepatan gravitasi; simulasi memakai g = 9,80665 m/s² (nilai standar).',
      ],
      formulas: ['F = m g', 'k x = m g'],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: k = 200 N/m dan m = 0,5 kg.'],
      steps: [
        { text: 'Hitung gaya berat balok:', formula: 'F = m g = 0,5 × 9,80665 = 4,90 N' },
        { text: 'Hitung pertambahan panjang pegas:', formula: 'x = F / k = 4,90 / 200 = 0,0245 m (sekitar 2,5 cm)' },
        { text: 'Ganti massa menjadi 1,0 kg dengan k tetap 200 N/m: gaya berat 9,81 N dan x = 0,0490 m. Massa dua kali membuat gaya dua kali dan pertambahan panjang dua kali; itulah arti "sebanding".' },
        { text: 'Sekarang k = 100 N/m dan m = 1,0 kg: x = 0,0981 m. Pegas yang lebih lunak (k lebih kecil) memanjang lebih banyak untuk beban yang sama. Pada k = 500 N/m dan m = 1,0 kg, x hanya 0,0196 m.' },
        { text: 'Layar menunjukkan angka yang sama dengan hitungan ini (dibulatkan tiga angka penting).' },
      ],
    },
    {
      heading: 'Grafik F terhadap x',
      body: [
        'Grafik di kanan menggambar F terhadap x, dengan sumbu tetap (F sampai 20 N dan x sampai 0,2 m) agar semua pengaturan bisa dibandingkan. Hukum Hooke membuat grafiknya garis lurus melalui titik asal. Kemiringan garis adalah F / x = k: pegas lebih kaku berarti garis lebih curam. Titik oranye menandai keadaan sekarang.',
        'Gambar pegas memakai skala tetap untuk pertambahan panjang x (0,1 m digambar sepanjang 70 satuan gambar, ditulis di layar), sama untuk semua pengaturan, jadi perbedaan x benar-benar terlihat. Panjang pegas tanpa beban tidak berskala. Pada k = 500 N/m dan m = 0,1 kg, x hanya sekitar 0,002 m sehingga gambarnya nyaris tidak bergeser.',
      ],
    },
    {
      heading: 'Energi yang tersimpan dalam pegas',
      body: [
        'Untuk menarik pegas, gaya harus bekerja, dan kerjanya tersimpan sebagai energi potensial pegas. Gaya tidak tetap: ia naik dari nol sampai kx. Kerjanya adalah luas segitiga di bawah garis pada grafik F terhadap x, yaitu setengah alas kali tinggi (alas x, tinggi kx).',
        'Jadi energi bukan F × x (itu luas persegi panjang, dua kali lebih besar), dan bukan sebanding x. Untuk pegas yang sama (k tetap), energi sebanding x²: x dua kali membuat energi empat kali.',
      ],
      formulas: ['U = ½ F x = ½ k x²'],
    },
    {
      heading: 'Contoh energi',
      steps: [
        { text: 'Pengaturan awal (k = 200 N/m, x = 0,0245 m):', formula: 'U = ½ × 200 × 0,0245² = 0,0601 J' },
        { text: 'Dengan m = 1,0 kg dan k tetap 200 N/m, x menjadi dua kali (0,0490 m), dan energinya 0,240 J: empat kali 0,0601 J, bukan dua kali.' },
        { text: 'Pada k = 100 N/m dan m = 2,0 kg, pertambahan panjangnya x = 0,196 m dan U = 1,92 J, nilai terbesar di simulasi ini.' },
      ],
    },
    {
      heading: 'Batas berlakunya hukum Hooke',
      body: [
        'Hukum Hooke tidak berlaku untuk semua beban. Hanya sampai batas elastis: di bawahnya pegas kembali ke panjang semula. Jika ditarik melewati batas itu, pegas berubah bentuk tetap dan tidak kembali lagi, dan gaya tidak lagi sebanding dengan x. Letak batasnya bergantung pada pegas, bahan, dan perlakuannya. Simulasi ini hanya memodelkan rentang elastis dan memilih beban yang cukup ringan untuk pegas biasa; jangan menyimpulkan bahwa pegas apa pun tahan beban sebesar itu.',
      ],
    },
  ],
  tryThis: [
    'Pada k = 200 N/m, geser massa dari 0,5 kg ke 1,0 kg. Berapa kali x berubah? Berapa kali energi U berubah? Mengapa keduanya tidak sama?',
    'Tetapkan m = 1,0 kg dan geser k dari 100 ke 500 N/m. Amati garis di grafik dan gambar pegasnya. Mana yang lebih kaku, dan bagaimana kamu tahu dari grafik?',
    'Cari dua pengaturan (k dan m) yang memberi x yang hampir sama tetapi gaya berat F berbeda jauh. Apa hubungan k dan F pada keduanya?',
    'Pada k = 500 N/m dan m = 0,1 kg, apakah pegas memanjang? Mengapa gambarnya hampir tidak berubah padahal x tidak nol?',
    'Bandingkan U dengan F × x pada pengaturan awal. Berapa perbandingannya, dan apa artinya pada grafik?',
  ],
};

const materialChoice: LevelConfig['sliders'][number] = {
  id: 'material',
  label: 'Bahan kawat',
  kind: 'choice',
  options: MATERIALS.map((m) => ({ value: m.id, label: `${m.name} (E = ${m.youngModulus / 1e9} GPa)` })),
  default: 'steel',
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'force',
  scene: () => import('./scenes/wire'),
  sliders: [
    materialChoice,
    { id: 'length', label: 'Panjang kawat (L)', kind: 'range', unit: 'm', min: 0.5, max: 4, step: 0.5, default: 2 },
    { id: 'diameter', label: 'Diameter kawat (d)', kind: 'range', unit: 'mm', min: 1, max: 3, step: 0.5, default: 1 },
    { id: 'force', label: 'Gaya tarik (F)', kind: 'range', unit: 'N', min: 5, max: 60, step: 5, default: 20 },
  ],
  lesson: [
    {
      heading: 'Dari pegas ke bahan',
      body: [
        'Pada tingkat Dasar, tetapan pegas k menghubungkan gaya dan pertambahan panjang. Tetapi k bergantung pada bentuk benda: kawat baja yang dua kali lebih panjang punya k yang berbeda. Untuk membandingkan bahan, bukan bentuk, fisikawan memakai dua besaran baru: tegangan dan regangan.',
        'Di sini kawat bulat dijepit di atas dan ditarik gaya F di bawah. Kawat dianggap lurus dan seragam, dan tarikannya searah panjang kawat.',
      ],
    },
    {
      heading: 'Tegangan',
      body: [
        'Tegangan σ adalah gaya per luas penampang: seberapa besar gaya yang ditanggung tiap satuan luas. Satuannya pascal (Pa), 1 Pa = 1 N/m². Karena penampang kawat sangat kecil, tegangan di sini memakai megapascal (MPa), 1 MPa = 1.000.000 Pa.',
        'Tegangan bukan sama dengan gaya. Gaya yang sama pada kawat tipis memberi tegangan jauh lebih besar daripada pada kawat tebal. Luas penampang kawat bulat berdiameter d dihitung dari lingkaran:',
      ],
      formulas: ['σ = F / A', 'A = π d² / 4'],
    },
    {
      heading: 'Regangan dan modulus Young',
      body: [
        'Regangan ε adalah pertambahan panjang relatif terhadap panjang awal: ΔL dibagi L. Regangan tidak punya satuan (rasio dua panjang). Karena nilainya sangat kecil, layar menuliskannya dalam notasi ilmiah.',
        'Untuk tegangan kecil (rentang elastis), tegangan sebanding dengan regangan. Tetapan pembandingnya adalah modulus Young E, satuan pascal, yang di layar ditulis dalam gigapascal (GPa), 1 GPa = 10⁹ Pa. E adalah sifat bahan: ia tidak bergantung pada panjang atau tebal kawat.',
        'Angka E di simulasi adalah nilai buku teks yang dibulatkan (baja 200, tembaga 120, kuningan 100, aluminium 70 GPa); bahan nyata sedikit berbeda menurut paduan dan perlakuannya.',
      ],
      formulas: ['ε = ΔL / L', 'σ = E ε', 'E = σ / ε'],
    },
    {
      heading: 'Pertambahan panjang kawat',
      body: ['Gabungkan σ = E ε dengan definisi σ dan ε:'],
      steps: [
        { text: 'Tulis σ = F / A dan ε = ΔL / L, lalu masukkan ke σ = E ε:', formula: 'F / A = E ΔL / L' },
        { text: 'Selesaikan untuk ΔL:', formula: 'ΔL = F L / (A E)' },
        { text: 'Bandingkan dengan hukum Hooke F = k ΔL. Kawat bertingkah seperti pegas dengan tetapan:', formula: 'k<sub>kawat</sub> = E A / L' },
        { text: 'Jadi k bergantung pada bahan (E) dan bentuk (A dan L), sedangkan E hanya pada bahan. Kawat dua kali lebih panjang punya E yang sama, tetapi k setengahnya dan ΔL dua kali.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal: baja (E = 200 GPa), L = 2,0 m, d = 1,0 mm, F = 20 N.'],
      steps: [
        { text: 'Luas penampang:', formula: 'A = π (1,0 × 10⁻³)² / 4 = 7,85 × 10⁻⁷ m² = 0,785 mm²' },
        { text: 'Tegangan:', formula: 'σ = F / A = 20 / (7,85 × 10⁻⁷) = 2,55 × 10⁷ Pa = 25,5 MPa' },
        { text: 'Regangan dari σ = E ε:', formula: 'ε = σ / E = 2,55 × 10⁷ / (2 × 10¹¹) = 1,27 × 10⁻⁴' },
        { text: 'Pertambahan panjang:', formula: 'ΔL = ε L = 1,273 × 10⁻⁴ × 2,0 = 2,55 × 10⁻⁴ m = 0,255 mm (layar memilih satuan otomatis, jadi menulis 255 μm)' },
        { text: 'Tetapan pegas kawat:', formula: 'k<sub>kawat</sub> = E A / L = 2 × 10¹¹ × 7,85 × 10⁻⁷ / 2,0 = 78,5 kN/m' },
        { text: 'Kawat baja sepanjang 2 m ini jauh lebih kaku daripada pegas pada tingkat Dasar (200 N/m), walau pegas biasa pun sering dibuat dari baja. Itulah bedanya bentuk pegas (lilitan) dengan kawat lurus.' },
      ],
    },
    {
      heading: 'Apa yang terjadi bila L, d, atau bahan diubah?',
      steps: [
        { text: 'L menjadi 4,0 m (bahan, d, dan F tetap): ΔL = 0,509 mm, dua kali lipat. Regangan ε dan modulus E tidak berubah: regangan adalah perbandingan, dan E milik bahan. Kawat yang lebih panjang hanya memanjang lebih banyak secara total.' },
        { text: 'd menjadi 2,0 mm (L = 2,0 m, F = 20 N): luas A empat kali (3,14 mm²), σ turun menjadi 6,37 MPa, dan ΔL turun menjadi 0,0637 mm, seperempatnya. Diameter dua kali membuat A empat kali, karena A sebanding d².' },
        { text: 'Bahan diganti tembaga (E = 120 GPa) dengan L = 2,0 m, d = 1,0 mm, F = 20 N: σ tetap 25,5 MPa (tegangan hanya bergantung F dan A), tetapi ΔL = 0,424 mm, lebih besar karena tembaga lebih mudah merenggang.' },
        { text: 'Pada aluminium (E = 70 GPa), L = 4,0 m, d = 1,0 mm, F = 60 N: σ = 76,4 MPa dan ΔL = 4,37 mm, pertambahan panjang terbesar di simulasi ini. Catatan: aluminium murni bisa sudah melewati batas elastisnya pada tegangan ini; anggap saja paduan yang keras.' },
      ],
    },
    {
      heading: 'Energi dan pembesaran gambar',
      body: [
        'Energi yang tersimpan dalam kawat seperti pada pegas: luas segitiga di bawah grafik F terhadap ΔL. Dibagi dengan volume kawat (A L), diperoleh energi per volume, yang untuk tegangan yang sama tidak bergantung pada ukuran kawat.',
      ],
      formulas: ['U = ½ F ΔL', 'u = U / (A L) = ½ σ ε'],
      steps: [
        { text: 'Pada contoh baja tadi: U = ½ × 20 × 2,55 × 10⁻⁴ = 2,55 × 10⁻³ J = 2,55 mJ.' },
        { text: 'Energi per volume u = ½ σ ε = ½ × 2,55 × 10⁷ × 1,27 × 10⁻⁴ = 1.621 J/m³ ≈ 1,62 kJ/m³. Mengalikannya dengan volume kawat (7,85 × 10⁻⁷ × 2,0 = 1,57 × 10⁻⁶ m³) memberi lagi 2,55 mJ.' },
        { text: 'Pertambahan panjang kawat nyata sangat kecil (dari mikrometer sampai beberapa milimeter), tidak terlihat jika digambar apa adanya. Karena itu gambar memperbesar pertambahan panjang dengan faktor yang ditulis di layar ("Gambar diperbesar ×N") dan faktor itu berubah menurut pengaturan. Hanya angka di layar yang nyata; panjang kawat pada gambar tetap dan tidak berskala, sedangkan tebalnya sebanding diameter.' },
      ],
    },
    {
      heading: 'Batas elastis',
      body: [
        'Semua hubungan di atas hanya berlaku di rentang elastis, yaitu kawat kembali ke panjang semula bila gaya dilepas. Bila tegangan terlalu besar, kawat berubah bentuk tetap (tidak kembali lagi) dan akhirnya putus; hubungan σ = E ε tidak lagi berlaku. Simulasi ini tidak memodelkan itu.',
        'Tegangan terbesar di slider ini sekitar 76 MPa. Batas elastis sebenarnya bergantung pada bahan, paduannya, dan perlakuannya (misalnya ditempa atau dipanaskan), dan ada bahan yang batasnya jauh lebih rendah daripada yang lain. Jadi jangan menyimpulkan bahwa kawat nyata dari bahan apa pun aman pada tegangan sebesar itu.',
      ],
    },
  ],
  tryThis: [
    'Pilih Baja, lalu gandakan panjang L dari 2,0 m ke 4,0 m. Apa yang berubah pada ΔL, ε, E, dan k kawat? Mana yang tetap, dan mengapa?',
    'Gandakan diameter dari 1,0 mm ke 2,0 mm. Berapa kali A, σ, dan ΔL berubah? Cocokkah dengan "A sebanding d²"?',
    'Dengan L, d, dan F tetap, ganti bahan dari Baja ke Aluminium. Apa yang berubah dan apa yang tidak? Apa yang kamu simpulkan tentang tegangan dan tentang modulus Young?',
    'Tetapkan F = 60 N, d = 1,0 mm, L = 4,0 m. Bandingkan ΔL nyata (angka di layar) dengan pembesaran gambar. Mengapa gambar harus diperbesar?',
    'Cari satu pengaturan yang memberi tegangan σ yang sama pada dua kawat berbeda diameter. Apa yang harus kamu ubah pada gaya?',
    'Periksa pada beberapa pengaturan bahwa E = σ / ε selalu sama dengan modulus Young bahan itu. Mengapa hasil ini sudah pasti?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'force',
  scene: () => import('./scenes/combine'),
  sliders: [
    {
      id: 'connection',
      label: 'Susunan pegas',
      kind: 'choice',
      options: [
        { value: 'series', label: 'Seri' },
        { value: 'parallel', label: 'Paralel' },
      ],
      default: 'series',
    },
    { id: 'k1', label: 'Tetapan pegas 1 (k₁)', kind: 'range', unit: 'N/m', min: 50, max: 500, step: 10, default: 100 },
    { id: 'k2', label: 'Tetapan pegas 2 (k₂)', kind: 'range', unit: 'N/m', min: 50, max: 500, step: 10, default: 200 },
    { id: 'force', label: 'Gaya total (F)', kind: 'range', unit: 'N', min: 5, max: 50, step: 5, default: 20 },
  ],
  lesson: [
    {
      heading: 'Dua pegas, satu beban',
      body: [
        'Dua pegas bisa disusun dengan dua cara. Seri: ujung pegas pertama disambung ke ujung pegas kedua, dan beban digantung di ujung yang bebas, jadi satu di bawah yang lain. Paralel: kedua pegas berdampingan, atas dan bawahnya terhubung ke penumpu yang sama, dan beban ditarik oleh keduanya bersama.',
        'Pertanyaannya: berapa pegas tunggal yang setara dengan susunan itu? Pegas pengganti itu punya tetapan yang disebut k setara, yaitu tetapan pegas tunggal yang memanjang sama banyak dengan susunannya bila ditarik gaya total F yang sama.',
        'Di simulasi ini kedua pegas tanpa massa dan dianggap memenuhi hukum Hooke (di bawah batas elastis). Pada gambar, pegas 1 berwarna biru dan pegas 2 oranye.',
      ],
    },
    {
      heading: 'Susunan seri',
      body: ['Pada susunan seri, ujung bawah pegas 1 adalah ujung atas pegas 2, sehingga gaya yang sama bekerja pada keduanya, sedangkan pertambahan panjang total adalah jumlah pertambahan tiap pegas.'],
      steps: [
        { text: 'Gaya sama pada tiap pegas:', formula: 'F<sub>1</sub> = F<sub>2</sub> = F' },
        { text: 'Pertambahan panjang tiap pegas dari F = k x:', formula: 'x<sub>1</sub> = F / k<sub>1</sub>,  x<sub>2</sub> = F / k<sub>2</sub>' },
        { text: 'Pertambahan panjang total dijumlahkan, dan harus sama dengan F / k setara:', formula: 'x = x<sub>1</sub> + x<sub>2</sub> = F (1/k<sub>1</sub> + 1/k<sub>2</sub>) = F / k<sub>eq</sub>' },
        { text: 'Hasilnya:', formula: '1 / k<sub>eq</sub> = 1 / k<sub>1</sub> + 1 / k<sub>2</sub>,  k<sub>eq</sub> = k<sub>1</sub> k<sub>2</sub> / (k<sub>1</sub> + k<sub>2</sub>)' },
        { text: 'Karena 1/k setara lebih besar dari 1/k₁ maupun 1/k₂, k setara selalu lebih kecil daripada k yang terkecil. Susunan seri lebih lunak, bukan lebih kaku: dua pegas seri memanjang lebih banyak daripada tiap pegasnya sendirian.' },
      ],
    },
    {
      heading: 'Susunan paralel',
      body: ['Pada susunan paralel, kedua pegas terhubung ke penumpu yang sama di atas dan bawah, sehingga pertambahan panjangnya pasti sama. Gaya total terbagi di antara keduanya.'],
      steps: [
        { text: 'Pertambahan panjang sama:', formula: 'x<sub>1</sub> = x<sub>2</sub> = x' },
        { text: 'Gaya pada tiap pegas dari F = k x, dan gaya dijumlahkan menjadi gaya total:', formula: 'F = F<sub>1</sub> + F<sub>2</sub> = k<sub>1</sub> x + k<sub>2</sub> x = (k<sub>1</sub> + k<sub>2</sub>) x' },
        { text: 'Dibandingkan dengan F = k setara × x:', formula: 'k<sub>eq</sub> = k<sub>1</sub> + k<sub>2</sub>' },
        { text: 'k setara lebih besar daripada k yang terbesar, jadi susunan paralel lebih kaku. Pertambahan panjang tidak dibagi dua: justru sama pada kedua pegas; yang terbagi adalah gayanya, menurut k. Pegas yang lebih kaku memikul gaya lebih besar: F₁ / F₂ = k₁ / k₂.' },
      ],
    },
    {
      heading: 'Contoh hitungan: pengaturan awal',
      body: ['Ambil k₁ = 100 N/m, k₂ = 200 N/m, F = 20 N. Pertama susunan seri.'],
      steps: [
        { text: 'Tetapan setara seri:', formula: 'k<sub>eq</sub> = 100 × 200 / (100 + 200) = 66,7 N/m' },
        { text: 'Pertambahan panjang tiap pegas dan totalnya:', formula: 'x<sub>1</sub> = 20 / 100 = 0,200 m,  x<sub>2</sub> = 20 / 200 = 0,100 m,  x = 0,300 m' },
        { text: 'Cek dengan pegas setara: x = F / k setara = 20 / 66,7 = 0,300 m. Sama.' },
        { text: 'Energi tiap pegas U = ½ k x²: U₁ = ½ × 100 × 0,200² = 2,00 J dan U₂ = ½ × 200 × 0,100² = 1,00 J. Jumlahnya 3,00 J = ½ F x = ½ × 20 × 0,300. Pada susunan seri, pegas yang lebih lunak menyimpan energi lebih banyak.' },
        { text: 'Sekarang paralel dengan nilai yang sama. k setara = 100 + 200 = 300 N/m, jauh lebih besar dari 66,7 N/m, dan x = 20 / 300 = 0,0667 m.' },
        { text: 'Gaya terbagi menurut k: F₁ = 100 × 0,0667 = 6,67 N dan F₂ = 200 × 0,0667 = 13,3 N, jumlahnya 20 N.' },
        { text: 'Energi: U₁ = ½ × 100 × 0,0667² = 0,222 J dan U₂ = ½ × 200 × 0,0667² = 0,444 J, jumlahnya 0,667 J = ½ F x. Pada susunan paralel, pegas yang lebih kaku menyimpan energi lebih banyak, kebalikan dari seri.' },
      ],
    },
    {
      heading: 'Dua pegas yang sama',
      steps: [
        { text: 'Dua pegas identik k = 100 N/m dengan F = 20 N. Seri: k setara = 50 N/m (setengah) dan x = 0,400 m. Paralel: k setara = 200 N/m (dua kali) dan x = 0,100 m.' },
        { text: 'Pada nilai k₁ dan k₂ yang berbeda jauh, misalnya seri dengan k₁ = 50 dan k₂ = 500 N/m, k setara = 45,5 N/m, hampir sama dengan pegas yang lebih lunak: pada susunan seri yang lunak menentukan. Pada F = 50 N, x₁ = 1,00 m dan x₂ = 0,100 m, dan totalnya 1,10 m.' },
        { text: 'Pada paralel yang kaku menentukan: k₁ = 50 dan k₂ = 500 N/m memberi k setara 550 N/m, sedikit di atas yang terbesar.' },
      ],
    },
    {
      heading: 'Hubungan dengan kawat',
      body: [
        'Tetapan pegas kawat dari tingkat Menengah, k = E A / L, bisa dibaca dengan aturan ini. Kawat baja 2,0 m berdiameter 1,0 mm punya k = 78,5 kN/m. Potong menjadi dua bagian 1,0 m: tiap bagian punya k = 157 kN/m (panjang setengah, k dua kali). Dua bagian itu bila disambung seri memberi k setara 157 / 2 = 78,5 kN/m, kembali ke kawat semula, sesuai aturan seri.',
        'Sebaliknya, dua kawat identik berdampingan (paralel) punya luas penampang total dua kali, jadi k = E A / L dua kali, sesuai aturan paralel k₁ + k₂.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tabel di kanan memuat k, gaya, dan pertambahan panjang tiap pegas serta pegas setara. Pada seri kolom gaya kedua pegas sama dan kolom x dijumlahkan; pada paralel kolom x sama dan kolom gaya dijumlahkan. Garis putus-putus menunjukkan posisi tanpa beban.',
        'Gambar pegas memakai skala pertambahan panjang yang disesuaikan tiap pengaturan supaya totalnya (sampai 2 m pada seri) tetap muat di layar. Skala itu ditulis di layar sebagai batang pendek dengan panjang sebenarnya. Dalam satu pengaturan, panjang pertambahan antarpegas bisa dibandingkan, tetapi antar-pengaturan jangan dibandingkan lewat gambar: bacalah angka x. Panjang awal pegas yang digambar tidak berskala.',
        'Seperti pada tingkat lain, semua hubungan ini hanya berlaku di rentang elastis. Pegas nyata punya batas elastis yang bergantung pada bahan dan bentuknya, dan simulasi tidak memodelkannya.',
      ],
    },
  ],
  tryThis: [
    'Pilih Seri dengan k₁ = 100 dan k₂ = 200 N/m. Mana yang lebih besar: k setara atau k₁? Ganti ke Paralel dan bandingkan lagi.',
    'Pilih dua pegas identik (k₁ = k₂ = 100 N/m). Berapa k setara pada seri dan pada paralel? Berapa perbandingan pertambahan panjang totalnya?',
    'Pada Paralel, ubah k₂ saja dan amati kolom gaya. Apakah pertambahan panjang pegas 1 berubah? Mengapa gaya pada pegas 1 ikut berubah?',
    'Pada Seri, cari pengaturan di mana pegas 1 dan pegas 2 menyimpan energi yang sama. Apa syarat k₁ dan k₂?',
    'Naikkan gaya dari 20 N ke 40 N pada Seri. Berapa kali x total, F₁, dan U total berubah?',
    'Cari pengaturan Seri dengan k₁ = 50 dan k₂ = 500 N/m. Mana yang menentukan k setara? Mengapa menambah pegas yang sangat kaku hampir tidak mengubah hasil?',
  ],
};

const manifest: ModuleManifest = {
  id: 'elasticity',
  title: 'Elastisitas dan Hukum Hooke',
  summary:
    'Hukum Hooke pada pegas, tegangan, regangan, dan modulus Young pada kawat, serta dua pegas yang disusun seri atau paralel.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
