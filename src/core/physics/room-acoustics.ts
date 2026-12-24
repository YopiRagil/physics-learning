/** Room acoustics: reverberation time, critical distance and room modes. */

export const SOUND = 343; // m/s at 20 °C
/** Absorption coefficients at 500 Hz. */
export const MATERIALS: Record<string, { name: string; a: number }> = {
  marble: { name: 'Marmer', a: 0.01 },
  wood: { name: 'Kayu', a: 0.1 },
  curtain: { name: 'Tirai tebal', a: 0.55 },
  tile: { name: 'Ubin akustik', a: 0.9 },
};

export const surface = (l: number, w: number, h: number) => 2 * (l * w + l * h + w * h);

/** Eyring's formula: seconds for a drop of 60 dB; `a` is the average absorption coefficient. */
export const reverberation = (volume: number, area: number, a: number) => (-0.161 * volume) / (area * Math.log(1 - a));

/** Distance in m at which direct and reverberant sound are equally loud, for a source that radiates evenly. */
export const criticalDistance = (volume: number, time: number) => 0.057 * Math.sqrt(volume / time);

/** Guide value for broadcast and conference rooms, s. */
export const speechTime = (volume: number) => 0.4 * Math.log10(volume + 62) - 0.38;

/** Hall of a volume in m³ with sides 1.6 : 1.1 : 0.6. */
export function hall(volume: number, panels: number, people: number) {
  const unit = Math.cbrt(volume / (1.6 * 1.1 * 0.6));
  const [l, w, h] = [1.6 * unit, 1.1 * unit, 0.6 * unit];
  const area = surface(l, w, h);
  const walls = 2 * (l + w) * h + l * w; // walls and ceiling
  const absorbed = 0.05 * (area - panels * walls) + 0.9 * panels * walls + 0.45 * people; // m²
  const a = Math.min(0.95, absorbed / area);
  const time = reverberation(volume, area, a);
  return { l, w, h, a, time, near: criticalDistance(volume, time) };
}

export const modeFrequency = (l: number, w: number, h: number, n: readonly number[]) => (SOUND / 2) * Math.hypot(n[0] / l, n[1] / w, n[2] / h);

/** All mode frequencies up to a limit, sorted. */
export function modesUpTo(l: number, w: number, h: number, limit: number): number[] {
  const list: number[] = [];
  const most = (side: number) => Math.floor((2 * limit * side) / SOUND);
  for (let i = 0; i <= most(l); i += 1) for (let j = 0; j <= most(w); j += 1) for (let k = 0; k <= most(h); k += 1) {
    const f = modeFrequency(l, w, h, [i, j, k]);
    if (f > 0 && f <= limit) list.push(f);
  }
  return list.sort((a, b) => a - b);
}

/** Above this frequency in Hz the modes overlap and the room sounds even. */
export const schroeder = (volume: number, time: number) => 2000 * Math.sqrt(time / volume);
