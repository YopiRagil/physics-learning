// Lanjut level: three stations; circles with the radius found from each S - P lag meet at the epicentre.
import { arrivalTimes, quakeEnergy } from '../../../core/physics/seismic';
import { formatFixed, formatSci } from '../../../core/format';
import { arc, BEHIND } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

/** Stations in km on a 400 x 260 km map; 1 km = 1 unit, x to the east and y to the south. */
const STATIONS = [
  { name: 'A', x: 70, y: 60, color: '#4ade80' },
  { name: 'B', x: 330, y: 80, color: '#38bdf8' },
  { name: 'C', x: 180, y: 220, color: '#c084fc' },
];

const MAP = { width: 400, height: 260 };
/** World point of a place on the map (km east and south of its corner). */
const onMap = (east: number, south: number): Vec3 => [east - MAP.width / 2, 0, south - MAP.height / 2];

export function createScene(host: HTMLElement): Scene<{ east: number; south: number; magnitude: number }> {
  const camera: Camera = { cx: 200, cy: 140, scale: 0.9, yaw: 0, pitch: 0.85 };
  const { kit, view, svg } = stage(host, 'Peta tiga stasiun gempa dengan lingkaran jarak yang berpotongan di episentrum', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.4, 1] });

  /** Circle on the map, without the parts outside its edges. */
  const drawCircle = (center: Vec3, radius: number, color: string) => {
    let piece: Vec3[] = [];
    const flush = () => {
      view.line(piece, color, 2.2, { bias: BEHIND / 2 });
      piece = [];
    };
    const parts = 120;
    for (let i = 0; i <= parts; i++) {
      const angle = (2 * Math.PI * i) / parts;
      const point: Vec3 = [center[0] + radius * Math.cos(angle), 0, center[2] + radius * Math.sin(angle)];
      if (Math.abs(point[0]) <= MAP.width / 2 && Math.abs(point[2]) <= MAP.height / 2) piece.push(point);
      else flush();
    }
    flush();
  };
  let values = { east: 220, south: 130, magnitude: 5 };
  let grow = 1;

  const draw = (): Readout => {
    const found = STATIONS.map((s) => {
      const km = Math.hypot(values.east - s.x, values.south - s.y);
      return { ...s, km, lag: arrivalTimes(km).lag };
    });
    const energy = quakeEnergy(values.magnitude);
    kit.clear();
    view.box([0, -5, 0], [MAP.width, 10, MAP.height], '#3f5a3c', { bias: BEHIND });
    for (let x = -100; x <= 100; x += 100) view.line([[x, 0, -MAP.height / 2], [x, 0, MAP.height / 2]], '#567552', 0.8, { bias: BEHIND * 0.9 });
    for (const z of [-30, 70]) view.line([[-MAP.width / 2, 0, z], [MAP.width / 2, 0, z]], '#567552', 0.8, { bias: BEHIND * 0.9 });
    for (const s of found) {
      const place = onMap(s.x, s.y);
      drawCircle(place, s.km * grow, s.color);
      view.box([place[0], 7, place[2]], [14, 14, 14], s.color);
      view.prism([[place[0] - 10, 14], [place[0] + 10, 14], [place[0], 23]], place[2], 16, '#e2e8f0', { bias: 1 });
      view.label(place, 'k-text', `Stasiun ${s.name}`, { dy: 19 });
    }
    if (grow >= 1) {
      const spot = onMap(values.east, values.south);
      view.line(arc(spot, 4 + values.magnitude, 0, 2 * Math.PI, 'level'), '#fecaca', 2, { bias: BEHIND / 3 });
      // a pin holds the name above the map, higher when the name of a station is in the way
      const crowded = STATIONS.some((s) => Math.abs(s.x - values.east) < 70 && values.south - s.y > 25 && values.south - s.y < 85);
      const top: Vec3 = [spot[0], crowded ? 14 : 38, spot[2]];
      view.line([spot, top], '#f8fafc', 1.6);
      view.ball(top, 4 + values.magnitude, '#f87171', { bias: 40 });
      view.label(top, 'k-strong', 'episentrum', crowded ? { dx: 10 + values.magnitude, dy: 4, anchor: 'start' } : { dy: -8 - values.magnitude });
    }
    view.paint(kit.layer);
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
