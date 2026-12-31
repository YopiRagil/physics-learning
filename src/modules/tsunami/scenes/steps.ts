// Menengah level: the calculation step by step. One view shows the fault and the lifted sea floor, the other the journey in parts.
import { estimate, reachOf, RIGIDITY, seabedLift, seabedRange, seaDepthAt, segmentTime, waveSpeed, type Simulation } from '../../../core/physics/tsunami';
import { quakeEnergy } from '../../../core/physics/seismic';
import { stage } from '../../../core/stage3d';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { mix } from './mix';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { createSection, crestNow } from './section';
import { CAUTION, COLORS, createPlayer, duration, LAND_NOTE, meters, phases, results, simulateBasic, type BasicValues } from './shared';

interface Values extends BasicValues {
  view: 'sumber' | 'perjalanan';
}

const GRID = { x: 26, s: 20 };

export function createScene(host: HTMLElement): Scene<Values> {
  const journey: Camera = { cx: 196, cy: 92, scale: 0.86, yaw: 0.12, pitch: 0.24 };
  const source3d: Camera = { cx: 200, cy: 96, scale: 1, yaw: 0.35, pitch: 0.5 };
  const camera: Camera = { ...source3d };
  const { kit, view, svg } = stage(host, 'Perhitungan tsunami langkah demi langkah: dari patahan gempa sampai waktu tiba di daratan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  const section = createSection(view, { crust: 48 });
  const player = createPlayer(0.42);
  let v: Values = { magnitude: 8.5, distance: 200, focus: 20, ocean: 4000, direction: 'naik', slope: 80, view: 'sumber' };
  let sim: Simulation = simulateBasic(v);
  let along = 1; // km of coast shown
  let range = { up: 0, down: 0 };
  let grid: { x: number; s: number; u: number }[][] = [];

  const prepare = () => {
    section.prepare(sim);
    const { fault } = sim.source;
    range = seabedRange(sim.quake, fault);
    // a deep fault moves a sea floor area much wider than itself
    const [from, to] = [fault.top.x - Math.max(0.7 * fault.width, 0.9 * sim.quake.focus), fault.bottom.x + Math.max(0.5 * fault.width, 0.7 * sim.quake.focus)];
    along = 2 * reachOf(sim.quake, fault).along;
    grid = Array.from({ length: GRID.x + 1 }, (_, i) =>
      Array.from({ length: GRID.s + 1 }, (_, j) => {
        const [x, s] = [from + ((to - from) * i) / GRID.x, (j / GRID.s - 0.5) * along];
        return { x, s, u: seabedLift(sim.quake, fault, x, s) };
      }),
    );
  };
  prepare();

  const drawSource = (progress: number) => {
    const { fault } = sim.source;
    const { up, down } = range;
    const grow = Math.min(1, progress / 0.5);
    const [first, last] = [grid[0][0].x, grid[GRID.x][0].x];
    const px = Math.min(270 / along, 170 / (last - first), 84 / fault.bottom.depth);
    const centre = (first + last) / 2;
    const most = Math.max(up, -down);
    const P = (x: number, y: number, s: number): Vec3 => [s * px, y, -(x - centre) * px];
    const point = (i: number, j: number) => P(grid[i][j].x, (grid[i][j].u / most) * 20 * grow, grid[i][j].s);
    for (let i = 0; i < GRID.x; i += 1) {
      for (let j = 0; j < GRID.s; j += 1) {
        const share = ((grid[i][j].u + grid[i + 1][j + 1].u) / 2 / most) * grow;
        const fill = share >= 0 ? mix(COLORS.bed, COLORS.up, share) : mix(COLORS.bed, COLORS.down, -share);
        view.face([point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)], fill, { opacity: 0.72, stroke: '#8b6b47', bias: 30 });
      }
    }
    const L = fault.length / 2;
    const corners = [P(fault.top.x, -fault.top.depth * px, -L), P(fault.top.x, -fault.top.depth * px, L), P(fault.bottom.x, -fault.bottom.depth * px, L), P(fault.bottom.x, -fault.bottom.depth * px, -L)];
    view.face(corners, COLORS.fault, { opacity: 0.4, bias: -200 });
    view.line([...corners, corners[0]], COLORS.fault, 1.6, { bias: 300 });
    const focus = P(0, -sim.quake.focus * px, 0);
    view.ball(focus, 4, COLORS.focus, { bias: 320 });
    // slip of the upper block, on the fault plane
    const rake = (sim.quake.rake * Math.PI) / 180;
    const dip = (sim.quake.dip * Math.PI) / 180;
    const reach = 26 * Math.max(0.3, grow);
    const tip: Vec3 = [focus[0] + Math.cos(rake) * reach, focus[1] + Math.sin(rake) * Math.sin(dip) * reach, focus[2] + Math.sin(rake) * Math.cos(dip) * reach];
    view.arrow(focus, tip, COLORS.focus, 3.5, { bias: 330 });
    view.label(corners[sim.quake.dip > 40 ? 2 : 0], 'k-text', `${formatNumber(fault.length, 0)} km × ${formatNumber(fault.width, 0)} km`, { dy: 14, fill: COLORS.fault });
    view.label(P(last, 0, 0), 'k-muted', 'ke arah pantai', { dy: -12 });
    view.paint(kit.layer);
    kit.text(12, 18, 'Dasar laut setelah gempa', 'k-strong');
    kit.text(388, 18, 'jingga naik, biru turun', 'k-muted', 'end');
    const lines = [
      `1. Momen gempa: M_0 = ${formatSci(fault.moment, 1)} N m`,
      `2. Luas patahan: ${formatNumber(fault.length, 0)} × ${formatNumber(fault.width, 0)} = ${formatNumber(fault.length * fault.width, 0)} km²`,
      `3. Geseran rata-rata: D = M_0 / (μ A) = ${meters(fault.slip)} m`,
      `4. Dasar laut naik ${meters(up)} m, turun ${meters(-down)} m (Okada)`,
      `5. Permukaan air ikut bergerak ${meters(Math.abs(sim.source.lift))} m`,
    ];
    lines.forEach((line, i) => {
      if (progress >= i * 0.18) kit.text(20, 216 + i * 17, line.replace(/M_0/g, 'M₀'), i === 4 ? 'k-strong' : 'k-text', 'start', i === 4 ? COLORS.focus : undefined);
    });
    return {
      formulaHtml: `D = M<sub>0</sub> / (μ L W) = ${formatSci(fault.moment, 1)} / (3 × 10¹⁰ × ${formatSci(fault.length * fault.width * 1e6, 1)}) = <b>${formatFixed(fault.slip, 2)} m</b>`,
    };
  };

  const drawJourney = (progress: number) => {
    const { grow, time } = phases(progress, sim.duration);
    const { sea, source } = sim;
    const now = crestNow(sim, time);
    section.draw(sim, grow, time);
    view.paint(kit.layer);
    kit.text(12, 16, grow < 1 ? 'Gempa menggeser dasar laut' : `${duration(time)} setelah gempa`, 'k-strong', 'start', COLORS.focus);
    kit.text(388, 16, now.left > 0.5 ? `sisa ${formatNumber(now.left, 0)} km` : 'sampai di daratan', 'k-text', 'end');
    const foot = sea.distance * (1 - sea.slope);
    const edges = [source.at, ...[0, 1, 2, 3, 4].map((i) => foot + ((sea.distance - foot) * i) / 4).filter((x) => x > source.at + 0.5)];
    const columns = [12, 160, 228, 300, 388];
    const row = (y: number, cells: string[], cls: string, fill?: string) => cells.forEach((cell, i) => kit.text(columns[i], y, cell, cls, i ? 'end' : 'start', fill));
    row(188, ['Kedalaman (m)', 'Jarak (km)', 'km/jam', 'Waktu (mnt)', 'Jumlah (mnt)'], 'k-muted');
    let sum = 0;
    let formula = '';
    edges.slice(1).forEach((x, i) => {
      const from = edges[i];
      const [a, b] = [seaDepthAt(from, sea), seaDepthAt(x, sea)];
      const t = segmentTime(x - from, a, b);
      sum += t;
      const speed = (waveSpeed(a) + waveSpeed(b)) / 2;
      const active = grow >= 1 && now.x >= from && (now.x < x || (i === edges.length - 2 && now.left <= 0.5));
      if (active || !formula) formula = `t = jarak / laju rata-rata = ${formatNumber(x - from, 0)} km / ${formatNumber(speed * 3.6, 0)} km/jam = <b>${formatFixed(t / 60, 1)} menit</b>`;
      row(204 + i * 15, [a === b ? formatNumber(a, 0) : `${formatNumber(a, 0)} → ${formatNumber(b, 0)}`, formatNumber(x - from, 0), formatNumber(speed * 3.6, 0), formatFixed(t / 60, 1), formatFixed(sum / 60, 1)], active ? 'k-strong' : 'k-text', active ? COLORS.focus : undefined);
    });
    kit.text(12, 288, `Hitungan tangan ${sim.ray < 6000 ? `${formatFixed(sim.ray / 60, 1)} menit` : duration(sim.ray)}; simulasi ${duration(sim.crest.time)}`, 'k-strong');
    return { formulaHtml: formula };
  };

  const draw = (): Readout => {
    kit.clear();
    const { formulaHtml } = v.view === 'sumber' ? drawSource(player.resting ? 1 : player.progress) : drawJourney(player.progress);
    const quick = estimate(sim.source, sim.sea);
    return {
      formulaHtml,
      items: [
        ...results(sim),
        { label: 'Waktu tempuh, hitungan tangan', value: formatFixed(sim.ray / 60, 1), unit: 'menit' },
        { label: 'Setengah tinggi awal; faktor menyebar; faktor pendangkalan', value: `${meters(quick.half)} m; ${formatFixed(quick.spread, 2)}; ${formatFixed(quick.green, 2)}` },
        { label: 'Perkiraan cepat gelombang datang di air 10 m', value: meters(quick.height), unit: 'm' },
        { label: 'Energi gelombang gempa', value: formatSci(quakeEnergy(v.magnitude), 1), unit: 'J' },
        { label: 'Energi tsunami', value: formatSci(sim.energy, 1), unit: 'J' },
      ],
      note: `Kekakuan batuan μ dipakai ${formatSci(RIGIDITY, 0)} Pa. Perkiraan cepat hanya menunjukkan urutan hitungan dan bisa meleset beberapa kali lipat dari simulasi, yang juga menghitung pantulan di pantai. ${LAND_NOTE} ${CAUTION}`,
      progress: player.progress,
      done: player.done,
    };
  };

  return {
    update(values) {
      if (values.view !== v.view) {
        Object.assign(camera, values.view === 'sumber' ? source3d : journey);
      }
      v = values;
      sim = simulateBasic(v);
      prepare();
      player.rest();
      return draw();
    },
    tick(dt) {
      player.tick(dt);
      return draw();
    },
    seek(fraction) {
      player.seek(fraction);
      return draw();
    },
    startStory() {
      player.seek(0);
      return draw();
    },
    reset() {
      player.rest();
      orbit.reset();
      Object.assign(camera, v.view === 'sumber' ? source3d : journey);
      draw();
    },
    destroy: kit.destroy,
  };
}
