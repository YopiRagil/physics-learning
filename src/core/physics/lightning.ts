// Thunder delay and order-of-magnitude figures of a lightning stroke. SI units.
export const SOUND_SPEED = 340; // m/s

export const thunderDelay = (metres: number): number => metres / SOUND_SPEED;
/** Rough energy of moving charge q through voltage v, J. */
export const strokeEnergy = (charge: number, volts: number): number => 0.5 * charge * volts;
export const averageCurrent = (charge: number, seconds: number): number => charge / seconds;
