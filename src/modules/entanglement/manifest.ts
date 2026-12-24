import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-entanglement-design.md. Numbers in the lessons match the screen.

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

const model: Slider = {
  id: 'source',
  label: 'Pasangan foton',
  kind: 'choice',
  options: [
    { value: 'quantum', label: 'Terjerat (kuantum)' },
    { value: 'hidden', label: 'Membawa petunjuk' },
  ],
  default: 'quantum',
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pairs'),
  sliders: [
    {
      id: 'source',
      label: 'Yang dikirim',
      kind: 'choice',
      options: [
        { value: 'photon', label: 'Foton terjerat' },
        { value: 'glove', label: 'Sarung tangan' },
      ],
      default: 'photon',
    },
    range('angleA', 'Sudut pengukur A', '°', 0, 90, 15, 0),
    range('angleB', 'Sudut pengukur B', '°', 0, 90, 15, 0),
  ],
  lesson: [
    {
      heading: 'Sepasang foton',
      body: [
        'Foton adalah butir cahaya. Dengan kristal khusus, dua foton bisa dibuat bersamaan sebagai satu pasangan. Yang satu dikirim ke pengukur A, yang lain ke pengukur B.',
        'Setiap pengukur punya arah yang bisa diputar. Untuk setiap foton hasilnya hanya dua: lolos atau ditolak. Tekan Mulai untuk mengirim 40 pasangan.',
      ],
    },
    {
      heading: 'Acak, tetapi kompak',
      body: [
        'Lihat baris A saja. Hijau dan jingganya acak, seperti lemparan koin. Baris B juga begitu. Sekarang bandingkan keduanya: bila sudutnya sama, setiap kolom warnanya sama.',
        'Pasangan yang hasilnya berhubungan seperti ini disebut terjerat.',
      ],
      steps: [
        { text: 'Kedua sudut 0°, A lolos:', formula: '16 dari 40' },
        { text: 'Hasil A dan B sama:', formula: '40 dari 40' },
      ],
    },
    {
      heading: 'Bukankah itu seperti sarung tangan?',
      body: [
        'Masukkan sepasang sarung tangan ke dua kotak, lalu kirim ke dua kota. Begitu kotak A dibuka dan isinya sarung kanan, kita langsung tahu isi kotak B sarung kiri. Tidak ada yang aneh, karena isinya sudah pasti sejak dimasukkan.',
        'Mungkin foton juga begitu: hasilnya sudah ditentukan sejak awal, hanya kita yang belum tahu. Selama kedua sudut sama, dugaan ini cocok dengan percobaan.',
      ],
    },
    {
      heading: 'Putar salah satu pengukur',
      body: ['Foton punya sesuatu yang tidak dimiliki sarung tangan: ia bisa ditanya dari banyak arah. Bila sudut A dan B berbeda, hasilnya tidak selalu sama lagi.'],
      steps: [
        { text: 'Beda 30°, peluang sama 75%:', formula: '32 dari 40' },
        { text: 'Beda 45°, peluang sama 50%:', formula: '20 dari 40' },
        { text: 'Beda 90°:', formula: '0 dari 40, selalu berlawanan' },
      ],
    },
    {
      heading: 'Dugaan itu ternyata bisa diuji',
      body: [
        'Pada tahun 1964 John Bell menunjukkan bahwa sudut yang berbeda-beda bisa membedakan keduanya. Bila hasilnya sudah ditentukan sejak awal dan kedua sisi tidak saling memengaruhi, kecocokannya punya batas. Percobaan melewati batas itu. Caranya ada di tingkat Menengah dan Lanjut.',
      ],
    },
    {
      heading: 'Bisa untuk mengirim pesan?',
      body: [
        'Tidak. A tidak bisa memilih hasilnya lolos atau ditolak. B hanya melihat deretan acak, dengan peluang lolos tetap separuh, apa pun sudut yang dipilih A. Kecocokannya baru terlihat setelah kedua catatan dibandingkan, dan catatan itu harus dikirim dengan cara biasa, misalnya lewat telepon.',
      ],
    },
  ],
  tryThis: [
    'Setel kedua sudut ke 45°, lalu keduanya ke 90°. Apakah hasilnya masih selalu sama?',
    'Biarkan B di 0° dan ubah A dari 0° ke 30°. Dari baris B saja, bisakah kamu tahu bahwa A berubah?',
    'Pada beda sudut berapa hasil A dan B selalu berlawanan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/curve'),
  sliders: [
    model,
    range('angleA', 'Sudut A', '°', 0, 90, 7.5, 0),
    range('angleB', 'Sudut B', '°', 0, 90, 7.5, 22.5),
    range('pairs', 'Banyak pasangan', '', 20, 1000, 20, 400),
  ],
  lesson: [
    {
      heading: 'Seberapa sering sama?',
      body: [
        'Untuk pasangan foton terjerat di sini, teori kuantum meramalkan peluang hasil sama dari beda sudutnya saja, Δ = a − b.',
        'Tekan Mulai dan lihat titik putih mendekati kurva ungu saat pasangannya bertambah.',
      ],
      formulas: ['P<sub>sama</sub> = cos²Δ'],
      steps: [
        { text: 'Δ = 22,5°:', formula: 'cos² 22,5° = 85,4%' },
        { text: 'Dari 400 pasangan di sini:', formula: '331 sama, yaitu 82,8%' },
      ],
    },
    {
      heading: 'Korelasi',
      body: ['Beri nilai +1 untuk lolos dan −1 untuk ditolak, lalu kalikan hasil A dan B. Rata-rata hasil kalinya disebut korelasi E. Nilainya 1 bila selalu sama, −1 bila selalu berlawanan, dan 0 bila tidak berhubungan.'],
      formulas: ['E = P<sub>sama</sub> − P<sub>beda</sub> = cos 2Δ'],
      steps: [
        { text: 'Δ = 22,5°:', formula: 'E = cos 45° = 0,707' },
        { text: 'Δ = 45°:', formula: 'E = cos 90° = 0' },
      ],
    },
    {
      heading: 'Dugaan lain: petunjuk tersembunyi',
      body: [
        'Andaikan tiap foton membawa petunjuk sejak dari sumbernya, dan pasangannya membawa petunjuk yang sama. Contoh sederhana: di petunjuk tertulis satu arah. Foton lolos bila arah itu kurang dari 45° dari arah pengukur, selain itu ditolak.',
        'Pilih "Membawa petunjuk" untuk melihat cakramnya.',
      ],
      formulas: ['P<sub>sama</sub> = 1 − Δ / 90°'],
      steps: [
        { text: 'Δ = 0°:', formula: '100%, sama seperti kuantum' },
        { text: 'Δ = 22,5°:', formula: '75%, bukan 85,4%' },
        { text: 'Δ = 67,5°:', formula: '25%, bukan 14,6%' },
      ],
    },
    {
      heading: 'Bisakah petunjuk lain berhasil?',
      body: [
        'Tidak, dan alasannya cukup singkat. Bandingkan arah 0°, 22,5°, dan 45°. Bila jawaban untuk ketiga arah sudah tertulis, jawaban 0° dan 45° hanya bisa berbeda kalau ada perubahan di langkah pertama, di langkah kedua, atau di salah satunya. Jadi peluang berbeda untuk 45° paling besar adalah jumlah kedua langkah.',
      ],
      formulas: ['P<sub>beda</sub>(45°) ≤ P<sub>beda</sub>(22,5°) + P<sub>beda</sub>(22,5°)'],
      steps: [
        { text: 'Ramalan kuantum untuk satu langkah:', formula: '1 − 85,4% = 14,6%' },
        { text: 'Batas menurut petunjuk apa pun:', formula: '2 × 14,6% = 29,3%' },
        { text: 'Ramalan kuantum untuk 45°:', formula: '50%, melewati batas' },
      ],
    },
    {
      heading: 'Mengapa perlu banyak pasangan?',
      body: ['Setiap pasangan hanya memberi "sama" atau "beda". Dengan sedikit pasangan, kebetulan masih berpengaruh besar. Garis putih tegak di grafik menunjukkan ketidakpastiannya, yang mengecil sebanding dengan 1/√N.'],
      steps: [
        { text: 'Petunjuk, Δ = 22,5°, 20 pasangan:', formula: '12 sama, 60%' },
        { text: 'Petunjuk, 1.000 pasangan:', formula: '748 sama, 74,8%' },
      ],
    },
    {
      heading: 'Pasangan sungguhan',
      body: [
        'Foton terjerat biasanya dibuat dengan menembakkan laser ke kristal tertentu. Sebagian kecil foton laser berubah menjadi dua foton dengan energi lebih rendah. Pengukurnya berupa pemisah polarisasi dengan dua detektor, supaya hasil "ditolak" pun tercatat.',
      ],
    },
  ],
  tryThis: [
    'Di beda sudut berapa pada penggeser kurva ungu dan garis kuning paling berjauhan?',
    'Pilih A 22,5° dan B 45°, lalu A 0° dan B 45°. Cocokkan hasilnya dengan batas 29,3% untuk hasil berbeda.',
    'Setel petunjuk dengan beda 22,5°. Bandingkan 20 dan 1.000 pasangan. Mana yang lebih dekat ke 75%?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/bell'),
  sliders: [
    model,
    range('step', 'Langkah sudut θ', '°', 0, 45, 2.5, 22.5),
    range('visibility', 'Visibilitas V', '%', 50, 100, 1, 95),
    range('pairs', 'Banyak pasangan', '', 200, 8000, 200, 2000),
  ],
  lesson: [
    {
      heading: 'Uji CHSH',
      body: [
        'Pada tahun 1969 Clauser, Horne, Shimony, dan Holt menyusun uji yang bisa dilakukan di laboratorium. A memilih satu dari dua sudut, a atau a′. B memilih b atau b′. Pilihannya acak untuk setiap pasangan, jadi ada empat susunan dan empat korelasi.',
        'Tekan Mulai untuk mengumpulkan datanya.',
      ],
      formulas: ['S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′)', 'a = 0, b = θ, a′ = 2θ, b′ = 3θ'],
    },
    {
      heading: 'Mengapa batasnya 2?',
      body: ['Andaikan keempat jawaban sudah ada pada setiap pasangan, masing-masing +1 atau −1, dan jawaban satu sisi tidak bergantung pada pilihan sisi lain. Kumpulkan suku-sukunya:'],
      formulas: ['A (B − B′) + A′ (B + B′)', '|S| ≤ 2'],
      steps: [
        { text: 'Bila B = B′:', formula: 'suku pertama 0, suku kedua ±2' },
        { text: 'Bila B = −B′:', formula: 'suku pertama ±2, suku kedua 0' },
        { text: 'Setiap pasangan bernilai +2 atau −2:', formula: 'rata-ratanya paling besar 2' },
      ],
    },
    {
      heading: 'Ramalan kuantum',
      body: ['Dengan E = cos 2Δ, tiga susunan berbeda sudut θ dan satu susunan berbeda 3θ.'],
      formulas: ['S = 3 cos 2θ − cos 6θ', 'S<sub>maks</sub> = 2√2 ≈ 2,83'],
      steps: [
        { text: 'θ = 22,5°:', formula: '3 × 0,707 + 0,707 = 2,83' },
        { text: 'θ = 10°:', formula: 'S = 2,32' },
        { text: 'θ = 35°:', formula: 'S = 1,89, tidak melewati 2' },
      ],
    },
    {
      heading: 'Gangguan',
      body: ['Sumber dan pengukur sungguhan tidak sempurna. Visibilitas V menyatakan seberapa jelas korelasinya: 100% untuk pasangan sempurna, 0% untuk hasil yang tidak berhubungan. Semua korelasi dikalikan V.'],
      formulas: ['S = V × 2√2', 'V > 1/√2 ≈ 70,7%'],
      steps: [
        { text: 'V = 95%:', formula: 'S = 0,95 × 2,83 = 2,69' },
        { text: 'V = 70%:', formula: 'S = 1,98, batas 2 tidak terlewati' },
      ],
    },
    {
      heading: 'Seberapa yakin?',
      body: ['S diukur dari hitungan, jadi ada ketidakpastiannya. Untuk setiap korelasi dengan n pasangan:'],
      formulas: ['σ<sub>E</sub> = √[(1 − E²) / n]', 'σ<sub>S</sub> = √(jumlah keempat σ<sub>E</sub>²)'],
      steps: [
        { text: 'V 95%, 200 pasangan di sini:', formula: 'S = 2,69 ± 0,21, 3,3 kali ketidakpastian di atas 2' },
        { text: 'V 95%, 2.000 pasangan di sini:', formula: 'S = 2,65 ± 0,07, 9,8 kali' },
      ],
    },
    {
      heading: 'Celah dalam percobaan',
      body: [
        'Bila banyak foton tidak tercatat, yang tercatat bisa saja bukan contoh yang mewakili. Untuk uji ini dengan foton yang terjerat penuh, kira-kira 83% foton harus tercatat agar celah itu tertutup. Kedua sisi juga harus cukup jauh, supaya tidak ada sinyal secepat cahaya yang sempat memberi tahu pilihan sudut sisi lain.',
        'Pada tahun 2015 tiga kelompok, di Delft, Wina, dan Boulder, menutup kedua celah itu sekaligus. Percobaan Delft memakai elektron di dua berlian berjarak 1,3 km dan mendapat S = 2,42 ± 0,20. John Clauser, Alain Aspect, dan Anton Zeilinger menerima Nobel Fisika 2022 untuk percobaan foton terjerat.',
      ],
    },
    {
      heading: 'Apa yang sebenarnya terbukti?',
      body: [
        'Yang tersingkir adalah gabungan tiga anggapan: hasilnya ditentukan oleh sesuatu yang dibawa dari sumber, satu sisi tidak dipengaruhi pilihan sisi lain, dan pilihan sudutnya tidak berkaitan dengan sumber. Paling sedikit satu harus dilepas.',
        'Uji Bell tidak menunjukkan yang mana, dan tidak membuktikan bahwa ada pengaruh yang lebih cepat daripada cahaya. Para ahli masih berbeda pendapat tentang artinya.',
      ],
    },
    {
      heading: 'Tetap tidak bisa mengirim pesan',
      body: ['Lihat dua angka "B lolos" di bawah gambar. Menurut teori keduanya 50%, apa pun yang dipilih A. Selisih kecilnya hanya kebetulan dan mengecil bila pasangannya ditambah. Jadi B tidak bisa membaca pilihan A dari hasilnya sendiri.'],
    },
  ],
  tryThis: [
    'Pilih "Membawa petunjuk" dengan V 100%, lalu coba beberapa langkah sudut. Adakah yang melewati 2 dengan jelas?',
    'Pada 2.000 pasangan, turunkan V sedikit demi sedikit. Pada nilai berapa pelanggarannya tidak lagi jelas, dan mengapa itu masih di atas 70,7%?',
    'Dengan foton terjerat dan θ = 35°, S tidak melewati 2. Apakah itu berarti fotonnya tidak terjerat?',
  ],
};

const manifest: ModuleManifest = {
  id: 'entanglement',
  title: 'Keterikatan Kuantum dan Uji Bell',
  summary: 'Ukur pasangan foton yang hasilnya acak tetapi kompak, bandingkan dengan petunjuk tersembunyi, lalu lampaui batas 2 dalam uji Bell.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
