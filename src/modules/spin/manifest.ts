// Spin and the Stern-Gerlach experiment. Learner-facing text is a DRAFT: `reviewed` stays false until a physics checker approves it.
// Sources and reference numbers: docs/specs/2026-12-24-spin-design.md.
import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, unit, kind: 'range', min, max, step, default: value });

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/plate'),
  sliders: [
    {
      id: 'kind',
      label: 'Yang ditembakkan',
      kind: 'choice',
      options: [
        { value: 'silver', label: 'Atom perak' },
        { value: 'classical', label: 'Magnet kecil biasa' },
      ],
      default: 'silver',
    },
    {
      id: 'field',
      label: 'Bentuk medan',
      kind: 'choice',
      options: [
        { value: 'uneven', label: 'Tidak rata' },
        { value: 'even', label: 'Rata' },
      ],
      default: 'uneven',
    },
    range('strength', 'Kekuatan magnet', '%', 0, 100, 10, 100),
  ],
  lesson: [
    {
      heading: 'Menembakkan atom perak',
      body: [
        'Perak dipanaskan di tungku sampai menguap. Atomnya keluar lewat celah sempit, melewati sela dua kutub magnet, lalu menempel di pelat kaca. Semuanya terjadi di ruang hampa supaya atom tidak bertabrakan dengan udara.',
        'Tekan Mulai dan perhatikan jejak yang terbentuk di pelat.',
      ],
    },
    {
      heading: 'Mengapa medannya harus tidak rata?',
      body: [
        'Setiap magnet punya kutub utara dan selatan. Di medan yang rata, kedua kutub ditarik sama kuat ke arah berlawanan, jadi magnet kecil tidak berpindah.',
        'Karena itu satu kutub magnet besar dibuat runcing. Medan di dekat ujung runcing lebih kuat, sehingga tarikan pada kedua kutub tidak sama dan atomnya terdorong. Pilih medan "Rata" untuk membandingkan.',
      ],
    },
    {
      heading: 'Dugaan: jejak yang penuh',
      body: [
        'Magnet kecil biasa bisa miring ke mana saja. Yang tegak terdorong kuat, yang miring terdorong sedikit, dan yang mendatar lurus saja. Jadi jejaknya melebar dan terisi penuh. Pilih "Magnet kecil biasa" untuk melihatnya.',
      ],
    },
    {
      heading: 'Kenyataan: hanya dua',
      body: [
        'Otto Stern dan Walther Gerlach melakukannya di Frankfurt pada tahun 1922. Jejak atom perak terbelah dua seperti bentuk bibir. Tidak ada atom yang jatuh di tengah-tengahnya.',
        'Artinya, dorongan pada atom perak hanya punya dua nilai: naik sebesar itu, atau turun sebesar itu.',
      ],
      steps: [
        { text: 'Magnet contoh, kekuatan 100%:', formula: 'jarak kedua jejak = 0,21 mm' },
        { text: 'Kekuatan 50%:', formula: 'jarak kedua jejak = 0,1 mm' },
      ],
    },
    {
      heading: 'Spin bukan putaran biasa',
      body: [
        'Penyebabnya adalah spin, sifat magnet bawaan elektron. Pada atom perak, pengaruh elektron yang lain saling menghapus, dan tersisa spin satu elektron terluar.',
        'Kata "spin" berarti berputar, tetapi elektron bukan gasing kecil. Seandainya elektron adalah bola padat berjari-jari 2,8 × 10⁻¹⁵ m, tepinya harus berputar lebih dari 100 kali laju cahaya. Itu tidak mungkin.',
      ],
    },
    {
      heading: 'Nama yang datang belakangan',
      body: ['Pada tahun 1922 belum ada yang mengenal spin. Hasilnya dijelaskan dengan model atom lama yang kebetulan juga meramalkan dua jejak. Gagasan spin elektron baru diajukan oleh Uhlenbeck dan Goudsmit pada tahun 1925.'],
    },
  ],
  tryThis: [
    'Bandingkan atom perak dengan magnet kecil biasa pada kekuatan 100%. Apa yang sama, dan apa yang berbeda?',
    'Turunkan kekuatan magnet sampai kedua jejak hanya terpisah sekitar 0,1 mm. Berapa persen kekuatannya?',
    'Pilih medan rata dengan kekuatan 100%. Mengapa atomnya tetap lurus walaupun magnetnya kuat?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/deflect'),
  sliders: [
    {
      id: 'speeds',
      label: 'Laju atom',
      kind: 'choice',
      options: [
        { value: 'same', label: 'Semua sama' },
        { value: 'oven', label: 'Beragam dari tungku' },
      ],
      default: 'same',
    },
    range('gradient', 'Gradien medan', 'T/m', 250, 1500, 50, 1000),
    range('length', 'Panjang magnet', 'cm', 2, 10, 0.5, 3.5),
    range('drift', 'Jarak magnet ke layar', 'cm', 0, 30, 5, 10),
    range('temperature', 'Suhu tungku', 'K', 1200, 1600, 50, 1300),
  ],
  lesson: [
    {
      heading: 'Gaya dari medan yang tidak rata',
      body: [
        'Gradien medan, G, menyatakan seberapa cepat medan magnet berubah menurut ketinggian. Gaya pada atom sama dengan momen magnetnya ke arah medan dikali gradien itu.',
        'Pada atom perak, momen itu hanya bisa +μ<sub>B</sub> atau −μ<sub>B</sub>. Besaran μ<sub>B</sub> disebut magneton Bohr.',
      ],
      formulas: ['F = μ<sub>z</sub> G, dengan μ<sub>z</sub> = ±μ<sub>B</sub>', 'μ<sub>B</sub> = 9,274 × 10⁻²⁴ J/T'],
      steps: [
        { text: 'Gradien 1.000 T/m:', formula: 'F = 9,274 × 10⁻²⁴ × 1.000 = 9,27 × 10⁻²¹ N' },
        { text: 'Massa atom perak 1,791 × 10⁻²⁵ kg:', formula: 'a = F / m ≈ 51.800 m/s²' },
      ],
    },
    {
      heading: 'Seperti gerak parabola',
      body: ['Di dalam magnet sepanjang L, gayanya tetap, jadi lintasannya parabola seperti bola yang dilempar mendatar. Setelah keluar, atom bergerak lurus sejauh D sampai ke layar.'],
      formulas: ['z = μ<sub>B</sub> G L (L/2 + D) / (m v²)', 'jarak dua noda = 2z'],
    },
    {
      heading: 'Laju dari suhu tungku',
      body: ['Makin panas tungkunya, makin cepat atomnya. Laju khasnya dihitung dari energi gerak rata-rata gas di dalam tungku.'],
      formulas: ['v = √(3 k T / m)'],
      steps: [
        { text: 'Pada 1.300 K:', formula: 'v ≈ 548 m/s' },
        { text: 'Waktu di dalam magnet 3,5 cm:', formula: 't = 0,035 / 548 ≈ 63,8 µs' },
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Gradien 1.000 T/m, magnet 3,5 cm, tungku 1.300 K.'],
      steps: [
        { text: 'Layar tepat di belakang magnet (D = 0):', formula: 'jarak dua noda ≈ 0,21 mm' },
        { text: 'Layar 10 cm di belakang magnet:', formula: 'jarak dua noda ≈ 1,4 mm' },
        { text: 'Layar 10 cm, magnet diperpanjang menjadi 7 cm:', formula: 'jarak dua noda ≈ 3,3 mm' },
      ],
    },
    {
      heading: 'Mengapa suhu tidak terlalu berpengaruh?',
      body: ['Karena m v² = 3 k T, massa atom hilang dari rumus dan belokannya berbanding terbalik dengan suhu. Dari 1.200 K ke 1.600 K, suhu mutlak hanya naik sepertiga, jadi jarak nodanya turun dari 1,5 mm menjadi 1,2 mm pada setelan awal.'],
      formulas: ['z = μ<sub>B</sub> G L (L/2 + D) / (3 k T)'],
    },
    {
      heading: 'Noda yang melebar',
      body: [
        'Atom dari tungku tidak selaju. Atom yang pelan lebih lama berada di dalam magnet, jadi membelok lebih jauh. Pilih "Beragam dari tungku" untuk melihat dua noda yang melebar.',
        'Meskipun melebar, tengahnya tetap hampir kosong. Lebar itu berasal dari laju, bukan dari nilai spin yang bermacam-macam.',
      ],
    },
    {
      heading: 'Mengapa atom, bukan elektron langsung?',
      body: ['Elektron bermuatan, sehingga gaya medan magnet pada muatannya yang bergerak jauh lebih besar dan mengaburkan pengaruh spin. Atom perak netral, jadi yang tersisa hanya gaya pada momen magnetnya. Pada tahun 1927 Phipps dan Taylor mendapat hasil serupa dengan atom hidrogen.'],
    },
  ],
  tryThis: [
    'Pasang layar tepat di belakang magnet (0 cm), lalu ubah panjang magnet dari 3,5 cm ke 7 cm. Berapa kali lipat jarak nodanya?',
    'Kembali ke setelan awal. Berapa jarak layar terkecil di slider agar kedua noda terpisah lebih dari 3 mm?',
    'Dengan laju beragam, naikkan suhu tungku ke 1.600 K. Apakah kedua noda mendekat atau menjauh? Jelaskan dengan rumus.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/chain'),
  sliders: [
    {
      id: 'middle',
      label: 'Sesudah magnet 2',
      kind: 'choice',
      options: [
        { value: 'plus', label: 'Teruskan searah' },
        { value: 'minus', label: 'Teruskan lawan' },
        { value: 'join', label: 'Gabungkan' },
        { value: 'seen', label: 'Gabungkan, jalur dicatat' },
      ],
      default: 'plus',
    },
    range('second', 'Putaran magnet 2', '°', 0, 180, 15, 90),
    range('third', 'Putaran magnet 3', '°', 0, 180, 15, 0),
    range('atoms', 'Banyak atom', '', 100, 2000, 100, 400),
  ],
  lesson: [
    {
      heading: 'Tiga magnet berurutan',
      body: [
        'Magnet 1 tegak (0°), dan hanya berkas "atas" yang diteruskan. Semua atom yang dihitung di sini sudah pasti "atas". Magnet 2 dan 3 bisa diputar mengelilingi berkas.',
        'Tekan Mulai. Balok menunjukkan hasil hitungan, garis kuning menunjukkan teori.',
      ],
    },
    {
      heading: 'Peluang di magnet berikutnya',
      body: ['Bila dua magnet berurutan berbeda arah sebesar θ, atom yang tadinya searah magnet pertama terukur searah magnet berikutnya dengan peluang:'],
      formulas: ['P(searah) = cos²(θ/2)', 'P(lawan) = sin²(θ/2)'],
      steps: [
        { text: 'θ = 0°:', formula: 'P(searah) = 100%' },
        { text: 'θ = 90°:', formula: 'P(searah) = 50%' },
        { text: 'θ = 180°:', formula: 'P(searah) = 0%' },
      ],
    },
    {
      heading: 'Hasil lama terhapus',
      body: ['Pasang magnet 2 pada 90° dan magnet 3 kembali ke 0°. Semua atom tadinya "atas", tetapi setelah dipilih di magnet 2, separuh yang sampai ke magnet 3 terukur "bawah".'],
      steps: [
        { text: 'Lolos dari magnet 2:', formula: 'cos² 45° = 50%' },
        { text: 'Lalu searah magnet 3:', formula: '50% × 50% = 25%' },
        { text: 'Dari 400 atom di sini:', formula: '201 lolos, 103 "atas", 98 "bawah"' },
      ],
    },
    {
      heading: 'Menambah alat, menambah atom yang lewat',
      body: [
        'Putar magnet 3 ke 180°. Bila magnet 2 di 0°, tidak ada atom yang searah magnet 3. Bila magnet 2 diputar ke 90°, 25% atom justru lolos ke sana.',
        'Magnet 2 bukan saringan yang hanya membuang. Setiap pengukuran menyiapkan keadaan baru, searah atau berlawanan dengan arah magnetnya.',
      ],
    },
    {
      heading: 'Digabung lagi: seperti tidak diukur',
      body: [
        'Pilih "Gabungkan". Kedua berkas magnet 2 disatukan dengan sempurna dan tidak ada yang mencatat jalurnya. Semua atom kembali "atas" di magnet 3 pada 0°.',
        'Jadi memisahkan berkas saja belum menghapus hasil lama. Pilih "Gabungkan, jalur dicatat": begitu ada catatan jalur, hasilnya kembali separuh-separuh, walaupun tidak ada atom yang dibuang.',
      ],
      steps: [
        { text: 'Digabung tanpa catatan, magnet 3 di 0°:', formula: 'searah = 100%' },
        { text: 'Dengan catatan, magnet 2 di 90°:', formula: '50% × 50% + 50% × 50% = 50%' },
        { text: 'Dengan catatan, magnet 2 di 60°:', formula: '75% × 75% + 25% × 25% = 62,5%' },
      ],
    },
    {
      heading: 'Mengapa setengah sudut?',
      body: [
        'Arah "atas" dan "bawah" berbeda 180° di ruang, tetapi keduanya adalah dua keadaan yang tidak punya bagian yang sama. Karena itu sudut di ruang dibagi dua di dalam rumus amplitudo.',
        'Akibatnya aneh: memutar spin 360° membuat tanda amplitudonya terbalik, dan baru kembali persis setelah 720°. Satu atom sendirian tidak menunjukkan perbedaannya karena peluangnya sama. Tanda itu hanya terlihat bila dibandingkan dengan berkas lain yang tidak diputar, lewat interferensi.',
      ],
      formulas: ['amplitudo searah = cos(θ/2)', 'θ = 360°: cos 180° = −1', 'θ = 720°: cos 360° = 1'],
    },
    {
      heading: 'Acak, tetapi teratur',
      body: ['Hasil satu atom tidak bisa diramalkan. Hasil banyak atom mendekati teori. Dengan 2.000 atom pada setelan awal, 996 lolos dari magnet 2, atau 49,8%.'],
    },
  ],
  tryThis: [
    'Putar magnet 3 ke 180° dengan "Teruskan searah". Pada putaran magnet 2 berapa atom yang searah magnet 3 paling banyak?',
    'Kembalikan magnet 3 ke 0° dan pilih "Gabungkan". Putar magnet 2 ke berbagai sudut. Mengapa hasilnya tidak berubah?',
    'Pilih "Gabungkan, jalur dicatat" dan cari dua putaran magnet 2 yang tetap memberi 100% searah magnet 3 di 0°.',
  ],
};

const manifest: ModuleManifest = {
  id: 'spin',
  title: 'Spin dan Percobaan Stern–Gerlach',
  summary: 'Tembakkan atom perak melewati magnet, lihat jejaknya terbelah dua, dan cari tahu mengapa pengukuran baru menghapus hasil yang lama.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
