// What a module looks like in the list on the home page: a line icon (24 x 24, drawn with the current colour) and one short
// question or sentence that says what the learner will find. Optional: a module without an entry gets a plain icon and its summary.

export interface ModuleCard {
  /** At most about 60 characters, so every card keeps the same height. */
  hook: string;
  /** Inner SVG markup. Trusted: written here, never from user input. */
  icon: string;
}

const p = (d: string): string => `<path d="${d}"/>`;
const c = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const dot = (cx: number, cy: number, r = 1.4): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;
const dash = (d: string): string => `<path d="${d}" stroke-dasharray="2 2.4"/>`;
const e = (rx: number, ry: number, angle = 0): string => `<ellipse cx="12" cy="12" rx="${rx}" ry="${ry}" transform="rotate(${angle} 12 12)"/>`;

export const DEFAULT_ICON = c(12, 12, 8) + dot(12, 12);

export const MODULE_CARDS: Record<string, ModuleCard> = {
  // Mekanika
  measurement: { hook: 'Seberapa yakin kamu dengan hasil ukurmu?', icon: p('M3 9h18v7H3zM7 9v3M11 9v4M15 9v3M19 9v3') },
  'linear-motion': { hook: 'Baca cerita gerak mobil dari grafiknya', icon: p('M3 16v-3l3-1 2-4h7l3 4 3 1v3z') + c(8, 17, 2) + c(17, 17, 2) },
  'relative-motion': { hook: 'Mengapa perahu terseret arus saat menyeberang?', icon: p('M4 12h16l-3 5H7zM12 12V4l5 5h-5M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0') },
  projectile: { hook: 'Sudut berapa yang membuat bola terbang paling jauh?', icon: dash('M4 19C7 3 15 3 19 17') + dot(19, 18, 2) + p('M3 21h18') },
  newton: { hook: 'Apa yang terjadi saat balok didorong?', icon: p('M11 8h9v9h-9zM3 20h18M2 12.5h6M6 10l2.5 2.5L6 15') },
  circular: { hook: 'Seberapa cepat mobil boleh menikung?', icon: c(12, 12, 8) + dot(12, 12) + dot(17.7, 6.3, 2.2) + p('M12 12l5-5') },
  gravity: { hook: 'Mengapa Bulan tidak jatuh ke Bumi?', icon: c(9, 13, 5) + dot(19, 6, 2) + dash('M13 9.5l4.5-2.7') },
  'solar-system': { hook: 'Dari mana datangnya musim, fase Bulan, dan gerhana?', icon: c(7, 12, 3.5) + p('M7 5v1.5M7 17.5v1.5M1.5 12h.5M3 7.5l1 1M3 16.5l1-1') + c(18, 12, 3) + p('M18 9a3 3 0 0 1 0 6z') },
  tides: { hook: 'Mengapa laut pasang dua kali sehari?', icon: dot(18, 6, 2.4) + p('M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0') },
  hohmann: { hook: 'Cara hemat pindah orbit sampai ke Mars', icon: c(12, 12, 3) + c(12, 12, 9) + dash('M9 12a6 6.5 0 0 1 12 0') + dot(21, 12, 1.8) },
  gps: { hook: 'Bagaimana ponsel tahu kamu ada di mana?', icon: p('M12 21c-4-5-6-7.5-6-11a6 6 0 0 1 12 0c0 3.5-2 6-6 11z') + c(12, 10, 2.2) },
  energy: { hook: 'Ke mana perginya energi saat bola meluncur?', icon: p('M3 6c5 0 5 12 10 12 4 0 4-7 8-7') + dot(4.5, 4, 2) + p('M3 21h18') },
  'simple-machines': { hook: 'Angkat beban berat dengan tenaga kecil', icon: p('M3 15L21 9M12 12l-3.5 7h7zM4 9.5h4v4') + dot(19, 6.5, 2) },
  elasticity: { hook: 'Seberapa jauh pegas bisa ditarik?', icon: p('M6 3h12M12 3v2l-4 1.5 8 2.5-8 2.5 8 2.5-4 1.5v2M8.5 17.5h7V21h-7z') },
  momentum: { hook: 'Siapa terpental lebih jauh saat bertumbukan?', icon: c(7, 13, 4) + c(17, 13, 4) + p('M12 6V3M8.5 6.5l-1.5-2M15.5 6.5l1.5-2') },
  rocket: { hook: 'Mengapa roket bisa naik di ruang hampa?', icon: p('M12 2.5c3 2.5 4 5.5 4 9V16H8v-4.5c0-3.5 1-6.5 4-9zM8 12l-3 4v2h3M16 12l3 4v2h-3M10.5 19v2.5M13.5 19v2.5') + c(12, 9, 1.5) },
  rotation: { hook: 'Cincin, silinder, bola: mana yang menggelinding tercepat?', icon: p('M3 8l18 11H3z') + c(10.5, 7.5, 3.5) + dot(10.5, 7.5, 1) },
  coriolis: { hook: 'Mengapa angin berbelok di Bumi yang berputar?', icon: p('M12 12a2 2 0 1 1 2 2c-3 1-6-1-6-4 0-4 4-6 8-5 4 1.5 6 6 4 10M12 12a2 2 0 1 1-2-2') + p('M4 9c-2 5 1 11 7 12') },
  statics: { hook: 'Kapan tangga yang bersandar akan tergelincir?', icon: p('M4 3v18h17M4 5l12 16M4 10l3-2M7.5 15l4-3M11.5 20l3-2.5') },
  'roller-coaster': { hook: 'Mengapa tidak jatuh saat terbalik di loop?', icon: p('M2 5c4 0 4 14 9 14h11M11 19a6 6 0 1 1 4 0') + dot(4.5, 5, 2) },
  'eddy-current': { hook: 'Mengapa magnet jatuh pelan di pipa tembaga?', icon: p('M7 3v18M17 3v18M10 9h4v6h-4z') + p('M7 19c2 1.5 8 1.5 10 0M7 5c2 1.5 8 1.5 10 0') },
  superconductor: { hook: 'Mengapa magnet bisa melayang di atas pelat dingin?', icon: p('M8.5 4h7v5h-7zM12 4v5M4 16h16v4H4zM6 13c2-2 10-2 12 0') },
  fusion: { hook: 'Bagaimana meniru Matahari di Bumi?', icon: p('M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5zM8.5 11.5c1 1.4 6 1.4 7 0') + dot(5.5, 12, 1.2) + dot(18.5, 12, 1.2) },
  'gravitational-wave': { hook: 'Bagaimana mendengar dua lubang hitam bertabrakan?', icon: dot(10, 12, 1.8) + dot(14, 12, 1.8) + p('M7 7.5a6.5 6.5 0 0 0 0 9M17 7.5a6.5 6.5 0 0 1 0 9M4 5a10 10 0 0 0 0 14M20 5a10 10 0 0 1 0 14') },
  loudspeaker: { hook: 'Mengapa pengeras suara butuh magnet?', icon: p('M4 9h4l7-5v16l-7-5H4zM18 9c1.5 1.8 1.5 4.2 0 6') },
  balloon: { hook: 'Mengapa balon cuaca akhirnya pecah?', icon: p('M12 2.5c4 0 6.5 3 6.5 6.3 0 3.4-3 5.7-4.5 8h-4c-1.5-2.3-4.5-4.6-4.5-8C5.5 5.5 8 2.5 12 2.5zM10 19h4v2.5h-4zM12 2.5v14') },
  'water-waves': { hook: 'Mengapa tsunami melambat tetapi makin tinggi?', icon: p('M2 15c3 0 4-9 9-9 4 0 5 4 2 5M2 15c4 0 5-3 8-3 4 0 5 3 12 3M2 20h20') },
  'magnetic-resonance': { hook: 'Bagaimana magnet dan radio melihat isi tubuh?', icon: c(12, 12, 9) + c(12, 12, 4.5) + p('M12 15V9M10.5 10.5L12 9l1.5 1.5') },
  'solar-cell': { hook: 'Bagaimana cahaya mendorong elektron?', icon: c(18, 5, 2.5) + p('M3 20l3-9h11l3 9zM5 15.5h13.5M11.5 11v9M14 6.5h-1.5M18 9.5V11') },
  'air-drag': { hook: 'Mengapa penerjun payung tidak makin cepat terus?', icon: p('M3 11a9 8 0 0 1 18 0zM3 11l9 8 9-8M9 11l3 8 3-8') + dot(12, 20.5, 1.5) },
  gyroscope: { hook: 'Mengapa gasing yang berputar tidak jatuh?', icon: p('M12 21L5 11h14zM12 11V4M9 4h6') + dash('M4 7.5a8.5 2.6 0 0 1 16 0') },
  'center-of-mass': { hook: 'Mengapa benda tinggi mudah terguling?', icon: p('M3 21h18M8 20l-3-12 8-2 3 12z') + dot(10.5, 13, 1.8) + dash('M10.5 13v7') },
  'double-pendulum': { hook: 'Beda sedikit di awal, kacau di akhir', icon: p('M7 3h10M12 3L7 11l8 5') + dot(7, 11, 1.8) + dot(15, 16, 2.4) + dash('M18 12c3 4 0 8-5 9') },
  // Fluida
  'fluid-statics': { hook: 'Mengapa kapal besi terapung, batu tenggelam?', icon: p('M3 5v15h18V5M3 11h5M16 11h5M8 8h8v6H8z') },
  'air-pressure': { hook: 'Seberapa berat udara di atas kepalamu?', icon: p('M6 3v11a6 6 0 0 0 12 0V3M10 3v11a2 2 0 0 0 4 0V3M6 8h4M14 12h4') },
  'fluid-dynamics': { hook: 'Mengapa air makin cepat di pipa sempit?', icon: p('M2 5h5c3 0 3 4 6 4h9M2 19h5c3 0 3-4 6-4h9M4 12h13M14.5 9.8L17 12l-2.5 2.2') },
  aerodynamics: { hook: 'Apa yang mengangkat sayap pesawat?', icon: p('M3 14c3-6 10-6 18 1-6 1.5-12 1.5-18-1zM11 7V2.5M9 4.5l2-2 2 2M3 19h13') },
  surface: { hook: 'Mengapa serangga bisa berdiri di atas air?', icon: p('M12 3c4 5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2-6 6-11zM9 14a3 3 0 0 0 3 3') },
  // Getaran, gelombang, bunyi, dan cahaya
  vibration: { hook: 'Lepas pegas, lalu ukur irama getarnya', icon: p('M3 4v13M3 11h1.5L6 7l2.5 7L11 7l2 5M13 8h7v8h-7zM3 20h18') },
  pendulum: { hook: 'Apakah beban berat berayun lebih cepat?', icon: p('M6 3h12M12 3l5 13') + dot(17.5, 17.5, 2.6) + dash('M6 17c3 4 7 5 10 3') },
  waves: { hook: 'Apa jadinya bila dua gelombang bertemu?', icon: p('M2 12c2.5-9 5-9 7 0s4.5 9 7 0 4-6 6-4') + dash('M2 12h20') },
  seismic: { hook: 'Bagaimana mencari pusat gempa dari tiga stasiun?', icon: p('M2 12h4l1.5-3 2 6L12 4l2.5 16L17 9l1.5 5 1-2H22') },
  sound: { hook: 'Mengapa pipa pendek bernada tinggi?', icon: p('M9 18V5l10-2v13') + c(6.5, 18, 2.5) + c(16.5, 16, 2.5) },
  sonar: { hook: 'Mengukur kedalaman laut dengan gema', icon: p('M4 5h12l-2 4H6zM6 13a5 5 0 0 0 8 0M4 15.5a8 8 0 0 0 12 0M2 21h20') + dot(19, 18, 1.6) },
  doppler: { hook: 'Mengapa sirene berubah nada saat lewat?', icon: c(14, 12, 2) + c(12.5, 12, 5) + c(11, 12, 8.5) },
  mach: { hook: 'Apa yang menyebabkan dentuman sonik?', icon: p('M21 12L4 3M21 12L4 21') + c(14.5, 12, 3.2) + c(8, 12, 6) + dot(20.5, 12, 1.8) },
  optics: { hook: 'Bagaimana lensa dan cermin membentuk bayangan?', icon: p('M12 3c3 5 3 13 0 18-3-5-3-13 0-18zM2 8h10l9 7M2 16h10l9-7') },
  fiber: { hook: 'Internet yang melaju di dalam benang kaca', icon: p('M2 7h20M2 17h20M2 12l4 5 6-10 6 10 4-6') },
  dispersion: { hook: 'Dari mana warna pelangi berasal?', icon: p('M3 18a9 9 0 0 1 18 0M6.5 18a5.5 5.5 0 0 1 11 0M10 18a2 2 0 0 1 4 0') },
  'color-light': { hook: 'Merah tambah hijau jadi warna apa?', icon: c(12, 8.5, 5) + c(8.5, 14.5, 5) + c(15.5, 14.5, 5) },
  'optical-instruments': { hook: 'Cara lup, mikroskop, dan teleskop memperbesar', icon: c(10, 10, 6) + p('M14.5 14.5L21 21M7 10a3 3 0 0 1 3-3') },
  eye: { hook: 'Mengapa mata minus dibantu lensa cekung?', icon: p('M2 12c5-8 15-8 20 0-5 8-15 8-20 0z') + c(12, 12, 3.2) + dot(12, 12, 1.2) },
  diffraction: { hook: 'Mengapa gelembung sabun berwarna-warni?', icon: p('M8 3v7M8 14v7M2 12h4M11 8.5a5 5 0 0 1 0 7M14 6a9 9 0 0 1 0 12M17 3.5a13 13 0 0 1 0 17') },
  polarization: { hook: 'Rahasia kacamata hitam antisilau', icon: c(12, 12, 8.5) + p('M8 5v14M12 3.5v17M16 5v14') },
  // Panas
  'temperature-scales': { hook: 'Celsius, Fahrenheit, Kelvin: apa bedanya?', icon: p('M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM17 6h3M17 9h2M17 12h3') + dot(12, 17, 1.8) },
  humidity: { hook: 'Dari mana air di luar gelas dingin?', icon: p('M7 4h10l-1.4 16H8.4zM7.6 9h8.8') + dot(4, 11, 1.2) + dot(4.6, 16, 1.2) + dot(20, 10, 1.2) + dot(19.4, 15, 1.2) },
  'states-of-matter': { hook: 'Apa yang dilakukan partikel saat es mencair?', icon: [5, 9].flatMap((x) => [5, 9, 13].map((y) => dot(x, y, 1.5))).join('') + dot(15, 11) + dot(18.5, 14) + dot(14, 16) + dot(20, 4) + dot(16, 6) + p('M3 20h18') },
  thermo: { hook: 'Ke mana kalor pergi saat air mendidih?', icon: p('M5 10h12v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM17 12h2a2 2 0 0 1 0 5h-2M8 7c-1.5-1.5 1.5-2.5 0-4M12 7c-1.5-1.5 1.5-2.5 0-4') },
  'thermal-expansion': { hook: 'Mengapa rel kereta diberi celah?', icon: p('M2 9h8v6H2zM14 9h8v6h-8zM10.5 5L7 5M8.5 3.5L7 5l1.5 1.5M13.5 5H17M15.5 3.5L17 5l-1.5 1.5M2 19h20') },
  'heat-transfer': { hook: 'Tiga cara panas berpindah', icon: p('M12 21c-4 0-6-2.5-6-6 0-4 4-5 4-11 4 2 8 6 8 11 0 3.5-2 6-6 6zM12 21c-2 0-2.5-3 0-6 2.5 3 2 6 0 6z') },
  gas: { hook: 'Dari mana tekanan gas berasal?', icon: p('M3 3h18v18H3zM8 8l3 1M15 14l-2 3M16 8l2-2') + dot(7, 7.5) + dot(15.5, 13, 1.6) + dot(15, 9) + dot(8, 16, 1.6) },
  brownian: { hook: 'Mengapa tinta menyebar sendiri di air?', icon: p('M4 18l4-6 3 5 2-9 4 5 3-8') + dot(4, 18, 1.8) + dot(20, 5, 1.8) },
  carnot: { hook: 'Mengapa tidak ada mesin yang 100% efisien?', icon: p('M4 3v18h17M8 6c2 5 5 6 10 7M8 6c0 5 1 8 4 11M12 17c2-2 4-3 6-4') },
  'four-stroke': { hook: 'Isap, kompresi, usaha, buang: isi mesin motor', icon: p('M6 3v11M18 3v11M6 3h12M6 8h12v4H6zM12 12l3 5') + c(12, 18, 3) },
  refrigerator: { hook: 'Bagaimana kulkas memindahkan panas ke luar?', icon: p('M6 2.5h12v19H6zM6 9h12M9 5v2M9 12v4') },
  greenhouse: { hook: 'Mengapa Bumi makin hangat?', icon: c(12, 16, 5) + p('M3 14a9.5 9.5 0 0 1 18 0M12 2v2M5 4.5l1.2 1.5M19 4.5L17.8 6') },
  // Listrik dan magnet
  electrostatics: { hook: 'Mengapa muatan sejenis saling menolak?', icon: c(7, 12, 4.5) + c(17, 12, 4.5) + p('M5 12h4M7 10v4M15 12h4') },
  lightning: { hook: 'Hitung jarak petir dari suara guntur', icon: p('M7 14a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1A3.5 3.5 0 0 1 18 14M13 10l-3 5h4l-3 6') },
  'electric-potential': { hook: 'Peta ketinggian di sekitar muatan listrik', icon: dot(12, 12, 2) + c(12, 12, 5) + `<circle cx="12" cy="12" r="9" stroke-dasharray="3 2.5"/>` },
  circuits: { hook: 'Seri atau paralel: lampu mana yang lebih terang?', icon: p('M9 6H3v12h6M15 6h6v12h-6M9 3.5v5M12 4.5v3M12 6h3M9 18l1-2 1.5 4 1.5-4 1.5 4 .5-2') },
  capacitor: { hook: 'Menyimpan muatan, lalu melepasnya', icon: p('M2 12h7M9 5v14M15 5v14M15 12h7M5 7v3M3.5 8.5h3M17.5 8.5h3') },
  magnetism: { hook: 'Bagaimana generator membuat listrik?', icon: p('M5 3v9a7 7 0 0 0 14 0V3h-4v9a3 3 0 0 1-6 0V3zM5 7h4M15 7h4') },
  'magnetic-field': { hook: 'Apa yang memutar motor listrik?', icon: dot(12, 12, 2) + c(12, 12, 5) + p('M12 3a9 9 0 1 1-8.5 6M3 5.5l.5 3.5L7 8') },
  'charged-particle': { hook: 'Menimbang atom dengan medan magnet', icon: p('M3 20h7a7 7 0 0 0 0-14H8M10.5 3.5L8 6l2.5 2.5') + dot(3.5, 20, 2) + dot(18, 5, 1) + dot(21, 9, 1) + dot(21, 15, 1) },
  'hall-effect': { hook: 'Cara sensor membaca medan magnet', icon: p('M3 9h14l4-3v7l-4 4H3zM17 9v8M3 9l4-3h14M6 13h7M11 11l2 2-2 2') },
  inductor: { hook: 'Mengapa arus tidak langsung naik?', icon: p('M2 15h3a2.3 3.5 0 0 1 4.6 0 2.3 3.5 0 0 1 4.6 0 2.3 3.5 0 0 1 4.6 0H22M6 8h12M6 5h12') },
  ac: { hook: 'Mengapa listrik di rumah bolak-balik?', icon: c(12, 12, 9) + p('M6.5 12c1.5-5 4-5 5.5 0s4 5 5.5 0') },
  transformer: { hook: 'Mengapa listrik dikirim pada tegangan tinggi?', icon: p('M11 3v18M13 3v18M3 5h4a2 2 0 0 1 0 4.7 2 2 0 0 1 0 4.7 2 2 0 0 1 0 4.7H3M21 7h-4a2 2 0 0 0 0 5 2 2 0 0 0 0 5h4') },
  'electric-motor': { hook: 'Mengapa motor yang macet cepat panas?', icon: p('M4 7h11v10H4zM15 12h4M6 17v3M13 17v3') + p('M19 9v6M7 10.5v3M9.5 10.5v3M12 10.5v3') },
  'household-electricity': { hook: 'Berapa biaya listrik alat di rumahmu?', icon: p('M3 11l9-8 9 8M5 9.5V21h14V9.5M13 10l-3 4.5h4L11 19') },
  'energy-sources': { hook: 'Surya, angin, air: mana yang cocok?', icon: p('M12 10V3c3 1 3 4 0 7M12 10l6 3.5c-2.5 2-5 .5-6-3.5M12 10l-6 3.5C5.5 10.5 8 8.8 12 10M12 12v9M8 21h8') },
  em: { hook: 'Dari gelombang radio sampai sinar gamma', icon: p('M2 12c2-8 5-8 6.5 0s3.5 8 5 0 2.5-7 3.7 0 2 6 2.8 0 1-4 2-4') },
  modulation: { hook: 'Bagaimana suara menumpang gelombang radio?', icon: p('M12 11v10M8 21h8M8 7.5a5 5 0 0 0 0 6M16 7.5a5 5 0 0 1 0 6M5 5a9 9 0 0 0 0 11M19 5a9 9 0 0 1 0 11') + dot(12, 10, 1.8) },
  'digital-signal': { hook: 'Mengubah gelombang menjadi angka 0 dan 1', icon: p('M2 17h4V7h4v10h4V7h4v10h4') },
  // Fisika modern
  quantum: { hook: 'Cahaya yang bisa melepas elektron dari logam', icon: p('M3 17h18v4H3zM3 3l2 1 0 2 2 1 0 2 2 1 1 3M14 13l5-7M16 5.5L19 6l-.5 3') + dot(13, 14, 1.6) },
  blackbody: { hook: 'Mengapa besi panas membara merah, lalu putih?', icon: p('M3 3v18h18M4 20c3 0 3-14 6-14s4 12 11 13') + dash('M4 20c5 0 5-7 8-7s4 5 9 6') },
  compton: { hook: 'Saat foton menabrak elektron', icon: p('M2 12h2l1-2 2 4 2-4 1 2h1M14 11l5-6M16 4.5l3 .5v3M14 13.5l5 5') + dot(12.5, 12, 2) + dot(20, 19.5, 1.5) },
  xray: { hook: 'Mengapa tulang tampak putih di foto rontgen?', icon: p('M4 3h16v18H4zM9 8.5a1.6 1.6 0 1 1 2-2l4.5 7a1.6 1.6 0 1 1-1 2.5 1.6 1.6 0 1 1-2.5-.5z') },
  tunneling: { hook: 'Elektron yang menembus dinding', icon: p('M10 3h4v18h-4zM2 12c1.5-6 3-6 4 0s2.5 5 4 0M14 12c1-2.5 2-2.5 3 0s2 2.5 3 0 1-1.5 2-1') },
  atom: { hook: 'Mengapa tiap unsur punya warna cahaya sendiri?', icon: dot(12, 12, 2) + e(10, 4) + e(10, 4, 60) + e(10, 4, 120) },
  laser: { hook: 'Bagaimana cahaya bisa berbaris rapi?', icon: p('M2 8h9v8H2zM11 12h7M20.5 12H22M19 9l1-1.5M19 15l1 1.5M5 8v8') + dot(18.5, 12, 1.4) },
  diode: { hook: 'Katup satu arah untuk arus listrik', icon: p('M2 12h5M7 6v12l9-6zM16 6v12M16 12h6') },
  transistor: { hook: 'Saklar kecil di balik semua gawai', icon: c(12.5, 12, 8) + p('M2 12h7M9 7v10M9 10l6-4V2.5M9 14l6 4v3.5M12.5 18l2.5 0 0-2.5') },
  'op-amp': { hook: 'Memperbesar sinyal lemah', icon: p('M6 3v18l14-9zM2 8h4M2 16h4M20 12h2M8 8h3M8 16h3M9.5 14.5v3') },
  'digital-logic': { hook: 'Bagaimana komputer menjumlahkan angka?', icon: p('M7 5h5a7 7 0 0 1 0 14H7zM2 9h5M2 15h5M19 12h3') },
  relativity: { hook: 'Mengapa jam yang bergerak melambat?', icon: c(13, 12, 8) + p('M13 7v5l3.5 2M2 8h3M1.5 12H4M2 16h3') },
  cosmology: { hook: 'Seberapa tua alam semesta?', icon: p('M12 12c0-2 3-2 3 .5 0 3.5-6 4-6-.5 0-6 9-6.5 9.5.5.5 6-7 8.5-11.5 5.5M12 12c0 2-3 2-3-.5') + dot(4, 5, 1) + dot(20, 4, 1) + dot(4, 19, 1) },
  stars: { hook: 'Apa arti warna sebuah bintang?', icon: p('M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z') },
  'black-hole': { hook: 'Mengapa cahaya pun tidak bisa lolos?', icon: dot(12, 12, 4.5) + p('M7 10C1 13 1 16 6 15.5c6-.5 15-5 16-8 .5-2-3-2-7-.5') },
  nuclear: { hook: 'Kapan sebuah inti atom akan meluruh?', icon: dot(12, 12, 1.8) + p('M21 12h-5a4 4 0 0 0-2-3.46l2.5-4.33A9 9 0 0 1 21 12zM3 12h5a4 4 0 0 1 2-3.46L7.5 4.21A9 9 0 0 0 3 12zM7.5 19.79l2.5-4.33a4 4 0 0 0 4 0l2.5 4.33a9 9 0 0 1-9 0z') },
};
