// Physical constants and reference bodies in SI units.
// Sources are cited by name only (no URLs) so the offline guard stays simple.

/** Newtonian constant of gravitation, m^3 kg^-1 s^-2. Source: CODATA 2018 recommended value. */
export const G = 6.6743e-11;

/** Mean density of Earth, kg/m^3. Source: NASA Planetary Fact Sheet (Moon/Earth comparison page). */
export const EARTH_MEAN_DENSITY = 5514;

/** A reference celestial body: mass in kg, radius in m. */
export interface Body {
  id: string;
  name: string;
  mass: number;
  radius: number;
  source: string;
}

/** A reference liquid: density in kg/m^3, `color` is the drawing color. */
export interface Liquid {
  id: string;
  name: string;
  density: number;
  color: string;
  source: string;
}

/** A metal with its work function in eV. */
export interface Metal {
  id: string;
  name: string;
  workFunction: number;
}

/**
 * Reference bodies. mass in kg, radius in m (NASA equatorial radius, i.e. half the
 * listed diameter for Mars and Jupiter). Jupiter has no solid surface, so its "surface
 * gravity" is the value at the NASA reference radius.
 */
export const BODIES: Record<string, Body> = {
  bumi: {
    id: 'bumi',
    name: 'Bumi',
    mass: 5.9724e24,
    radius: 6378.1e3,
    source: 'NASA Planetary Fact Sheet, Moon/Earth comparison page',
  },
  bulan: {
    id: 'bulan',
    name: 'Bulan',
    mass: 7.346e22,
    radius: 1738.1e3,
    source: 'NASA Planetary Fact Sheet, Moon/Earth comparison page',
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    mass: 0.642e24,
    radius: (6792 / 2) * 1e3,
    source: 'NASA Planetary Fact Sheet, metric table (mass 0.642e24 kg, diameter 6792 km as printed)',
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    mass: 1898e24,
    radius: (142984 / 2) * 1e3,
    source: 'NASA Planetary Fact Sheet, metric table (mass 1898e24 kg, diameter 142,984 km as printed)',
  },
};

/**
 * Standard acceleration of gravity, m/s^2. Conventional exact value (CGPM 1901), listed as exact in
 * NIST's table of adopted values. Used by the fluid module, which has no planet choice.
 */
export const STANDARD_GRAVITY = 9.80665;

/** Standard atmosphere, Pa (exact by definition, adopted by the 10th CGPM in 1954). */
export const STANDARD_ATMOSPHERE = 101325;

/**
 * Electromagnetic and atomic constants (SI). Source: CODATA 2018 recommended values, like G above; the CODATA 2022
 * values differ only in digits the site never shows, but a physics reviewer must confirm.
 * COULOMB_CONSTANT k = 1 / (4 pi epsilon0), N m^2 C^-2 (vacuum).
 */
export const COULOMB_CONSTANT = 8.9875517923e9;
/** Elementary charge, C. Exact since the 2019 SI redefinition. */
export const ELEMENTARY_CHARGE = 1.602176634e-19;
/** Electron mass, kg (CODATA 2018). */
export const ELECTRON_MASS = 9.1093837015e-31;
/** Proton mass, kg (CODATA 2018). */
export const PROTON_MASS = 1.67262192369e-27;
/** Speed of light in vacuum, m/s. Exact by definition of the metre. */
export const SPEED_OF_LIGHT = 299792458;
/** Boltzmann constant, J/K. Exact since the 2019 SI redefinition. */
export const BOLTZMANN_CONSTANT = 1.380649e-23;
/** Avogadro constant, 1/mol. Exact since the 2019 SI redefinition. */
export const AVOGADRO_CONSTANT = 6.02214076e23;
/** Muon mass, kg (CODATA 2018). */
export const MUON_MASS = 1.883531627e-28;
/** Vacuum permittivity, F/m (CODATA 2018). */
export const VACUUM_PERMITTIVITY = 8.8541878128e-12;
/** Vacuum permeability, N/A^2 (CODATA 2018). */
export const VACUUM_PERMEABILITY = 1.25663706212e-6;

/**
 * Reference liquids, density in kg/m^3 at about 20 degrees C unless noted. Values are taken from common
 * density tables (CRC Handbook style, Engineering ToolBox, HyperPhysics). Olive oil and mercury are rounded
 * from the spread between sources (oil 909-920, mercury 13534-13550), and seawater is a typical surface
 * average (35 PSU, 15 degrees C): a physics reviewer must confirm all four. `color` is the drawing color.
 */
export const LIQUIDS: Record<string, Liquid> = {
  air: { id: 'air', name: 'Air tawar', density: 998.2, color: '#38bdf8', source: 'water at 20 °C, common density tables' },
  airlaut: { id: 'airlaut', name: 'Air laut', density: 1025, color: '#0ea5e9', source: 'typical surface seawater, 35 PSU, 15 °C' },
  minyak: { id: 'minyak', name: 'Minyak zaitun', density: 910, color: '#eab308', source: 'olive oil, sources give 909 to 920 at about 20 °C' },
  raksa: { id: 'raksa', name: 'Raksa', density: 13546, color: '#a8b3c4', source: 'mercury at 20 °C, sources give 13534 to 13550' },
};

/** Planck constant, J s. Exact since the 2019 SI redefinition. */
export const PLANCK_CONSTANT = 6.62607015e-34;

/**
 * Ionization energy of hydrogen (ground state to free electron), eV. Source: NIST Atomic Spectra Database. It already
 * includes the finite proton mass (reduced mass), which is why the Bohr levels E_n = -13.5984 eV / n^2 reproduce the
 * measured line wavelengths (for example 656.46 nm in vacuum for the Balmer H-alpha line). A physics reviewer must confirm.
 */
export const HYDROGEN_IONIZATION_EV = 13.5984346;

/**
 * Work function (minimum energy to free an electron from the surface), eV. Rounded common table values (CRC Handbook
 * style); the real value depends on the crystal face and surface cleanliness, so a physics reviewer must confirm.
 */
export const METALS: Record<string, Metal> = {
  cesium: { id: 'cesium', name: 'Cesium', workFunction: 2.14 },
  natrium: { id: 'natrium', name: 'Natrium', workFunction: 2.36 },
  seng: { id: 'seng', name: 'Seng', workFunction: 4.33 },
  tembaga: { id: 'tembaga', name: 'Tembaga', workFunction: 4.65 },
};
