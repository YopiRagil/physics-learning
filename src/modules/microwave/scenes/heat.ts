// Dasar level: a cup of water in the oven. The waves turn the water molecules to and fro, and the water warms up.
import { HEAT_CAPACITY, heatingTime } from '../../../core/physics/microwave';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, heatColor, niceMax, oven, stage } from './view';

interface Values {
  mass: number; // g
  from: number; // C
  power: number; // W taken up by the water
}

const PLAY = 9;
const BOIL = 100;
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 156, scale: 1, yaw: 0.42, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Segelas air di dalam oven gelombang mikro dengan molekul yang berputar bolak-balik, dan grafik suhu terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mass: 250, from: 20, power: 800 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const total = heatingTime(v.mass / 1000, v.from, BOIL, v.power);
    const seconds = played === null ? 0 : total * (played / PLAY);
    const temperature = v.from + (BOIL - v.from) * (seconds / total);
    const on = played !== null;

    kit.clear();
    oven(view, [84, 56, 48]);
    const r = 20 + v.mass / 60;
    const h = 34 + v.mass / 45;
    view.cylinder([0, -52, 0], 50, 3, '#64748b', { bias: -100, top: '#94a3b8' });
    view.cylinder([0, -48, 0], r, h, heatColor(0.15 + (0.75 * temperature) / BOIL), { bias: 0 });
    // the molecules swing with the field; much slower here than in the oven
    const swing = on ? 1.1 * Math.sin(time * 9) : 0;
    for (let i = 0; i < 9; i += 1) {
      const a = i * 2.4;
      const q = 0.75 * r * Math.sqrt((i + 0.5) / 9);
      const p: Vec3 = [q * Math.cos(a), -42 + (h - 12) * ((i * 0.618) % 1), q * Math.sin(a)];
      const tilt = i * 1.3 * (1 - (on ? 0.6 : 0)) + swing;
      view.ball(p, 4.2, '#ef4444', { bias: 120 });
      for (const side of [-0.91, 0.91]) view.ball([p[0] + 5 * Math.cos(tilt + side), p[1] + 5 * Math.sin(tilt + side), p[2]], 2.5, '#ffffff', { bias: 121 });
    }
    if (on) {
      for (const y of [30, 6]) {
        view.line(Array.from({ length: 41 }, (_, i): Vec3 => [84 - i * 2.6, y + 7 * Math.sin(i * 0.5 + time * 9), -20]), COLORS.wave, 2, { bias: 60, opacity: 0.8 });
      }
      if (temperature > 60) for (let i = 0; i < 5; i += 1) {
        const f = (time * 0.6 + i / 5) % 1;
        view.ball([(i - 2) * 7, -46 + h + 26 * f, 0], 3 + 4 * f, '#e2e8f0', { opacity: 0.35 * (1 - f), bias: 130 });
      }
    }
    view.box([88, 14, 0], [8, 40, 30], '#475569', { bias: 150 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, niceMax(total), 100, 'waktu (s)', 'suhu air (°C)');
    kit.line(X(0), Y(v.from), X(total), Y(BOIL), COLORS.hot, 2.2);
    kit.circle(X(seconds), Y(temperature), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Suhu air ${formatFixed(temperature, 0)} °C`, 'k-strong', 'start', COLORS.warn);
    kit.text(388, 18, `waktu ${formatFixed(seconds, 0)} s`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(v.mass, 0)} g air, ${formatNumber(v.power, 0)} W`, 'k-text');
    kit.text(200, 272, !on ? 'Tekan Mulai untuk menyalakan oven' : temperature > 99 ? 'Air mencapai 100 °C' : 'Gelombang memutar molekul air, dan air menjadi panas', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Kuning: gelombang mikro. Merah-putih: molekul air.', 'k-muted', 'middle');
    return {
      formulaHtml: `t = m c ΔT / P = ${formatNumber(v.mass / 1000, 2)} × 4186 × ${formatNumber(BOIL - v.from, 0)} / ${formatNumber(v.power, 0)} = <b>${formatFixed(total, 0)} s</b>`,
      items: [
        { label: 'Waktu sampai 100 °C', value: formatFixed(total, 0), unit: 's' },
        { label: 'Kalor yang dibutuhkan', value: formatFixed((v.mass * HEAT_CAPACITY * (BOIL - v.from)) / 1e6, 1), unit: 'kJ' },
        { label: 'Kenaikan suhu tiap detik', value: formatFixed((BOIL - v.from) / total, 2), unit: '°C/s' },
        { label: 'Listrik dari stopkontak (efisiensi 60%)', value: formatFixed(v.power / 0.6, 0), unit: 'W' },
      ],
      note: 'Daya di sini adalah daya yang benar-benar diserap air. Kalor yang hilang ke gelas dan udara diabaikan. Molekul digambar jauh lebih besar dan jauh lebih lambat: medannya sebenarnya berbalik miliaran kali tiap detik.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
