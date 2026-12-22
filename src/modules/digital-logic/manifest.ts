import type { ChoiceSlider, LevelConfig, ModuleManifest } from '@/core/types';

// Digital logic module manifest: logic gates, the 4-bit ripple-carry adder and the idealized CMOS inverter. Learner-facing text
// is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked the physics and the wording. The inverter
// model uses equal-strength square-law transistors with no leakage and no channel-length modulation, so its numbers show the
// trend only. Every number in the lessons comes from core/physics/digital-logic.ts and matches what the scenes show.

const bitChoice = (id: string, label: string): ChoiceSlider => ({
  id,
  label,
  kind: 'choice',
  options: [
    { value: '0', label: '0 (rendah)' },
    { value: '1', label: '1 (tinggi)' },
  ],
  default: '0',
});

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/gates'),
  animated: false,
  sliders: [
    {
      id: 'gate',
      label: 'Gerbang',
      kind: 'choice',
      options: [
        { value: 'and', label: 'AND' },
        { value: 'or', label: 'OR' },
        { value: 'not', label: 'NOT' },
        { value: 'nand', label: 'NAND' },
        { value: 'nor', label: 'NOR' },
        { value: 'xor', label: 'XOR' },
        { value: 'xnor', label: 'XNOR' },
      ],
      default: 'and',
    },
    bitChoice('a', 'Masukan A'),
    bitChoice('b', 'Masukan B'),
  ],
  lesson: [
    {
      heading: 'Dua tingkat logika',
      body: [
        'Rangkaian digital hanya membedakan dua keadaan pada setiap kawat: tegangan rendah, ditulis 0, dan tegangan tinggi, ditulis 1. Satu nilai 0 atau 1 disebut bit, dan kedua keadaan itu disebut tingkat logika.',
        'Gerbang logika adalah rangkaian kecil yang menerima satu atau dua masukan dan memberi satu keluaran menurut aturan yang selalu sama. Aturan itu bisa ditulis lengkap dalam tabel kebenaran: semua kombinasi masukan beserta keluarannya. Dua masukan memberi 2 × 2 = 4 baris.',
      ],
    },
    {
      heading: 'AND, OR, dan NOT',
      body: [
        'AND memberi 1 hanya jika A dan B keduanya 1. OR memberi 1 jika paling sedikit satu masukan bernilai 1. NOT hanya punya satu masukan dan membalik nilainya: 0 menjadi 1, 1 menjadi 0.',
        'Pada aljabar Boole, AND ditulis dengan titik dan OR dengan tanda tambah. Tanda tambah di sini bukan penjumlahan biasa: pada OR, 1 + 1 = 1, karena keluaran hanya bisa 0 atau 1.',
      ],
      formulas: ['AND: Q = A · B', 'OR: Q = A + B', 'NOT: Q = NOT A'],
    },
    {
      heading: 'Bulatan kecil berarti dibalik',
      body: [
        'NAND adalah AND yang keluarannya dibalik, dan NOR adalah OR yang keluarannya dibalik. Pada simbol gerbang, pembalikan digambar sebagai bulatan kecil di ujung keluaran, seperti pada simbol NOT.',
        'Tabel kebenaran AND adalah 0, 0, 0, 1 (baris A B = 00, 01, 10, 11). Tabel NAND adalah kebalikannya: 1, 1, 1, 0. Begitu juga OR (0, 1, 1, 1) dan NOR (1, 0, 0, 0).',
        'NAND disebut gerbang universal: semua gerbang lain bisa disusun dari NAND saja. Contohnya, NAND yang kedua masukannya disambung menjadi satu bekerja sebagai NOT.',
      ],
    },
    {
      heading: 'XOR dan XNOR',
      body: [
        'XOR (exclusive OR) memberi 1 jika A dan B berbeda. XNOR adalah kebalikannya: memberi 1 jika A dan B sama, sehingga bisa dipakai untuk memeriksa apakah dua bit sama.',
        'XOR juga muncul saat menjumlahkan dua bit: 0 + 1 = 1, tetapi 1 + 1 = 10 dalam biner, sehingga digit satuannya 0. Digit satuan itu persis keluaran XOR, sedangkan simpanan (carry) ke digit berikutnya adalah keluaran AND. Tingkat Menengah memakai ide ini untuk menjumlahkan bilangan 4 bit.',
      ],
      formulas: ['XOR: Q = A ⊕ B', 'XNOR: Q = NOT (A ⊕ B)'],
    },
    {
      heading: 'Dari transistor ke gerbang',
      body: [
        'Di dalam chip, gerbang dibuat dari transistor yang bekerja sebagai saklar. Pada teknologi CMOS, gerbang NOT cukup memakai dua transistor dan gerbang NAND dua masukan memakai empat. Tingkat Lanjut memperlihatkan gerbang NOT CMOS ini secara rinci.',
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Di kiri ada simbol gerbang yang dipilih. Kawat hijau berada di tingkat 1, kawat abu-abu di tingkat 0, dan kotak kecil di ujung kawat menunjukkan nilai bitnya. Di bawah simbol tertulis rumus Boole gerbang itu.',
        'Di kanan ada tabel kebenaran. Baris yang sama dengan masukan sekarang disorot kuning. Untuk NOT, tabelnya hanya dua baris karena masukan B tidak dipakai.',
      ],
    },
  ],
  tryThis: [
    'Pilih AND dan coba keempat kombinasi A dan B. Pada kombinasi mana keluaran Q = 1? (hanya A = 1, B = 1)',
    'Pilih OR dengan A = 1 dan B = 1. Berapa Q? (1) Mengapa 1 + 1 di sini tidak sama dengan 2?',
    'Bandingkan tabel AND dan NAND. Apa hubungan keduanya? (setiap keluaran terbalik: 0001 menjadi 1110)',
    'Pilih XOR. Kombinasi mana yang memberi Q = 1? (A B = 01 dan 10, yaitu saat A dan B berbeda)',
    'Pilih NOR. Berapa banyak baris yang keluarannya 1, dan baris yang mana? (satu baris: A = 0, B = 0)',
    'Pilih NOT dengan A = 0, lalu ubah B dari 0 ke 1. Apakah Q berubah? (tidak, Q tetap 1 karena NOT tidak memakai B)',
    'Pilih XNOR dan ubah-ubah A dan B. Kapan Q = 1? (saat A dan B sama: 00 atau 11)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/adder'),
  animated: false,
  sliders: [
    { id: 'a', label: 'Bilangan A', kind: 'range', unit: '', min: 0, max: 15, step: 1, default: 11 },
    { id: 'b', label: 'Bilangan B', kind: 'range', unit: '', min: 0, max: 15, step: 1, default: 6 },
    {
      id: 'cin',
      label: 'Carry masuk (C_in)',
      kind: 'choice',
      options: [
        { value: '0', label: '0' },
        { value: '1', label: '1' },
      ],
      default: '0',
    },
  ],
  lesson: [
    {
      heading: 'Bilangan biner 4 bit',
      body: [
        'Bilangan biner hanya memakai angka 0 dan 1. Setiap posisi bernilai dua kali posisi di kanannya: dari kanan ke kiri 1, 2, 4, dan 8. Dengan 4 bit, bilangan yang bisa ditulis adalah 0 (0000) sampai 15 (1111).',
        'Bit paling kanan disebut bit 0 (bit terendah), bit paling kiri disebut bit 3 (bit tertinggi). Di gambar, bit tertinggi berada di kiri, seperti cara kita menulis bilangan desimal.',
      ],
      steps: [
        { text: 'Pengaturan awal, A = 11 dan B = 6:', formula: '11 = 8 + 2 + 1 = 1011<sub>2</sub>,  6 = 4 + 2 = 0110<sub>2</sub>' },
      ],
    },
    {
      heading: 'Penjumlah penuh',
      body: [
        'Penjumlah penuh menjumlahkan tiga bit: satu bit A, satu bit B, dan carry masuk C_in dari posisi sebelumnya. Jumlahnya 0 sampai 3, jadi hasilnya ditulis dengan dua bit: bit jumlah S untuk posisi ini dan carry keluar C_out untuk posisi berikutnya.',
        'Bit jumlah S bernilai 1 jika banyaknya bit 1 di antara A, B, dan C_in ganjil; ini adalah XOR dari ketiganya. Carry keluar bernilai 1 jika paling sedikit dua dari tiga bit itu bernilai 1.',
      ],
      formulas: ['S = A ⊕ B ⊕ C<sub>in</sub>', 'C<sub>out</sub> = A · B + C<sub>in</sub> · (A ⊕ B)'],
      steps: [
        { text: 'Contoh: 1 + 1 + 0 = 2 = 10 dalam biner:', formula: 'S = 0,  C<sub>out</sub> = 1' },
        { text: 'Contoh: 1 + 1 + 1 = 3 = 11 dalam biner:', formula: 'S = 1,  C<sub>out</sub> = 1' },
      ],
    },
    {
      heading: 'Empat penjumlah penuh dirangkai',
      body: [
        'Untuk menjumlahkan dua bilangan 4 bit, empat penjumlah penuh dipasang berjajar, satu untuk setiap posisi bit. Carry keluar setiap penjumlah menjadi carry masuk penjumlah di kirinya. Cara ini disebut penjumlah ripple-carry, karena carry "beriak" dari kanan ke kiri.',
      ],
      steps: [
        { text: 'Pengaturan awal 11 + 6 dengan C_in = 0, mulai dari bit 0:', formula: 'bit 0: 1 + 0 + 0 = 1 → S<sub>0</sub> = 1, carry 0' },
        { text: 'Bit 1:', formula: 'bit 1: 1 + 1 + 0 = 2 → S<sub>1</sub> = 0, carry 1' },
        { text: 'Bit 2:', formula: 'bit 2: 0 + 1 + 1 = 2 → S<sub>2</sub> = 0, carry 1' },
        { text: 'Bit 3:', formula: 'bit 3: 1 + 0 + 1 = 2 → S<sub>3</sub> = 0, carry 1' },
        { text: 'Hasil 4 bit adalah 0001 dan carry keluar 1. Carry keluar itu bernilai 16, jadi seluruhnya 16 + 1 = 17 = 11 + 6.' },
      ],
    },
    {
      heading: 'Luap (overflow)',
      body: [
        'Hasil 4 bit paling besar 15. Bila A + B + C_in lebih dari 15, carry keluar dari bit 3 bernilai 1 dan hasil 4 bit tidak lagi sama dengan jumlah sebenarnya. Keadaan ini disebut luap (overflow). Hasil 4 bit lalu sama dengan jumlah dikurangi 16.',
      ],
      formulas: ['hasil 4 bit = A + B + C<sub>in</sub> − 16 × C<sub>out</sub>'],
      steps: [
        { text: 'Pengaturan awal:', formula: '11 + 6 + 0 = 17 → hasil 4 bit = 17 − 16 = 1, C<sub>out</sub> = 1' },
        { text: 'Jumlah terbesar yang mungkin:', formula: '15 + 15 + 1 = 31 → hasil 4 bit = 31 − 16 = 15 (1111<sub>2</sub>), C<sub>out</sub> = 1' },
        { text: 'Tanpa luap, misalnya 5 + 3 + 0 = 8: hasil 4 bit 1000, C_out = 0.' },
      ],
    },
    {
      heading: 'Carry harus merambat',
      body: [
        'Penjumlah di bit 1 baru tahu hasil akhirnya setelah carry dari bit 0 datang, bit 2 menunggu bit 1, dan seterusnya. Carry harus melewati semua tingkat secara berurutan, sehingga setiap tambahan bit menambah waktu tunggu.',
        'Kasus terlama adalah ketika carry merambat dari bit 0 sampai keluar dari bit 3, misalnya A = 15, B = 0, C_in = 1: setiap tingkat menerima carry 1 dan meneruskan carry 1. Hasil 4 bitnya 0000 dengan carry keluar 1 (jumlah 16).',
        'Prosesor nyata memakai cara yang lebih cepat untuk bilangan yang panjang, misalnya menghitung carry lebih dahulu (carry-lookahead). Simulasi ini hanya menunjukkan keadaan akhir; waktu tunda gerbang tidak dimodelkan.',
      ],
    },
    {
      heading: 'Membaca gambar',
      body: [
        'Baris atas adalah bit A, baris kedua bit B, dengan bobot 8, 4, 2, 1 tertulis di atasnya. Setiap kotak PP adalah satu penjumlah penuh. Kawat mendatar di antara kotak membawa carry dari kanan ke kiri, dan kotak kecil di atas kawat itu menunjukkan nilai carry-nya.',
        'C_in masuk dari kanan, C_out keluar di kiri dengan bobot 16. Bit hasil ada di bawah setiap kotak. Kawat hijau bernilai 1 dan kawat abu-abu bernilai 0. Bila terjadi luap, C_out diberi bingkai merah dan peringatan muncul di bawah.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal (11 + 6, C_in = 0), ikuti carry dari kanan ke kiri dan cocokkan dengan layar: hasil 4 bit 0001, C_out = 1, jumlah 17.',
    'Atur A = 5 dan B = 3. Berapa hasil 4 bitnya, dan apakah terjadi luap? (1000 = 8, tanpa luap) Lewat berapa tingkat carry 1 merambat? (tiga tingkat: carry keluar dari bit 0, 1, dan 2)',
    'Atur A = 9 dan B = 6. Mengapa tidak ada satu pun carry? (setiap posisi hanya punya satu bit 1: 1001 + 0110 = 1111 = 15)',
    'Atur A = 10. Berapa B terkecil yang membuat luap? (B = 6, karena 10 + 6 = 16; hasil 4 bit 0000)',
    'Atur A = 15, B = 0, dan C_in = 1. Perhatikan bahwa carry 1 melewati keempat tingkat. Berapa hasil 4 bit dan C_out? (0000 dan 1)',
    'Atur A = 15, B = 15, dan C_in = 1. Periksa bahwa hasil 4 bit = 31 − 16 = 15.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/cmos'),
  animated: false,
  play: 'vin',
  sliders: [
    { id: 'vdd', label: 'Tegangan catu (V_DD)', kind: 'range', unit: 'V', min: 1, max: 5, step: 0.1, default: 1.8 },
    { id: 'vt', label: 'Tegangan ambang (V_t)', kind: 'range', unit: 'V', min: 0.2, max: 1, step: 0.1, default: 0.5 },
    { id: 'vin', label: 'Tegangan masukan (V_in)', kind: 'range', unit: '% V_DD', min: 0, max: 100, step: 5, default: 25 },
    { id: 'freq', label: 'Frekuensi (f)', kind: 'range', unit: 'MHz', min: 10, max: 1000, step: 10, default: 100 },
  ],
  lesson: [
    {
      heading: 'Inverter CMOS',
      body: [
        'Gerbang NOT pada chip modern dibuat dari dua transistor MOS: transistor PMOS di antara catu V_DD dan keluaran, dan transistor NMOS di antara keluaran dan titik nol (ground). Gerbang kedua transistor disambung menjadi satu masukan. Pasangan PMOS dan NMOS ini disebut CMOS (complementary MOS).',
        'NMOS menghantar bila tegangan masukan lebih besar dari tegangan ambang V_t. PMOS menghantar bila masukan lebih rendah dari V_DD dikurangi V_t. Saat masukan 0, PMOS menghantar dan NMOS putus, sehingga keluaran tersambung ke V_DD (tingkat 1). Saat masukan V_DD, keadaannya terbalik dan keluaran 0.',
        'Pada kedua keadaan itu selalu ada satu transistor yang putus, sehingga tidak ada arus tetap dari catu ke ground (pada model ideal; chip nyata masih punya arus bocor kecil). Inilah alasan CMOS hemat daya saat tidak berganti keadaan.',
      ],
    },
    {
      heading: 'Kurva transfer tegangan',
      body: [
        'Kurva transfer menunjukkan V_out untuk setiap V_in dari 0 sampai V_DD. Model simulasi memakai transistor hukum kuadrat yang sama kuat, dengan ambang V_t yang sama besar untuk keduanya.',
        'Selama V_in tidak lebih dari V_t, NMOS putus dan V_out = V_DD. Di atas V_t, NMOS mulai menghantar (jenuh) sementara PMOS masih linear, sehingga V_out turun perlahan. Tepat di V_DD/2 kedua transistor jenuh; pada model ideal penguatannya tak hingga, sehingga kurva tegak di situ. Sisi atas kurva adalah cerminan sisi bawahnya.',
      ],
      formulas: [
        'V<sub>t</sub> &lt; V<sub>in</sub> &lt; V<sub>DD</sub>/2:  a = V<sub>DD</sub> − V<sub>t</sub> − V<sub>in</sub>,  b = V<sub>in</sub> − V<sub>t</sub>,  V<sub>out</sub> = V<sub>DD</sub> − (a − √(a² − b²))',
        'V<sub>out</sub>(V<sub>in</sub>) = V<sub>DD</sub> − V<sub>out</sub>(V<sub>DD</sub> − V<sub>in</sub>)  (simetri)',
      ],
      steps: [
        { text: 'Pengaturan awal, V_DD = 1,8 V, V_t = 0,5 V, V_in = 25 % = 0,450 V. V_in di bawah V_t, jadi NMOS putus:', formula: 'V<sub>out</sub> = V<sub>DD</sub> = 1,800 V' },
        { text: 'V_in = 35 % = 0,630 V (NMOS jenuh, PMOS linear):', formula: 'a = 0,670 V,  b = 0,130 V,  V<sub>out</sub> = 1,8 V − (0,670 − √(0,670² − 0,130²)) V = 1,787 V' },
        { text: 'V_in = 50 % = 0,900 V: kedua transistor jenuh dan layar menampilkan V_out = V_DD/2 = 0,900 V.' },
        { text: 'V_in = 65 % = 1,170 V (NMOS linear, PMOS jenuh), dari simetri: V_out = 1,8 V − 1,787 V = 0,013 V.' },
      ],
    },
    {
      heading: 'Batas derau',
      body: [
        'Sinyal di dalam chip tidak pernah tepat 0 atau V_DD; selalu ada gangguan kecil (derau). Gerbang tetap membaca tingkat logika dengan benar selama masukan berada di luar daerah curam kurva.',
        'Batas daerah curam diambil di titik-titik ketika kemiringan kurva tepat −1. Masukan sampai V_IL masih dibaca 0, dan masukan mulai V_IH dibaca 1. Batas derau adalah seberapa besar gangguan yang boleh menumpang pada keluaran gerbang sebelumnya (0 atau V_DD) tanpa keluar dari daerah aman itu.',
      ],
      formulas: [
        'V<sub>IL</sub> = (3V<sub>DD</sub> + 2V<sub>t</sub>) / 8,  V<sub>IH</sub> = V<sub>DD</sub> − V<sub>IL</sub>',
        'NM<sub>L</sub> = V<sub>IL</sub> − 0,  NM<sub>H</sub> = V<sub>DD</sub> − V<sub>IH</sub>',
      ],
      steps: [
        { text: 'Pengaturan awal:', formula: 'V<sub>IL</sub> = (3 × 1,8 V + 2 × 0,5 V) / 8 = 0,800 V,  V<sub>IH</sub> = 1,000 V' },
        { text: 'Kedua batas derau sama besar karena modelnya simetris:', formula: 'NM<sub>L</sub> = NM<sub>H</sub> = 0,800 V' },
        { text: 'Dengan V_t = 0,3 V, V_IL turun menjadi 0,750 V dan V_IH naik menjadi 1,050 V: daerah curam melebar, batas derau mengecil.' },
      ],
    },
    {
      heading: 'Ambang harus di bawah V_DD/2',
      body: [
        'Rumus model ini hanya berlaku bila V_t kurang dari V_DD/2. Bila V_t sama dengan atau lebih dari V_DD/2, ada nilai masukan di sekitar V_DD/2 yang membuat kedua transistor putus sekaligus dan keluaran tidak lagi ditentukan oleh rumus ini.',
        'Karena itu, bila pilihan V_t terlalu besar, simulasi memakai kelipatan 0,1 V terbesar yang masih di bawah V_DD/2 dan menuliskannya di layar. Contohnya V_DD = 1,0 V dengan V_t = 0,5 V: simulasi memakai V_t = 0,4 V, sehingga V_IL = 0,475 V dan V_IH = 0,525 V.',
      ],
    },
    {
      heading: 'Daya dinamis',
      body: [
        'Keluaran gerbang selalu menggerakkan kapasitansi kecil C, misalnya gerbang transistor berikutnya dan kawat penghubung. Simulasi memakai C = 10 fF, nilai ilustrasi. Setiap kali keluaran naik ke V_DD, catu memberikan energi C V_DD². Separuhnya tersimpan di C dan separuhnya hilang sebagai panas di PMOS; saat keluaran turun lagi, energi yang tersimpan hilang sebagai panas di NMOS.',
        'Jika keluaran naik dan turun sekali setiap siklus jam (aktivitas α = 1), daya rata-ratanya sebanding dengan frekuensi dan dengan kuadrat tegangan catu.',
      ],
      formulas: ['P = α C V<sub>DD</sub><sup>2</sup> f,  energi tiap pengisian = C V<sub>DD</sub><sup>2</sup>'],
      steps: [
        { text: 'Pengaturan awal, f = 100 MHz:', formula: 'C V<sub>DD</sub><sup>2</sup> = 10 fF × (1,8 V)<sup>2</sup> = 32,4 fJ,  P = 32,4 fJ × 100 MHz = 3,24 μW' },
        { text: 'Bila V_DD dibuat separuhnya, 0,9 V (di luar jangkauan penggeser), daya menjadi seperempatnya:', formula: 'P = 10 fF × (0,9 V)<sup>2</sup> × 100 MHz = 0,810 μW' },
        { text: 'Karena itu menurunkan tegangan catu adalah cara yang sangat efektif untuk menghemat daya chip. Ada harganya: batas derau ikut mengecil, dan pada transistor nyata gerbang juga menjadi lebih lambat.' },
      ],
    },
    {
      heading: 'Membaca gambar dan batas model',
      body: [
        'Kiri: kurva transfer kuning, garis abu-abu putus-putus V_out = V_in, garis biru putus-putus V_IL dan V_IH dengan titik kemiringan −1, kurung biru di bawah sumbu untuk NM_L dan NM_H, dan titik merah muda untuk V_in yang dipilih. Kanan: rangkaian inverter. Kanal transistor yang menghantar berwarna (hijau linear, oranye jenuh), yang putus abu-abu.',
        'Inverter nyata punya penguatan terhingga, modulasi panjang kanal, transistor yang tidak persis sama kuat, dan arus bocor. Batas derau di sini berasal dari model ideal sehingga hanya menunjukkan tren. Frekuensi tinggi dibatasi oleh waktu tunda gerbang yang tidak dimodelkan; rumus P = α C V_DD² f hanya berlaku bila gerbang sempat selesai berganti pada setiap siklus.',
      ],
    },
  ],
  tryThis: [
    'Dengan pengaturan awal, cocokkan V_IL, V_IH, dan batas derau dengan layar (0,800 V, 1,000 V, NM_L = NM_H = 0,800 V) serta daya dinamisnya (3,24 μW).',
    'Atur V_in = 50 %. Berapa V_out, dan di daerah mana kedua transistor? (0,900 V, keduanya jenuh)',
    'Atur V_in = 35 % lalu 65 %. Periksa bahwa kedua V_out berjumlah V_DD (1,787 V + 0,013 V = 1,800 V). Transistor mana yang jenuh pada masing-masing?',
    'Atur V_DD = 1,0 V dan V_t = 0,5 V. Mengapa layar memakai V_t = 0,4 V? Berapa V_IL dan V_IH? (0,475 V dan 0,525 V)',
    'Dengan f = 100 MHz, bandingkan daya pada V_DD = 2,0 V dan V_DD = 1,0 V. (4,00 μW dan 1,00 μW: tegangan separuh, daya seperempat)',
    'Pada V_DD = 1,8 V, naikkan f dari 100 MHz ke 200 MHz. Berapa dayanya sekarang? (6,48 μW, dua kali lipat)',
    'Atur V_DD = 5,0 V dan V_t = 1,0 V. Hitung V_IL = (3 × 5,0 V + 2 × 1,0 V) / 8 dan cocokkan dengan layar (2,125 V).',
  ],
};

const manifest: ModuleManifest = {
  id: 'digital-logic',
  title: 'Rangkaian Logika Digital: Gerbang, Penjumlah, dan Inverter CMOS',
  summary:
    'Atur masukan gerbang, bilangan penjumlah biner, dan tegangan inverter CMOS untuk melihat tabel kebenaran, penjumlahan bit demi bit, kurva transfer, batas derau, dan daya dinamis.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
