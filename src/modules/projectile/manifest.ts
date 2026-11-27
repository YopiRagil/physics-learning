import type { ChoiceSlider, LevelConfig, LessonSection, ModuleManifest, RangeSlider } from '@/core/types';

// Projectile motion module manifest. Learner-facing text is a DRAFT written by Claude: `reviewed` stays
// false per level until a physics reviewer has checked the physics and the wording.
// Formula lines are trusted HTML (Unicode has no subscript y, so <sub> tags are used).
const sub = (s: string): string => `<sub>${s}</sub>`;

const angle = (): RangeSlider => ({ id: 'angle', label: 'Sudut tendangan', kind: 'range', unit: '°', min: 5, max: 85, step: 1, default: 40 });
const speed = (): RangeSlider => ({ id: 'speed', label: 'Kecepatan awal', kind: 'range', unit: 'm/s', min: 5, max: 30, step: 1, default: 20 });
const height = (): RangeSlider => ({ id: 'h0', label: 'Ketinggian awal', kind: 'range', unit: 'm', min: 0, max: 50, step: 1, default: 10 });
const body = (): ChoiceSlider => ({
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
});

const IDEAL_SECTION: LessonSection = {
  heading: 'Batas model',
  body: [
    'Simulasi ini mengabaikan hambatan udara, putaran bola (spin), dan angin. Pada tendangan sungguhan di Bumi, hambatan udara bisa memperpendek jarak jauh lebih banyak daripada yang terlihat di sini, terutama pada kecepatan tinggi. Di Bulan yang hampir tanpa udara, model ini jauh lebih mendekati kenyataan.',
  ],
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/kick'),
  timeline: true,
  sliders: [angle(), speed()],
  lesson: [
    {
      heading: 'Apa itu gerak parabola?',
      body: [
        'Saat kamu menendang bola ke atas dengan sudut tertentu, bola tidak terbang lurus. Bola naik, sampai di titik tertinggi, lalu turun. Lintasannya melengkung seperti busur dan disebut parabola. Gerak seperti ini disebut gerak parabola.',
      ],
    },
    {
      heading: 'Dua gerak yang berjalan sendiri-sendiri',
      body: [
        'Gerak bola sebenarnya gabungan dua gerak yang tidak saling mengganggu: gerak ke samping (horizontal) dan gerak naik-turun (vertikal). Karena itu animasi ini menampilkan tiga sudut pandang: vertikal saja, horizontal saja, dan gabungan keduanya.',
      ],
    },
    {
      heading: 'Gerak vertikal',
      body: [
        'Gravitasi menarik bola ke bawah sepanjang waktu. Saat bola naik, tarikan ini membuatnya makin lambat sampai berhenti sesaat di puncak. Setelah itu bola turun dan makin cepat.',
        'Lihat strip vertikal di sebelah kanan: jarak antar tanda makin pendek ke arah puncak, lalu makin panjang lagi saat turun.',
      ],
    },
    {
      heading: 'Gerak horizontal',
      body: [
        'Ke samping tidak ada gaya yang memperlambat atau mempercepat bola (hambatan udara kita abaikan). Jadi bola melaju ke samping dengan kecepatan tetap.',
        'Lihat strip horizontal di bagian bawah: jarak antar tanda selalu sama, karena selang waktunya sama dan kecepatannya tetap.',
      ],
    },
    {
      heading: 'Digabung menjadi parabola',
      body: [
        'Bola bergerak ke samping dengan kecepatan tetap sambil bergerak naik-turun karena gravitasi. Gabungan kedua gerak itu menghasilkan lintasan parabola. Garis putus-putus menunjukkan bahwa ketiga tampilan memperlihatkan bola yang sama pada saat yang sama.',
        'Tekan "Putar cerita" untuk melihat ketiganya satu per satu, lalu digabung.',
      ],
    },
    {
      heading: 'Sudut dan kecepatan memengaruhi jarak',
      body: [
        'Makin besar kecepatan awal, makin jauh dan makin tinggi bola terbang. Sudut kecil membuat bola terbang rendah dan datar, sedangkan sudut besar membuatnya terbang tinggi tetapi tidak jauh. Coba cari sudut yang membuat bola terbang paling jauh.',
      ],
    },
    IDEAL_SECTION,
  ],
  tryThis: [
    'Tekan Mulai dan bandingkan jarak antar tanda di strip horizontal dengan di strip vertikal.',
    'Tekan "Putar cerita" dan perhatikan bagian mana yang disorot di setiap tahap.',
    'Ubah sudut tendangan. Sudut berapa membuat bola terbang paling jauh?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/kick'),
  timeline: true,
  sliders: [body(), angle(), speed()],
  lesson: [
    {
      heading: 'Menguraikan kecepatan awal',
      body: [
        'Bola ditendang dengan kecepatan awal v₀ yang membentuk sudut θ dengan horizontal. Uraikan menjadi dua komponen yang saling tegak lurus:',
      ],
      formulas: [`v${sub('0x')} = v${sub('0')} cos θ`, `v${sub('0y')} = v${sub('0')} sin θ`],
    },
    {
      heading: 'Gerak horizontal dan vertikal',
      body: [
        'Komponen horizontal tidak berubah selama bola terbang, sehingga gerak horizontal adalah gerak lurus beraturan. Komponen vertikal berubah karena percepatan gravitasi g yang mengarah ke bawah, sehingga gerak vertikal adalah gerak lurus berubah beraturan dengan percepatan −g.',
      ],
      formulas: [
        `x(t) = v${sub('0x')} · t`,
        `y(t) = v${sub('0y')} · t − ½ g t²`,
        `v${sub('x')}(t) = v${sub('0x')} &nbsp;&nbsp; v${sub('y')}(t) = v${sub('0y')} − g t`,
      ],
    },
    {
      heading: 'Titik tertinggi',
      body: [
        'Di puncak bola berhenti naik sesaat, jadi vy = 0. Dari vy(t) = 0 diperoleh waktu mencapai puncak. Memasukkannya ke y(t) memberi tinggi maksimum:',
      ],
      formulas: [`t${sub('puncak')} = v${sub('0y')} / g`, `H = v${sub('0y')}² / (2g)`],
    },
    {
      heading: 'Waktu terbang',
      body: [
        'Bola kembali ke tanah saat y = 0. Dari y(t) = 0 untuk t ≠ 0 diperoleh waktu terbang. Waktu naik sama dengan waktu turun, jadi waktu terbang dua kali waktu mencapai puncak:',
      ],
      formulas: [`T = 2 v${sub('0y')} / g`],
    },
    {
      heading: 'Jangkauan',
      body: [
        'Jarak horizontal yang ditempuh selama terbang adalah kecepatan horizontal dikali waktu terbang. Dengan sin 2θ = 2 sin θ cos θ, hasilnya:',
      ],
      formulas: [`R = v${sub('0x')} · T = v${sub('0')}² sin 2θ / g`],
    },
    {
      heading: 'Mengapa 45° memberi jangkauan terjauh?',
      body: [
        'Jangkauan sebanding dengan sin 2θ. Nilai sin 2θ paling besar (yaitu 1) saat 2θ = 90°, jadi saat θ = 45°. Dua sudut yang saling pelengkap, misalnya 30° dan 60°, memberi sin 2θ yang sama sehingga jangkauannya sama. Bedanya, bola pada 60° terbang lebih tinggi dan lebih lama.',
      ],
    },
    {
      heading: 'Pengaruh gravitasi benda langit',
      body: [
        'Semua rumus di atas memakai g. Di Bulan g jauh lebih kecil daripada di Bumi, jadi bola yang sama terbang lebih lama, lebih tinggi, dan lebih jauh. Di Jupiter g lebih besar, jadi sebaliknya. Ganti benda langit dan bandingkan T, H, dan R di panel hasil.',
      ],
    },
    IDEAL_SECTION,
  ],
  tryThis: [
    'Atur sudut 30° lalu 60° dengan kecepatan yang sama. Bandingkan jangkauan dan tinggi maksimumnya.',
    'Di Bulan, atur kecepatan 20 m/s dan sudut 45°. Bandingkan jangkauannya dengan v₀² / g.',
    'Perhatikan panah vₓ dan vy pada bola. Kapan panah vy hilang, dan mengapa?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/kick'),
  timeline: true,
  sliders: [body(), angle(), speed(), height()],
  lesson: [
    {
      heading: 'Tendangan dari ketinggian h₀',
      body: [
        'Jika bola ditendang dari ketinggian h₀ di atas tanah (misalnya dari atap atau tebing), gerak horizontal tidak berubah, sedangkan posisi vertikal mendapat tambahan h₀. Bola mendarat saat y = 0.',
      ],
      formulas: [`x(t) = v${sub('0x')} · t`, `y(t) = h${sub('0')} + v${sub('0y')} · t − ½ g t²`],
    },
    {
      heading: 'Waktu terbang',
      body: [
        'Syarat mendarat y = 0 memberi persamaan kuadrat dalam T. Ambil akar positifnya. Untuk h₀ = 0 hasilnya kembali ke T = 2 v₀y / g.',
      ],
      formulas: [
        `0 = h${sub('0')} + v${sub('0y')} T − ½ g T²`,
        `T = ( v${sub('0y')} + √( v${sub('0y')}² + 2 g h${sub('0')} ) ) / g`,
      ],
    },
    {
      heading: 'Tinggi maksimum dan jangkauan',
      body: ['Puncak tetap dicapai saat vy = 0. Jangkauan adalah kecepatan horizontal dikali waktu terbang.'],
      formulas: [`H = h${sub('0')} + v${sub('0y')}² / (2g)`, `R = v${sub('0x')} · T`],
    },
    {
      heading: 'Persamaan lintasan',
      body: [
        'Hilangkan t dari x(t) dan y(t): dari x(t) diperoleh t = x / v₀ₓ, lalu substitusikan ke y(t) dan gunakan v₀y / v₀ₓ = tan θ.',
        'Koefisien x² bernilai negatif, jadi parabola terbuka ke bawah.',
      ],
      formulas: [`y(x) = h${sub('0')} + x tan θ − g x² / ( 2 v${sub('0')}² cos² θ )`],
    },
    {
      heading: 'Kecepatan dan sudut saat mendarat',
      body: [
        'Tanpa hambatan udara energi mekanik kekal, sehingga kecepatan saat mendarat tidak bergantung pada sudut tendangan. Komponen horizontalnya tetap v₀ₓ, sedangkan komponen vertikalnya membesar menjadi:',
      ],
      formulas: [
        `v${sub('mendarat')} = √( v${sub('0')}² + 2 g h${sub('0')} )`,
        `|v${sub('y')}| = √( v${sub('0y')}² + 2 g h${sub('0')} ) &nbsp;&nbsp; sudut mendarat = arctan( |v${sub('y')}| / v${sub('0x')} )`,
      ],
    },
    {
      heading: 'Sudut jangkauan terjauh (penurunan)',
      body: [
        'Untuk h₀ > 0 sudut terbaik bukan 45°. Misalkan u = tan θ dan gunakan 1 / cos² θ = 1 + u². Langkah demi langkah:',
      ],
      steps: [
        {
          text: 'Syarat mendarat y(R) = 0 menjadi:',
          formula: `0 = h${sub('0')} + R u − g R² (1 + u²) / ( 2 v${sub('0')}² )`,
        },
        {
          text: 'Jangkauan R terbesar terhadap u dicapai saat turunan syarat itu terhadap u (dengan R dianggap tetap) bernilai nol. Dari situ diperoleh:',
          formula: `R − g R² u / v${sub('0')}² = 0 &nbsp;⇒&nbsp; R = v${sub('0')}² / (g u)`,
        },
        {
          text: 'Masukkan R ini kembali ke syarat mendarat, kalikan dengan 2 g u², lalu sederhanakan:',
          formula: `u² = v${sub('0')}² / ( v${sub('0')}² + 2 g h${sub('0')} )`,
        },
        {
          text: 'Karena u = tan θ, sudut jangkauan terjauh adalah:',
          formula: `θ${sub('opt')} = arctan( v${sub('0')} / √( v${sub('0')}² + 2 g h${sub('0')} ) )`,
        },
      ],
    },
    {
      heading: 'Membaca hasilnya',
      body: [
        'Untuk h₀ = 0 rumus itu memberi arctan(1) = 45°. Makin besar h₀, θopt makin kecil dan di bawah 45°. Garis putus-putus samar di panggung adalah lintasan pada θopt, dan panel hasil menunjukkan selisih jangkauannya terhadap sudut yang kamu pilih.',
        'Dengan hambatan udara, sudut jangkauan terjauh bahkan dari tanah biasanya lebih kecil dari 45°. Model ini mengabaikannya.',
      ],
    },
    IDEAL_SECTION,
  ],
  tryThis: [
    'Setel h₀ = 0 lalu naikkan h₀ sedikit demi sedikit. Bagaimana θopt berubah?',
    'Bandingkan kecepatan mendarat untuk tiga sudut berbeda dengan h₀ yang sama. Apa yang kamu temukan, dan mengapa?',
    'Pilih sudut yang paling dekat dengan θopt, lalu lihat selisih jangkauan di panel hasil.',
  ],
};

const manifest: ModuleManifest = {
  id: 'projectile',
  title: 'Gerak Parabola',
  summary: 'Tendang bola dan lihat gerak vertikal dan horizontalnya terpisah, lalu bersatu menjadi parabola.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
