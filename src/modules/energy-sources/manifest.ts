import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Energy sources module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has
// checked it. See docs/specs/2026-12-22-energy-sources-design.md.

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
  scene: () => import('./scenes/plants'),
  sliders: [
    {
      id: 'source',
      label: 'Sumber energi',
      kind: 'choice',
      options: [
        { value: 'hydro', label: 'Air' },
        { value: 'solar', label: 'Surya' },
        { value: 'wind', label: 'Angin' },
        { value: 'geothermal', label: 'Panas bumi' },
        { value: 'coal', label: 'Batu bara' },
        { value: 'gas', label: 'Gas alam' },
        { value: 'nuclear', label: 'Nuklir' },
      ],
      default: 'hydro',
    },
  ],
  lesson: [
    {
      heading: 'Terbarukan dan tak terbarukan',
      body: [
        'Sumber energi terbarukan diisi ulang oleh alam dalam waktu singkat, misalnya sinar Matahari, angin, air, dan panas bumi yang dikelola dengan baik.',
        'Sumber tak terbarukan jumlahnya terbatas. Batu bara, minyak, dan gas terbentuk selama jutaan tahun. Uranium untuk nuklir juga terbatas.',
      ],
    },
    {
      heading: 'Perubahan bentuk energi',
      body: [
        'Pembangkit listrik tidak menciptakan energi, hanya mengubah bentuknya. Banyak pembangkit memutar turbin yang menggerakkan generator. Panel surya berbeda: cahaya langsung diubah menjadi listrik.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan rantai energi air dan batu bara. Tahap mana yang sama?',
    'Sumber mana yang tidak memakai turbin?',
    'Sebutkan satu kelebihan dan satu keterbatasan sumber yang ada di daerahmu.',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: true,
  scene: () => import('./scenes/power'),
  sliders: [
    {
      id: 'source',
      label: 'Sumber energi',
      kind: 'choice',
      options: [
        { value: 'solar', label: 'Surya' },
        { value: 'wind', label: 'Angin' },
        { value: 'hydro', label: 'Air' },
      ],
      default: 'wind',
    },
    range('area', 'Surya: luas panel (A)', 'm²', 1, 100, 1, 10),
    range('irradiance', 'Surya: kuat cahaya (G)', 'W/m²', 100, 1000, 50, 1000),
    range('speed', 'Angin: kecepatan (v)', 'm/s', 2, 15, 0.5, 6),
    range('radius', 'Angin: panjang baling-baling (r)', 'm', 1, 60, 1, 40),
    range('flow', 'Air: debit (Q)', 'm³/s', 1, 50, 1, 10),
    range('head', 'Air: tinggi jatuh (h)', 'm', 5, 150, 5, 50),
  ],
  lesson: [
    {
      heading: 'Daya dari tiga sumber',
      body: ['Rumus di bawah memakai efisiensi contoh: panel surya 20%, turbin angin mengambil 40% daya angin, turbin air 90%.', 'Tekan Mulai untuk menjalankan pembangkitnya dan melihat energi E = P t bertambah; satu detik di layar dihitung sebagai satu menit. Baling-baling yang panjang memang berputar lebih pelan daripada yang pendek pada angin yang sama. Geser gambar untuk melihatnya dari arah lain.'],
      formulas: ['Surya: P = η × G × A', 'Angin: P = ½ρπr²v³ × Cp', 'Air: P = η × ρ × g × Q × h'],
      steps: [
        { text: 'Panel 10 m² pada cahaya 1000 W/m²:', formula: 'P = 0,2 × 1000 × 10 = 2000 W' },
        { text: 'Air 10 m³/s setinggi 50 m:', formula: 'P = 0,9 × 1000 × 9,81 × 10 × 50 ≈ 4,41 MW' },
      ],
    },
    {
      heading: 'Angin: kecepatan sangat menentukan',
      body: [
        'Daya angin sebanding dengan pangkat tiga kecepatan. Dua kali kecepatan memberi delapan kali daya.',
        'Turbin tidak bisa mengambil seluruh energi angin, karena udara harus tetap mengalir pergi. Batas teorinya 16/27 atau sekitar 59% (batas Betz).',
      ],
      steps: [{ text: 'Baling-baling 40 m, angin 6 m/s lalu 12 m/s:', formula: 'P ≈ 266 kW lalu 2128 kW' }],
    },
  ],
  tryThis: [
    'Pada angin 6 m/s, hitung daya lalu ubah ke 12 m/s. Berapa kali lipat?',
    'Cari luas panel surya yang menghasilkan 10 kW pada 1000 W/m².',
    'Pada turbin air, mana yang berpengaruh lebih besar: menggandakan debit atau tinggi?',
  ],
};

const share = (id: string, label: string, value: number): Slider => range(id, label, '%', 0, 100, 1, value);

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  play: 'solar',
  scene: () => import('./scenes/compare'),
  sliders: [
    share('coal', 'Batu bara', 60),
    share('gas', 'Gas', 20),
    share('solar', 'Surya', 4),
    share('geothermal', 'Panas bumi', 5),
    share('hydro', 'Air', 9),
    share('nuclear', 'Nuklir', 0),
    share('wind', 'Angin', 2),
  ],
  lesson: [
    {
      heading: 'Emisi daur hidup',
      body: [
        'Emisi daur hidup menghitung gas rumah kaca dari pembuatan alat, pembangunan, bahan bakar, pemakaian, sampai pembongkaran, lalu dibagi dengan listrik yang dihasilkan. Satuannya gram CO₂ setara per kWh.',
        'Angka di layar adalah nilai tengah (median) dari laporan IPCC 2014. Nilai di lokasi tertentu bisa jauh berbeda.',
      ],
      steps: [
        { text: 'Campuran awal (60, 20, 4, 5, 9, 0, 2):', formula: 'rata-rata ≈ 596,2 g CO₂-eq/kWh, terbarukan 20%' },
      ],
    },
    {
      heading: 'Menghitung rata-rata campuran',
      body: ['Setiap sumber menyumbang emisi sebanding dengan porsinya.'],
      formulas: ['rata-rata = Σ(porsi × emisi) / Σ porsi'],
    },
  ],
  tryThis: [
    'Pindahkan 30% dari batu bara ke surya. Berapa turunnya emisi rata-rata?',
    'Bandingkan campuran 100% gas dengan 100% batu bara.',
    'Susun campuran dengan emisi di bawah 100 g CO₂-eq/kWh. Apa tantangan nyatanya?',
  ],
};

const manifest: ModuleManifest = {
  id: 'energy-sources',
  title: 'Sumber Energi dan Energi Terbarukan',
  summary: 'Lihat bagaimana listrik dibuat, hitung daya surya, angin, dan air, lalu bandingkan emisi tiap sumber.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
