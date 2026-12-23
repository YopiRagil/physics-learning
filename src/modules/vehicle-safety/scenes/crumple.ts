// Menengah level: the same change of momentum, spread over a longer distance and time, needs a smaller force.
import { G, steadyStop } from '../../../core/physics/vehicle-safety';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, crashCar, METRE, niceMax, passenger, stage, WALL } from './view';

interface Values {
  speed: number; // km/h
  crumple: number; // cm
  belt: number; // cm
  mass: number; // kg
}

const PLAY = 10;
const STIFF = 0.1; // m, the comparison
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 196, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Zona remuk mobil memendek saat menabrak, dan grafik perlambatan penumpang terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 50, crumple: 60, belt: 20, mass: 70 };
  let played: number | null = null;

  const draw = (): Readout => {
    const speed = v.speed / 3.6;
    const own = steadyStop(speed, (v.crumple + v.belt) / 100, v.mass);
    const stiff = steadyStop(speed, STIFF, v.mass);
    const car = steadyStop(speed, v.crumple / 100, 1);
    const span = own.time * 1.25 + 0.8 / speed;
    const t = played === null ? own.time * 0.6 : (played / PLAY) * span - 0.8 / speed;
    const gone = (stop: { slowing: number; time: number }) => {
      const s = Math.min(t, stop.time);
      return t < 0 ? speed * t : speed * s - (stop.slowing * s * s) / 2;
    };
    const speedNow = t < 0 ? speed : Math.max(0, speed - own.slowing * t);

    kit.clear();
    view.box([0, -4, 0], [200, 6, 96], '#1e293b', { bias: -400 });
    const seat = crashCar(view, WALL + gone(car) * METRE);
    const x = seat + (gone(own) - gone(car)) * METRE;
    passenger(view, x, true);
    if (t >= 0 && t < own.time) view.arrow([x + 2, 76, 0], [x + 2 - Math.min(60, 12 + own.force / 900), 76, 0], COLORS.force, 4, { bias: 80 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, niceMax(1250 * own.time), niceMax(Math.max(own.slowing, stiff.slowing) / G), 'waktu (ms)', 'perlambatan (g)');
    const block = (stop: { slowing: number; time: number }) => `M ${X(0)} ${Y(0)} V ${Y(stop.slowing / G).toFixed(1)} H ${X(1000 * stop.time).toFixed(1)} V ${Y(0)}`;
    kit.path(block(stiff), COLORS.bad, 1.4);
    kit.path(block(own), COLORS.good, 2.4);
    if (t >= 0) kit.circle(X(Math.min(1250 * own.time, 1000 * t)), Y(t < own.time ? own.slowing / G : 0), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'merah: berhenti dalam 10 cm', 'k-muted', 'middle');

    kit.text(12, 18, `Gaya pada penumpang ${formatFixed(own.force / 1000, 1)} kN`, 'k-strong', 'start', COLORS.force);
    kit.text(388, 18, `${formatNumber(own.slowing / G, 0)} g selama ${formatNumber(own.time * 1000, 0)} ms`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `laju penumpang ${formatFixed(3.6 * speedNow, 0)} km/jam`, 'k-text');
    kit.text(200, 256, `Impuls ${formatNumber(v.mass * speed, 0)} N·s, sama untuk kedua kurva`, 'k-text', 'middle');
    const ratio = stiff.force / own.force;
    kit.text(200, 272, ratio > 1.05 ? `Gayanya ${formatNumber(ratio, 1)} kali lebih kecil daripada berhenti dalam 10 cm` : 'Hampir tidak ada zona remuk: gayanya sangat besar', 'k-strong', 'middle', ratio > 3 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Luas di bawah kurva = perubahan kecepatan.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = m v<sup>2</sup> / 2d = ${formatNumber(v.mass, 0)} × ${formatFixed(speed, 1)}<sup>2</sup> / (2 × ${formatNumber((v.crumple + v.belt) / 100, 2)}) = <b>${formatNumber(own.force, 0)} N</b>`,
      items: [
        { label: 'Perlambatan', value: formatNumber(own.slowing / G, 1), unit: 'g' },
        { label: 'Waktu berhenti', value: formatNumber(own.time * 1000, 0), unit: 'ms' },
        { label: 'Gaya setara berat', value: formatNumber(own.force / G / 1000, 2), unit: 'ton' },
        { label: 'Energi yang diserap', value: formatNumber((v.mass * speed * speed) / 2000, 1), unit: 'kJ' },
      ],
      note: 'Perlambatan dianggap tetap. Pada mobil sungguhan gayanya naik turun, jadi puncaknya lebih tinggi daripada angka ini. Jarak berhenti penumpang = panjang remuk + mulur sabuk.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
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
