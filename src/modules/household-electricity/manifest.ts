import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Household electricity module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics
// reviewer has checked it. See docs/specs/2026-12-22-household-electricity-design.md.

const onOff = (id: string, label: string, value: 'on' | 'off'): Slider => ({
  id,
  label,
  kind: 'choice',
  options: [
    { value: 'off', label: 'Mati' },
    { value: 'on', label: 'Nyala' },
  ],
  default: value,
});

const dasar: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/appliance'),
  sliders: [
    {
      id: 'appliance',
      label: 'Alat listrik',
      kind: 'choice',
      options: [
        { value: 'led', label: 'Lampu LED' },
        { value: 'fan', label: 'Kipas angin' },
        { value: 'tv', label: 'TV' },
        { value: 'fridge', label: 'Kulkas' },
        { value: 'pump', label: 'Pompa air' },
        { value: 'iron', label: 'Setrika' },
        { value: 'ac', label: 'AC' },
      ],
      default: 'led',
    },
    { id: 'hours', label: 'Lama pakai per hari (t)', kind: 'range', unit: 'jam', min: 0, max: 24, step: 0.5, default: 6 },
    { id: 'tariff', label: 'Tarif contoh per kWh', kind: 'range', unit: 'Rp', min: 400, max: 2000, step: 50, default: 1500 },
  ],
  lesson: [
    {
      heading: 'Daya dan energi',
      body: [
        'Daya (P), satuan watt (W), menyatakan seberapa cepat alat memakai energi listrik. Energi (E) yang terpakai bergantung pada daya dan lama pemakaian.',
        'Tagihan listrik menghitung energi dalam kilowatt-jam (kWh). Satu kWh adalah energi alat 1000 W yang menyala 1 jam, sama dengan 3,6 juta joule.',
      ],
      formulas: ['E = P × t', 'Biaya = E (kWh) × tarif per kWh'],
      steps: [
        { text: 'Lampu LED 10 W, 6 jam per hari, 30 hari:', formula: 'E = 10 × 6 × 30 / 1000 = 1,8 kWh' },
        { text: 'Dengan tarif contoh Rp1.500 per kWh:', formula: 'Biaya = 1,8 × 1.500 = Rp2.700' },
      ],
    },
    {
      heading: 'Daya besar tidak selalu biaya besar',
      body: ['Lama pemakaian sama pentingnya dengan daya. Kulkas 125 W yang menyala terus bisa memakai energi lebih banyak daripada setrika 350 W yang dipakai 1 jam sehari.'],
      steps: [
        { text: 'Kulkas, 24 jam per hari:', formula: '125 × 24 × 30 / 1000 = 90 kWh' },
        { text: 'Setrika, 1 jam per hari:', formula: '350 × 1 × 30 / 1000 = 10,5 kWh' },
        { text: 'Kulkas asli tidak selalu menarik daya penuh, jadi 90 kWh adalah perkiraan atas.' },
      ],
    },
  ],
  tryThis: [
    'Bandingkan lampu LED dan AC pada 8 jam per hari. Berapa kali lipat biayanya?',
    'Berapa jam kipas angin harus menyala agar energinya sama dengan setrika yang dipakai 1 jam?',
    'Pilih AC 8 jam per hari. Berapa biaya yang dihemat bila dipakai 6 jam saja?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/circuit'),
  sliders: [
    onOff('led', 'Lampu LED 10 W', 'on'),
    onOff('iron', 'Setrika 350 W', 'on'),
    onOff('pump', 'Pompa air 250 W', 'off'),
    onOff('ac', 'AC 750 W', 'off'),
    { id: 'extra', label: 'Beban lain', kind: 'range', unit: 'W', min: 0, max: 2000, step: 50, default: 0 },
    {
      id: 'mcb',
      label: 'MCB (daya sambungan)',
      kind: 'choice',
      options: [
        { value: '2', label: '2 A (450 VA)' },
        { value: '4', label: '4 A (900 VA)' },
        { value: '6', label: '6 A (1300 VA)' },
        { value: '10', label: '10 A (2200 VA)' },
      ],
      default: '2',
    },
  ],
  lesson: [
    {
      heading: 'Alat di rumah dipasang paralel',
      body: ['Pada susunan paralel, setiap alat mendapat tegangan 220 V penuh dan bisa dinyalakan atau dimatikan sendiri. Arus total adalah jumlah arus semua cabang.'],
      formulas: ['I = P / V', 'I<sub>total</sub> = I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub> + …'],
    },
    {
      heading: 'MCB, pemutus pengaman',
      body: ['MCB memutus aliran bila arus total melebihi batasnya, supaya kabel tidak terlalu panas. Model ini menganggap alat hanya berupa hambatan, sehingga VA sama dengan watt.'],
      steps: [
        { text: 'Setrika dan pompa bersama pada 220 V:', formula: 'I = (350 + 250) / 220 = 2,73 A' },
        { text: 'MCB 2 A akan putus, MCB 4 A tidak.' },
      ],
    },
    {
      heading: 'Keselamatan',
      body: ['Jangan membongkar instalasi listrik sendiri, jangan mengganti MCB dengan yang batasnya lebih besar, dan jangan menumpuk banyak steker pada satu stopkontak. Serahkan pekerjaan instalasi kepada petugas yang berwenang.'],
    },
  ],
  tryThis: [
    'Pada pengaturan awal, nyalakan pompa. Apa yang terjadi pada MCB 2 A?',
    'Cari MCB terkecil yang tahan bila lampu, setrika, pompa, dan AC menyala bersama.',
    'Matikan setrika. Apakah arus lampu berubah? Mengapa?',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/wire'),
  sliders: [
    { id: 'power', label: 'Daya beban pada 220 V (P)', kind: 'range', unit: 'W', min: 100, max: 3000, step: 50, default: 1000 },
    { id: 'length', label: 'Panjang kabel satu arah (L)', kind: 'range', unit: 'm', min: 5, max: 50, step: 1, default: 20 },
    {
      id: 'area',
      label: 'Luas penampang (A)',
      kind: 'choice',
      options: [
        { value: '0.75', label: '0,75 mm²' },
        { value: '1.5', label: '1,5 mm²' },
        { value: '2.5', label: '2,5 mm²' },
        { value: '4', label: '4 mm²' },
      ],
      default: '1.5',
    },
  ],
  lesson: [
    {
      heading: 'Kabel juga punya hambatan',
      body: ['Hambatan kawat sebanding dengan panjangnya dan berbanding terbalik dengan luas penampangnya. Arus harus lewat kabel pergi dan pulang, jadi panjang totalnya 2L.'],
      formulas: ['R = ρ × 2L / A', 'ρ tembaga = 1,68×10⁻⁸ Ω·m (20 °C)'],
      steps: [
        { text: 'L = 20 m, A = 1,5 mm²:', formula: 'R = 1,68×10⁻⁸ × 40 / (1,5×10⁻⁶) = 0,448 Ω' },
        { text: 'Beban 1000 W (R = 48,4 Ω) seri dengan kabel:', formula: 'I = 220 / 48,848 = 4,50 A' },
        { text: 'Tegangan jatuh dan panas di kabel:', formula: 'ΔV = 2,02 V,  P = 9,09 W' },
      ],
    },
    {
      heading: 'Mengapa arus besar berbahaya',
      body: ['Panas di kabel sebanding dengan kuadrat arus. Arus dua kali lipat memberi panas kira-kira empat kali lipat. Karena itu kabel dipilih sesuai arus, dan MCB membatasi arus.'],
      formulas: ['P<sub>rugi</sub> = I² × R'],
    },
  ],
  tryThis: [
    'Naikkan daya dari 1000 W ke 2000 W. Berapa kali lipat panas di kabel?',
    'Ganti penampang 1,5 mm² menjadi 0,75 mm². Apa yang terjadi pada tegangan jatuh?',
    'Buat kabel 50 m dan beban 3000 W. Berapa tegangan yang sampai di beban?',
  ],
};

const manifest: ModuleManifest = {
  id: 'household-electricity',
  title: 'Listrik Rumah Tangga: kWh, Biaya, dan MCB',
  summary: 'Hitung biaya listrik alat di rumah, lihat mengapa MCB putus, dan berapa daya yang hilang menjadi panas di kabel.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
