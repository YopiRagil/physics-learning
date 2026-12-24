import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-24-electron-microscope-design.md. Numbers in the lessons match the screen.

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
  scene: () => import('./scenes/compare'),
  sliders: [
    {
      id: 'probe',
      label: 'Dilihat dengan',
      kind: 'choice',
      options: [
        { value: 'light', label: 'Cahaya' },
        { value: 'electron', label: 'Elektron' },
      ],
      default: 'light',
    },
    {
      id: 'shape',
      label: 'Benda',
      kind: 'choice',
      options: [
        { value: 'hair', label: 'Rambut' },
        { value: 'cell', label: 'Sel darah' },
        { value: 'bacterium', label: 'Bakteri' },
        { value: 'virus', label: 'Virus' },
        { value: 'atoms', label: 'Atom' },
      ],
      default: 'virus',
    },
    range('wavelength', 'Panjang gelombang cahaya', 'nm', 400, 700, 50, 550),
  ],
  lesson: [
    {
      heading: 'Mengapa virus tidak terlihat?',
      body: [
        'Mikroskop cahaya bisa memperlihatkan sel dan bakteri, tetapi tidak kebanyakan virus. Penyebabnya bukan lensa yang kurang kuat. Gambarnya boleh diperbesar terus, tetapi hanya menjadi noda besar yang kabur.',
        'Tekan Mulai untuk mengumpulkan gambarnya, lalu ganti "Cahaya" dengan "Elektron".',
      ],
    },
    {
      heading: 'Cahaya adalah gelombang',
      body: [
        'Gelombang laut tidak terganggu oleh sebatang lidi, tetapi terpantul oleh kapal. Cahaya juga begitu: benda yang jauh lebih kecil daripada gelombangnya hampir tidak meninggalkan jejak bentuk.',
        'Panjang gelombang cahaya tampak kira-kira 400–700 nm. Satu nanometer (nm) adalah sepersejuta milimeter.',
      ],
      steps: [
        { text: 'Cahaya hijau 550 nm, rincian terkecil yang tampak:', formula: 'sekitar 240 nm' },
        { text: 'Cahaya ungu 400 nm:', formula: 'sekitar 174 nm' },
        { text: 'Virus contoh:', formula: '100 nm, masih terlalu kecil' },
      ],
    },
    {
      heading: 'Elektron juga bergelombang',
      body: [
        'Elektron yang bergerak cepat berperilaku seperti gelombang yang sangat pendek, ribuan kali lebih pendek daripada cahaya. Karena itu elektron bisa memperlihatkan rincian yang jauh lebih kecil.',
        'Elektron tidak bisa melewati lensa kaca. Sebagai gantinya dipakai kumparan listrik yang menghasilkan medan magnet.',
      ],
    },
    {
      heading: 'Dua jenis mikroskop elektron',
      body: [
        'Mikroskop elektron pemindai menyapu permukaan benda dengan berkas yang sempit. Hasilnya gambar permukaan, misalnya sisik pada rambut. Rincian terkecilnya kira-kira 1 nm.',
        'Mikroskop elektron tembus mengirim elektron menembus irisan yang sangat tipis, kurang dari 100 nm. Alat yang baik memperlihatkan rincian sekitar 0,2 nm, cukup untuk membedakan atom emas yang berjarak 0,29 nm.',
      ],
    },
    {
      heading: 'Ada harganya',
      body: [
        'Udara menghambat elektron, jadi bagian dalam alatnya harus hampa. Benda basah harus dikeringkan atau dibekukan lebih dulu, sehingga makhluk hidup biasanya tidak bisa diamati dalam keadaan hidup. Benda yang tidak menghantarkan listrik sering dilapisi logam tipis.',
        'Gambarnya hitam putih karena elektron tidak punya warna. Warna pada foto virus di buku ditambahkan kemudian.',
      ],
    },
    {
      heading: 'Siapa pembuatnya?',
      body: ['Max Knoll dan Ernst Ruska membuat mikroskop elektron pertama pada tahun 1931 di Berlin. Ruska menerima Hadiah Nobel Fisika tahun 1986.'],
    },
  ],
  tryThis: [
    'Pilih "Cahaya", lalu coba kelima benda. Benda mana yang masih terlihat bentuknya, dan mana yang hilang?',
    'Pilih "Bakteri" dengan cahaya. Ubah panjang gelombangnya dari 700 menjadi 400 nm. Apakah ekornya makin jelas?',
    'Bisakah cahaya 400 nm memperlihatkan virus contoh ini? Bandingkan ukurannya dengan rincian terkecil.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/column'),
  sliders: [
    range('voltage', 'Tegangan pemercepat V', 'kV', 20, 200, 20, 100),
    range('current', 'Arus kumparan lensa I', 'A', 0.2, 1.4, 0.05, 0.9),
    {
      id: 'inside',
      label: 'Isi tabung',
      kind: 'choice',
      options: [
        { value: 'vacuum', label: 'Hampa' },
        { value: 'air', label: 'Berisi udara' },
      ],
      default: 'vacuum',
    },
  ],
  lesson: [
    {
      heading: 'Tegangan mempercepat elektron',
      body: [
        'Di puncak tabung, elektron dilepaskan lalu dipercepat oleh tegangan puluhan sampai ratusan kilovolt. Setiap elektron mendapat energi sebesar muatannya dikali tegangan.',
        'Tekan Mulai untuk melihat elektronnya turun ke sampel.',
      ],
      formulas: ['E<sub>k</sub> = e V'],
      steps: [
        { text: 'Pada 20 kV:', formula: 'laju 27,2% laju cahaya' },
        { text: 'Pada 100 kV:', formula: 'laju 54,8% laju cahaya' },
        { text: 'Pada 200 kV:', formula: 'laju 69,5% laju cahaya' },
      ],
    },
    {
      heading: 'Panjang gelombang de Broglie',
      body: [
        'Panjang gelombang elektron adalah tetapan Planck dibagi momentumnya. Karena lajunya dekat dengan laju cahaya, momentumnya harus dihitung dengan relativitas khusus. Caranya: ganti V dengan V*, tegangan yang sudah dikoreksi.',
      ],
      formulas: ['λ = h / p = h / √(2 m e V*)', 'V* = V [1 + e V / (2 m c²)]'],
      steps: [
        { text: 'V = 100 kV:', formula: 'V* = 109,8 kV' },
        { text: 'Panjang gelombangnya:', formula: 'λ = 3,70 pm' },
        { text: 'Tanpa koreksi:', formula: '3,88 pm, kelebihan 5%' },
        { text: 'Cahaya hijau dibagi λ ini:', formula: '550.000 / 3,70 ≈ 149.000 kali' },
      ],
    },
    {
      heading: 'Lensa dari medan magnet',
      body: [
        'Kumparan berinti besi membuat medan magnet yang kuat di celah sempit. Elektron yang melewatinya terbelok ke arah sumbu, dan berkasnya sekaligus berputar mengelilingi sumbu. Itu sebabnya sinar di gambar tampak terpuntir di dalam kumparan.',
      ],
      formulas: ['B = μ<sub>0</sub> N I / L', '1/f = e B² L / (8 m V*)'],
      steps: [
        { text: '1.000 lilitan, celah 10 mm, 0,9 A:', formula: 'B = 0,113 T' },
        { text: 'Jarak fokus pada 100 kV:', formula: 'f = 39,0 mm, sampel ada di 40 mm' },
        { text: 'Berkasnya berputar:', formula: '29°' },
      ],
    },
    {
      heading: 'Memfokuskan dengan memutar kenop',
      body: [
        'Lensa kaca difokuskan dengan digeser. Lensa magnet cukup diubah arusnya. Jarak fokus sebanding dengan 1/I², jadi arah arus tidak berpengaruh dan lensa ini selalu mengumpulkan berkas.',
      ],
      steps: [
        { text: '100 kV, arus 0,45 A:', formula: 'f = 156 mm, empat kali lebih jauh' },
        { text: '100 kV, arus 1,4 A:', formula: 'f = 16,1 mm, bertemu sebelum sampel' },
      ],
    },
    {
      heading: 'Lebih cepat, lebih sulit dibelokkan',
      body: ['Bila tegangannya dinaikkan, momentum elektron bertambah dan jarak fokusnya memanjang. Arus lensanya harus ikut dinaikkan. Karena itu tegangan dan arus pada alat sungguhan dijaga sangat tetap.'],
      steps: [{ text: 'Agar tetap fokus pada 200 kV:', formula: 'arusnya sekitar 1,3 A' }],
    },
    {
      heading: 'Mengapa harus hampa?',
      body: [
        'Pilih "Berisi udara". Elektron menabrak molekul udara berkali-kali, arahnya berubah, dan energinya berkurang. Berkasnya tidak bisa lagi difokuskan. Udara juga merusak kawat pijar yang melepaskan elektron.',
      ],
    },
    {
      heading: 'Batas model',
      body: ['Rumus jarak fokus ini berlaku untuk lensa yang lemah dan tipis dengan medan yang rata di celah. Lensa objektif sungguhan jauh lebih kuat, dan jarak fokusnya hanya beberapa milimeter.'],
    },
  ],
  tryThis: [
    'Naikkan tegangan dari 100 menjadi 160 kV tanpa mengubah arus. Di mana berkasnya sekarang bertemu?',
    'Cari arus yang memfokuskan berkas pada 40 kV. Mengapa lebih kecil daripada pada 100 kV?',
    'Naikkan tegangan sepuluh kali, dari 20 menjadi 200 kV. Mengapa panjang gelombangnya tidak menjadi sepersepuluh?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/limit'),
  sliders: [
    {
      id: 'mode',
      label: 'Pokok bahasan',
      kind: 'choice',
      options: [
        { value: 'limit', label: 'Batas lensa' },
        { value: 'scan', label: 'Memindai permukaan' },
      ],
      default: 'limit',
    },
    range('voltage', 'Lensa: tegangan V', 'kV', 60, 300, 20, 100),
    range('cs', 'Lensa: aberasi sferis Cₛ', 'mm', 0.1, 3, 0.1, 1),
    range('alpha', 'Lensa: sudut bukaan α', 'mrad', 1, 20, 1, 6),
    range('tilt', 'Pemindai: kemiringan lereng θ', '°', 0, 70, 5, 50),
  ],
  lesson: [
    {
      heading: 'Mengapa tidak sampai 4 pm?',
      body: [
        'Pada 100 kV panjang gelombang elektron hanya 3,70 pm, jauh lebih kecil daripada atom. Namun, selama puluhan tahun mikroskop elektron hanya mencapai beberapa persepuluh nanometer. Yang membatasi adalah lensanya.',
        'Tekan Mulai untuk mengikuti elektron dari satu titik di sampel.',
      ],
    },
    {
      heading: 'Difraksi ingin bukaan lebar',
      body: ['Setiap bukaan menyebarkan gelombang. Makin sempit bukaannya, makin lebar bercaknya. Untuk sudut kecil, sin α ≈ α dalam radian.'],
      formulas: ['d<sub>d</sub> = 0,61 λ / α'],
      steps: [{ text: '100 kV, α = 6 mrad:', formula: '0,61 × 3,70 pm / 0,006 = 0,38 nm' }],
    },
    {
      heading: 'Aberasi sferis ingin bukaan sempit',
      body: [
        'Lensa magnet yang simetris selalu membelokkan sinar tepi terlalu kuat. Otto Scherzer membuktikannya pada tahun 1936. Sinar tepi bertemu lebih dulu, lalu melebar menjadi bercak di bidang bayangan. Jari-jarinya sebanding dengan α pangkat tiga.',
      ],
      formulas: ['d<sub>s</sub> = C<sub>s</sub> α³'],
      steps: [
        { text: 'Cₛ = 1 mm, α = 6 mrad:', formula: '10<sup>−3</sup> × 0,006³ m = 0,22 nm' },
        { text: 'α dua kali lebih besar, 12 mrad:', formula: '1,73 nm, delapan kali' },
      ],
    },
    {
      heading: 'Bukaan terbaik',
      body: ['Kedua kabur digabung sebagai akar jumlah kuadrat. Turunannya terhadap α nol pada satu sudut, dan di situ kaburnya paling kecil.'],
      formulas: ['d = √(d<sub>d</sub>² + d<sub>s</sub>²)', 'α<sub>terbaik</sub> = (0,61 λ / (√3 C<sub>s</sub>))<sup>1/4</sup> = 0,77 (λ / C<sub>s</sub>)<sup>1/4</sup>', 'd<sub>min</sub> = 0,91 (C<sub>s</sub> λ³)<sup>1/4</sup>'],
      steps: [
        { text: '100 kV, Cₛ = 1 mm:', formula: 'α = 6,0 mrad, d = 0,43 nm' },
        { text: '300 kV, Cₛ = 1 mm:', formula: 'α = 5,1 mrad, d = 0,27 nm' },
        { text: '100 kV, Cₛ = 0,1 mm:', formula: 'α = 10,7 mrad, d = 0,24 nm' },
      ],
    },
    {
      heading: 'Dua jalan keluar',
      body: [
        'Menaikkan tegangan memperkecil λ, tetapi elektron yang terlalu cepat bisa melempar atom dari tempatnya. Cara lain adalah memperkecil Cₛ. Karena kumparan bulat tidak bisa melakukannya, dipakai lensa tambahan yang tidak bulat, yaitu kumparan berkutub banyak. Alat seperti ini berhasil diperlihatkan pada akhir 1990-an.',
        'Cₛ dipangkatkan seperempat, jadi mengecilkannya sepuluh kali hanya mempertajam gambar 1,8 kali. Dengan koreksi yang baik, mikroskop sekarang bisa lebih tajam dari 0,05 nm.',
      ],
    },
    {
      heading: 'Memindai permukaan',
      body: [
        'Pilih "Memindai permukaan". Berkas sempit menyapu sampel baris demi baris, sedangkan detektor menghitung elektron yang keluar. Terang setiap titik di layar mengikuti hitungan itu, jadi tidak ada lensa yang membentuk gambarnya. Perbesaran adalah lebar layar dibagi lebar daerah yang disapu.',
      ],
      steps: [{ text: 'Daerah 10 µm ditampilkan selebar 10 cm:', formula: 'perbesaran 10.000 kali' }],
    },
    {
      heading: 'Mengapa lereng lebih terang?',
      body: [
        'Berkas melepaskan elektron sekunder dari bahan. Energinya kecil, jadi hanya yang berasal dari beberapa nanometer teratas yang sempat keluar. Pada permukaan miring, lintasan berkas di dalam lapisan tipis itu lebih panjang dengan faktor 1/cos θ, sehingga lebih banyak elektron yang lolos.',
      ],
      formulas: ['terang(θ) / terang(0) = 1 / cos θ'],
      steps: [
        { text: 'Lereng 50°:', formula: '1,56 kali' },
        { text: 'Lereng 60°:', formula: '2 kali' },
        { text: 'Lereng 70°:', formula: '2,92 kali' },
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Aberasi warna, getaran, dan kontras sampel tidak dihitung. Gambar atom sungguhan terbentuk dari interferensi gelombang, sehingga batas yang lebih tepat memakai fungsi alih kontras. Buku lain juga memakai angka yang sedikit berbeda, bergantung pada cara menggabungkan kedua kabur.',
        'Hukum 1/cos θ gagal di dekat 90° dan di tepi tajam, yang biasanya tampak paling terang.',
      ],
    },
  ],
  tryThis: [
    'Pada 100 kV dan Cₛ = 1 mm, bandingkan α = 3, 6, dan 12 mrad. Kabur mana yang menang di setiap sudut?',
    'Pada Cₛ = 1 mm, cari tegangan dan sudut yang memisahkan atom emas (0,29 nm).',
    'Pada 100 kV, berapa Cₛ yang diperlukan agar atom emas terpisah? Jangan lupa menyesuaikan sudutnya.',
    'Pilih "Memindai permukaan", lalu cari kemiringan yang membuat lereng dua kali lebih terang.',
  ],
};

const manifest: ModuleManifest = {
  id: 'electron-microscope',
  title: 'Mikroskop Elektron',
  summary: 'Bandingkan virus dan atom yang dilihat dengan cahaya dan elektron, fokuskan berkas dengan kumparan magnet, lalu cari bukaan lensa terbaik dan pindai sebuah permukaan.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
