// Dasar level: a scale in a lift shows the push of the floor, which changes while the lift speeds up or slows down.
import { person } from '../../../core/figures3d';
import { G, lift, type Trip, tripLength, tripTime } from '../../../core/physics/apparent-weight';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  trip: string;
  mass: number; // kg
  a: number; // m/s^2
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 236, scale: 1, yaw: 0.35, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Orang berdiri di atas timbangan di dalam lift yang bergerak, dan grafik penunjukan timbangan terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { trip: 'up', mass: 60, a: 1.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const trip = v.trip as Trip;
    const whole = tripTime(trip);
    const t = played === null ? 1.5 : (played / PLAY) * whole;
    const now = lift(trip, v.a, Math.min(t, whole));
    const push = v.mass * (G + now.a);
    const shown = push / G;

    kit.clear();
    const share = now.y / tripLength(trip, v.a) + (trip === 'up' ? 0 : 1);
    const y = 4 + share * 84;
    view.box([0, -4, 0], [150, 6, 90], '#1e293b', { bias: -400 });
    for (const x of [-42, 42]) for (const z of [-30, 30]) view.line([[x, 0, z], [x, 178, z]], COLORS.muted, 2, { bias: z > 0 ? -20 : -200 });
    view.box([0, 181, 0], [90, 6, 64], COLORS.dark, { bias: -50 });
    view.line([[0, y + 78, 0], [0, 178, 0]], trip === 'fall' ? COLORS.muted : '#e2e8f0', 2, { bias: -30, ...(trip === 'fall' ? { dash: '2 5' } : {}) });
    view.box([0, y, 0], [76, 4, 54], COLORS.cabin, { bias: -100 });
    view.box([0, y + 76, 0], [76, 4, 54], COLORS.cabin, { bias: -60 });
    view.box([0, y + 38, -26], [76, 72, 2], COLORS.cabin, { opacity: 0.3, bias: -150 });
    view.box([0, y + 5, 0], [30, 5, 26], COLORS.metal, { bias: 0 });
    const feet = y + 8 + (push < 1 ? 3 : 0);
    person(view, [0, feet, 0], 54, COLORS.person, 1, 1, 20);
    view.arrow([-22, feet + 34, 14], [-22, feet + 4, 14], COLORS.weight, 3.4, { bias: 80 });
    if (push > 1) view.arrow([24, feet, 14], [24, feet + (30 * push) / (v.mass * G), 14], COLORS.floor, 3.4, { bias: 80 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, whole, niceMax(v.mass * (1 + (trip === 'fall' ? 1 : v.a / G))), 'waktu (s)', 'timbangan (kg)');
    const parts = trip === 'fall' ? [0, 2] : [1 + ((trip === 'up' ? 1 : -1) * v.a) / G, 1, 1 - ((trip === 'up' ? 1 : -1) * v.a) / G];
    kit.path(`M ${parts.map((part, i) => `${i ? 'L ' : ''}${X(i * 3)} ${Y(v.mass * part).toFixed(1)} H ${X(i * 3 + 3)}`).join(' ')}`, COLORS.floor, 2.2);
    kit.line(X(0), Y(v.mass), X(whole), Y(v.mass), COLORS.weight, 1, '3 3');
    kit.circle(X(Math.min(t, whole)), Y(shown), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'merah muda: massa', 'k-muted', 'middle');

    const heavy = now.a > 0.01;
    const light = now.a < -0.01;
    kit.text(12, 18, `Timbangan ${formatNumber(shown, 1)} kg`, 'k-strong', 'start', COLORS.floor);
    kit.text(388, 18, `massa ${formatNumber(v.mass, 0)} kg`, 'k-strong', 'end', COLORS.weight);
    kit.text(12, 34, `laju lift ${formatFixed(Math.abs(now.v), 1)} m/s`, 'k-text');
    kit.text(200, 272, push < 1 ? 'Jatuh bebas: timbangan menunjuk nol' : heavy ? 'Percepatan ke atas: terasa lebih berat' : light ? 'Percepatan ke bawah: terasa lebih ringan' : 'Kecepatan tetap: timbangan menunjuk biasa', 'k-strong', 'middle', heavy || push < 1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Merah muda: gravitasi. Hijau: dorongan lantai.', 'k-muted', 'middle');
    return {
      formulaHtml: `N = m (g + a) = ${formatNumber(v.mass, 0)} × (9,81 ${now.a < 0 ? '−' : '+'} ${formatNumber(Math.abs(now.a), 2)}) = <b>${formatNumber(push, 0)} N</b>`,
      items: [
        { label: 'Dorongan lantai', value: formatNumber(push, 0), unit: 'N' },
        { label: 'Gaya gravitasi', value: formatNumber(v.mass * G, 0), unit: 'N' },
        { label: 'Percepatan lift', value: formatNumber(now.a, 2).replace('-', '−'), unit: 'm/s²' },
      ],
      note: 'Tiap bagian perjalanan berlangsung 3 detik. Tinggi lift digambar tidak sesuai skala. Lift sungguhan mempunyai rem pengaman, sehingga tidak jatuh bebas walaupun talinya putus.',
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
