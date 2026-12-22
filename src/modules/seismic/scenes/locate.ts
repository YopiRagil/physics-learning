// Lanjut level: three stations; circles with the radius found from each S - P lag meet at the epicentre.
import { arrivalTimes, quakeEnergy } from '../../../core/physics/seismic';
import { formatFixed, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

/** Stations in km on a 400 x 260 km map drawn 1 km = 1 unit. */
const STATIONS = [
  { name: 'A', x: 70, y: 60, color: '#4ade80' },
  { name: 'B', x: 330, y: 80, color: '#38bdf8' },
  { name: 'C', x: 180, y: 220, color: '#c084fc' },
];

export function createScene(host: HTMLElement): Scene<{ east: number; south: number; magnitude: number }> {
  const kit = createKit(host, 'Peta tiga stasiun gempa dengan lingkaran jarak yang berpotongan di episentrum');
  let values = { east: 220, south: 130, magnitude: 5 };
  let grow = 1;

  const draw = (): Readout => {
    const found = STATIONS.map((s) => {
      const km = Math.hypot(values.east - s.x, values.south - s.y);
      return { ...s, km, lag: arrivalTimes(km).lag };
    });
    const energy = quakeEnergy(values.magnitude);
    kit.clear();
    for (const s of found) {
      kit.circle(s.x, s.y, s.km * grow, 'none', s.color);
      kit.rect(s.x - 5, s.y - 5, 10, 10, s.color);
      kit.text(s.x, s.y - 9, `Stasiun ${s.name}`, 'k-text', 'middle');
    }
    if (grow >= 1) {
      kit.circle(values.east, values.south, 4 + values.magnitude, '#f87171', '#fef2f2');
      // Keep the label inside the map, and above the point where a station or the bottom text line is right below it.
      const labelX = Math.min(362, Math.max(38, values.east));
      const below = values.south + 24;
      const blocked = below > 272 || STATIONS.some((s) => Math.abs(s.x - labelX) < 60 && below > s.y - 22 && below < s.y + 18);
      kit.text(labelX, blocked ? Math.max(14, values.south - 14) : below, 'episentrum', 'k-strong', 'middle');
    }
    kit.text(8, 288, found.map((s) => `${s.name}: ${formatFixed(s.lag, 1)} s = ${formatFixed(s.km, 0)} km`).join('   '), 'k-text');
    return {
      formulaHtml:
        `jarak = Δt / (1/3,5 − 1/6) untuk tiap stasiun<br>log₁₀E = 1,5M + 4,8, maka E = <b>${formatSci(energy, 1)} J</b>`,
      items: [
        ...found.map((s) => ({ label: `Stasiun ${s.name}: S − P dan jarak`, value: `${formatFixed(s.lag, 1)} s, ${formatFixed(s.km, 0)}`, unit: 'km' })),
        { label: 'Energi gempa (perkiraan)', value: formatSci(energy, 1), unit: 'J' },
      ],
      note: 'Satu stasiun hanya memberi jarak; perlu tiga lingkaran untuk satu titik. Naik 1 magnitudo berarti energi sekitar 32 kali.',
      done: grow >= 1,
    };
  };

  return {
    update(next) {
      values = next;
      grow = 1;
      return draw();
    },
    tick(dt) {
      if (grow >= 1) grow = 0;
      grow = Math.min(1, grow + dt / 4);
      return draw();
    },
    reset() {
      grow = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
