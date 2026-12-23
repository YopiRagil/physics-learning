// Menengah level: a block of ground in which the P and S fronts run from the quake to a station, and below it the schematic
// seismogram that this station records at the same moment. The lag between the P and S arrivals gives the distance.
import { P_SPEED, S_SPEED, arrivalTimes, distanceFromLag } from '../../../core/physics/seismic';
import { formatFixed } from '../../../core/format';
import { arc, BEHIND } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

const LENGTH = 344; // px, the block of ground
const DEPTH = 66;
const KM_PER_PX = 2;
const BASE = 196; // rest line of the seismogram

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const camera: Camera = { cx: 200, cy: 72, scale: 1, yaw: 0.1, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Muka gelombang P dan S merambat di tanah dari gempa ke stasiun. Seismogram skematis: getaran kecil gelombang P tiba lebih dulu, lalu getaran besar gelombang S', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.2, 0.6] });
  let distance = 150;
  let shown = 0;
  let end = 0;

  /** Ground, quake, station and the two fronts at t seconds; 1 px = 2 km along the ground. */
  const drawGround = (t: number) => {
    const [quake, station] = [-LENGTH / 2 + 20, -LENGTH / 2 + 20 + distance / KM_PER_PX];
    view.box([0, -14, 0], [LENGTH, 28, DEPTH], '#78582f', { bias: BEHIND });
    for (const [speed, color] of [[P_SPEED, '#4ade80'], [S_SPEED, '#f87171']] as const) {
      const radius = (speed * t) / KM_PER_PX;
      let piece: Vec3[] = [];
      const flush = () => {
        view.line(piece, color, 2.5, { bias: BEHIND / 2 });
        piece = [];
      };
      if (radius < 2) continue;
      for (const point of arc([quake, 0, 0], radius, 0, 2 * Math.PI, 'level')) {
        if (Math.abs(point[0]) <= LENGTH / 2 && Math.abs(point[2]) <= DEPTH / 2) piece.push(point);
        else flush();
      }
      flush();
      // the front also cuts the near side of the block, straight below its edge point on the surface
      const across = Math.sqrt(Math.max(0, radius ** 2 - (DEPTH / 2) ** 2));
      if (across > 0 && quake + across < LENGTH / 2) view.line([[quake + across, 0, DEPTH / 2], [quake + across, -28, DEPTH / 2]], color, 2, { bias: BEHIND / 2 });
    }
    view.ball([quake, 0, 0], 6, '#f97316');
    view.label([quake, 0, 0], 'k-text', 'gempa', { dx: -8, dy: 15, anchor: 'end' });
    view.box([station, 6, 0], [13, 12, 13], '#e2e8f0');
    view.prism([[station - 9, 12], [station + 9, 12], [station, 21]], 0, 15, '#38bdf8', { bias: 1 });
    view.label([station, 21, 0], 'k-text', 'stasiun', { dy: -5 });
    view.paint(kit.layer);
  };

  const draw = (): Readout => {
    const { p, s, lag } = arrivalTimes(distance);
    const t = Math.min(shown, end);
    const x = (v: number) => 20 + (v / end) * 360;
    let d = '';
    for (let v = 0; v <= t; v += end / 720) {
      const amp = v < p ? 0 : v < s ? 11 * Math.exp(-(v - p) / end) : 36 * Math.exp((-(v - s) * 3) / end);
      d += `${d ? 'L' : 'M'} ${x(v).toFixed(1)} ${(BASE - amp * Math.sin((v / end) * 260)).toFixed(1)} `;
    }
    kit.clear();
    drawGround(t);
    kit.line(20, BASE, 380, BASE, 'var(--c-stage-muted)', 0.6);
    if (d) kit.path(d, '#38bdf8', 1.5);
    for (const [time, label, color] of [[p, 'P', '#4ade80'], [s, 'S', '#f87171']] as const) {
      if (t < time) continue;
      kit.line(x(time), 154, x(time), 238, color, 1.5, '4 3');
      kit.text(x(time), 148, `${label}: ${formatFixed(time, 1)} s`, 'k-strong', 'middle', color);
    }
    if (t >= s) {
      kit.line(x(p), 240, x(s), 240, '#facc15', 3);
      kit.text((x(p) + x(s)) / 2, 254, `S − P = ${formatFixed(lag, 1)} s`, 'k-strong', 'middle');
    }
    kit.text(10, 18, `Waktu sejak gempa: ${formatFixed(t, 1)} s`, 'k-text');
    kit.text(200, 269, `Jarak stasiun ke gempa: ${distance} km`, 'k-strong', 'middle');
    kit.text(200, 282, 'Di tanah: garis hijau muka gelombang P, garis merah muka gelombang S.', 'k-muted', 'middle');
    kit.text(200, 294, 'Bentuk getaran hanya skema.', 'k-muted', 'middle');
    return {
      formulaHtml: `d = Δt / (1/v<sub>S</sub> − 1/v<sub>P</sub>) = ${formatFixed(lag, 1)} / (1/3,5 − 1/6) = <b>${formatFixed(distanceFromLag(lag), 0)} km</b>`,
      items: [
        { label: 'Gelombang P tiba', value: formatFixed(p, 1), unit: 's' },
        { label: 'Gelombang S tiba', value: formatFixed(s, 1), unit: 's' },
        { label: 'Selisih S − P (Δt)', value: formatFixed(lag, 1), unit: 's' },
      ],
      note: 'Kecepatan P 6 km/s dan S 3,5 km/s dianggap tetap, sebagai contoh untuk kerak Bumi.',
      done: shown >= end,
    };
  };

  return {
    update(values) {
      distance = values.distance;
      end = arrivalTimes(distance).s * 1.5;
      shown = end;
      return draw();
    },
    tick(dt) {
      if (shown >= end) shown = 0;
      shown += (dt * end) / 7;
      return draw();
    },
    reset() {
      shown = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
