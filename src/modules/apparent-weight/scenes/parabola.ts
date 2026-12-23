// Menengah level: an aircraft that follows the path of a thrown ball lets everything inside float.
import { person } from '../../../core/figures3d';
import { parabola } from '../../../core/physics/apparent-weight';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  speed: number; // m/s
  angle: number; // degrees
  load: number; // g
}

const PLAY = 14;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 214, scale: 1, yaw: 0.25, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Pesawat menempuh lintasan parabola dengan kabin yang diperbesar di bawahnya, dan grafik beban g terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 225, angle: 45, load: 1.8 };
  let flight = parabola(v.speed, v.angle, v.load);
  let played: number | null = null;

  const draw = (): Readout => {
    const { steps, from, to } = flight;
    const last = steps[steps.length - 1];
    const t = played === null ? (from + to) / 2 : (played / PLAY) * last.t;
    const now = steps[Math.min(steps.length - 1, Math.round(t / 0.1))];
    const high = Math.max(...steps.map((step) => step.y));
    const entry = steps.find((step) => step.t >= from) ?? steps[0];

    kit.clear();
    const at = (step: { x: number; y: number }): Vec3 => [(step.x / last.x - 0.5) * 180, 96 + (step.y / 2700) * 62, 0];
    const free = steps.filter((step) => step.load === 0);
    view.line(steps.filter((_, i) => i % 8 === 0).map(at), COLORS.path, 1.4, { bias: -60 });
    view.line(free.filter((_, i) => i % 6 === 0 || i === free.length - 1).map(at), COLORS.good, 2.6, { bias: -50 });
    // aircraft, much larger than to scale
    const [px, py] = at(now);
    const [c, s] = [Math.cos(now.angle), Math.sin(now.angle)];
    const part = (x: number, y: number, z: number): Vec3 => [px + x * c - y * s, py + x * s + y * c, z];
    view.line([part(-13, 0, 0), part(13, 0, 0)], '#f8fafc', 6, { bias: 30 });
    view.face([part(4, 0, 0), part(-5, 0, 20), part(-9, 0, 20), part(-3, 0, 0)], '#cbd5e1', { bias: 32 });
    view.face([part(4, 0, 0), part(-5, 0, -20), part(-9, 0, -20), part(-3, 0, 0)], '#94a3b8', { bias: 20 });
    view.face([part(-8, 1, 0), part(-14, 11, 0), part(-16, 11, 0), part(-13, 1, 0)], COLORS.cabin, { bias: 34 });
    // cabin, seen level
    view.box([0, -4, 0], [150, 5, 56], COLORS.dark, { bias: -200 });
    view.box([0, 32, -27], [150, 66, 2], COLORS.cabin, { opacity: 0.22, bias: -250 });
    for (const x of [-50, 0, 50]) view.box([x, 40, -25], [18, 14, 1], '#e0f2fe', { opacity: 0.7, bias: -240 });
    const float = now.load === 0 ? Math.min(1, (t - from) / 3, (to - t) / 2) : 0;
    person(view, [-22, -1 + 12 * Math.max(0, float), 0], 46, COLORS.person, 1, 1, 0);
    view.ball([26, 5 + 34 * Math.max(0, float), 4], 6, COLORS.ball, { bias: 20 });
    if (now.load > 0) view.arrow([-46, -1, 8], [-46, -1 + 22 * now.load, 8], COLORS.floor, 3.4, { bias: 40 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, niceMax(last.t), 4, 'waktu (s)', 'beban (g)', false);
    for (const load of [0, 1]) kit.text(271, Y(load) + 3.5, String(load), 'k-muted', 'end');
    kit.path(`M ${steps.map((step) => `${X(step.t).toFixed(1)} ${Y(step.load).toFixed(1)}`).join(' L ')}`, COLORS.floor, 2.2);
    kit.circle(X(now.t), Y(now.load), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Tanpa bobot ${formatFixed(to - from, 1)} detik`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `naik ${formatNumber(high, 0)} m`, 'k-strong', 'end');
    kit.text(12, 34, `laju ${formatFixed(now.v * 3.6, 0)} km/jam, beban ${formatNumber(now.load, 1)} g`, 'k-text');
    const pulling = now.load > 1;
    kit.text(200, 272, now.load === 0 ? 'Pesawat dan isinya jatuh bersama: semuanya melayang' : pulling ? (t < from ? 'Pesawat ditarik naik: terasa lebih berat' : 'Pesawat keluar dari tukikan: terasa lebih berat') : 'Terbang mendatar: berat terasa biasa', 'k-strong', 'middle', pulling ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kabin digambar mendatar dan diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `t = 2 v sin θ / g = 2 × ${formatFixed(entry.v, 0)} × sin ${formatNumber(v.angle, 0)}° / 9,81 = <b>${formatFixed((2 * entry.v * Math.sin((v.angle * Math.PI) / 180)) / 9.81, 1)} s</b>`,
      items: [
        { label: 'Laju saat mulai melayang', value: formatFixed(entry.v * 3.6, 0), unit: 'km/jam' },
        { label: 'Laju di puncak', value: formatFixed(Math.min(...steps.map((step) => step.v)) * 3.6, 0), unit: 'km/jam' },
        { label: 'Seluruh gerakan', value: formatFixed(last.t, 0), unit: 's' },
      ],
      note: 'Mesin dianggap hanya mengimbangi hambatan udara. Sudut lintasan pesawat digambar apa adanya, tetapi mendatar dan tegaknya memakai skala berbeda.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      flight = parabola(v.speed, v.angle, v.load);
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
