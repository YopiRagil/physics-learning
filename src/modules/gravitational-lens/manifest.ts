// Gravitational lensing. Physics: src/core/physics/gravitational-lens.ts, sources: docs/specs/2026-12-28-gravitational-lens-design.md.
import type { ModuleManifest, Slider } from '../../core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, name]) => ({ value, label: name })), default: options[0][0] });

const manifest: ModuleManifest = {
  id: 'gravitational-lens',
  title: 'Lensa Gravitasi',
  summary: 'Lihat massa membelokkan cahaya, bandingkan foto gerhana 1919 dengan ramalan Einstein, lalu temukan bintang gelap dari kedipan bintang di belakangnya.',
  levels: {
    dasar: {
      reviewed: false,
      scene: () => import('./scenes/bend'),
      sliders: [
        choice('topic', 'Yang dilihat', [['sun', 'Bintang di dekat Matahari'], ['galaxy', 'Galaksi di balik galaksi']]),
        range('pass', 'Cahaya lewat (Matahari)', 'jari-jari Matahari', 1, 3, 0.5, 1),
        range('miss', 'Melenceng dari garis lurus (Galaksi)', '% jari-jari cincin', 0, 150, 10, 40),
      ],
      lesson: [
        {
          heading: 'Keselamatan dulu',
          body: ['Jangan pernah melihat Matahari secara langsung, apalagi lewat kamera, teropong, atau gelas. Saat gerhana pun mata harus dilindungi kacamata gerhana yang bersertifikat. Kacamata hitam biasa tidak cukup.'],
        },
        {
          heading: 'Cahaya bisa dibelokkan massa',
          body: [
            'Cahaya biasanya berjalan lurus. Tetapi massa yang besar melengkungkan ruang dan waktu di sekitarnya, dan cahaya yang lewat di dekatnya ikut berbelok.',
            'Mata kita tidak tahu bahwa cahaya itu pernah berbelok. Kita mengira cahaya datang lurus. Jadi bintang tampak di arah datangnya cahaya terakhir, bukan di tempatnya yang sebenarnya.',
            'Karena itu, bintang yang sebenarnya sedikit tertutup tepi Matahari masih bisa terlihat.',
          ],
        },
        {
          heading: 'Kecil sekali, tetapi terukur',
          body: ['Sudut sekecil ini diukur dengan detik busur, ditulis ″. Satu derajat dibagi menjadi 3.600 detik busur.'],
          steps: [
            { text: 'Cahaya yang menyerempet tepi Matahari bergeser 1,75″. Sekecil koin 2,5 cm yang dilihat dari jarak:', formula: '2,9 km' },
            { text: 'Cahaya yang lewat dua kali lebih jauh dari pusat Matahari bergeser separuhnya:', formula: '1,75″ ÷ 2 = 0,88″' },
          ],
        },
        {
          heading: 'Satu galaksi terlihat dua kali',
          body: [
            'Galaksi jauh lebih berat daripada Matahari. Bila sebuah galaksi berada di depan galaksi lain yang lebih jauh, cahaya dari belakang bisa sampai ke Bumi lewat dua sisi. Kita melihat dua gambar dari satu galaksi.',
            'Bila ketiganya tepat segaris, tidak ada sisi yang istimewa. Cahaya datang dari sekelilingnya dan membentuk cincin, yang disebut cincin Einstein.',
            'Tekan Mulai: galaksi jauh digeser melintas di belakang lensa. Perhatikan kedua gambarnya memutari lensa di sisi yang berlawanan.',
          ],
        },
        {
          heading: 'Coba dengan kaki gelas',
          body: [
            'Gambar sebuah titik hitam di kertas, lalu lihat lewat kaki gelas bertangkai yang bening. Saat tangkainya tepat di atas titik, titik itu bisa tampak menjadi cincin. Geser sedikit, dan cincinnya pecah menjadi dua busur.',
            'Kaca bukan gravitasi: di kaca, cahaya berbelok karena masuk dan keluar bahan. Yang mirip hanya polanya, sebab kaki gelas juga paling kuat membelokkan cahaya di dekat tengahnya.',
            'Minta izin orang dewasa, jangan memakai gelas retak, dan jangan mengarahkannya ke Matahari.',
          ],
        },
        {
          heading: 'Bedanya dengan kaca pembesar',
          body: ['Kaca pembesar paling kuat membelokkan cahaya di pinggirnya, sehingga semua sinar bertemu di satu titik. Lensa gravitasi kebalikannya: paling kuat di dekat pusat. Karena itu hasilnya bukan gambar yang tajam, melainkan busur dan cincin.'],
        },
      ],
      tryThis: [
        'Pilih Bintang di dekat Matahari. Geser cahaya lewat dari 1 ke 2 jari-jari Matahari. Geserannya menjadi berapa? (0,88″, separuh dari 1,75″)',
        'Pada jarak lewat berapa geserannya 0,7″? (2,5 jari-jari Matahari)',
        'Pilih Galaksi di balik galaksi. Buat cincin tanpa menekan Mulai. (Geser ke 0% atau 10%)',
        'Atur melenceng 150%. Gambar mana yang lebih kecil, dan sejauh apa dari pusat lensa? (Gambar dalam, 50% jari-jari cincin)',
      ],
    },
    menengah: {
      reviewed: false,
      scene: () => import('./scenes/deflect'),
      sliders: [
        choice('topic', 'Yang dilihat', [['plate', 'Foto gerhana 1919'], ['rays', 'Massa dan jarak lewat']]),
        choice('theory', 'Ramalan (Foto gerhana)', [['einstein', 'Einstein'], ['newton', 'Newton']]),
        range('star', 'Bintang kuning dari pusat (Foto gerhana)', 'R☉', 1.5, 6, 0.5, 2),
        choice('body', 'Benda (Massa dan jarak)', [['sun', 'Matahari'], ['jupiter', 'Jupiter'], ['earth', 'Bumi'], ['dwarf', 'Katai putih']]),
        range('ray', 'Sinar kuning lewat (Massa dan jarak)', 'jari-jari benda', 1, 4, 0.5, 1),
      ],
      lesson: [
        {
          heading: 'Rumus belokan cahaya',
          body: ['Cahaya yang lewat sejauh b dari pusat massa M dibelokkan sebesar α. Dua kali massa memberi dua kali belokan. Dua kali jarak memberi separuh belokan. Warna cahaya tidak berpengaruh.'],
          formulas: ['α = 4 G M / (c² b)'],
          steps: [
            { text: 'Untuk Matahari, G M = 1,327 × 10²⁰ m³/s². Cahaya menyerempet tepinya, b = 6,957 × 10⁸ m:', formula: 'α = 4 × 1,327 × 10²⁰ / (8,988 × 10¹⁶ × 6,957 × 10⁸) = 8,49 × 10⁻⁶ rad' },
            { text: 'Satu radian = 206.265″:', formula: 'α = 1,75″' },
          ],
        },
        {
          heading: 'Newton memberi separuhnya',
          body: [
            'Bila cahaya dianggap butiran secepat c yang jatuh menurut gravitasi Newton, belokannya hanya 2GM/(c²b), yaitu 0,88″ di tepi Matahari. Einstein mendapat dua kali lipat, karena ruangnya juga melengkung.',
            'Selisih dua kali itulah yang bisa diuji. Alasannya dibahas di modul Ruang Waktu Melengkung.',
          ],
        },
        {
          heading: 'Gerhana 29 Mei 1919',
          body: [
            'Bintang di dekat Matahari biasanya kalah oleh silaunya. Saat gerhana total, Bulan menutup piringan Matahari dan bintang bisa difoto. Beberapa bulan sebelum atau sesudahnya, bintang yang sama difoto lagi pada malam hari, tanpa Matahari di arah itu. Kedua foto lalu dibandingkan.',
            'Dua tim Inggris memotret dari Sobral di Brasil dan Pulau Príncipe di Afrika. Hasilnya dihitung ke tepi Matahari agar bisa dibandingkan dengan ramalan.',
          ],
          steps: [
            { text: 'Sobral, teleskop 4 inci:', formula: '1,98″ ± 0,12″' },
            { text: 'Príncipe, hanya dua pelat yang baik:', formula: '1,61″ ± 0,30″' },
            { text: 'Ramalan:', formula: 'Einstein 1,75″, Newton 0,88″' },
          ],
        },
        {
          heading: 'Hasil yang tidak mulus',
          body: [
            'Teleskop lain di Sobral memberi sekitar 0,93″, lebih dekat ke Newton. Tim tidak memakainya karena bintang di fotonya kabur, dan keputusan itu lama diperdebatkan. Pengukuran ulang pelat Sobral pada 1979 memberi hasil yang mendukung Einstein.',
            'Sekarang pengukuran gelombang radio dari benda langit jauh mendukung ramalan Einstein dengan ketelitian yang jauh lebih tinggi. Satu percobaan jarang cukup; pengulangan yang membuat kita yakin.',
          ],
        },
        {
          heading: 'Lensa tanpa titik fokus',
          body: ['Sinar yang lewat lebih jauh berbelok lebih sedikit, jadi bertemu lebih jauh di belakang. Karena sudutnya kecil, jaraknya d = b / α. Tidak ada satu titik fokus, melainkan garis fokus yang dimulai pada jarak tertentu.'],
          formulas: ['d = b / α = c² b² / (4 G M)'],
          steps: [
            { text: 'Matahari, sinar di tepi (1 SA = jarak Bumi ke Matahari):', formula: 'd = 548 SA' },
            { text: 'Sinar yang lewat dua kali lebih jauh bertemu empat kali lebih jauh:', formula: 'd = 2.191 SA' },
          ],
        },
        {
          heading: 'Benda kecil yang padat',
          body: [
            'Katai putih sebesar Bumi, tetapi massanya mendekati massa Matahari. Cahaya bisa lewat jauh lebih dekat ke pusat massanya, sehingga belokan di tepinya puluhan kali belokan Matahari.',
            'Pada 2017 Hubble melihat bintang latar bergeser sekitar 2 mas saat katai putih Stein 2051 B lewat di dekatnya. Dari geseran itu massanya didapat: sekitar 0,68 massa Matahari.',
            'Rumus ini tidak berlaku tepat di dekat bintang neutron atau lubang hitam. Di sana gravitasinya kuat dan cahaya bisa berputar. Lihat modul Lubang Hitam.',
          ],
        },
      ],
      tryThis: [
        'Foto gerhana: pilih Einstein, bintang kuning di 3 R☉. Berapa geserannya? Ganti ke Newton. (0,58″ dan 0,29″)',
        'Foto gerhana: pada ramalan Einstein, di mana bintang harus berada agar geserannya sama dengan ramalan Newton di tepi? (2 R☉, 0,88″)',
        'Massa dan jarak: pilih Jupiter. Berapa belokan di tepinya? (16,3 mas, sekitar seperseratus belokan Matahari)',
        'Massa dan jarak: untuk Matahari, geser sinar dari 1 ke 3. Berapa kali lebih jauh titik temunya? (9 kali, dari 548 ke 4.930 SA)',
        'Benda mana yang sinarnya bertemu paling dekat? (Katai putih, sekitar 0,1 SA)',
      ],
    },
    lanjut: {
      reviewed: false,
      scene: () => import('./scenes/micro'),
      sliders: [
        choice('topic', 'Yang dilihat', [['images', 'Dua gambar'], ['curve', 'Bintang yang berkedip']]),
        range('mass', 'Massa lensa', 'M☉', 0.1, 10, 0.1, 1),
        range('lens', 'Jarak lensa', 'kpc', 1, 7, 0.5, 4),
        range('offset', 'Melenceng u (Dua gambar)', 'θ_E', 0, 2, 0.1, 1),
        range('miss', 'Jarak terdekat u₀ (Berkedip)', 'θ_E', 0.1, 1.5, 0.1, 0.3),
        range('speed', 'Laju menyamping (Berkedip)', 'km/s', 50, 300, 10, 200),
      ],
      lesson: [
        {
          heading: 'Persamaan lensa',
          body: [
            'β adalah arah sumber andai tidak ada lensa, dan θ adalah arah gambar yang terlihat. Keduanya diukur dari lensa. D_L, D_S, dan D_LS adalah jarak ke lensa, jarak ke sumber, dan jarak dari lensa ke sumber.',
            'Belokan α = 4GM/(c²b) dengan b = D_L θ menggeser arah sebesar α D_LS/D_S. Semua sudut dianggap kecil dan lensa dianggap tipis dibandingkan jaraknya.',
          ],
          formulas: ['β = θ − θ<sub>E</sub>² / θ', 'θ<sub>E</sub> = √( (4 G M / c²) · D<sub>LS</sub> / (D<sub>L</sub> D<sub>S</sub>) )'],
          steps: [
            { text: 'Lensa 1 M☉ di 4 kpc, sumber di 8 kpc. Di dalam Bima Sakti jaraknya cukup dikurangkan:', formula: 'D<sub>LS</sub> = 8 − 4 = 4 kpc' },
            { text: 'Jari-jari cincin Einstein:', formula: 'θ<sub>E</sub> = 1,01 mas, atau 4,04 SA di tempat lensa' },
          ],
        },
        {
          heading: 'Dua gambar',
          body: ['Kalikan persamaan lensa dengan θ dan didapat persamaan kuadrat. Akarnya dua: satu di luar cincin pada sisi sumber, satu di dalam cincin pada sisi seberangnya. Pada β = 0 keduanya menyatu menjadi cincin.'],
          formulas: ['θ² − β θ − θ<sub>E</sub>² = 0', 'θ<sub>±</sub> = ½ ( β ± √(β² + 4 θ<sub>E</sub>²) )'],
          steps: [{ text: 'Untuk β = θ_E = 1,01 mas:', formula: 'θ<sub>+</sub> = 1,63 mas, θ<sub>−</sub> = −0,62 mas' }],
        },
        {
          heading: 'Mengapa menjadi lebih terang',
          body: [
            'Lensa tidak menambah cahaya dan tidak mengubah terang tiap bagian permukaan. Yang berubah adalah luas gambarnya di langit. Gambar yang lebih luas mengirim cahaya lebih banyak ke teleskop.',
            'Tulis u = β/θ_E. Jumlah terang kedua gambar dibandingkan tanpa lensa adalah μ. Pada u = 0 rumus ini menuju tak hingga, tanda bahwa sumber tidak boleh lagi dianggap titik. Sumber sungguhan punya ukuran, sehingga terangnya tetap terbatas.',
          ],
          formulas: ['μ = (u² + 2) / ( u √(u² + 4) )'],
          steps: [
            { text: 'Sumber tepat di cincin, u = 1:', formula: 'μ = 3 / √5 = 1,34' },
            { text: 'Pembagiannya:', formula: 'gambar luar 1,17 dan gambar dalam 0,17' },
          ],
        },
        {
          heading: 'Mikrolensa: menemukan yang gelap',
          body: [
            'Untuk lensa seberat bintang, kedua gambar hanya terpisah beberapa mas. Teleskop biasa melihatnya sebagai satu titik yang terangnya naik lalu turun secara simetris, sama di semua warna. Pada 2017 gabungan empat teleskop VLT berhasil memisahkan kedua gambar untuk pertama kalinya.',
            'Lamanya diukur dengan t_E, waktu untuk menempuh satu jari-jari cincin. Lensanya sendiri tidak perlu bersinar, jadi cara ini bisa menemukan katai cokelat dan lubang hitam yang menyendiri.',
          ],
          formulas: ['u(t) = √( u₀² + (t / t<sub>E</sub>)² )', 't<sub>E</sub> = θ<sub>E</sub> D<sub>L</sub> / v'],
          steps: [
            { text: 'Lensa 1 M☉ di 4 kpc, laju menyamping 200 km/s:', formula: 't<sub>E</sub> = 4,04 SA / (200 km/s) = 34,9 hari' },
            { text: 'Jarak terdekat u₀ = 0,3:', formula: 'puncak μ = 3,44' },
          ],
        },
        {
          heading: 'Planet di sekitar lensa',
          body: [
            'Bila bintang lensa punya planet, planet itu bisa menambah lonjakan atau lekukan singkat pada kurva. Lamanya kira-kira t_E dikali akar perbandingan massa planet dan bintang. Lonjakan itu tidak digambar di sini.',
            'Pada 2005 cara ini menemukan OGLE-2005-BLG-390Lb, planet sekitar 5,5 massa Bumi yang mengitari bintang redup di arah pusat Bima Sakti. Peristiwa semacam ini tidak berulang, jadi banyak teleskop harus mengamatinya bersamaan.',
          ],
        },
        {
          heading: 'Jarak di alam semesta tidak bisa dikurangkan',
          body: [
            'Untuk galaksi, ketiga D adalah jarak diameter sudut. Karena alam semesta mengembang, D_LS bukan D_S − D_L.',
            'Contoh dengan model yang dipakai modul Materi Gelap, lensa pada pergeseran merah 0,2 dan sumber pada 2: D_L = 681 Mpc, D_S = 1.727 Mpc, tetapi D_LS = 1.454 Mpc, bukan 1.046 Mpc.',
          ],
          steps: [{ text: 'Massa 10¹² M☉ yang terkumpul di tengah, dengan ketiga jarak itu:', formula: 'θ<sub>E</sub> = 3,17″' }],
        },
        {
          heading: 'Batas model titik',
          body: ['Bintang tunggal hampir selalu cukup dianggap titik. Galaksi dan gugus tidak: massanya tersebar dan tidak bulat, sehingga muncul empat gambar, busur, dan jumlah gambar yang berbeda. Untuk lensa yang bulat, yang menentukan cincinnya hanya massa di dalam cincin. Modul Materi Gelap memakai model massa yang tersebar untuk menimbang gugus galaksi.'],
        },
      ],
      tryThis: [
        'Dua gambar: naikkan massa dari 1 ke 4 M☉. Berapa kali cincinnya membesar? (2 kali, dari 1,01 ke 2,02 mas)',
        'Dua gambar: geser u dari 1 ke 2. Berapa terang gambar dalam? (Turun dari 0,17 ke 0,03 kali)',
        'Dua gambar: dengan 1 M☉, di jarak lensa mana jari-jari cincin di tempat lensa paling besar? (4 kpc, di tengah: 4,04 SA)',
        'Berkedip: pada jarak terdekat berapa puncaknya pertama kali di bawah 1,34 kali, bila digeser naik dari 0,3? (1,1; pada 1 puncaknya 1,34)',
        'Berkedip: turunkan laju dari 200 ke 100 km/s. Apa yang berubah? (t_E menjadi dua kali, 69,9 hari; puncaknya tetap 3,44)',
      ],
    },
  },
};

export default manifest;
