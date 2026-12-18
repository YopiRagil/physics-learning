import { GASES } from '@/core/physics/gas';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Gas module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked the physics and the wording. Ideal gas, translational motion only; molar masses are rounded textbook values
// (to be confirmed by the reviewer). Numbers in the lessons come from core/physics/gas.ts.
const gasChoice: LevelConfig['sliders'][number] = {
  id: 'gas',
  label: 'Gas',
  kind: 'choice',
  options: Object.values(GASES).map((gas) => ({ value: gas.id, label: `${gas.name} (${gas.formula})` })),
  default: 'n2',
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/box'),
  sliders: [
    { id: 'moles', label: 'Jumlah zat (n)', kind: 'range', unit: 'mol', min: 0.5, max: 3, step: 0.5, default: 1 },
    { id: 'temperature', label: 'Suhu (T)', kind: 'range', unit: 'K', min: 100, max: 600, step: 50, default: 300 },
    { id: 'volume', label: 'Volume (V)', kind: 'range', unit: 'L', min: 5, max: 50, step: 5, default: 25 },
  ],
  lesson: [
    {
      heading: 'Gas dan tekanannya',
      body: [
        'Gas terdiri dari molekul-molekul yang bergerak lurus ke segala arah di antara tumbukan (dengan molekul lain atau dengan dinding wadah). Simulasi ini mengabaikan tumbukan antarmolekul supaya gambarnya sederhana. Di simulasi, kotak dengan piston di kanan adalah wadahnya dan titik-titik biru adalah molekul gasnya.',
        'Tekanan adalah gaya per satuan luas. Satuannya pascal (Pa), 1 Pa = 1 N/m²; simulasi memakai kilopascal (kPa), 1 kPa = 1000 Pa. Sebagai pembanding, tekanan udara di permukaan laut sekitar 101,3 kPa.',
        'Dari mana tekanan gas berasal? Dari tumbukan molekul dengan dinding: tiap molekul yang menumbuk dan terpantul mendorong dinding sedikit, dan sangat banyak tumbukan tiap detik terasa sebagai dorongan yang tetap. Tekanan bukan berasal dari molekul yang saling tolak-menolak; model gas ideal malah mengabaikan gaya antarmolekul.',
      ],
      formulas: ['P = F / A'],
    },
    {
      heading: 'Persamaan gas ideal',
      body: [
        'Gas ideal adalah model: molekulnya dianggap sangat kecil dibanding jarak antarmolekul dan tidak saling menarik atau menolak kecuali saat bertumbukan. Banyak gas sungguhan pada suhu dan tekanan biasa mendekati model ini dengan baik; pada tekanan sangat tinggi atau suhu sangat rendah penyimpangannya besar.',
        'Tekanan, volume, jumlah zat, dan suhu gas ideal terhubung oleh satu persamaan:',
      ],
      formulas: ['P V = n R T', 'P = n R T / V', 'R = 8,314 J/(mol·K)'],
    },
    {
      heading: 'Satuan yang harus dipakai',
      body: [
        'n adalah jumlah zat dalam mol, T suhu dalam kelvin (K = °C + 273,15), V volume dalam m³ (1 L = 0,001 m³), dan R tetapan gas universal. Dengan satuan SI itu tekanan P keluar dalam pascal.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil pengaturan awal simulasi: n = 1,0 mol, T = 300 K, V = 25 L.'],
      steps: [
        { text: 'Ubah volume ke satuan SI:', formula: 'V = 25 L = 0,025 m³' },
        { text: 'Masukkan ke persamaan gas ideal:', formula: 'P = (1,0 × 8,314 × 300) / 0,025 = 99.768 Pa ≈ 99,8 kPa' },
        { text: 'Layar menunjukkan 99,8 kPa. Baris "Pemeriksaan P V / (n T)" selalu bernilai R = 8,314 J/(mol·K), karena P memang dihitung dari persamaan itu; itu cara memeriksa bahwa angka di layar cocok dengan rumusnya.' },
      ],
    },
    {
      heading: 'Mengapa tekanan berubah? Lihat molekulnya',
      steps: [
        { text: 'Naikkan suhu T. Suhu gas berkaitan dengan energi kinetik rata-rata molekulnya: makin panas, makin cepat. Laju molekul bertambah sebanding √T (T dua kali berarti laju √2 ≈ 1,41 kali). Molekul yang lebih cepat menumbuk dinding lebih sering dan lebih keras, sehingga P naik; bila n dan V tetap, P sebanding dengan T.' },
        { text: 'Kecilkan volume V. Molekulnya sama banyak tetapi ruangnya lebih sempit, sehingga mereka menumbuk dinding lebih sering dan P naik; bila n dan T tetap, P sebanding dengan 1/V.' },
        { text: 'Tambah jumlah zat n. Molekul lebih banyak berarti lebih banyak tumbukan tiap detik, sehingga P naik sebanding dengan n bila T dan V tetap.' },
        { text: 'Perhatikan juga bahwa suhu bukan ukuran banyaknya panas yang tersimpan dalam gas: suhu mengukur seberapa besar energi kinetik rata-rata molekulnya (dibahas di tingkat Menengah).' },
      ],
    },
    {
      heading: 'Hukum Boyle, Charles, dan Gay-Lussac',
      body: [
        'Tiga hukum gas klasik adalah kasus khusus dari P V = n R T, yaitu ketika satu besaran dibiarkan berubah dan dua lainnya (termasuk n) ditahan tetap.',
      ],
      steps: [
        { text: 'Hukum Boyle (n dan T tetap): P V tetap. Pada n = 1,0 mol dan T = 300 K, V = 10 L memberi P = 249,4 kPa dan V = 20 L memberi P = 124,7 kPa; hasil kali P V sama, sekitar 2.494 kPa·L (= 2.494 J).', formula: 'P<sub>1</sub> V<sub>1</sub> = P<sub>2</sub> V<sub>2</sub>' },
        { text: 'Hukum Gay-Lussac (n dan V tetap): P / T tetap. Pada n = 1,0 mol dan V = 25 L, menaikkan T dari 300 K ke 600 K menaikkan P dari 99,8 kPa ke 199,5 kPa, tepat dua kali.', formula: 'P<sub>1</sub> / T<sub>1</sub> = P<sub>2</sub> / T<sub>2</sub>' },
        { text: 'Hukum Charles (n dan P tetap): V / T tetap. Agar P tetap 99,8 kPa ketika T naik dari 300 K ke 600 K (n = 1,0 mol), volume harus naik dari 25 L ke 50 L. Di simulasi volume diatur langsung oleh penggeser, jadi "tekanan tetap" dicapai dengan mengatur V sendiri.', formula: 'V<sub>1</sub> / T<sub>1</sub> = V<sub>2</sub> / T<sub>2</sub>' },
        { text: 'Hubungan keempat: pada T dan V tetap, P sebanding dengan n (n dari 1,0 ke 2,0 mol menaikkan P dari 99,8 ke 199,5 kPa).', formula: 'P<sub>1</sub> / n<sub>1</sub> = P<sub>2</sub> / n<sub>2</sub>' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Jumlah titik di kotak hanya mewakili jumlah zat: 12 titik untuk tiap mol. Satu mol sebenarnya berisi sekitar 6,02 × 10²³ molekul, jauh lebih banyak daripada yang mungkin digambar. Luas kotak sebanding dengan volume dan jumlah titik sebanding dengan n, jadi rapat titik pada gambar bisa dibandingkan antar pengaturan, tetapi jumlah titiknya sendiri bukan jumlah molekul sungguhan.',
        'Titik-titik bergerak dengan laju yang berbeda-beda, seperti molekul sungguhan (tingkat Menengah membahas sebarannya). Laju gambar dibuat sebanding √T, tetapi skalanya skala tampilan, bukan meter per detik; laju molekul sungguhan berkisar ratusan sampai ribuan m/s tergantung gas dan suhunya. Gerak titik dihitung langsung dari rumus pantulan dinding, bukan disimulasikan langkah demi langkah, jadi pengaturan yang sama selalu memberi gambar yang sama.',
        'Batang tekanan di bawah kotak memakai skala logaritmik (tiap tanda 10 kali lebih besar dari tanda sebelumnya) supaya tekanan dari sekitar 8 kPa sampai sekitar 3.000 kPa muat dalam satu batang; baca nilai pastinya dari angka di layar. Menggeser salah satu penggeser memulai ulang gerak titik.',
      ],
    },
  ],
  tryThis: [
    'Pada n = 1,0 mol dan T = 300 K, geser V dari 25 L ke 10 L. Tekanan menjadi berapa kali? Cocokkah dengan hukum Boyle (P V tetap)?',
    'Kembalikan V = 25 L lalu naikkan T dari 300 K ke 600 K. Apa yang terjadi pada laju titik-titik dan pada P? Berapa kali P berubah, dan mengapa?',
    'Pada T = 600 K, cari volume yang membuat P kembali sama seperti pengaturan awal (99,8 kPa). Hukum apa yang kamu pakai?',
    'Naikkan n dari 1,0 ke 2,0 mol dengan T dan V tetap. Berapa tekanan barunya? Mengapa lebih banyak titik berarti tekanan lebih besar?',
    'Ubah semua penggeser sambil melihat baris "Pemeriksaan P V / (n T)". Nilainya berubah atau tetap? Apa artinya?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/kinetic'),
  sliders: [gasChoice, { id: 'temperature', label: 'Suhu (T)', kind: 'range', unit: 'K', min: 100, max: 1000, step: 50, default: 300 }],
  lesson: [
    {
      heading: 'Dari tumbukan molekul ke tekanan',
      body: [
        'Tekanan bisa diturunkan langsung dari gerak molekul. Bayangkan N molekul bermassa m dalam kotak kubus bersisi L (V = L³), dan perhatikan satu molekul dengan komponen kecepatan v_x searah sumbu x. Ini sketsa penurunannya (molekul dianggap tidak saling bertumbukan dan dindingnya mulus); hasil akhirnya berlaku untuk wadah berbentuk apa pun.',
      ],
      steps: [
        { text: 'Setiap kali menumbuk dinding dan memantul, komponen x momentum molekul berbalik arah, jadi dinding menerima impuls:', formula: 'Δp = 2 m v<sub>x</sub>' },
        { text: 'Molekul itu kembali ke dinding yang sama setelah menempuh 2L, jadi selang waktu antar tumbukannya 2L / v_x. Gaya rata-rata pada dinding:', formula: 'F = Δp / Δt = m v<sub>x</sub>² / L' },
        { text: 'Untuk N molekul, jumlahkan. Gerak ke segala arah sama mungkin, jadi rata-rata kuadrat komponen sama untuk tiap sumbu: ⟨v_x²⟩ = ⟨v_y²⟩ = ⟨v_z²⟩ = ⟨v²⟩ / 3.', formula: 'F = N m ⟨v²⟩ / (3L)' },
        { text: 'Tekanan adalah gaya per luas dinding (A = L²):', formula: 'P = F / L² = (1/3) (N / V) m ⟨v²⟩' },
      ],
    },
    {
      heading: 'Menyamakan dengan P V = n R T',
      steps: [
        { text: 'Definisikan laju rms (akar dari rata-rata kuadrat laju): v_rms = √⟨v²⟩. Maka hasil di atas menjadi', formula: 'P V = (1/3) N m v<sub>rms</sub>²' },
        { text: 'Gas ideal juga memenuhi P V = n R T. Banyak molekul N = n N_A, dan k = R / N_A = 1,380649 × 10⁻²³ J/K adalah tetapan Boltzmann, sehingga', formula: 'P V = n R T = N k T' },
        { text: 'Samakan kedua bentuk:', formula: '(1/3) m v<sub>rms</sub>² = k T  →  ½ m v<sub>rms</sub>² = (3/2) k T' },
        { text: 'Ruas kiri adalah energi kinetik translasi rata-rata satu molekul. Jadi suhu gas ideal mengukur energi kinetik rata-rata molekulnya, bukan banyaknya panas yang tersimpan. Dari sini juga didapat laju rms:', formula: 'E<sub>k</sub> = (3/2) k T,  v<sub>rms</sub> = √(3kT / m) = √(3RT / M)' },
      ],
    },
    {
      heading: 'Energi kinetik sama, laju berbeda',
      body: [
        'Rumus Eₖ = (3/2) k T tidak memuat massa molekul. Pada suhu yang sama semua gas ideal, ringan maupun berat, punya energi kinetik translasi rata-rata yang sama. Karena Eₖ = ½ m v², molekul yang lebih ringan harus bergerak lebih cepat. Coba ganti gas di simulasi: baris energi kinetik tidak berubah, sedangkan laju-lajunya berubah.',
        'Hanya gerak translasi (bergeser) yang dihitung di sini; energi putar dan getar molekul tidak termasuk dalam (3/2) k T.',
      ],
      steps: [
        { text: 'Pada T = 300 K (1 eV = 1,602 × 10⁻¹⁹ J):', formula: 'E<sub>k</sub> = 1,5 × 1,380649 × 10⁻²³ × 300 = 6,21 × 10⁻²¹ J = 0,0388 eV' },
        { text: 'Pada T = 600 K energinya dua kali lebih besar, 0,0776 eV.' },
        { text: 'Massa satu molekul N₂ (M = 28,014 g/mol, dibulatkan):', formula: 'm = M / N<sub>A</sub> = 0,028014 / 6,022 × 10²³ = 4,652 × 10⁻²⁶ kg' },
        { text: 'Laju rms N₂ pada 300 K:', formula: 'v<sub>rms</sub> = √(3 × 1,380649 × 10⁻²³ × 300 / 4,652 × 10⁻²⁶) = 516,8 m/s' },
        { text: 'Hidrogen (H₂, M = 2,016 g/mol, dibulatkan) pada suhu yang sama memiliki v_rms = 1.927 m/s. Perbandingannya 3,73 kali, sama dengan √(28,014 / 2,016), karena energi kinetiknya sama tetapi massanya berbeda.' },
      ],
    },
    {
      heading: 'Laju tidak sama untuk semua molekul',
      body: [
        'Molekul-molekul terus bertumbukan dan bertukar energi, jadi pada satu saat ada yang sangat lambat dan ada yang sangat cepat. Sebaran laju dilukiskan kurva Maxwell-Boltzmann: tinggi kurva menunjukkan seberapa banyak molekul pada laju itu, dan luas di bawah seluruh kurva sama dengan 1 (semua molekul).',
        'Ada tiga laju "tipikal" yang berbeda, dengan urutan yang selalu v_mp < v̄ < v_rms:',
      ],
      formulas: ['v<sub>mp</sub> = √(2kT / m)', 'v̄ = √(8kT / πm)', 'v<sub>rms</sub> = √(3kT / m)'],
      steps: [
        { text: 'v_mp adalah laju paling mungkin (puncak kurva), v̄ adalah rata-rata laju, dan v_rms adalah akar rata-rata kuadrat laju. Perbandingannya sama untuk semua gas dan suhu: 1 : 1,128 : 1,225. Untuk N₂ pada 300 K:', formula: 'v<sub>mp</sub> = 422,0 m/s,  v̄ = 476,2 m/s,  v<sub>rms</sub> = 516,8 m/s' },
        { text: 'v_rms paling besar karena kuadrat memberi bobot lebih pada molekul yang cepat.' },
        { text: 'Yang dibahas di sini adalah laju (besar kecepatan, selalu positif). Kecepatan rata-rata (vektor) semua molekul dalam wadah yang diam adalah nol karena arahnya acak, sedangkan laju rata-ratanya tidak nol.' },
        { text: 'Suhu yang lebih tinggi menggeser kurva ke kanan dan melebarkannya (puncaknya lebih rendah karena luasnya tetap 1). Gas yang lebih berat memberi kurva yang lebih sempit dan lebih ke kiri.' },
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Sumbu mendatar menyesuaikan gas dan suhu supaya kurva selalu memenuhi gambar, jadi bandingkan antar pengaturan lewat angka, bukan lewat lebar gambar. Sumbu tegak memakai satuan 10⁻³ s/m (kerapatan sebaran per satuan laju).',
        'Garis titik-titik hijau menandai v_mp, garis putus-putus kuning v̄, dan garis penuh merah muda v_rms; nilainya tertulis di legenda kanan atas dan di daftar angka. Massa molar gas adalah nilai buku teks yang dibulatkan.',
        'Molekul yang lebih ringan bergerak lebih cepat pada suhu yang sama, sehingga lebih banyak dari mereka yang mencapai laju tinggi. Itu salah satu faktor yang berperan dalam lolosnya gas ringan seperti H₂ dan He dari atmosfer planet; faktor lain tidak dihitung di sini.',
      ],
    },
  ],
  tryThis: [
    'Pilih N₂ pada 300 K. Apakah angka v_mp, v̄, dan v_rms memenuhi v_mp < v̄ < v_rms, dan cocokkah dengan letak garis penandanya? Apakah urutan itu berubah bila gasnya diganti?',
    'Ganti gas dari N₂ ke H₂ pada 300 K. Apa yang berubah pada kurva dan pada angka laju? Apa yang tidak berubah pada baris energi kinetik?',
    'Naikkan T dari 300 K ke 600 K pada N₂. Energi kinetik rata-rata dan v_rms menjadi berapa kali? Cocokkah dengan Eₖ = (3/2) k T dan v_rms = √(3kT/m)?',
    'Urutkan kelima gas dari yang paling cepat ke yang paling lambat pada 300 K sebelum mencobanya di simulasi. Cocokkah dengan urutan massa molar?',
    'Bandingkan v_rms H₂ pada 100 K dengan v_rms CO₂ pada 1000 K. Mana yang lebih cepat? Apa artinya bagi anggapan bahwa "suhu lebih tinggi pasti membuat molekul lebih cepat" bila gasnya berbeda?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/distribution'),
  sliders: [
    gasChoice,
    { id: 'temperature1', label: 'Suhu pertama (T₁)', kind: 'range', unit: 'K', min: 100, max: 1000, step: 50, default: 300 },
    { id: 'temperature2', label: 'Suhu kedua (T₂)', kind: 'range', unit: 'K', min: 100, max: 1000, step: 50, default: 600 },
    { id: 'threshold', label: 'Laju ambang (v₀)', kind: 'range', unit: 'm/s', min: 100, max: 3000, step: 100, default: 1000 },
  ],
  lesson: [
    {
      heading: 'Sebaran Maxwell-Boltzmann (hasil, tidak diturunkan)',
      body: [
        'Pada tingkat sebelumnya kurva sebaran laju dipakai sebagai hasil jadi. Rumusnya, dengan satuan s/m (kerapatan sebaran per satuan laju), adalah:',
      ],
      formulas: ['f(v) = 4π (m / 2πkT)<sup>3/2</sup> v² e<sup>−m v² / 2kT</sup>'],
    },
    {
      heading: 'Dua faktor yang bersaing',
      body: [
        'Faktor v² naik bersama v: untuk tiap laju ada sama banyak arah, tetapi makin besar lajunya, makin banyak kombinasi (vₓ, v_y, v_z) yang menghasilkan laju itu (kulit bola 4πv² dalam ruang kecepatan), sehingga kurva naik dari nol. Faktor e^(−m v² / 2kT) adalah faktor Boltzmann untuk energi kinetik ½ m v²: energi yang tinggi makin jarang, sehingga kurva akhirnya turun.',
        'Penurunan lengkapnya tidak dibahas di sini. Luas di bawah seluruh kurva sama dengan 1, dan fraksi molekul dengan laju di antara dua nilai sama dengan luas di bawah kurva di antara kedua nilai itu.',
      ],
    },
    {
      heading: 'Fraksi molekul di atas laju ambang',
      body: [
        'Pertanyaan praktisnya: berapa bagian molekul yang lajunya melebihi suatu ambang v₀ (misalnya yang cukup cepat untuk bereaksi atau lepas dari cairan)? Jawabannya adalah luas ekor kurva di kanan v₀. Dengan x = v₀ / √(kT/m), hasil integralnya:',
      ],
      formulas: ['x = v<sub>0</sub> / √(kT / m)', 'Fraksi (v &gt; v<sub>0</sub>) = erfc(x / √2) + √(2/π) x e<sup>−x² / 2</sup>'],
      steps: [
        { text: 'erfc adalah fungsi galat komplementer. Nilainya dihitung secara numerik (tidak punya rumus sederhana); simulasi memakai hampiran dengan galat relatif di bawah 1,2 × 10⁻⁷.' },
        { text: 'Pada v₀ = 0 fraksinya 1 (semua molekul), dan makin besar v₀ fraksinya makin kecil.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Ambil N₂ (M = 28,014 g/mol, dibulatkan), v₀ = 1000 m/s, T₁ = 300 K dan T₂ = 600 K. Nilai √(kT/m) adalah 298,4 m/s pada 300 K dan 422,0 m/s pada 600 K.'],
      steps: [
        { text: 'Hitung x untuk tiap suhu:', formula: 'x<sub>1</sub> = 1000 / 298,4 = 3,351,  x<sub>2</sub> = 1000 / 422,0 = 2,370' },
        { text: 'Dari rumus fraksi (dihitung numerik):', formula: 'Fraksi<sub>1</sub> = 1,054 %,  Fraksi<sub>2</sub> = 13,19 %' },
        { text: 'Perbandingannya:', formula: '13,19 / 1,054 = 12,5' },
        { text: 'Suhu hanya naik 2 kali (300 K menjadi 600 K), tetapi fraksi molekul di atas 1000 m/s naik sekitar 12,5 kali. Jadi fraksi tidak sebanding dengan suhu.' },
        { text: 'Dengan ambang yang lebih tinggi, v₀ = 1500 m/s, fraksinya 0,00136 % pada T₁ dan 0,55 % pada T₂: perbandingannya sekitar 405 kali.' },
        { text: 'Kenaikan suhu kecil pun berpengaruh. Dari 300 K ke 310 K (naik 3,3 %), fraksi di atas 1000 m/s naik dari 1,054 % menjadi 1,246 %, yaitu naik sekitar 18 %. Suhu 310 K tidak tersedia di penggeser (langkahnya 50 K); hasilnya terletak di antara pengaturan 300 K dan 350 K.' },
      ],
    },
    {
      heading: 'Mengapa begitu peka? Eksponensial',
      body: [
        'Untuk ambang yang tinggi, ekor kurva didominasi faktor Boltzmann e^(−E₀ / kT) dengan E₀ = ½ m v₀²; suhu berada di penyebut eksponen. Perbedaan kecil pada T mengubah eksponen sedikit, tetapi nilai eksponensialnya berubah banyak, dan perubahan itu makin besar untuk ambang yang makin tinggi. Perbandingan fraksi kira-kira mengikuti bagian eksponensial ini:',
      ],
      formulas: ['Fraksi<sub>2</sub> / Fraksi<sub>1</sub> ≈ e<sup>(E<sub>0</sub> / k)(1/T<sub>1</sub> − 1/T<sub>2</sub>)</sup>'],
      steps: [
        { text: 'Pada contoh di atas E₀ / k = ½ m v₀² / k ≈ 1.685 K, sehingga bagian eksponensialnya memberi e^(1685 × (1/300 − 1/600)) ≈ 16,6 kali. Hasil sebenarnya 12,5 kali; selisihnya berasal dari faktor di depan eksponen yang berubah jauh lebih lambat.' },
        { text: 'Gagasan yang sama muncul pada persamaan Arrhenius untuk laju reaksi kimia dan pada penguapan zat cair: hanya molekul di ekor sebaran yang cukup bertenaga, sehingga lajunya sangat peka terhadap suhu. Simulasi ini hanya membahas ekornya untuk gas ideal; reaksi dan penguapan sungguhan melibatkan hal-hal lain yang tidak dimodelkan di sini.' },
      ],
    },
    {
      heading: 'Gas ringan dan gas berat',
      body: [
        'Pada suhu yang sama gas yang lebih ringan punya ekor yang jauh lebih tebal untuk ambang yang sama. Pada 300 K dengan v₀ = 1500 m/s, fraksi H₂ sekitar 61,1 % sedangkan N₂ hanya 0,00136 %. Model ini menunjukkan mengapa molekul ringan jauh lebih mudah mencapai laju tinggi; laju lepas planet sebenarnya dan faktor atmosfer lainnya tidak dihitung di sini.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Kedua kurva punya luas sama (1). Daerah berarsir adalah ekor di kanan v₀ pada tiap kurva, dan legenda di kanan atas menyebut fraksinya dalam persen. Sumbu mendatar menyesuaikan gas dan suhu yang lebih tinggi, jadi bandingkan antar pengaturan lewat angka.',
        'Persentase yang sangat kecil ditulis dengan notasi ilmiah: bila di bawah 0,001 % tertulis, misalnya, 9,6 × 10⁻⁸ % (N₂ pada 300 K dengan v₀ = 2000 m/s); itu secara matematis bukan nol, tetapi jauh lebih kecil daripada satu molekul dalam 1 mol (sekitar 6 × 10²³ molekul), jadi dalam praktik tidak ada molekul yang melewati ambang itu. Bila hampir semua molekul melewati ambang, tertulis "> 99,9 %".',
        'Bila v₀ lebih dari enam kali laju paling mungkin pada suhu yang lebih tinggi, garis v₀ tidak digambar dan labelnya bertanda panah di tepi kanan dengan tulisan "di luar grafik"; fraksinya tetap dihitung dari rumus. Bila T₁ = T₂ kedua kurva berimpit dan perbandingannya 1. Semua angka berlaku untuk gas ideal.',
      ],
    },
  ],
  tryThis: [
    'Pakai N₂, T₁ = 300 K, T₂ = 600 K, v₀ = 1000 m/s. Cocokkah angka di layar dengan contoh hitungan (1,054 % dan 13,19 %)? Berapa perbandingannya?',
    'Naikkan v₀ dari 1000 ke 1500 m/s tanpa mengubah yang lain. Bagaimana fraksi di tiap suhu dan perbandingannya berubah? Mengapa perbandingannya makin besar untuk ambang yang lebih tinggi?',
    'Atur T₂ sama dengan T₁ = 300 K: apa yang terjadi pada kurva dan perbandingannya? Lalu naikkan T₂ hanya menjadi 350 K; perkirakan dulu fraksinya naik berapa persen, lalu bandingkan dengan layar.',
    'Ganti gas ke H₂ dengan T₁ = 300 K, T₂ = 600 K, v₀ = 1000 m/s. Mengapa fraksinya jauh lebih besar daripada N₂, dan mengapa perbandingannya jauh lebih kecil?',
    'Pilih N₂ dengan T₁ = 100 K dan v₀ = 3000 m/s, lalu baca fraksi pada T₁. Mengapa ditulis dalam notasi ilmiah, dan apa artinya bila angka itu jauh di bawah satu molekul dalam 1 mol? (Ini hanya hitungan gas ideal; gas nyata pada suhu serendah itu mungkin sudah mencair.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'gas',
  title: 'Gas Ideal dan Teori Kinetik',
  summary: 'Lihat tekanan dan suhu gas muncul dari tumbukan molekul, bagaimana laju molekul tersebar, dan mengapa jumlah molekul yang sangat cepat begitu peka terhadap suhu.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
