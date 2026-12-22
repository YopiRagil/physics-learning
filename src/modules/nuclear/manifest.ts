import { NUCLIDES, ISOTOPES } from '@/core/physics/nuclear';
import type { LevelConfig, ModuleManifest } from '@/core/types';

// Nuclear physics module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked the physics and the wording. Ideal models only: a seeded random sample for the decay law, atomic masses from a table for
// the binding energy, and a simple isotope calculation for the activity; no nuclear models, decay chains, reactors or radiation safety.
const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/decay'),
  sliders: [
    { id: 'halfLife', label: 'Waktu paruh (T½, angka model)', kind: 'range', unit: 's', min: 1, max: 10, step: 1, default: 4 },
    {
      id: 'count',
      label: 'Jumlah inti awal (N₀)',
      kind: 'choice',
      options: [
        { value: '25', label: '25 inti' },
        { value: '100', label: '100 inti' },
        { value: '400', label: '400 inti' },
      ],
      default: '100',
    },
  ],
  lesson: [
    {
      heading: 'Inti yang tidak stabil',
      body: [
        'Inti atom terdiri dari proton dan neutron. Sebagian jenis inti tidak stabil: pada suatu saat inti itu berubah menjadi inti lain sambil melepaskan partikel atau energi. Peristiwa ini disebut peluruhan, dan sifat inti yang bisa meluruh disebut radioaktif. Jenis peluruhannya (misalnya α, β, dan γ) hanya disebut di sini dan tidak dibahas.',
        'Pada layar, setiap lingkaran adalah satu inti. Lingkaran penuh berarti inti belum meluruh, lingkaran kosong berarti sudah meluruh. Kisi hanya cara menata inti agar mudah dihitung; bukan letak atom yang sebenarnya. Waktu paruh 1 sampai 10 detik adalah angka model untuk latihan, bukan waktu paruh isotop tertentu.',
      ],
    },
    {
      heading: 'Setiap inti meluruh secara acak',
      body: [
        'Kapan satu inti tertentu meluruh tidak dapat diramalkan. Inti tidak punya "jam" dan tidak mengingat sudah berapa lama ia bertahan: inti yang sudah bertahan lama tidak menjadi lebih siap meluruh. Yang ada hanya peluang. Mirip dengan melempar koin: hasil satu lemparan tidak bisa ditebak, tetapi untuk ribuan lemparan, kira-kira separuhnya angka.',
        'Karena itu pada simulasi, inti-inti di kisi meluruh pada saat yang tampak sembarang. Tidak ada cara untuk menunjuk satu lingkaran dan mengatakan kapan ia akan kosong. Yang teratur adalah perilaku kumpulan yang besar, dan itulah yang dirumuskan sebagai hukum peluruhan.',
      ],
    },
    {
      heading: 'Waktu paruh',
      body: [
        'Waktu paruh (T½) adalah waktu yang dibutuhkan agar separuh dari sejumlah besar inti meluruh. Setiap satu waktu paruh, jumlah inti yang belum meluruh menjadi setengah dari jumlah sebelumnya. Setelah n waktu paruh, bagian yang tersisa adalah (½)ⁿ, sehingga untuk waktu t sembarang:',
      ],
      formulas: ['N(t) = N<sub>0</sub> · 2<sup>−t/T<sub>½</sub></sup>'],
      steps: [
        { text: 'Setelah 1 waktu paruh tersisa 1/2 (50 %).' },
        { text: 'Setelah 2 waktu paruh tersisa 1/4 (25 %).' },
        { text: 'Setelah 3 waktu paruh tersisa 1/8 (12,5 %).' },
        { text: 'Setelah 5 waktu paruh tersisa 1/32 (3,125 %), dan itulah titik akhir simulasi ini.' },
      ],
    },
    {
      heading: 'Dua waktu paruh bukan "habis"',
      body: [
        'Kesalahan yang sering terjadi: mengira setelah dua waktu paruh semua inti sudah meluruh. Waktu paruh pertama menghabiskan separuh inti; waktu paruh kedua hanya menghabiskan separuh dari yang masih tersisa, yaitu seperempat dari jumlah awal. Jadi setelah dua waktu paruh masih tersisa 1/4, bukan 0.',
        'Kurva oranye pada grafik menunjukkan hal ini: ia terus turun tetapi tidak pernah menyentuh nol. Pada akhir simulasi (5 waktu paruh) teori masih memberi 3,125 inti dari 100. Jumlah inti hanya bisa bilangan bulat, jadi pada sampel nyata angkanya berupa bilangan bulat di sekitar nilai itu.',
      ],
    },
    {
      heading: 'Konstanta peluruhan λ',
      body: [
        'Konstanta peluruhan λ mengukur seberapa cepat inti-inti meluruh: makin besar λ, makin pendek waktu paruhnya. Hubungannya dengan waktu paruh:',
      ],
      formulas: ['λ = ln 2 / T<sub>½</sub>,  ln 2 = 0,6931'],
      steps: [
        { text: 'Dengan T½ = 4 s, λ = 0,6931 / 4 = 0,1733 per detik (1/s). Dengan T½ = 1 s, λ = 0,6931 1/s. Dengan T½ = 10 s, λ = 0,06931 1/s.' },
        { text: 'Satuan λ adalah 1/detik. Angka λ bukan "persentase yang meluruh per detik" yang tetap dari jumlah awal; yang tetap adalah peluang tiap inti, sedangkan jumlah inti yang meluruh tiap detik ikut mengecil bersama N.' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      steps: [
        { text: 'Pengaturan awal: T½ = 4 s dan N₀ = 100. Setelah t = 8 s (2 waktu paruh):', formula: 'N = 100 × 2<sup>−8/4</sup> = 100 × 2<sup>−2</sup> = 25 inti' },
        { text: 'Setelah t = 10 s (2,5 waktu paruh), bukan kelipatan bulat waktu paruh:', formula: 'N = 100 × 2<sup>−10/4</sup> = 100 × 2<sup>−2,5</sup> = 17,68 inti' },
        { text: 'Setelah t = 20 s (5 waktu paruh, akhir simulasi):', formula: 'N = 100 × 2<sup>−5</sup> = 3,125 inti' },
        { text: 'Pada simulasi dengan pengaturan awal, sampel punya 50 inti pada t = 4 s (teori 50), 29 inti pada t = 8 s (teori 25), 16 inti pada t = 12 s (teori 12,5), dan 4 inti pada t = 20 s (teori 3,125). Sampel mengikuti teori, tetapi tidak persis sama.' },
      ],
    },
    {
      heading: 'Sampel kecil dan sampel besar',
      body: [
        'Selisih antara kurva sampel (biru berundak) dan kurva teori (oranye) bukan kesalahan hitung: itulah sifat peristiwa acak. Setiap inti punya peluang 1/2 untuk meluruh dalam satu waktu paruh, mirip melempar koin sebanyak N₀ kali. Selisih khas antara sampel dan teori pada t = T½ kira-kira √N₀ / 2: sekitar 2,5 inti untuk N₀ = 25 (10 % dari 25), 5 inti untuk N₀ = 100 (5 %), dan 10 inti untuk N₀ = 400 (2,5 %).',
        'Jadi selisih mutlaknya membesar, tetapi selisih relatifnya mengecil bila N₀ makin besar. Pada pengaturan awal simulasi, sampel 25 inti punya 15 inti tersisa pada t = T½ (teori 12,5), sampel 100 inti punya 50 (teori 50), dan sampel 400 inti punya sekitar 199 (teori 200). Sampel kecil menyimpang dari hukum; sampel besar mengikutinya dengan rapi. Pada jumlah atom di benda sehari-hari (sekitar 10²⁰ atau lebih) selisih relatifnya begitu kecil sehingga hukum tampak pasti.',
      ],
    },
    {
      heading: 'Waktu paruh itu tetap',
      body: [
        'Untuk satu jenis inti, waktu paruh adalah sifat inti itu sendiri. Ia tidak bergantung pada banyaknya inti dalam sampel: sampel 25 inti dan sampel 400 inti sama-sama kehilangan separuhnya dalam satu waktu paruh (rata-rata). Waktu paruh juga hampir tidak berubah oleh suhu, tekanan, atau reaksi kimia (perubahan amat kecil hanya terjadi pada beberapa inti, misalnya yang menangkap elektron). Pada simulasi, hanya jumlah inti yang membuat kurva sampel lebih kasar atau lebih halus.',
        'Waktu paruh berbeda jauh dari satu isotop ke isotop lain, dari sepersekian detik sampai miliaran tahun; tingkat Lanjut memakai beberapa contoh nyata. Pada simulasi ini, bilangan acak yang dipakai tetap untuk setiap pengaturan, jadi gambar yang sama selalu muncul pada pengaturan yang sama. Mengubah waktu paruh hanya meregangkan sumbu waktu (gambarnya sama persis; hanya angka detik dan λ yang berubah).',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Tekan Mulai: inti meluruh satu per satu sampai 5 waktu paruh, lalu simulasi berhenti. Waktu pada layar diatur agar satu putaran penuh berlangsung sekitar 13 detik, sehingga untuk T½ kecil waktu layar lebih lambat daripada waktu sebenarnya dan untuk T½ besar lebih cepat (angkanya tertulis di catatan). Garis putus-putus vertikal pada grafik menandai tiap waktu paruh, dan bulatan oranye menunjukkan N₀, N₀/2, N₀/4, dan seterusnya.',
        'Kolom angka menampilkan sisa menurut teori, sisa pada sampel, dan selisihnya. Posisi inti yang meluruh di kisi tidak berarti apa-apa; yang diamati hanya jumlahnya. Tidak dibahas di sini: jenis peluruhan, rantai peluruhan, energi yang dilepas, dan dosis atau keselamatan radiasi.',
      ],
    },
  ],
  tryThis: [
    'Pakai pengaturan awal (T½ = 4 s, 100 inti), tekan Mulai, dan perhatikan saat t = 4 s. Berapa sisa menurut teori dan berapa pada sampel? Lalu perhatikan t = 8 s: apakah tersisa nol, atau seperempat?',
    'Biarkan simulasi sampai selesai. Setelah 5 waktu paruh, apakah semua inti sudah meluruh? Hitung 100 × 2⁻⁵ dan cocokkan dengan kolom "Sisa menurut teori".',
    'Pilih 25 inti, lalu 400 inti, dan bandingkan selisih sampel − teori dibagi N₀ (dalam persen) pada akhir simulasi dan pada t = T½. Pada jumlah mana kurva biru paling dekat dengan kurva oranye relatif terhadap N₀? Mengapa?',
    'Ubah T½ dari 4 s ke 8 s dengan 100 inti. Apa yang berubah pada grafik dan apa yang tidak berubah? Berapa λ yang tertulis, dan apakah cocok dengan 0,6931 / T½?',
    'Dengan 100 inti dan T½ = 4 s, pada t berapa tersisa 12,5 inti menurut teori? Cocokkan dengan hitunganmu.',
    'Perhatikan satu lingkaran di kisi. Bisakah kamu meramalkan kapan ia kosong? Mengapa jumlah seluruh kisi tetap mengikuti hukum yang rapi walaupun tiap inti acak?',
    'Pilih 25 inti dan lihat akhir simulasi: teori memberi 0,78 inti, sedangkan sampel menunjukkan bilangan bulat. Mengapa angka teori boleh berupa pecahan padahal jumlah inti tidak?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/binding'),
  animated: false,
  sliders: [
    {
      id: 'nuclide',
      label: 'Inti',
      kind: 'choice',
      options: NUCLIDES.map((n) => ({ value: n.id, label: `${n.name} (${n.symbol})` })),
      default: 'he4',
    },
  ],
  lesson: [
    {
      heading: 'Proton, neutron, dan nomor massa',
      body: [
        'Inti atom tersusun dari proton (bermuatan positif) dan neutron (tidak bermuatan), yang bersama-sama disebut nukleon. Jumlah proton adalah nomor atom Z, jumlah neutron adalah N, dan jumlah nukleon adalah nomor massa A = Z + N. Gaya listrik antar proton saling menolak, tetapi gaya inti yang kuat dan berjangkauan pendek menahan nukleon tetap bersama.',
        'Pada gambar, titik merah penuh adalah proton dan lingkaran biru adalah neutron. Untuk inti dengan banyak nukleon, gambarnya skema berisi paling banyak 60 titik dengan perbandingan proton dan neutron yang dijaga; jumlah sebenarnya tertulis di bawah gambar.',
      ],
      formulas: ['A = Z + N'],
    },
    {
      heading: 'Cacat massa: inti lebih ringan daripada penyusunnya',
      body: [
        'Bila massa semua proton dan neutron penyusun inti dijumlahkan, hasilnya selalu lebih besar daripada massa inti yang sebenarnya. Selisihnya disebut cacat massa (Δm). Massa inti lebih kecil daripada jumlah penyusunnya; inti tidak "memiliki lebih banyak" massa.',
        'Pada tabel massa, yang tercantum adalah massa atom netral (inti ditambah elektron). Karena itu perhitungan di sini memakai massa atom hidrogen-1 sebagai pengganti massa proton: massa elektron pada atom H-1 saling menghapus massa elektron pada atom yang dihitung, dan energi ikat elektron yang sangat kecil diabaikan. Satuan massanya u (satuan massa atom).',
      ],
      formulas: ['Δm = Z · m(H-1) + N · m<sub>n</sub> − m(atom)'],
    },
    {
      heading: 'Energi ikat: energi untuk memisahkan',
      body: [
        'Dari modul Relativitas Khusus: massa m setara dengan energi mc². Cacat massa itulah energi ikat. Energi ikat adalah energi yang harus diberikan dari luar untuk memisahkan inti menjadi proton dan neutron yang bebas dan diam. Bukan energi yang "dikandung" atau tersimpan di dalam inti; justru inti yang terikat punya energi yang lebih rendah daripada nukleon yang terpisah, dan selisihnya itulah yang tampak sebagai massa yang hilang.',
        'Faktor ubah satuan: 1 u setara dengan 931,494 MeV (1 MeV = satu juta elektronvolt).',
      ],
      formulas: ['E<sub>ikat</sub> = Δm · c² = Δm · 931,494 MeV/u'],
    },
    {
      heading: 'Contoh hitungan: helium-4',
      steps: [
        { text: 'He-4 punya Z = 2 dan N = 2. Massa penyusunnya (dibulatkan):', formula: '2 × 1,00782503 + 2 × 1,00866492 = 2,01565006 + 2,01732984 = 4,03297990 u' },
        { text: 'Massa atom He-4 menurut tabel 4,00260325 u, jadi cacat massa:', formula: 'Δm = 4,03297990 − 4,00260325 = 0,03037665 u' },
        { text: 'Ubah ke energi:', formula: 'E<sub>ikat</sub> = 0,03037664 × 931,494 = 28,296 MeV' },
        { text: 'Bagi dengan jumlah nukleon A = 4 untuk mendapat energi ikat per nukleon:', formula: 'E<sub>ikat</sub> / A = 28,296 / 4 = 7,074 MeV' },
      ],
    },
    {
      heading: 'Energi ikat per nukleon dan kurvanya',
      body: [
        'Untuk membandingkan inti yang ukurannya berbeda dipakai energi ikat per nukleon, yaitu energi ikat dibagi A: energi rata-rata yang diperlukan untuk melepas satu nukleon. Makin besar nilainya, makin kuat inti itu terikat. Sembilan inti pada simulasi (dihitung dari rumus, dibulatkan):',
      ],
      formulas: [
        'H-2: Δm = 0,002388 u, E<sub>ikat</sub> = 2,225 MeV, per nukleon 1,112 MeV<br>He-4: 28,296 MeV, per nukleon 7,074 MeV<br>Li-7: 39,245 MeV, per nukleon 5,606 MeV<br>C-12: 92,162 MeV, per nukleon 7,680 MeV<br>O-16: 127,619 MeV, per nukleon 7,976 MeV<br>Fe-56: 492,259 MeV, per nukleon 8,790 MeV<br>Pb-208: 1636,430 MeV, per nukleon 7,867 MeV<br>U-235: 1783,863 MeV, per nukleon 7,591 MeV<br>U-238: 1801,689 MeV, per nukleon 7,570 MeV',
      ],
      steps: [
        { text: 'Kurvanya naik tajam untuk inti sangat ringan (H-2 hanya 1,1 MeV per nukleon, He-4 sudah 7,1), mencapai puncak di sekitar besi (Fe-56, 8,79 MeV), lalu turun perlahan untuk inti yang lebih berat (U-238, 7,57 MeV).' },
        { text: 'Nilai per nukleon yang sedikit lebih tinggi daripada Fe-56 terdapat pada Ni-62, yang tidak ada di pilihan; puncak kurva sebenarnya berada di kelompok inti sekitar Fe dan Ni, tidak di satu inti saja.' },
        { text: 'Sumbu A pada grafik memakai skala logaritmik dari A = 1 sampai 250 supaya inti ringan (H-2 di A = 2, He-4 di A = 4) tidak menumpuk di tepi kiri. U-235 dan U-238 hampir berimpit karena A-nya berdekatan.' },
      ],
    },
    {
      heading: 'Fusi dan fisi: sama-sama menuju puncak',
      body: [
        'Energi dilepas bila reaksi mengubah inti menjadi inti yang lebih terikat per nukleon, yaitu bergerak ke arah puncak kurva. Dari sisi kiri puncak, inti ringan bergabung menjadi inti yang lebih berat: itu fusi. Dari sisi kanan puncak, inti berat membelah menjadi inti yang lebih ringan: itu fisi. Keduanya melepas energi karena sama-sama menuju energi ikat per nukleon yang lebih besar, bukan karena intinya menjadi lebih besar. Fusi membuat inti membesar sedangkan fisi membuatnya mengecil; yang sama adalah arah menuju puncak.',
        'Dari sini juga tampak batasnya: di dekat besi, fusi maupun fisi hampir tidak lagi melepas energi, karena inti sudah berada di dekat puncak.',
      ],
      steps: [
        { text: 'Contoh fusi: dua deuterium (H-2) menjadi satu He-4. Selisih massa atom (dibulatkan):', formula: '2 × 2,01410178 − 4,00260325 = 0,02560031 u,  jadi  0,02560031 × 931,494 = 23,85 MeV dilepas' },
        { text: 'Hasil yang sama lewat energi ikat: energi ikat He-4 dikurangi energi ikat kedua deuterium:', formula: '28,296 − 2 × 2,225 = 23,85 MeV' },
        { text: 'Di alam, dua deuterium hampir selalu bereaksi lewat jalur lain (menjadi He-3 dan neutron, atau H-3 dan proton); jalur langsung ke He-4 sangat jarang; contoh ini dipakai karena menunjukkan selisih energi ikat dengan jelas, bukan sebagai gambaran satu-satunya reaksi nyata.' },
        { text: 'Contoh fisi (perkiraan kasar): bila U-235 (7,59 MeV per nukleon) membelah menjadi dua inti menengah dengan sekitar 8,5 MeV per nukleon, energi yang dilepas kira-kira 235 × (8,5 − 7,59) = 214 MeV, atau orde 200 MeV.' },
      ],
    },
    {
      heading: 'Fe-56 bukan yang energi ikat totalnya terbesar',
      body: [
        'Puncak kurva adalah energi ikat per nukleon, bukan energi ikat total. Energi ikat total terus bertambah dengan makin banyaknya nukleon: Fe-56 hanya 492,3 MeV, sedangkan U-238 sebesar 1801,7 MeV dan Pb-208 sebesar 1636,4 MeV. Besi termasuk yang paling kuat terikat per nukleon (paling tinggi di antara sembilan inti ini; inti di sekitar besi dan nikel hampir sama tingginya), bukan karena total energi ikatnya paling besar.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Pilih inti pada penggeser. Gambar kiri menunjukkan proton dan neutron, kolom angka menampilkan Z, N, A, massa atom, cacat massa, energi ikat total, dan per nukleon. Pada grafik, setiap bulatan oranye adalah satu dari sembilan inti dan lingkaran kuning menandai inti pilihanmu. Garis putus-putus hanya menyambung titik agar kecenderungannya terlihat, dan tidak menunjukkan inti lain di antaranya.',
        'Angka dihitung dari rumus di atas dengan massa atom dari tabel yang dibulatkan, lalu ditampilkan dengan beberapa angka di belakang koma. Tidak dibahas di sini: model inti, jenis peluruhan, reaktor, dan keselamatan radiasi.',
      ],
    },
  ],
  tryThis: [
    'Pilih He-4. Cocokkan cacat massa (0,03038 u), energi ikat total (28,30 MeV), dan per nukleon (7,07 MeV) dengan contoh hitungan. Mengapa massa atom He-4 lebih kecil daripada dua proton ditambah dua neutron?',
    'Telusuri sembilan inti satu per satu dan catat energi ikat per nukleonnya. Inti mana yang paling tinggi? Bagaimana nilainya berubah dari H-2 ke Fe-56, lalu ke U-238?',
    'Bandingkan Fe-56 dan U-238: mana yang punya energi ikat per nukleon lebih besar, dan mana yang punya energi ikat total lebih besar? Mengapa kedua jawabannya tidak bertentangan?',
    'Pilih H-2, lalu hitung 28,296 − 2 × 2,225. Apa arti angka itu untuk reaksi dua deuterium menjadi He-4? Cocokkan dengan contoh D + D → He-4.',
    'Pilih U-235 lalu U-238. Mengapa kedua titik hampir berimpit pada grafik dan nilai per nukleonnya hampir sama?',
    'Pb-208 ada di kanan puncak, dan C-12 di kiri puncak. Untuk masing-masing, reaksi apa (fusi atau fisi) yang menuju puncak dan melepas energi?',
    'Pilih Pb-208 dan lihat gambarnya. Berapa titik yang digambar, dan berapa proton dan neutron yang sebenarnya? Mengapa jumlahnya berbeda?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/activity'),
  animated: true,
  sliders: [
    {
      id: 'isotope',
      label: 'Isotop',
      kind: 'choice',
      options: ISOTOPES.map((i) => ({ value: i.id, label: `${i.name} (${i.symbol})` })),
      default: 'c14',
    },
    { id: 'mass', label: 'Massa sampel (m)', kind: 'range', unit: 'mg', min: 1, max: 1000, step: 1, default: 100 },
    { id: 'halfLives', label: 'Waktu (t, dalam waktu paruh)', kind: 'range', unit: 'T½', min: 0, max: 6, step: 0.5, default: 2 },
  ],
  lesson: [
    {
      heading: 'Hukum peluruhan dari laju peluruhan',
      body: [
        'Tingkat Dasar memperlihatkan hasilnya; di sini kita turunkan. Asumsinya: setiap inti punya peluang yang sama dan tetap untuk meluruh tiap detik, dan peluang itu tidak bergantung pada inti lain atau pada waktu yang sudah dilewati. Untuk selang waktu yang sangat singkat dt, peluang meluruh adalah λ·dt; λ adalah konstanta peluruhan. Maka banyaknya inti yang meluruh tiap detik sebanding dengan banyaknya inti yang ada:',
      ],
      formulas: ['dN/dt = −λN'],
      steps: [
        { text: 'Pisahkan peubah dan integralkan dari N₀ pada t = 0:', formula: 'N(t) = N<sub>0</sub> e<sup>−λt</sup>' },
        { text: 'Pada t = T½ tersisa separuh, sehingga e^(−λT½) = 1/2. Ambil logaritma natural:', formula: 'λ T<sub>½</sub> = ln 2,  jadi  λ = ln 2 / T<sub>½</sub>' },
        { text: 'Substitusikan λ ke N(t). Karena e^(−λt) = 2^(−t/T½):', formula: 'N(t) = N<sub>0</sub> · 2<sup>−t/T<sub>½</sub></sup>' },
        { text: 'Rata-rata lama hidup satu inti adalah τ = 1/λ = T½ / ln 2 = 1,443 T½. Untuk C-14 ini sekitar 8.270 tahun. Waktu peluruhan satu inti berbentuk eksponensial; tingkat Dasar memakai sebaran itu untuk menentukan saat meluruh tiap lingkaran.' },
      ],
    },
    {
      heading: 'Aktivitas',
      body: [
        'Aktivitas A adalah banyaknya peluruhan per detik, dengan satuan becquerel (Bq): 1 Bq = 1 peluruhan per detik. Dari dN/dt = −λN, laju peluruhan adalah λN, jadi:',
        'Tekan Mulai untuk menjalankan waktu dari 0 sampai t yang dipilih. Kisi berisi 64 inti contoh meluruh secara acak (berkedip putih), jadi sisanya tidak persis sama dengan kurva. Pada t = 0, simulasi berjalan sampai 6 waktu paruh.',
      ],
      formulas: ['A = λN,  A(t) = A<sub>0</sub> · 2<sup>−t/T<sub>½</sub></sup>'],
      steps: [
        { text: 'Karena λ tetap, A mengecil persis seperti N: separuh tiap waktu paruh, seperempat setelah dua waktu paruh, dan tidak pernah tepat nol. Itu sebabnya grafik A/A₀ sama dengan N/N₀.' },
        { text: 'Waktu paruh itu tetap bagi satu isotop: ia tidak berubah oleh jumlah sampel atau (pada kondisi biasa) oleh suhu. Mengubah massa sampel mengubah N₀ dan A₀, bukan T½ dan bukan bentuk kurvanya.' },
      ],
    },
    {
      heading: 'Dari massa sampel ke jumlah atom',
      body: [
        'Jumlah atom diperoleh dari massa sampel m dan massa molar M. Simulasi memakai nomor massa A sebagai pendekatan massa molar (dalam g/mol), dan bilangan Avogadro (6,02214 × 10²³ per mol).',
      ],
      formulas: ['N<sub>0</sub> = (m / M) · N<sub>A</sub>,  M ≈ A (g/mol)'],
      steps: [
        { text: 'Pengaturan awal: C-14 (A = 14), m = 100 mg = 0,1 g:', formula: 'N<sub>0</sub> = (0,1 / 14) × 6,02214 × 10<sup>23</sup> = 4,30 × 10<sup>21</sup> atom' },
        { text: 'Waktu paruh 5730 tahun = 5730 × 3,15576 × 10⁷ s = 1,808 × 10¹¹ s, jadi:', formula: 'λ = 0,6931 / (1,808 × 10<sup>11</sup> s) = 3,83 × 10<sup>−12</sup> 1/s' },
        { text: 'Aktivitas awal:', formula: 'A<sub>0</sub> = λ N<sub>0</sub> = 3,83 × 10<sup>−12</sup> × 4,30 × 10<sup>21</sup> = 1,65 × 10<sup>10</sup> Bq' },
        { text: 'Pada t = 2 T½ (pengaturan awal), tersisa (1/2)² = 1/4 = 25 %, sehingga N = 1,08 × 10²¹ atom dan A = 4,12 × 10⁹ Bq. Satu tahun dihitung 365,25 hari.' },
      ],
    },
    {
      heading: 'Waktu paruh pendek: aktivitas per atom tinggi',
      body: [
        'Aktivitas tinggi tidak berarti waktu paruh panjang; untuk jumlah atom yang sama justru sebaliknya. A = λN dan λ = ln 2 / T½, sehingga waktu paruh yang pendek berarti tiap atom sering meluruh dan aktivitas per atom tinggi, tetapi sampelnya cepat habis. Waktu paruh yang panjang berarti aktivitas per atom rendah, tetapi bertahan lama.',
        'Contoh perbandingan 1 mg tiap isotop (dihitung dari rumus): Tc-99m (T½ = 6,01 jam) punya A₀ = 1,95 × 10¹⁴ Bq, sedangkan U-238 (T½ = 4,468 miliar tahun) hanya 12,4 Bq, yaitu sekitar 1,6 × 10¹³ kali lebih kecil. Perbandingan λ kedua isotop itu 6,5 × 10¹², dan Tc-99m punya 2,4 kali lebih banyak atom per mg karena atomnya lebih ringan. Tc-99m tinggal 1 % setelah sekitar 39,9 jam, sedangkan U-238 membutuhkan sekitar 2,97 × 10¹⁰ tahun.',
        'Sebagai gambaran besar: 1000 mg (1 g) Ra-226 punya A₀ = 3,66 × 10¹⁰ Bq, hampir sama dengan 1 curie (satuan lama, 1 Ci = 3,7 × 10¹⁰ Bq).',
      ],
    },
    {
      heading: 'Waktu hingga tersisa 1 persen',
      body: [
        'Waktu agar bagian yang tersisa menjadi f diperoleh dari 2^(−t/T½) = f:',
      ],
      formulas: ['t = −T<sub>½</sub> log<sub>2</sub> f'],
      steps: [
        { text: 'Untuk f = 0,01: t = T½ log₂ 100 = 6,644 T½. Nilai ini melewati batas penggeser (maksimum 6 T½, saat tersisa 1,563 %), jadi waktunya hanya ditampilkan di kolom angka. Untuk C-14, t = 6,644 × 5730 = 38.070 tahun.' },
        { text: 'Untuk isotop lain: Tc-99m sekitar 39,9 jam, I-131 sekitar 53,3 hari, Co-60 sekitar 35,0 tahun, Cs-137 sekitar 199,8 tahun (semuanya dari waktu paruh yang dibulatkan).' },
      ],
    },
    {
      heading: 'Penerapan: penanggalan karbon',
      body: [
        'Sisa C-14 pada sampel bahan organik dapat dipakai menaksir umurnya, dengan anggapan perbandingan C-14 mula-mula diketahui. Bila tersisa 25 % maka umurnya 2 waktu paruh, yaitu 2 × 5730 = 11.460 tahun (bukan "habis"). Contoh lain, tersisa 60 % memberi t = 5730 × log₂(1/0,6) = 4.223 tahun, dibulatkan 4.220 tahun; hasil ini terletak di antara 0 dan 1 waktu paruh dan tidak bisa dipilih tepat pada penggeser. Penanggalan sungguhan membutuhkan kalibrasi yang tidak dibahas di sini.',
      ],
    },
    {
      heading: 'Mengapa sampel besar tampak mulus',
      body: [
        'Tiap atom meluruh acak (lihat tingkat Dasar), tetapi sampel 100 mg C-14 punya sekitar 4,3 × 10²¹ atom. Selisih relatif khas antara jumlah sebenarnya dan hukum kira-kira 1/√N ≈ 1,5 × 10⁻¹¹, sehingga kurva tampak mulus. Hukum ini adalah hukum rata-rata; ia tidak meramalkan kapan satu atom meluruh.',
      ],
    },
    {
      heading: 'Batasan perhitungan',
      body: [
        'Waktu paruh yang dipakai adalah nilai literatur yang dibulatkan, dan massa molar didekati dengan nomor massa. Hanya peluruhan isotop yang dipilih yang dihitung; inti hasil peluruhan (yang bisa meluruh lagi) tidak ikut dihitung, dan tidak ada waktu paruh biologis. Modul ini hanya hitungan aritmetika peluruhan; ia tidak membahas keselamatan atau dosis radiasi, dan tidak menyatakan suatu jumlah aman atau berbahaya.',
      ],
    },
    {
      heading: 'Membaca simulasi',
      body: [
        'Pilih isotop, massa sampel, dan waktu t dalam satuan waktu paruh. Sumbu mendatar adalah t/T½ dari 0 sampai 6 dan sumbu tegak adalah A/A₀ (sama dengan N/N₀). Bulatan oranye menandai tiap waktu paruh dengan bagian yang tersisa (1, ½, ¼, ⅛, 1/16, 1/32, 1/64), dan titik kuning dengan garis putus-putus menandai t pilihanmu. Karena sumbunya t/T½, bentuk kurva sama untuk semua isotop dan massa; yang membedakan hanya angka di kolom angka.',
        'Angka besar dan kecil ditulis dengan notasi ilmiah (misalnya 1,65 × 10¹⁰ berarti 16.500.000.000). Waktu pada kolom angka ditulis dalam satuan alami tiap isotop (jam, hari, atau tahun).',
      ],
    },
  ],
  tryThis: [
    'Pakai pengaturan awal (C-14, 100 mg, 2 T½). Hitung sendiri λ, N₀, A₀, N(t), dan A(t) dengan kalkulator dan cocokkan dengan kolom angka.',
    'Ubah massa dari 100 mg menjadi 1 mg. Apa yang berubah (N₀, A₀, N(t), A(t)) dan apa yang tidak berubah (λ, bagian yang tersisa, bentuk kurva)?',
    'Bandingkan Tc-99m dan U-238 pada massa 1 mg: mana yang punya A₀ lebih besar, dan mana yang lebih cepat mencapai 1 %? Mengapa aktivitas tinggi tidak berarti waktu paruh panjang?',
    'Pilih C-14 dan t = 2 T½: berapa persen yang tersisa, dan berapa tahun itu? Samakah dengan penanggalan karbon untuk sampel yang tinggal 25 %?',
    'Atur t = 3 T½ lalu 6 T½ untuk isotop yang sama. Berapa persen tersisa? Pada 6 T½, apakah sudah mencapai 1 %? Berapa T½ yang dibutuhkan untuk 1 %?',
    'Pilih Ra-226 dengan massa 1000 mg. Cocokkan A₀ dengan 3,66 × 10¹⁰ Bq. Berapa banyak A₀ bila massanya 1 mg?',
    'Untuk massa yang sama, urutkan Co-60, Cs-137, dan C-14 dari aktivitas awal terbesar sampai terkecil. Apakah urutannya sama dengan urutan waktu paruh dari yang terpendek?',
  ],
};

const manifest: ModuleManifest = {
  id: 'nuclear',
  title: 'Fisika Inti dan Radioaktivitas',
  summary: 'Saksikan inti meluruh satu per satu dan temukan hukum waktu paruh, hitung energi ikat dan kurvanya, lalu telusuri aktivitas sebuah sampel isotop.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
