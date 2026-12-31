// Learning path for the home page: modules grouped by topic and ordered from the most basic to the most advanced.
// This file only lists ids, so a module that is not registered yet (for example one still on its own branch) is skipped,
// and a registered module that is missing here still shows up, in a final group, so nothing is ever hidden.
import type { ModuleEntry } from './registry';

export interface CurriculumGroup {
  id: string;
  title: string;
  blurb: string;
  /** Module ids in learning order. */
  moduleIds: string[];
}

export const CURRICULUM: CurriculumGroup[] = [
  {
    id: 'mekanika',
    title: 'Mekanika',
    blurb: 'Gerak dan penyebabnya. Dasar bagi hampir semua topik lain.',
    moduleIds: ['units', 'measurement', 'linear-motion', 'relative-motion', 'projectile', 'newton', 'friction', 'air-drag', 'circular', 'apparent-weight', 'accelerometer', 'gravity', 'kepler', 'solar-system', 'planets', 'sundial', 'calendar', 'comet', 'earth-interior', 'tectonics', 'tides', 'roche', 'hohmann', 'gps', 'energy', 'roller-coaster', 'simple-machines', 'bicycle', 'drivetrain', 'elasticity', 'scaling-laws', 'archery', 'trebuchet', 'momentum', 'vehicle-safety', 'rocket', 'rotation', 'gyroscope', 'coriolis', 'statics', 'center-of-mass', 'bridge', 'double-pendulum', 'lagrange'],
  },
  {
    id: 'fluida',
    title: 'Fluida',
    blurb: 'Zat cair dan gas yang diam, lalu yang mengalir.',
    moduleIds: ['pressure', 'fluid-statics', 'hydraulics', 'ship', 'swimming', 'body-pressure', 'air-pressure', 'atmosphere', 'balloon', 'fluid-dynamics', 'pumps', 'hydropower', 'vortex', 'aerodynamics', 'kite', 'sailing', 'magnus', 'drone', 'wind-turbine', 'surface', 'non-newtonian', 'granular', 'turbulence'],
  },
  {
    id: 'gelombang',
    title: 'Getaran, gelombang, bunyi, dan cahaya',
    blurb: 'Getaran, lalu getaran yang merambat, dari tali dan udara sampai sinar cahaya.',
    moduleIds: ['vibration', 'pendulum', 'trampoline', 'coupled-oscillators', 'waves', 'water-waves', 'soliton', 'seismic', 'tsunami', 'sound', 'timbre', 'voice', 'ear', 'room-acoustics', 'sonar', 'acoustic-levitation', 'doppler', 'mach', 'shadow', 'mirror', 'optics', 'fiber', 'dispersion', 'color-light', 'sky-colors', 'optical-instruments', 'eye', 'camera', 'diffraction', 'interferometer', 'polarization'],
  },
  {
    id: 'panas',
    title: 'Panas',
    blurb: 'Kalor, suhu, dan energi pada gas.',
    moduleIds: ['temperature-scales', 'states-of-matter', 'phase-diagram', 'humidity', 'weather', 'thermo', 'thermal-expansion', 'heat-transfer', 'convection-cells', 'insulation', 'leidenfrost', 'gas', 'real-gas', 'brownian', 'osmosis', 'carnot', 'entropy', 'boltzmann', 'phase-transition', 'four-stroke', 'stirling', 'jet-engine', 'refrigerator', 'thermoelectric', 'greenhouse'],
  },
  {
    id: 'listrik-magnet',
    title: 'Listrik dan magnet',
    blurb: 'Muatan, medan, dan induksi.',
    moduleIds: ['electroscope', 'electrostatics', 'lightning', 'electric-potential', 'circuits', 'electric-meters', 'battery', 'electrolysis', 'fuel-cell', 'capacitor', 'piezoelectric', 'neuron', 'magnetism', 'magnetic-field', 'electromagnet', 'ferromagnet', 'eddy-current', 'induction-cooker', 'superconductor', 'maglev', 'charged-particle', 'aurora', 'hall-effect', 'inductor', 'ac', 'lc-oscillation', 'generator', 'transformer', 'electric-motor', 'electric-car', 'loudspeaker', 'household-electricity', 'lamps', 'display', 'touchscreen', 'energy-sources', 'em', 'maxwell', 'microwave', 'modulation', 'radar', 'digital-signal'],
  },
  {
    id: 'modern',
    title: 'Fisika modern',
    blurb: 'Perilaku cahaya dan materi pada skala atom.',
    moduleIds: ['blackbody', 'quantum', 'compton', 'xray', 'tomography', 'electron-microscope', 'wave-function', 'quantum-oscillator', 'tunneling', 'spin', 'qubit', 'entanglement', 'atom', 'fluorescence', 'spectroscopy', 'hydrogen-orbitals', 'crystal-lattice', 'nano-world', 'quantum-dots', 'plasmon', 'colloid', 'magnetic-nanoparticles', 'graphene', 'atom-microscope', 'laser', 'laser-cooling', 'quantum-gases', 'magnetic-resonance', 'diode', 'solar-cell', 'transistor', 'mosfet', 'op-amp', 'digital-logic', 'processor-speed', 'chip-power', 'chip-cooling', 'chip-wires', 'computer-memory', 'lithography', 'relativity', 'curved-spacetime', 'gravitational-lens', 'cosmology', 'big-bang', 'dark-matter', 'stars', 'white-dwarf', 'pulsar', 'exoplanet', 'black-hole', 'gravitational-wave', 'nuclear', 'radiation', 'fission', 'fusion', 'plasma', 'elementary-particles', 'accelerator', 'neutrino'],
  },
];

/** Modules worth knowing first, for the "Sebaiknya setelah" line on each module page. Only ids that are registered are shown. */
export const RECOMMENDED_BEFORE: Record<string, string[]> = {
  projectile: ['linear-motion'],
  newton: ['linear-motion'],
  vibration: ['newton', 'energy'],
  waves: ['vibration'],
  circular: ['newton'],
  gravity: ['newton', 'circular'],
  energy: ['newton'],
  momentum: ['newton', 'energy'],
  'fluid-statics': ['newton'],
  'air-pressure': ['fluid-statics'],
  'temperature-scales': [],
  'fluid-dynamics': ['fluid-statics', 'energy'],
  sound: ['waves'],
  optics: ['waves'],
  thermo: ['energy'],
  'thermal-expansion': ['thermo'],
  'simple-machines': ['newton', 'energy'],
  electrostatics: ['newton', 'energy'],
  circuits: ['electrostatics'],
  ac: ['circuits', 'magnetism', 'vibration'],
  gas: ['thermo'],
  elasticity: ['newton', 'energy'],
  capacitor: ['electrostatics', 'circuits'],
  em: ['magnetism', 'waves'],
  nuclear: ['quantum', 'relativity'],
  pendulum: ['vibration'],
  relativity: ['linear-motion', 'energy'],
  rotation: ['circular', 'energy', 'momentum'],
  gyroscope: ['rotation'],
  'air-drag': ['newton', 'projectile'],
  'roller-coaster': ['energy', 'circular'],
  'eddy-current': ['magnetism', 'magnetic-field'],
  'solar-cell': ['diode', 'atom'],
  battery: ['circuits'],
  ferromagnet: ['magnetic-field'],
  aurora: ['magnetism', 'charged-particle'],
  vortex: ['fluid-dynamics', 'circular', 'coriolis'],
  bridge: ['statics', 'vibration'],
  'wind-turbine': ['energy', 'fluid-dynamics'],
  ear: ['sound'],
  thermoelectric: ['heat-transfer', 'circuits'],
  microwave: ['em', 'thermo'],
  fission: ['nuclear', 'momentum'],
  exoplanet: ['gravity', 'stars', 'doppler'],
  shadow: [],
  mirror: ['shadow'],
  pressure: ['newton'],
  friction: ['newton'],
  ship: ['fluid-statics'],
  weather: ['states-of-matter', 'humidity'],
  bicycle: ['simple-machines', 'energy'],
  units: [],
  sundial: ['shadow', 'solar-system'],
  electroscope: [],
  'body-pressure': ['fluid-statics'],
  'earth-interior': ['gravity', 'seismic'],
  atmosphere: ['air-pressure'],
  comet: ['gravity', 'solar-system'],
  'electric-meters': ['circuits'],
  timbre: ['sound'],
  entropy: ['thermo', 'gas'],
  kepler: ['gravity', 'circular'],
  hydraulics: ['fluid-statics'],
  electromagnet: ['magnetism', 'circuits'],
  'vehicle-safety': ['newton', 'momentum'],
  'apparent-weight': ['newton', 'circular'],
  planets: ['gravity', 'kepler'],
  tectonics: ['earth-interior'],
  calendar: ['solar-system'],
  insulation: ['heat-transfer'],
  'phase-diagram': ['states-of-matter'],
  pumps: ['air-pressure', 'fluid-dynamics'],
  'induction-cooker': ['eddy-current'],
  lamps: ['household-electricity', 'color-light'],
  display: ['color-light', 'polarization'],
  camera: ['optics', 'eye'],
  'sky-colors': ['color-light', 'optics'],
  radar: ['sonar', 'em'],
  maglev: ['electromagnet', 'eddy-current'],
  'room-acoustics': ['sound', 'doppler'],
  magnus: ['aerodynamics', 'projectile'],
  radiation: ['nuclear'],
  'elementary-particles': ['nuclear', 'relativity'],
  interferometer: ['diffraction', 'laser'],
  'coupled-oscillators': ['pendulum', 'vibration'],
  'real-gas': ['gas', 'phase-diagram'],
  'wave-function': ['quantum', 'waves'],
  maxwell: ['electric-potential', 'magnetic-field', 'em'],
  kite: ['aerodynamics', 'statics'],
  hydropower: ['fluid-statics', 'energy'],
  touchscreen: ['electrostatics', 'capacitor'],
  'electric-car': ['energy', 'electric-motor', 'battery'],
  trampoline: ['energy', 'pendulum'],
  lagrange: ['energy', 'projectile', 'pendulum'],
  qubit: ['quantum', 'wave-function'],
  archery: ['energy', 'elasticity', 'projectile'],
  swimming: ['newton', 'fluid-statics'],
  electrolysis: ['circuits', 'battery'],
  'fuel-cell': ['battery', 'electrolysis'],
  drone: ['aerodynamics', 'newton'],
  'non-newtonian': ['surface', 'fluid-dynamics'],
  'acoustic-levitation': ['sound', 'waves'],
  piezoelectric: ['electrostatics', 'capacitor'],
  neuron: ['electric-potential', 'capacitor'],
  'electron-microscope': ['quantum', 'optical-instruments', 'diffraction'],
  'big-bang': ['cosmology', 'blackbody'],
  'dark-matter': ['kepler', 'gravity', 'cosmology'],
  entanglement: ['qubit', 'polarization'],
  'jet-engine': ['momentum', 'rocket', 'carnot'],
  tomography: ['xray'],
  boltzmann: ['gas', 'entropy'],
  'hydrogen-orbitals': ['atom', 'wave-function'],
  spin: ['magnetic-field', 'quantum'],
  'crystal-lattice': ['atom', 'coupled-oscillators'],
  plasma: ['states-of-matter', 'electrostatics'],
  'curved-spacetime': ['relativity', 'kepler'],
  'quantum-oscillator': ['vibration', 'wave-function'],
  'phase-transition': ['boltzmann', 'ferromagnet'],
  pulsar: ['stars', 'rotation'],
  accelerator: ['charged-particle', 'relativity', 'elementary-particles'],
  turbulence: ['fluid-dynamics', 'surface'],
  osmosis: ['brownian', 'fluid-statics'],
  'lc-oscillation': ['capacitor', 'inductor', 'ac'],
  'scaling-laws': ['units', 'pressure', 'air-drag'],
  leidenfrost: ['thermo', 'heat-transfer'],
  fluorescence: ['color-light', 'atom'],
  voice: ['sound', 'timbre'],
  stirling: ['gas', 'carnot'],
  roche: ['tides', 'kepler'],
  generator: ['magnetism', 'ac'],
  spectroscopy: ['atom', 'diffraction'],
  granular: ['friction', 'pressure', 'fluid-statics'],
  sailing: ['aerodynamics', 'relative-motion'],
  drivetrain: ['friction', 'rotation'],
  trebuchet: ['energy', 'projectile', 'simple-machines'],
  accelerometer: ['apparent-weight', 'vibration'],
  'convection-cells': ['heat-transfer', 'thermal-expansion'],
  'gravitational-lens': ['gravity', 'curved-spacetime'],
  'processor-speed': ['digital-logic'],
  'chip-power': ['capacitor', 'digital-logic', 'processor-speed'],
  mosfet: ['transistor', 'capacitor'],
  'chip-cooling': ['heat-transfer', 'chip-power'],
  'chip-wires': ['circuits', 'capacitor'],
  'computer-memory': ['capacitor', 'digital-logic'],
  lithography: ['diffraction', 'optics'],
  'nano-world': ['scaling-laws', 'crystal-lattice'],
  'quantum-dots': ['atom', 'tunneling'],
  plasmon: ['color-light', 'vibration'],
  colloid: ['brownian', 'surface', 'electrostatics'],
  'magnetic-nanoparticles': ['ferromagnet', 'brownian'],
  graphene: ['atom', 'crystal-lattice', 'elasticity'],
  'atom-microscope': ['tunneling', 'vibration'],
  'laser-cooling': ['laser', 'doppler'],
  'quantum-gases': ['spin', 'boltzmann'],
  soliton: ['water-waves', 'coupled-oscillators'],
  neutrino: ['elementary-particles', 'fusion', 'waves'],
  'white-dwarf': ['stars', 'quantum'],
  superconductor: ['magnetism', 'eddy-current'],
  fusion: ['nuclear', 'charged-particle', 'tunneling'],
  'gravitational-wave': ['gravity', 'relativity', 'black-hole'],
  loudspeaker: ['sound', 'magnetic-field', 'vibration'],
  balloon: ['fluid-statics', 'air-pressure', 'gas'],
  'water-waves': ['waves'],
  tsunami: ['water-waves', 'seismic'],
  'magnetic-resonance': ['magnetism', 'gyroscope', 'waves'],
  'electric-motor': ['magnetic-field', 'circuits', 'ac'],
  humidity: ['states-of-matter', 'temperature-scales'],
  coriolis: ['circular', 'relative-motion', 'rotation'],
  statics: ['newton', 'rotation'],
  'center-of-mass': ['newton', 'statics'],
  blackbody: ['heat-transfer', 'em'],
  xray: ['em', 'quantum', 'diffraction'],
  doppler: ['sound'],
  diffraction: ['waves', 'optics'],
  carnot: ['thermo', 'gas'],
  transformer: ['ac', 'magnetism'],
  'heat-transfer': ['thermo'],
  polarization: ['waves', 'optics'],
  diode: ['atom', 'circuits'],
  inductor: ['magnetism', 'circuits'],
  'optical-instruments': ['optics'],
  'electric-potential': ['electrostatics'],
  'magnetic-field': ['magnetism'],
  'relative-motion': ['linear-motion'],
  aerodynamics: ['fluid-dynamics', 'newton'],
  eye: ['optics', 'optical-instruments'],
  'charged-particle': ['magnetism', 'electric-potential'],
  'hall-effect': ['magnetic-field', 'charged-particle'],
  cosmology: ['doppler', 'relativity', 'gravity'],
  'solar-system': ['gravity'],
  compton: ['quantum', 'relativity'],
  brownian: ['gas', 'surface'],
  'household-electricity': ['circuits'],
  'energy-sources': ['energy', 'transformer'],
  greenhouse: ['heat-transfer', 'em'],
  'states-of-matter': ['temperature-scales'],
  tides: ['gravity', 'solar-system'],
  seismic: ['waves'],
  'color-light': ['optics'],
  'four-stroke': ['thermo', 'gas'],
  refrigerator: ['thermo'],
  modulation: ['waves', 'em'],
  'digital-signal': ['waves'],
  rocket: ['newton', 'momentum'],
  sonar: ['sound'],
  lightning: ['electrostatics'],
  mach: ['doppler', 'fluid-dynamics'],
  hohmann: ['gravity', 'energy'],
  dispersion: ['optics'],
  fiber: ['optics'],
  gps: ['gravity', 'relativity'],
  stars: ['quantum', 'heat-transfer'],
  'black-hole': ['gravity', 'relativity'],
  'double-pendulum': ['pendulum', 'energy'],
  tunneling: ['quantum', 'waves'],
  'op-amp': ['circuits', 'transistor'],
  'digital-logic': ['transistor'],
  transistor: ['diode', 'circuits'],
  surface: ['fluid-statics', 'newton'],
  atom: ['quantum', 'em'],
  laser: ['atom', 'quantum'],
  magnetism: ['electrostatics', 'circuits'],
  quantum: ['electrostatics', 'waves', 'energy'],
};

export interface PlacedModule {
  module: ModuleEntry;
  /** 1-based position in the whole learning path. */
  number: number;
  /** Titles of the registered modules worth knowing first. */
  after: string[];
}

export interface PlacedGroup {
  id: string;
  title: string;
  blurb: string;
  modules: PlacedModule[];
}

/** Groups the registered modules in learning order; unlisted modules go into a last group so none disappears. */
export function groupModules(modules: ModuleEntry[]): PlacedGroup[] {
  const byId = new Map(modules.map((module) => [module.id, module]));
  const listed = new Set(CURRICULUM.flatMap((group) => group.moduleIds));
  const groups: { id: string; title: string; blurb: string; ids: string[] }[] = CURRICULUM.map((group) => ({
    id: group.id,
    title: group.title,
    blurb: group.blurb,
    ids: group.moduleIds,
  }));
  const leftover = modules.filter((module) => !listed.has(module.id)).map((module) => module.id);
  if (leftover.length > 0) groups.push({ id: 'lainnya', title: 'Topik lain', blurb: '', ids: leftover });

  let counter = 0;
  const placed: PlacedGroup[] = [];
  for (const group of groups) {
    const entries: PlacedModule[] = [];
    for (const id of group.ids) {
      const module = byId.get(id);
      if (!module) continue;
      counter += 1;
      const after = (RECOMMENDED_BEFORE[id] ?? []).map((prior) => byId.get(prior)?.title).filter((title): title is string => Boolean(title));
      entries.push({ module, number: counter, after });
    }
    if (entries.length > 0) placed.push({ id: group.id, title: group.title, blurb: group.blurb, modules: entries });
  }
  return placed;
}
