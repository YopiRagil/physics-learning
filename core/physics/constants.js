// Physical constants and reference bodies in SI units.
// Sources are cited by name only (no URLs) so the offline guard stays simple.

/** Newtonian constant of gravitation, m^3 kg^-1 s^-2. Source: CODATA 2018 recommended value. */
export const G = 6.6743e-11;

/** Mean density of Earth, kg/m^3. Source: NASA Planetary Fact Sheet (Moon/Earth comparison page). */
export const EARTH_MEAN_DENSITY = 5514;

/**
 * Reference bodies. mass in kg, radius in m (NASA equatorial radius, i.e. half the
 * listed diameter for Mars and Jupiter). Jupiter has no solid surface, so its "surface
 * gravity" is the value at the NASA reference radius.
 */
export const BODIES = {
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
