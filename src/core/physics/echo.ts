// Echo ranging: distance from a round trip, and the reflection at a boundary between two media.
export const SOUND_AIR = 340; // m/s
export const SOUND_SEA = 1500;
export const SOUND_TISSUE = 1540;

export const echoTime = (distance: number, speed: number): number => (2 * distance) / speed;
export const echoDistance = (time: number, speed: number): number => (speed * time) / 2;
/** Share of intensity reflected at normal incidence between acoustic impedances z1 and z2. */
export const reflectance = (z1: number, z2: number): number => ((z2 - z1) / (z2 + z1)) ** 2;
