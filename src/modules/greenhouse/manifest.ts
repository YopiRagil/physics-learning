import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Greenhouse effect module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer
// has checked it. See docs/specs/2026-12-22-greenhouse-design.md.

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

const gas = range('gas', 'Serapan gas rumah kaca (ε)', '', 0, 1, 0.01, 0.78);
const albedo = range('albedo', 'Pantulan Bumi (albedo, α)', '', 0.1, 0.7, 0.01, 0.3);

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/balance'),
  sliders: [gas, albedo],
  lesson: [
    {
      heading: 'Bagaimana Bumi menjadi hangat',
      body: [
        'Cahaya Matahari menembus atmosfer. Sebagian dipantulkan lagi ke angkasa oleh awan, es, dan permukaan. Sisanya diserap dan menghangatkan permukaan.',
        'Permukaan yang hangat memancarkan sinar inframerah. Gas rumah kaca seperti uap air, karbon dioksida, dan metana menyerap sebagian sinar itu lalu memancarkannya kembali, termasuk ke bawah. Akibatnya permukaan lebih hangat. Ini disebut efek rumah kaca.',
      ],
    },
    {
      heading: 'Efek alami dan pemanasan global',
      body: [
        'Efek rumah kaca alami membuat Bumi bisa dihuni. Tanpanya, suhu rata-rata dalam model ini sekitar −19 °C, bukan 15 °C.',
        'Pemanasan global terjadi karena kegiatan manusia menambah gas rumah kaca, terutama dari pembakaran bahan bakar fosil dan penggundulan hutan.',
      ],
    },
  ],
  tryThis: [
    'Geser serapan gas ke 0. Berapa suhu permukaan?',
    'Naikkan albedo (lebih banyak es). Apa yang terjadi pada suhu?',
    'Es yang mencair menurunkan albedo. Mengapa itu bisa mempercepat pemanasan?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/layer'),
  sliders: [gas, albedo, range('solar', 'Kuat cahaya Matahari (S)', 'W/m²', 1300, 1420, 1, 1361)],
  lesson: [
    {
      heading: 'Keseimbangan energi',
      body: [
        'Suhu Bumi tetap bila energi yang masuk sama dengan energi yang keluar. Cahaya mengenai penampang lingkaran πR², tetapi Bumi memancar dari seluruh permukaan 4πR². Karena itu rata-ratanya dibagi 4.',
      ],
      formulas: ['diserap = S(1 − α)/4', 'pancaran = σT⁴'],
      steps: [
        { text: 'S = 1361, α = 0,30:', formula: 'diserap = 1361 × 0,7 / 4 ≈ 238 W/m²' },
        { text: 'Tanpa gas rumah kaca:', formula: 'T = (238 / σ)^¼ ≈ 254,6 K = −18,6 °C' },
      ],
    },
    {
      heading: 'Model satu lapis',
      body: [
        'Atmosfer dianggap satu lapisan yang menyerap bagian ε dari inframerah permukaan, lalu memancarkan setengahnya ke atas dan setengahnya ke bawah.',
        'Nilai ε = 0,78 sengaja dipilih agar suhu model sama dengan suhu rata-rata Bumi. Itu penyetelan, bukan hasil pengukuran. Rumah kaca asli menahan panas terutama dengan menghalangi konveksi, jadi nama ini hanya perumpamaan.',
      ],
      formulas: ['T<sub>s</sub> = T<sub>e</sub> × [2/(2 − ε)]<sup>¼</sup>'],
      steps: [{ text: 'ε = 0,78:', formula: 'T_s ≈ 288,1 K ≈ 15 °C' }],
    },
  ],
  tryThis: [
    'Pada ε = 1, berapa suhu permukaan? Bandingkan dengan ε = 0,5.',
    'Ubah S dari 1361 ke 1365 (kira-kira variasi kecil). Berapa suhu berubah?',
    'Periksa bahwa energi keluar ke angkasa selalu sama dengan yang diserap.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  animated: false,
  scene: () => import('./scenes/co2'),
  sliders: [
    range('co2', 'Konsentrasi CO₂ (C)', 'ppm', 280, 1000, 10, 420),
    range('sensitivity', 'Kenaikan suhu tiap CO₂ dua kali (S)', '°C', 2.5, 4, 0.1, 3),
  ],
  lesson: [
    {
      heading: 'Forsing radiatif',
      body: [
        'Bila CO₂ bertambah, sedikit lebih banyak inframerah tertahan. Ketidakseimbangan itu disebut forsing radiatif. Pengaruhnya logaritmik: setiap penggandaan CO₂ menambah forsing yang kira-kira sama.',
      ],
      formulas: ['ΔF = 5,35 × ln(C/C₀)', 'C₀ = 280 ppm (sebelum industri)'],
      steps: [{ text: 'Penggandaan CO₂ (560 ppm):', formula: 'ΔF ≈ 3,71 W/m²' }],
    },
    {
      heading: 'Kepekaan iklim',
      body: [
        'Kepekaan iklim S adalah kenaikan suhu jangka panjang bila CO₂ menjadi dua kali. Menurut laporan IPCC 2021, nilai terbaiknya sekitar 3 °C, dan kemungkinan besar antara 2,5 dan 4 °C. Rentangnya ada karena umpan balik seperti uap air, es, dan awan.',
      ],
      formulas: ['ΔT = S × log₂(C/C₀)'],
      steps: [{ text: '420 ppm dengan S = 3 °C:', formula: 'ΔT ≈ 1,75 °C' }],
    },
  ],
  tryThis: [
    'Geser CO₂ dari 280 ke 560 ppm, lalu ke 1000 ppm. Apakah kenaikan suhunya sebanding lurus?',
    'Pada 560 ppm, bandingkan S = 2,5 °C dan S = 4 °C.',
    'Berapa ppm yang memberi ΔT = 2 °C pada S = 3 °C?',
  ],
};

const manifest: ModuleManifest = {
  id: 'greenhouse',
  title: 'Efek Rumah Kaca dan Pemanasan Global',
  summary: 'Atur gas rumah kaca dan pantulan Bumi, lihat keseimbangan energi, dan hitung kenaikan suhu akibat CO₂.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
