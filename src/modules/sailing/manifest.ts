// Sailing. Physics: src/core/physics/sailing.ts, sources: docs/specs/2026-12-28-sailing-design.md.
import type { ModuleManifest, Slider } from '../../core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, name]) => ({ value, label: name })), default: options[0][0] });

const manifest: ModuleManifest = {
  id: 'sailing',
  title: 'Perahu Layar: Melaju Melawan Angin',
  summary: 'Pilih arah berlayar, setel layarnya, lalu lihat mengapa perahu bisa zigzag melawan angin dan bahkan melaju lebih cepat daripada angin.',
  levels: {
    dasar: { reviewed: false, scene: () => import('./scenes/courses'), sliders: [
      choice('topic', 'Yang dilihat', [['course', 'Pilih arah'], ['zigzag', 'Zigzag ke pelampung']]),
      range('course', 'Pilih arah: arah dari angin', '°', 0, 180, 10, 90),
      range('angle', 'Zigzag: arah dari angin', '°', 30, 70, 5, 45),
      range('turns', 'Zigzag: banyaknya belokan', 'kali', 1, 6, 1, 3),
    ], lesson: [
        {
          heading: 'Angin mendorong, tetapi tidak ke semua arah',
          body: [
            'Perahu layar tidak punya mesin. Tenaganya datang dari angin yang ditahan dan dibelokkan oleh layar.',
            'Geser arahnya. Dari 180°, angin mendorong dari belakang. Pada 90°, angin datang tepat dari samping. Pada 0°, haluan menghadap tepat ke arah datangnya angin.',
            'Tepat ke arah angin, layar hanya mengepak seperti bendera. Angin malah menahan perahu.',
          ],
        },
        {
          heading: 'Mengapa angin samping lebih cepat?',
          body: [
            'Saat didorong dari belakang, perahu bergerak menjauhi angin. Angin yang terasa di atas perahu jadi berkurang. Coba rasakan saat bersepeda searah angin: anginnya seperti hilang.',
            'Dengan angin dari samping, perahu tidak lari dari anginnya. Layar terus mendapat angin segar dan membelokkannya ke belakang. Perahu terdorong ke depan.',
          ],
          steps: [
            { text: 'Angin 5 m/s dari samping (90°):', formula: 'laju 2,4 m/s' },
            { text: 'Angin yang sama dari belakang (180°):', formula: 'laju 1,7 m/s' },
          ],
        },
        {
          heading: 'Lunas: sirip di bawah perahu',
          body: [
            'Angin samping juga mendorong perahu ke samping. Di bawah perahu ada sirip besar yang disebut lunas. Air sulit didorong oleh sirip yang lebar ini, jadi perahu hampir tidak bergeser ke samping.',
            'Ke depan, lunas membelah air dengan tipis. Karena itu perahu lebih mudah maju daripada bergeser.',
          ],
        },
        {
          heading: 'Zigzag ke hulu angin',
          body: [
            'Kalau tujuan tepat di arah angin, pelaut berlayar miring ke kanan, berbelok, lalu miring ke kiri. Begitu terus sampai tiba. Jalannya lebih panjang, tetapi sampai.',
            'Terlalu dekat ke arah angin: jalannya pendek, tetapi perahunya pelan. Terlalu lebar: perahunya laju, tetapi jalannya jauh. Yang tercepat ada di tengah.',
          ],
          steps: [
            { text: 'Pelampung 300 m di hulu angin, arah 45°. Panjang jalan:', formula: '424 m' },
            { text: 'Laju 1,98 m/s, tiga belokan masing-masing 6 detik:', formula: '424 ÷ 1,98 + 3 × 6 ≈ 232 detik' },
          ],
        },
        {
          heading: 'Perahu lain, angka lain',
          body: [
            'Di simulasi ini arah yang mustahil adalah kurang dari 22° dari angin, dan sampai sekitar 40° perahunya masih pelan. Perahu sungguhan umumnya berlayar sekitar 45° dari angin, dan sebagian perahu balap bisa sekitar 30°.',
            'Keselamatan: di atas perahu, selalu pakai jaket pelampung dan pergi bersama orang dewasa yang terlatih. Jangan berangkat saat ombak besar atau ada peringatan cuaca buruk.',
          ],
        },
      ],
      tryThis: [
        'Mulai dari 0°, naikkan 10° setiap kali. Di arah berapa perahu pertama kali bergerak? (30°, tetapi baru 1,1 m/s)',
        'Mana yang lebih cepat, 90° atau 180°? (90°: 2,4 m/s. Pada 180° hanya 1,7 m/s.)',
        'Pada zigzag dengan 3 belokan, arah mana yang paling cepat sampai? (45°, 232 detik. Pada 30° perlu 332 detik.)',
        'Ubah belokan dari 1 menjadi 6 pada 45°. Apakah jalannya makin panjang? (Tidak, tetap 424 m. Yang bertambah hanya waktu berbelok: 220 menjadi 250 detik.)',
      ],
    },
    menengah: { reviewed: false, scene: () => import('./scenes/forces'), sliders: [
      choice('topic', 'Yang dilihat', [['forces', 'Gaya pada layar'], ['heel', 'Kemiringan']]),
      range('course', 'Arah dari angin (γ)', '°', 20, 170, 5, 60),
      range('wind', 'Laju angin', 'm/s', 3, 12, 1, 5),
      range('boom', 'Sudut layar dari garis tengah', '°', 12, 85, 1, 22),
      choice('reef', 'Luas layar', [['full', 'Penuh, 15 m²'], ['reefed', 'Digulung, 9 m²']]),
    ], lesson: [
        {
          heading: 'Layar bekerja seperti sayap tegak',
          body: [
            'Layar membelokkan aliran udara. Gayanya diuraikan menjadi dua: gaya angkat L yang tegak lurus arah angin, dan gaya hambat D yang searah angin. Untuk sayap pesawat, gaya angkat mengarah ke atas. Untuk layar, arahnya mendatar.',
            'Angin yang dipakai di sini adalah angin yang terasa di atas perahu. Arahnya β dari haluan. Cara menghitungnya ada di tingkat Lanjut.',
          ],
          formulas: ['L = ½ ρ v² S C<sub>L</sub>', 'D = ½ ρ v² S C<sub>D</sub>'],
        },
        {
          heading: 'Ke depan dan ke samping',
          body: ['Yang berguna hanya bagian gaya yang searah perahu. Uraikan L dan D ke arah haluan dan ke arah samping.'],
          formulas: ['dorong = L sin β − D cos β', 'samping = L cos β + D sin β'],
          steps: [
            { text: 'Arah 60°, angin 5 m/s, layar 22°. Angin terasa 6,5 m/s dari β = 42°.', formula: 'L = 574 N, D = 156 N' },
            { text: 'Dorongan:', formula: '574 × 0,67 − 156 × 0,74 ≈ 269 N' },
            { text: 'Gaya samping:', formula: '574 × 0,74 + 156 × 0,67 ≈ 530 N' },
          ],
        },
        {
          heading: 'Lunas menahan yang ke samping',
          body: [
            'Gaya samping hampir dua kali dorongannya. Tanpa lunas, perahu akan hanyut ke samping. Lunas adalah sayap di dalam air. Begitu perahu bergeser sedikit, air mengalir miring terhadap lunas dan memberi gaya yang berlawanan.',
            'Karena air jauh lebih rapat daripada udara, lunas 1 m² cukup dengan sudut hanyut 2,8° untuk mengimbangi layar 15 m².',
          ],
        },
        {
          heading: 'Laju akhir',
          body: [
            'Perahu makin laju sampai hambatan air sama besar dengan dorongan angin. Di grafik, itulah titik potong kedua kurva.',
            'Hambatan air naik sangat tajam ketika perahu mulai mendaki gelombang yang dibuatnya sendiri. Karena itu angin dua kali lebih kencang tidak membuat perahu ini dua kali lebih laju.',
          ],
          steps: [
            { text: 'Angin 5 m/s, arah 60°, layar 22°:', formula: 'laju 2,28 m/s' },
            { text: 'Angin 10 m/s, dorongan hampir empat kali:', formula: 'laju 3,34 m/s' },
          ],
        },
        {
          heading: 'Menyetel layar',
          body: [
            'Yang menentukan adalah sudut antara angin dan layar. Pada layar contoh ini, gaya angkat terbesar ada di sudut 20°. Kurang dari 5°, layar mengepak. Jauh lebih dari 20°, aliran udara lepas dari layar: gaya angkat turun dan hambatan naik.',
            'Kebiasaan pelaut: ulur layar sampai mulai mengepak, lalu tarik masuk sedikit sampai berhenti mengepak.',
          ],
        },
        {
          heading: 'Mengapa perahu miring?',
          body: [
            'Gaya angin bekerja tinggi di layar, sedangkan gaya lunas bekerja di bawah air. Keduanya berlawanan arah dan tidak segaris, jadi membentuk torsi yang memiringkan perahu.',
            'Lunas yang berat memberi torsi balik. Makin miring, torsi baliknya makin besar, sampai keduanya sama. Arti titik GM dibahas di modul Kapal dan Kapal Selam.',
          ],
          formulas: ['F h cos φ = m g GM sin φ', 'tan φ = F h / (m g GM)'],
          steps: [
            { text: 'F = 530 N, h = 3,5 m, m g GM = 1.000 × 9,81 × 1,1 = 10.791 N·m:', formula: 'tan φ = 1.855 / 10.791 = 0,17 → φ = 9,7°' },
          ],
        },
        {
          heading: 'Batas model dan keselamatan',
          body: ['Semua ukuran perahu dan koefisiennya contoh. Ombak, hentakan angin, berat awak, dan pengaruh kemiringan pada laju tidak dihitung, jadi angkanya tidak boleh dipakai untuk memutuskan aman atau tidaknya berlayar. Di air, selalu pakai jaket pelampung dan ikuti pelatih.'],
        },
      ],
      tryThis: [
        'Gaya pada layar, arah 60°, angin 5 m/s. Ulur layar dari 22° ke 40°. Lajunya menjadi berapa? (1,32 m/s, padahal pada 22° 2,28 m/s)',
        'Sekarang tarik layar sampai 12°. Apa kata statusnya? (Layar terlalu ke dalam. Sudut angin terhadap layar 31°, alirannya sudah lepas. Laju 2,2 m/s.)',
        'Naikkan angin dari 5 ke 10 m/s pada layar 22°. Apakah lajunya dua kali? (Tidak, dari 2,28 ke 3,34 m/s)',
        'Kemiringan, arah 60°, layar 22°, 15 m². Mulai angin berapa status menjadi terlalu miring? (9 m/s, miring 25,6°)',
        'Pada angin 9 m/s itu, gulung layarnya. Berapa miringnya? (15,7°)',
      ],
    },
    lanjut: { reviewed: false, scene: () => import('./scenes/apparent'), sliders: [
      choice('topic', 'Yang dilihat', [['felt', 'Angin semu'], ['polar', 'Laju ke segala arah'], ['upwind', 'Balapan ke hulu angin']]),
      range('course', 'Arah dari angin (γ)', '°', 20, 160, 5, 90),
      range('wind', 'Laju angin', 'm/s', 3, 10, 1, 5),
      range('air', 'Sudut seret layar', '°', 5, 30, 1, 14),
      range('water', 'Sudut seret lambung', '°', 1, 40, 1, 20),
    ], lesson: [
        {
          heading: 'Angin semu',
          body: [
            'Perahu yang bergerak merasakan angin tambahan dari depan, sebesar lajunya sendiri. Jumlah vektor angin sejati dan angin tambahan ini disebut angin semu. Hanya angin semu yang dirasakan layar.',
            'Karena itu, makin laju perahunya, makin ke depan arah angin semunya. Perahu cepat menarik layarnya rapat walaupun angin sejati datang dari samping belakang.',
          ],
          formulas: ['<b>angin semu</b> = <b>angin sejati</b> − <b>kecepatan perahu</b>'],
        },
        {
          heading: 'Dua sudut seret',
          body: [
            'Gaya total pada layar tidak tepat tegak lurus angin semu. Ia miring ke belakang sebesar sudut seret layar, dengan tan = hambat / angkat. Di air, gaya total pada lunas dan lambung juga miring sebesar sudut seretnya sendiri.',
            'Saat laju tetap, kedua gaya total itu harus segaris dan berlawanan. Itu hanya mungkin jika sudut antara angin semu dan arah gerak sama dengan jumlah kedua sudut seret. Ini disebut teorema beta.',
          ],
          formulas: ['β = ε<sub>layar</sub> + ε<sub>lambung</sub>'],
        },
        {
          heading: 'Laju dari segitiga kecepatan',
          body: ['Angin sejati, kecepatan perahu, dan angin semu membentuk segitiga. Arah perahu γ dihitung dari datangnya angin sejati. Aturan sinus memberi lajunya.'],
          formulas: ['v / angin = sin(γ − β) / sin β'],
          steps: [
            { text: 'Sudut seret 14° dan 20°, jadi β = 34°. Angin tepat dari samping, γ = 90°:', formula: 'sin 56° / sin 34° = 1,48 kali angin' },
            { text: 'Angin 5 m/s:', formula: 'v = 7,4 m/s' },
            { text: 'Laju puncak terjadi di γ = 90° + β = 124°:', formula: '1 / sin 34° = 1,79 kali angin' },
          ],
        },
        {
          heading: 'Lebih cepat daripada angin, melanggar hukum fisika?',
          body: [
            'Tidak. Energinya berasal dari udara yang diperlambat dan dibelokkan terhadap permukaan air. Perahu menyapu banyak udara baru tiap detik, bukan didorong oleh sebongkah udara dari belakang.',
            'Dengan angin samping, perahu melewati laju angin jika β kurang dari 45°. Perahu es sangat licin. Dengan sudut seret 7° + 1°, β = 8° dan hitungannya 7,12 kali laju angin. Laporan untuk perahu es sungguhan umumnya sekitar 3 sampai 6 kali.',
            'Tepat searah angin lain ceritanya. Begitu laju perahu mendekati laju angin, angin semunya habis. Karena itu kurva di sini dihentikan pada 160°.',
          ],
        },
        {
          heading: 'Kurva laju ke segala arah',
          body: [
            'Bayangkan banyak perahu berangkat bersama dari satu titik, masing-masing ke arah berbeda. Sesudah waktu yang sama, letak mereka membentuk kurva yang disebut diagram polar. Pelaut memakainya untuk memilih arah.',
            'Dengan β tetap, setiap sisi kurva adalah busur lingkaran bergaris tengah angin / sin β yang melewati titik berangkat.',
          ],
        },
        {
          heading: 'Secepat mungkin ke hulu dan ke hilir',
          body: ['Dalam balapan ke hulu angin, yang penting bukan laju perahunya, melainkan bagian laju yang menuju hulu angin. Turunkan terhadap γ dan samakan dengan nol.'],
          formulas: ['v<sub>hulu</sub> = v cos γ', 'terbaik di γ = 45° + β/2', 'v<sub>hulu</sub> / angin = (1 − sin β) / (2 sin β)'],
          steps: [
            { text: 'β = 34°:', formula: 'γ = 62°, v<sub>hulu</sub> = 0,39 × 5 = 1,97 m/s' },
            { text: 'Ke hilir, arah terbaik 135° + β/2 = 152°:', formula: '(1 + sin 34°) / (2 sin 34°) = 1,39 kali angin' },
          ],
        },
        {
          heading: 'Batas model',
          body: [
            'Di sini kedua sudut seret dianggap tetap. Pada kapal berat, sudut seret lambung membesar tajam saat laju naik, karena gelombang yang dibuatnya. Itu sebabnya perahu di tingkat Menengah tetap lebih pelan daripada anginnya, sedangkan perahu es dan perahu bersayap air bisa jauh lebih cepat.',
            'Angin juga dianggap rata. Di laut sungguhan, angin di dekat permukaan air lebih pelan daripada di puncak tiang.',
          ],
        },
      ],
      tryThis: [
        'Angin semu, γ = 90°, sudut seret layar 14°. Naikkan sudut seret lambung. Mulai berapa perahu tidak lagi lebih cepat daripada angin? (31°, sebab β menjadi 45° dan lajunya tepat 1 kali angin)',
        'Buat perahu es: layar 7°, lambung 1°, γ = 90°. Berapa kali laju angin? Dari mana angin semunya? (7,12 kali, hanya 8° dari haluan)',
        'Laju ke segala arah, nilai awal. Di arah berapa lajunya terbesar? (124°, 1,79 kali angin)',
        'Balapan ke hulu angin, nilai awal. Arah berapa di slider yang paling cepat ke hulu? (60°, 1,96 m/s; yang ideal 62°, 1,97 m/s)',
        'Pada balapan yang sama, coba 50°. Mengapa kalah? (Jalannya lebih lurus ke hulu, tetapi lajunya hanya 2,46 m/s, jadi majunya 1,58 m/s)',
      ],
    },
  },
};
export default manifest;
