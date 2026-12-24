// Menengah level: how far the two beams part, from the field gradient, the lengths, and the oven temperature.
import { beamSpeed, deflection, draws, force, height, ovenSpeed, share, type Setup } from '../../../core/physics/spin';
import { formatNumber } from '../../../core/format';
import { niceMax } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, magnet, oven, plate, stage, timeline, tint } from './view';

interface Values {
  speeds: string; // same, oven
  gradient: number; // T/m
  length: number; // cm
  drift: number; // cm
  temperature: number; // K
}

const ATOMS = 600;
const LINE = timeline(ATOMS, 40, 8, 1.8);
const SLIT = 0.03; // mm, half height of the beam
const [START, FROM, END] = [-98, -72, 104];
const GRAPH = { x: 290, y: 66, width: 94, height: 130 };
const TALL = 30; // drawn height of the plate edge
const BINS = 26;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.42, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Dua berkas atom perak membelok di dalam magnet lalu terus lurus ke layar, dengan grafik banyak atom menurut letaknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 0.8] });
  let v: Values = { speeds: 'same', gradient: 1000, length: 3.5, drift: 10, temperature: 1300 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? LINE.end;
    const same = v.speeds === 'same';
    const setup: Setup = { gradient: v.gradient, length: v.length / 100, drift: v.drift / 100 };
    const speed = ovenSpeed(v.temperature);
    const middle = deflection(setup, speed) * 1000; // mm
    const top = niceMax(Math.max(middle * (same ? 1.25 : 2.4), 0.08));
    const whole = setup.length + setup.drift;
    const X = (part: number) => FROM + part * (END - FROM); // part of the way from the magnet entry to the plate
    const drawn = (atSpeed: number, x: number, side: number): number => (height(setup, atSpeed, x * whole, side) * 1000 * TALL) / top;
    const speedOf = (i: number) => (same ? speed : beamSpeed(i, v.temperature));
    const land = (i: number) => deflection(setup, speedOf(i), share(i, 'silver')) * 1000 + SLIT * (2 * draws(i, 5) - 1);
    const done = LINE.counted(time);

    kit.clear();
    oven(view, START - 12);
    magnet(view, FROM, X(setup.length / whole), { opacity: 0.6 });
    plate(view, END, TALL + 4, 18);
    view.label([END, TALL + 4, 0], 'k-text', 'layar', { dy: -8 });
    view.label([(FROM + X(setup.length / whole)) / 2, -42, 18], 'k-muted', `magnet ${formatNumber(v.length, 1)} cm`, { dy: 14 });
    for (const side of [1, -1]) {
      const path: Vec3[] = [[START, 0, 0], ...Array.from({ length: 25 }, (_, k): Vec3 => [X(k / 24), drawn(speed, k / 24, side), 0])];
      view.line(path, tint(side), 1.6, { bias: 50, opacity: 0.8 });
    }
    const moving = played === null ? [] : LINE.flying(time);
    for (const [j, part] of moving) {
      const i = LINE.indexOf(j);
      const side = share(i, 'silver');
      const x = START + part * (END - START);
      const y = x < FROM ? 0 : drawn(speedOf(i), (x - FROM) / (END - FROM), side);
      if (Math.abs(y) > TALL + 4) continue;
      view.ball([x, y, 0], 3, x < FROM ? COLORS.atom : tint(side), { bias: 60 });
    }
    view.paint(kit.layer);

    // where the atoms landed: height up the page, number of atoms to the right
    const bins = Array.from({ length: BINS }, () => 0);
    let outside = 0;
    for (let i = 0; i < done; i += 1) {
      const k = Math.floor(((land(i) + top) / (2 * top)) * BINS);
      if (k >= 0 && k < BINS) bins[k] += 1;
      else outside += 1;
    }
    const Z = (mm: number) => GRAPH.y + (GRAPH.height * (top - mm)) / (2 * top);
    const tallest = same ? ATOMS * 0.6 : ATOMS * 0.16;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    bins.forEach((count, k) => {
      const from = -top + (2 * top * k) / BINS;
      if (count) kit.rect(GRAPH.x + 1, Z(from + (2 * top) / BINS) + 0.5, Math.min(GRAPH.width, (count / tallest) * GRAPH.width), GRAPH.height / BINS - 1, from + top / BINS > 0 ? COLORS.up : COLORS.down, 'none', 0);
    });
    for (const side of [1, -1]) kit.line(GRAPH.x, Z(side * middle), GRAPH.x + GRAPH.width, Z(side * middle), COLORS.theory, 1, '3 3');
    const digits = top < 1 ? 2 : 1;
    for (const mm of [top, 0, -top]) kit.text(GRAPH.x - 5, Z(mm) + 3.5, formatNumber(mm, mm === 0 ? 0 : digits).replace('-', '−'), 'k-muted', 'end');
    kit.text(388, 54, 'letak di layar (mm)', 'k-muted', 'end');
    kit.text(337, 212, 'banyak atom', 'k-muted', 'middle');
    kit.text(330, 228, `kuning: laju ${formatNumber(speed, 0)} m/s`, 'k-muted', 'middle', COLORS.theory);
    if (outside) kit.text(330, 244, `${outside} atom di luar grafik`, 'k-muted', 'middle');

    const apart = 2 * middle;
    const blurred = apart < 2 * SLIT;
    kit.text(12, 18, `Jarak dua noda ${formatNumber(apart, apart < 1 ? 2 : 1)} mm`, 'k-strong');
    kit.text(388, 18, `laju ${formatNumber(speed, 0)} m/s`, 'k-strong', 'end', COLORS.theory);
    kit.text(12, 34, `gradien ${formatNumber(v.gradient, 0)} T/m, tungku ${formatNumber(v.temperature, 0)} K`, 'k-text');
    kit.text(200, 272, blurred ? 'Belokannya lebih kecil dari tebal berkas: noda menumpuk' : same ? 'Semua atom selaju: dua noda yang tajam' : 'Atom pelan membelok lebih jauh: kedua noda melebar', 'k-strong', 'middle', blurred ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Arah tegak diperbesar, skalanya mengikuti grafik. Sesudah magnet ${formatNumber(v.drift, 0)} cm.`, 'k-muted', 'middle');
    return {
      formulaHtml: `jarak = 2 μ<sub>B</sub> G L (L/2 + D) / (m v²) = <b>${formatNumber(apart, 2)} mm</b>`,
      items: [
        { label: 'Gaya pada satu atom', value: formatNumber(force(v.gradient) * 1e21, 2), unit: '× 10⁻²¹ N' },
        { label: 'Lama di dalam magnet', value: formatNumber((setup.length / speed) * 1e6, 1), unit: 'µs' },
        { label: 'Sudah menempel', value: done, unit: 'atom' },
      ],
      note: same
        ? 'Laju √(3kT/m) dipakai untuk semua atom. Tebal berkas contoh 0,06 mm.'
        : 'Garis kuning untuk atom dengan laju √(3kT/m). Berkas dari tungku lebih banyak berisi atom cepat, jadi bagian paling ramai lebih dekat ke tengah daripada garis kuning.',
      done: played !== null && played >= LINE.end,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LINE.end) played = 0;
      played = Math.min(LINE.end, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
