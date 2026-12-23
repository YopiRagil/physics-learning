import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// Module manifest. Learner-facing text is a DRAFT: `reviewed` stays false per level until a physics reviewer has checked it.
// See docs/specs/2026-12-23-eddy-current-design.md. Numbers in the lessons match the screen.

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

const METAL_CHOICE: Slider = {
  id: 'metal',
  label: 'Logam',
  kind: 'choice',
  options: [
    { value: 'copper', label: 'Tembaga' },
    { value: 'aluminium', label: 'Aluminium' },
    { value: 'brass', label: 'Kuningan' },
  ],
  default: 'copper',
};

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pipe'),
  sliders: [METAL_CHOICE, range('wall', 'Tebal dinding pipa (w)', 'mm', 1, 3, 0.5, 2), range('length', 'Panjang pipa (L)', 'm', 0.2, 1, 0.1, 0.5)],
  lesson: [
    {
      heading: 'Magnet yang jatuh pelan',
      body: [
        'Tembaga tidak ditarik magnet. Tetapi magnet yang jatuh di dalam pipa tembaga turun sangat pelan, seolah-olah ada bantal tak terlihat. Di pipa plastik, magnet yang sama jatuh biasa.',
        'Tekan Mulai untuk melepas kedua magnet bersamaan.',
      ],
    },
    {
      heading: 'Arus pusar',
      body: [
        'Magnet yang bergerak mengubah medan di dinding pipa. Perubahan itu menimbulkan arus yang berputar di dalam logam, yang disebut arus pusar (arus Eddy).',
        'Menurut hukum Lenz, arus ini selalu melawan penyebabnya. Cincin arus di bawah magnet menolak magnet yang mendekat, dan cincin di atasnya menarik magnet yang menjauh. Keduanya memperlambat jatuhnya.',
      ],
    },
    {
      heading: 'Mengapa tidak berhenti sama sekali?',
      body: [
        'Bila magnet berhenti, medan tidak lagi berubah, arusnya hilang, dan gaya penahannya juga hilang. Jadi magnet bergerak dengan laju tetap, yaitu saat gaya magnet sama dengan beratnya.',
        'Logam yang menghantar lebih baik dan dinding yang lebih tebal memberi arus lebih besar, sehingga magnet lebih lambat.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: pipa tembaga 50 cm dengan dinding 2 mm. Laju tetapnya 6,7 cm/s.'],
      steps: [
        { text: 'Di pipa tembaga:', formula: 't = 50 / 6,72 = 7,4 s' },
        { text: 'Di pipa plastik, jatuh bebas:', formula: 't = √(2 × 0,5 / 9,81) = 0,32 s' },
        { text: 'Energi ketinggian magnet hampir seluruhnya menjadi panas di pipa, sekitar 29 mJ. Pipa hanya menghangat sangat sedikit.' },
      ],
    },
  ],
  tryThis: [
    'Ganti tembaga dengan kuningan. Mengapa magnetnya lebih cepat?',
    'Gandakan tebal dinding dari 1 mm menjadi 2 mm. Berapa kali waktunya bertambah?',
    'Menurutmu apa yang terjadi bila pipanya dibelah memanjang?',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/pendulum'),
  sliders: [
    {
      id: 'plate',
      label: 'Pelat',
      kind: 'choice',
      options: [
        { value: 'full', label: 'Utuh' },
        { value: 'slotted', label: 'Bersisir' },
        { value: 'plastic', label: 'Plastik' },
      ],
      default: 'full',
    },
    range('field', 'Medan magnet (B)', 'T', 0, 0.4, 0.05, 0.2),
    range('angle', 'Simpangan awal', '°', 10, 60, 5, 40),
  ],
  lesson: [
    {
      heading: 'Mengerem tanpa sentuhan',
      body: [
        'Pelat aluminium berayun melewati celah magnet. Saat pelat masuk dan keluar medan, fluksnya berubah dan arus pusar timbul. Arus itu berada di dalam medan, sehingga mendapat gaya yang melawan gerak.',
        'Tekan Mulai, lalu ganti pelatnya dan bandingkan.',
      ],
    },
    {
      heading: 'Gaya sebanding dengan kelajuan',
      body: [
        'Tegangan induksi sebanding dengan B dan v. Arusnya sebanding dengan tegangan, dan gayanya sebanding dengan arus dan B lagi. Karena itu gayanya sebanding dengan B² dan v.',
      ],
      formulas: ['ε ∝ B v', 'I = ε / R', 'F ∝ B I ∝ B² v / ρ'],
    },
    {
      heading: 'Mengapa pelat bersisir hampir tidak terhenti?',
      body: [
        'Celah memotong jalan arus. Arus hanya bisa berputar kecil-kecil di tiap gigi, sehingga jauh lebih lemah. Untuk pelat yang dibagi menjadi n gigi, panasnya turun kira-kira menjadi 1/n². Lima gigi berarti sekitar 1/25.',
        'Inti transformator dan motor memakai gagasan yang sama: dibuat dari lembaran tipis yang disekat supaya arus pusarnya kecil dan tidak boros.',
      ],
    },
    {
      heading: 'Contoh hasil: 40°, 0,2 T',
      steps: [
        { text: 'Pelat utuh: energinya tinggal 1% setelah sekitar 1,4 s.' },
        { text: 'Pelat bersisir: masih berayun setelah 12 s.' },
        { text: 'Gandakan medan dari 0,1 T menjadi 0,2 T, dan redamannya menjadi empat kali:', formula: 'b = 0,59 menjadi 2,37 kg/s' },
      ],
    },
    {
      heading: 'Ke mana energinya?',
      body: ['Energi ayunan berubah menjadi panas di pelat, sama seperti rem gesek. Bedanya, tidak ada permukaan yang aus.'],
    },
  ],
  tryThis: [
    'Bandingkan pelat utuh, bersisir, dan plastik pada medan yang sama.',
    'Atur medan ke 0 T dengan pelat utuh. Apa yang terjadi?',
    'Cari medan terkecil yang menghabiskan ayunan pelat utuh dalam waktu kurang dari 2 detik.',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/brake'),
  sliders: [
    { ...METAL_CHOICE, label: 'Logam sirip', default: 'aluminium' } as Slider,
    range('speed', 'Kelajuan awal (v₀)', 'm/s', 10, 40, 1, 30),
    range('thickness', 'Tebal sirip (d)', 'mm', 3, 15, 1, 5),
    range('field', 'Medan magnet (B)', 'T', 0.2, 0.5, 0.05, 0.4),
  ],
  lesson: [
    {
      heading: 'Rem roller coaster dan kereta cepat',
      body: [
        'Sebagian roller coaster dan kereta direm dengan magnet kuat yang mengapit sirip logam. Tidak ada yang bersentuhan dan tidak perlu listrik bila magnetnya permanen.',
        'Tekan Mulai dan ikuti titik putih di grafik saat kereta melambat.',
      ],
    },
    {
      heading: 'Ada kelajuan kritis',
      body: [
        'Pada kelajuan rendah, gaya rem sebanding dengan v. Pada kelajuan tinggi, medan dari arus pusar sendiri cukup kuat untuk mendorong medan magnet keluar dari logam, sehingga gayanya turun seperti 1/v. Di antaranya ada satu kelajuan dengan gaya terbesar.',
      ],
      formulas: ['F = 2 F<sub>maks</sub> / (v/v<sub>k</sub> + v<sub>k</sub>/v)', 'v<sub>k</sub> = 2 ρ / (μ₀ d)', 'F<sub>maks</sub> = B² A / μ₀'],
    },
    {
      heading: 'Logam menentukan kelajuan kritis, bukan gaya terbesar',
      body: [
        'Pada model ini gaya terbesar tidak mengandung hambatan jenis. Tembaga yang menghantar lebih baik hanya menggeser puncaknya ke kelajuan lebih rendah. Untuk kereta yang sangat cepat, kuningan bisa mengerem lebih baik daripada tembaga.',
      ],
    },
    {
      heading: 'Contoh hitungan',
      body: ['Pengaturan awal: sirip aluminium 5 mm, 0,4 T, kereta 2.000 kg dengan 30 m/s.'],
      steps: [
        { text: 'Kelajuan kritis:', formula: 'v<sub>k</sub> = 2 × 2,7×10⁻⁸ / (4π×10⁻⁷ × 0,005) = 8,59 m/s' },
        { text: 'Gaya terbesar:', formula: 'F<sub>maks</sub> = 0,4² × 0,2 / (4π×10⁻⁷) = 25,5 kN' },
        { text: 'Gaya pada 30 m/s:', formula: '2 × 25,5 / (3,49 + 0,286) = 13,5 kN' },
        { text: 'Kereta tinggal 0,5 m/s setelah 3,4 s dan 51 m.' },
      ],
    },
    {
      heading: 'Tidak bisa menahan kereta diam',
      body: [
        'Saat v mendekati nol, gayanya juga mendekati nol. Kereta terus melambat tetapi secara teori tidak pernah benar-benar berhenti. Karena itu tetap perlu rem gesek untuk menahannya, terutama di tanjakan.',
      ],
    },
    {
      heading: 'Batas model',
      body: [
        'Rumus ini berlaku untuk sirip yang lebar dan magnet yang rapat. Pada rem sungguhan, arus harus kembali di luar kutub, sebagian medan bocor, dan sirip memanas, sehingga gayanya lebih kecil dan kelajuan kritisnya lebih tinggi.',
      ],
    },
  ],
  tryThis: [
    'Bandingkan tembaga dan kuningan pada 40 m/s. Mana yang berhenti lebih dulu?',
    'Tebalkan sirip menjadi 15 mm pada 30 m/s. Mengapa remnya justru lebih lemah di awal?',
    'Gandakan medan dari 0,2 T menjadi 0,4 T. Berapa kali waktu pengeremannya berubah?',
  ],
};

const manifest: ModuleManifest = {
  id: 'eddy-current',
  title: 'Arus Pusar dan Rem Magnet',
  summary: 'Jatuhkan magnet di pipa tembaga, hentikan ayunan tanpa sentuhan, dan rem kereta dengan arus di dalam logam.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
