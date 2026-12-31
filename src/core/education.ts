// Education stages (jenjang and kelas): which module and which learning level (Dasar, Menengah, Lanjut) fits which school grade.
// This is Physic's own grouping, a proposal that follows the usual order of the Indonesian school physics curriculum
// (Kurikulum Merdeka phases D, E and F and the common textbook order). It is not an official mapping and has not been checked
// by a teacher: schools and books differ, so the assistant always says so when it uses it.
import { CURRICULUM } from './curriculum';
import { LEVELS, LEVEL_LABELS } from './levels';
import type { Level } from './types';

export type Stage = 'smp7' | 'smp8' | 'smp9' | 'sma10' | 'sma11' | 'sma12' | 'univ';

export const STAGES: readonly Stage[] = ['smp7', 'smp8', 'smp9', 'sma10', 'sma11', 'sma12', 'univ'];

export const STAGE_LABELS: Record<Stage, string> = {
  smp7: 'SMP kelas VII',
  smp8: 'SMP kelas VIII',
  smp9: 'SMP kelas IX',
  sma10: 'SMA kelas X',
  sma11: 'SMA kelas XI',
  sma12: 'SMA kelas XII',
  univ: 'Tingkat lanjut (setelah SMA)',
};

/** The stage at which each learning level of a module is usually met: [Dasar, Menengah, Lanjut]. */
export const MODULE_STAGES: Record<string, readonly [Stage, Stage, Stage]> = {
  // Mekanika
  measurement: ['smp7', 'sma10', 'univ'],
  'linear-motion': ['smp8', 'sma10', 'sma11'],
  'relative-motion': ['sma10', 'sma10', 'univ'],
  projectile: ['sma10', 'sma11', 'sma11'],
  newton: ['smp8', 'sma10', 'sma11'],
  circular: ['sma10', 'sma10', 'sma11'],
  gravity: ['sma10', 'sma11', 'sma11'],
  hohmann: ['sma11', 'sma11', 'univ'],
  stars: ['smp9', 'sma12', 'univ'],
  'black-hole': ['sma12', 'univ', 'univ'],
  gps: ['sma11', 'sma12', 'univ'],
  fiber: ['sma11', 'sma11', 'univ'],
  'double-pendulum': ['sma11', 'univ', 'univ'],
  'solar-system': ['smp7', 'smp7', 'sma10'],
  energy: ['smp7', 'sma10', 'sma11'],
  'simple-machines': ['smp8', 'smp8', 'sma10'],
  elasticity: ['sma11', 'sma11', 'univ'],
  momentum: ['sma11', 'sma11', 'sma11'],
  rotation: ['sma11', 'sma11', 'univ'],
  coriolis: ['univ', 'univ', 'univ'],
  statics: ['sma11', 'sma11', 'univ'],
  'roller-coaster': ['smp8', 'sma10', 'univ'],
  'eddy-current': ['smp9', 'sma12', 'univ'],
  'solar-cell': ['smp9', 'sma12', 'univ'],
  battery: ['smp9', 'sma12', 'univ'],
  ferromagnet: ['smp9', 'sma12', 'univ'],
  aurora: ['smp9', 'sma12', 'univ'],
  vortex: ['sma11', 'sma11', 'univ'],
  bridge: ['smp8', 'sma11', 'univ'],
  'wind-turbine': ['smp9', 'sma11', 'univ'],
  ear: ['smp8', 'sma11', 'univ'],
  thermoelectric: ['smp9', 'sma12', 'univ'],
  microwave: ['smp9', 'sma12', 'univ'],
  fission: ['smp9', 'sma12', 'univ'],
  exoplanet: ['smp9', 'sma12', 'univ'],
  shadow: ['smp8', 'smp8', 'sma11'],
  mirror: ['smp8', 'smp8', 'sma11'],
  pressure: ['smp8', 'smp8', 'sma10'],
  friction: ['smp8', 'sma10', 'univ'],
  ship: ['smp8', 'smp8', 'univ'],
  weather: ['smp7', 'smp7', 'sma10'],
  bicycle: ['smp8', 'smp8', 'sma10'],
  units: ['smp7', 'smp7', 'sma10'],
  sundial: ['smp7', 'smp9', 'univ'],
  electroscope: ['smp9', 'smp9', 'sma12'],
  'body-pressure': ['smp8', 'sma11', 'univ'],
  'earth-interior': ['smp8', 'sma10', 'univ'],
  atmosphere: ['smp7', 'sma11', 'univ'],
  comet: ['smp7', 'sma11', 'univ'],
  'electric-meters': ['smp9', 'sma12', 'univ'],
  timbre: ['smp8', 'sma11', 'univ'],
  entropy: ['sma11', 'sma11', 'univ'],
  kepler: ['sma10', 'sma10', 'univ'],
  hydraulics: ['smp8', 'sma11', 'univ'],
  electromagnet: ['smp9', 'sma12', 'univ'],
  'vehicle-safety': ['smp8', 'sma10', 'univ'],
  'apparent-weight': ['smp8', 'sma10', 'univ'],
  planets: ['smp7', 'sma11', 'univ'],
  tectonics: ['smp8', 'univ', 'univ'],
  calendar: ['smp7', 'sma10', 'univ'],
  insulation: ['smp7', 'sma11', 'univ'],
  'phase-diagram': ['smp7', 'sma11', 'univ'],
  pumps: ['smp8', 'sma11', 'univ'],
  'induction-cooker': ['smp9', 'sma12', 'univ'],
  lamps: ['smp9', 'sma12', 'univ'],
  display: ['smp8', 'sma11', 'univ'],
  camera: ['smp8', 'sma11', 'univ'],
  'sky-colors': ['smp8', 'sma11', 'univ'],
  radar: ['smp8', 'sma12', 'univ'],
  maglev: ['smp9', 'sma12', 'univ'],
  'room-acoustics': ['smp8', 'sma11', 'univ'],
  magnus: ['sma11', 'sma11', 'univ'],
  radiation: ['sma12', 'sma12', 'univ'],
  'elementary-particles': ['sma12', 'univ', 'univ'],
  interferometer: ['sma11', 'sma12', 'univ'],
  'coupled-oscillators': ['sma11', 'sma11', 'univ'],
  'real-gas': ['sma11', 'univ', 'univ'],
  'wave-function': ['sma12', 'univ', 'univ'],
  maxwell: ['sma12', 'univ', 'univ'],
  kite: ['smp8', 'sma11', 'univ'],
  hydropower: ['smp8', 'sma11', 'univ'],
  touchscreen: ['smp9', 'sma12', 'univ'],
  'electric-car': ['smp9', 'sma11', 'sma12'],
  trampoline: ['smp8', 'sma11', 'univ'],
  lagrange: ['univ', 'univ', 'univ'],
  qubit: ['sma12', 'univ', 'univ'],
  archery: ['smp8', 'sma11', 'univ'],
  swimming: ['smp8', 'sma11', 'sma11'],
  electrolysis: ['smp9', 'sma12', 'univ'],
  'fuel-cell': ['sma12', 'sma12', 'univ'],
  drone: ['smp8', 'sma11', 'univ'],
  'non-newtonian': ['smp8', 'sma11', 'univ'],
  'acoustic-levitation': ['sma11', 'univ', 'univ'],
  piezoelectric: ['sma12', 'sma12', 'univ'],
  neuron: ['smp9', 'sma12', 'univ'],
  'electron-microscope': ['smp9', 'sma12', 'univ'],
  'big-bang': ['smp9', 'sma12', 'univ'],
  'dark-matter': ['smp9', 'sma11', 'univ'],
  entanglement: ['sma12', 'univ', 'univ'],
  'jet-engine': ['smp8', 'sma11', 'univ'],
  tomography: ['smp9', 'sma12', 'univ'],
  boltzmann: ['sma11', 'univ', 'univ'],
  'hydrogen-orbitals': ['sma12', 'univ', 'univ'],
  spin: ['sma12', 'univ', 'univ'],
  'crystal-lattice': ['sma10', 'sma11', 'univ'],
  plasma: ['smp9', 'sma12', 'univ'],
  'curved-spacetime': ['sma12', 'univ', 'univ'],
  'quantum-oscillator': ['sma12', 'univ', 'univ'],
  'phase-transition': ['sma11', 'univ', 'univ'],
  pulsar: ['smp9', 'sma11', 'univ'],
  accelerator: ['smp9', 'sma12', 'univ'],
  turbulence: ['smp8', 'sma11', 'univ'],
  osmosis: ['smp8', 'sma12', 'univ'],
  'lc-oscillation': ['smp9', 'sma12', 'univ'],
  'scaling-laws': ['smp7', 'sma11', 'univ'],
  leidenfrost: ['smp7', 'sma11', 'univ'],
  fluorescence: ['smp9', 'sma12', 'univ'],
  voice: ['smp8', 'sma11', 'univ'],
  stirling: ['smp7', 'sma11', 'univ'],
  roche: ['smp7', 'sma11', 'univ'],
  generator: ['smp9', 'sma12', 'univ'],
  spectroscopy: ['smp9', 'sma12', 'univ'],
  granular: ['smp7', 'sma11', 'univ'],
  sailing: ['smp8', 'sma11', 'univ'],
  drivetrain: ['smp8', 'sma11', 'univ'],
  trebuchet: ['smp8', 'sma10', 'univ'],
  accelerometer: ['smp8', 'sma11', 'univ'],
  'convection-cells': ['smp7', 'sma11', 'univ'],
  'gravitational-lens': ['smp9', 'sma12', 'univ'],
  'processor-speed': ['smp9', 'sma12', 'univ'],
  'chip-power': ['smp9', 'sma12', 'univ'],
  mosfet: ['smp9', 'sma12', 'univ'],
  'chip-cooling': ['smp8', 'sma11', 'univ'],
  'chip-wires': ['smp9', 'sma12', 'univ'],
  'computer-memory': ['sma10', 'sma12', 'univ'],
  lithography: ['smp8', 'sma11', 'univ'],
  'nano-world': ['smp7', 'sma11', 'univ'],
  'quantum-dots': ['smp9', 'sma12', 'univ'],
  plasmon: ['smp8', 'sma11', 'univ'],
  colloid: ['smp8', 'sma11', 'univ'],
  'magnetic-nanoparticles': ['smp9', 'sma12', 'univ'],
  graphene: ['smp9', 'sma12', 'univ'],
  'atom-microscope': ['smp9', 'sma12', 'univ'],
  'laser-cooling': ['sma12', 'univ', 'univ'],
  'quantum-gases': ['sma12', 'univ', 'univ'],
  soliton: ['smp8', 'univ', 'univ'],
  neutrino: ['sma12', 'univ', 'univ'],
  'white-dwarf': ['smp9', 'sma12', 'univ'],
  zeeman: ['smp9', 'sma12', 'univ'],
  josephson: ['sma12', 'univ', 'univ'],
  'quantum-hall': ['sma12', 'univ', 'univ'],
  'aharonov-bohm': ['sma12', 'univ', 'univ'],
  casimir: ['sma12', 'univ', 'univ'],
  superconductor: ['sma12', 'univ', 'univ'],
  fusion: ['sma12', 'univ', 'univ'],
  'gravitational-wave': ['sma12', 'univ', 'univ'],
  loudspeaker: ['smp9', 'sma12', 'univ'],
  balloon: ['smp8', 'sma11', 'univ'],
  'water-waves': ['smp8', 'univ', 'univ'],
  tsunami: ['smp8', 'sma11', 'univ'],
  'magnetic-resonance': ['sma12', 'univ', 'univ'],
  'air-drag': ['sma10', 'sma11', 'univ'],
  gyroscope: ['sma11', 'sma11', 'univ'],
  'center-of-mass': ['sma11', 'sma11', 'univ'],
  // Fluida
  'fluid-statics': ['smp8', 'sma11', 'sma11'],
  'air-pressure': ['smp8', 'smp8', 'sma11'],
  'fluid-dynamics': ['sma11', 'sma11', 'univ'],
  aerodynamics: ['sma11', 'sma11', 'univ'],
  surface: ['sma11', 'sma11', 'univ'],
  // Getaran, gelombang, bunyi, dan cahaya
  vibration: ['smp8', 'sma11', 'sma11'],
  pendulum: ['sma11', 'sma11', 'univ'],
  waves: ['smp8', 'sma11', 'sma11'],
  sound: ['smp8', 'sma11', 'sma11'],
  doppler: ['sma11', 'sma11', 'univ'],
  mach: ['sma11', 'sma11', 'univ'],
  optics: ['smp8', 'sma10', 'sma11'],
  dispersion: ['smp8', 'sma11', 'sma11'],
  'optical-instruments': ['smp8', 'sma11', 'sma11'],
  eye: ['smp8', 'smp8', 'sma11'],
  diffraction: ['sma11', 'sma11', 'univ'],
  polarization: ['sma11', 'sma11', 'univ'],
  em: ['sma11', 'sma12', 'univ'],
  // Panas
  'temperature-scales': ['smp7', 'smp7', 'sma10'],
  thermo: ['smp7', 'sma10', 'sma11'],
  'thermal-expansion': ['smp7', 'sma10', 'sma10'],
  'heat-transfer': ['smp7', 'sma10', 'sma11'],
  gas: ['sma11', 'sma11', 'univ'],
  brownian: ['sma11', 'univ', 'univ'],
  greenhouse: ['smp7', 'sma10', 'sma10'],
  humidity: ['smp7', 'sma11', 'univ'],
  'states-of-matter': ['smp7', 'smp7', 'sma11'],
  tides: ['smp7', 'sma10', 'sma11'],
  seismic: ['smp8', 'sma10', 'sma11'],
  'color-light': ['smp8', 'smp8', 'sma11'],
  'four-stroke': ['smp8', 'sma11', 'sma11'],
  refrigerator: ['smp7', 'sma11', 'sma11'],
  modulation: ['sma12', 'sma12', 'sma12'],
  'digital-signal': ['sma10', 'sma12', 'sma12'],
  rocket: ['smp8', 'sma11', 'sma11'],
  sonar: ['smp8', 'smp8', 'sma11'],
  lightning: ['smp9', 'smp9', 'sma12'],
  carnot: ['sma11', 'sma11', 'univ'],
  // Listrik dan magnet
  'electric-motor': ['smp9', 'sma12', 'univ'],
  'household-electricity': ['smp9', 'smp9', 'sma12'],
  'energy-sources': ['smp7', 'sma10', 'sma10'],
  electrostatics: ['smp9', 'sma12', 'sma12'],
  'electric-potential': ['sma12', 'sma12', 'univ'],
  circuits: ['smp9', 'sma12', 'sma12'],
  capacitor: ['sma12', 'sma12', 'univ'],
  magnetism: ['smp9', 'sma12', 'sma12'],
  'magnetic-field': ['smp9', 'sma12', 'sma12'],
  'charged-particle': ['sma12', 'sma12', 'univ'],
  'hall-effect': ['univ', 'univ', 'univ'],
  inductor: ['sma12', 'sma12', 'univ'],
  ac: ['sma12', 'sma12', 'univ'],
  transformer: ['smp9', 'sma12', 'sma12'],
  diode: ['sma12', 'sma12', 'univ'],
  transistor: ['sma12', 'univ', 'univ'],
  'op-amp': ['univ', 'univ', 'univ'],
  'digital-logic': ['sma12', 'univ', 'univ'],
  // Fisika modern
  quantum: ['sma12', 'sma12', 'univ'],
  blackbody: ['sma12', 'sma12', 'univ'],
  compton: ['sma12', 'sma12', 'univ'],
  xray: ['sma12', 'sma12', 'univ'],
  tunneling: ['sma12', 'univ', 'univ'],
  atom: ['sma12', 'sma12', 'univ'],
  laser: ['sma12', 'univ', 'univ'],
  relativity: ['sma12', 'sma12', 'univ'],
  cosmology: ['sma12', 'univ', 'univ'],
  nuclear: ['sma12', 'sma12', 'univ'],
};

/** The stages at which a module appears, lowest first. */
export function stagesOfModule(moduleId: string): Stage[] {
  const stages = MODULE_STAGES[moduleId];
  if (!stages) return [];
  return STAGES.filter((stage) => stages.includes(stage));
}

export interface StageItem {
  id: string;
  title: string;
  /** The learning levels of the module that belong to this stage. */
  levels: Level[];
}

/** Modules with at least one learning level at the stage, in learning order (the curriculum order of the home page). */
export function modulesForStage(stage: Stage, modules: { id: string; title: string }[]): StageItem[] {
  const byId = new Map(modules.map((module) => [module.id, module]));
  const order = [...CURRICULUM.flatMap((group) => group.moduleIds), ...modules.map((module) => module.id)];
  const seen = new Set<string>();
  const items: StageItem[] = [];
  for (const id of order) {
    if (seen.has(id)) continue;
    seen.add(id);
    const module = byId.get(id);
    const stages = MODULE_STAGES[id];
    if (!module || !stages) continue;
    const levels = LEVELS.filter((_, index) => stages[index] === stage);
    if (levels.length > 0) items.push({ id, title: module.title, levels: [...levels] });
  }
  return items;
}

const ROMAN: Record<string, number> = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };

function gradeNumber(token: string): number | null {
  if (/^\d+$/.test(token)) return Number(token);
  return ROMAN[token] ?? null;
}

/**
 * Stages named in a question ("SMA kelas 1", "kelas XI", "smp", "kuliah"). An empty list means no stage was named.
 * "SMP kelas 1..3" and "SMA kelas 1..3" mean the first to third year of that school (kelas VII-IX, X-XII).
 */
export function detectStages(question: string): Stage[] {
  const text = ` ${question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  const stages = new Set<Stage>();

  if (/ (kuliah|mahasiswa|universitas|perguruan tinggi|college|s1) /.test(text)) stages.add('univ');
  // "tingkat lanjut" is also a level of every module, so it only means the stage when no topic is named ("materi tingkat lanjut")
  if (/ (materi|topik|modul|pelajaran|daftar)( apa saja)?( untuk| buat| di)? tingkat lanjut /.test(text)) stages.add('univ');

  const school = /\b(smp|mts|sltp|sma|smk|slta|man)\b/.exec(text);
  const near = school ? new RegExp(`${school[1]} (?:kelas )?(\\d{1,2}|[ivx]{1,4}) `).exec(text) : null;
  const klass = near ?? / kelas (\d{1,2}|[ivx]{1,4}) /.exec(text) ?? / (\d{1,2}|[ivx]{1,4}) (?:smp|mts|sma|smk|man) /.exec(text);
  const n = klass ? gradeNumber(klass[1]) : null;
  const kind = school ? (/^(smp|mts|sltp)$/.test(school[1]) ? 'smp' : 'sma') : null;

  if (n !== null) {
    if (kind === 'smp' || (!kind && n >= 7 && n <= 9)) {
      const year = n >= 7 ? n - 6 : n;
      if (year >= 1 && year <= 3) stages.add((['smp7', 'smp8', 'smp9'] as const)[year - 1]);
    } else if (kind === 'sma' || (!kind && n >= 10 && n <= 12)) {
      const year = n >= 10 ? n - 9 : n;
      if (year >= 1 && year <= 3) stages.add((['sma10', 'sma11', 'sma12'] as const)[year - 1]);
    }
  } else if (kind === 'smp') {
    stages.add('smp7').add('smp8').add('smp9');
  } else if (kind === 'sma') {
    stages.add('sma10').add('sma11').add('sma12');
  }
  return STAGES.filter((stage) => stages.has(stage));
}

/** True when the question asks which material belongs to a stage ("materi SMA kelas 1 apa saja?"). */
export function asksForStageList(question: string): boolean {
  const text = question.toLowerCase();
  return /\b(materi|topik|bab|modul|pelajaran|pelajari|dipelajari|belajar|bahas|dibahas|daftar|list|kurikulum|apa saja|apa aja)\b/.test(text);
}

export interface StageAnswerGroup {
  stage: Stage;
  label: string;
  items: StageItem[];
}

export interface StageAnswer {
  groups: StageAnswerGroup[];
  /** Short statement about what the grouping is; shown with every answer. */
  caveat: string;
}

export const STAGE_CAVEAT =
  'Pengelompokan ini usulan Physic mengikuti urutan umum pelajaran fisika di Indonesia (Kurikulum Merdeka dan buku teks), bukan acuan resmi dan belum diperiksa guru. Buku atau kurikulum sekolahmu bisa berbeda.';

/** The answer to "which material is for these stages". Returns null when the question names no stage. */
export function answerForStages(question: string, modules: { id: string; title: string }[]): StageAnswer | null {
  if (!asksForStageList(question)) return null;
  const stages = detectStages(question);
  if (stages.length === 0) return null;
  const groups = stages.map((stage) => ({ stage, label: STAGE_LABELS[stage], items: modulesForStage(stage, modules) }));
  return { groups, caveat: STAGE_CAVEAT };
}

/** The levels of a module in words, for example "Dasar dan Menengah". */
export function levelWords(levels: Level[]): string {
  const names = levels.map((level) => LEVEL_LABELS[level]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} dan ${names[names.length - 1]}` : names[0] ?? '';
}

/** One line for a module for the search index: where each learning level is usually met. */
export function stageSentence(moduleId: string): string {
  const stages = MODULE_STAGES[moduleId];
  if (!stages) return '';
  const parts = LEVELS.map((level, index) => `tingkat ${LEVEL_LABELS[level]} biasanya untuk ${STAGE_LABELS[stages[index]]}`);
  return `${parts.join('; ')}.`;
}
