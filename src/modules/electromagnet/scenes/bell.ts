// Menengah level: the bell opens its own switch each time the magnet pulls, so it keeps striking.
import { BELL, bell, type BellStep, strokes } from '../../../core/physics/electromagnet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  volts: number;
  spring: number; // N/m
}

const PLAY = 16;
const SPAN = 0.4; // s of real time
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 176, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Bel listrik dengan elektromagnet, lengan pegas, kontak, dan lonceng, serta grafik arus terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { volts: 6, spring: 200 };
  let steps: BellStep[] = bell(v.volts, v.spring, SPAN);
  let played: number | null = null;

  const draw = (): Readout => {
    const t = ((played ?? 0) / PLAY) * SPAN;
    const now = steps[Math.min(steps.length - 1, Math.round(t / 2e-4))];
    const rings = strokes(steps);
    const works = rings > 1;
    const farthest = Math.max(...steps.map((step) => step.x));
    const lost = steps.findIndex((step) => step.hits > now.hits - 1 && step.hits > 0 && step.hits === now.hits);
    const struck = lost >= 0 && now.t - steps[lost].t < 0.004;

    kit.clear();
    view.box([0, -6, 0], [190, 8, 80], '#1e293b', { bias: -400 });
    // magnet: two coils side by side on an iron yoke, drawn along x
    view.box([-62, 34, 0], [8, 46, 14], COLORS.iron, { bias: -40 });
    for (const y of [20, 48]) {
      view.line([[-62, y, 0], [-8, y, 0]], COLORS.iron, 8, { bias: -30 });
      view.line([[-52, y, 0], [-18, y, 0]], COLORS.copper, 21, { bias: 0 });
      for (let i = 0; i < 9; i += 1) view.line([[-50 + i * 4, y - 10, 4], [-50 + i * 4, y + 10, 4]], '#9a5518', 0.9, { bias: 5 });
    }
    // armature turns on its spring at the bottom; 1 mm at the magnet is 5 px here
    const swing = now.x * 5000;
    const rest = -8 + BELL.reach * 5000 + 4;
    const arm = (y: number): Vec3 => [rest - (swing * y) / 34, y, 0];
    view.line([[rest, 0, 0], arm(10)], '#e2e8f0', 2.4, { bias: 10 });
    view.line([arm(10), arm(60)], COLORS.iron, 7, { bias: 12 });
    view.line([arm(60), arm(96)], '#e2e8f0', 2.6, { bias: 14 });
    view.ball(arm(98), 6, COLORS.brass, { bias: 20 });
    const strike = rest - (BELL.gong * 5000 * 98) / 34;
    const gong = (r: number, x: number) => Array.from({ length: 31 }, (_, i): Vec3 => [x + (struck ? Math.sin(t * 9000) : 0), 98 + r * Math.sin((i * Math.PI) / 15), r * Math.cos((i * Math.PI) / 15)]);
    view.face(gong(20, strike - 8), COLORS.brass, { bias: -5 });
    view.face(gong(9, strike - 15), '#d97706', { bias: -8 });
    if (struck) for (const r of [26, 33]) view.line(gong(r, strike - 8), COLORS.brass, 1.2, { opacity: 0.7, bias: 0 });
    // contact screw behind the arm
    const screw = rest + 5;
    view.line([[screw, 58, 0], [screw + 26, 58, 0]], '#cbd5e1', 4, { bias: 5 });
    view.box([screw + 28, 28, 0], [7, 66, 12], COLORS.dark, { bias: -20 });
    view.ball([screw, 58, 0], 3.6, now.closed ? COLORS.good : COLORS.north, { bias: 40 });
    if (!now.closed && now.current > 0.05) for (let i = 0; i < 5; i += 1) view.line([[screw - 3, 58, 2], [screw - 3 + 8 * Math.cos(i * 1.3), 58 + 8 * Math.sin(i * 1.3), 2]], COLORS.charge, 1.4, { bias: 60 });
    // battery and wires
    view.box([10, 4, 32], [40, 14, 14], '#f97316', { bias: 20 });
    view.label([10, 4, 40], 'k-text', `${formatNumber(v.volts, 1)} V`, { dy: 22 });
    const wires: Vec3[][] = [[[-10, 4, 32], [-62, 4, 32], [-62, 14, 6]], [[30, 4, 32], [screw + 28, 4, 32], [screw + 28, 10, 0]]];
    for (const wire of wires) view.line(wire, now.closed ? COLORS.charge : COLORS.muted, 2, { bias: 0 });
    view.label([screw, 58, 0], 'k-text', now.closed ? 'kontak tertutup' : 'kontak terbuka', { dx: 6, dy: -10, anchor: 'start', fill: now.closed ? COLORS.good : COLORS.north });
    view.paint(kit.layer);

    const window = 60; // ms
    const from = Math.max(0, Math.min(1000 * SPAN - window, 1000 * t - window * 0.7));
    const top = niceMax(Math.max(0.1, ...steps.map((step) => step.current)));
    const { X, Y } = axes(kit, GRAPH, window, top, `${window} ms`, 'arus (A)', false);
    const seen = steps.filter((step) => 1000 * step.t >= from && 1000 * step.t <= from + window);
    kit.path(`M ${seen.map((step) => `${X(1000 * step.t - from).toFixed(1)} ${Y(step.current).toFixed(1)}`).join(' L ')}`, COLORS.charge, 1.8);
    kit.path(`M ${seen.map((step) => `${X(1000 * step.t - from).toFixed(1)} ${(196 - (step.x / BELL.gong) * 40).toFixed(1)}`).join(' L ')}`, COLORS.south, 1.4);
    kit.circle(X(1000 * now.t - from), Y(now.current), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'biru: gerak lengan', 'k-muted', 'middle');

    kit.text(12, 18, works ? `Bel berbunyi ${formatFixed(rings, 0)} kali tiap detik` : 'Bel tidak berbunyi', 'k-strong', 'start', works ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `arus ${formatNumber(now.current, 2)} A`, 'k-strong', 'end', COLORS.charge);
    kit.text(12, 34, `lengan bergeser ${formatFixed(now.x * 1000, 1)} mm`, 'k-text');
    kit.text(200, 272, works ? (now.closed ? 'Kontak tertutup: arus mengalir, magnet menarik lengan' : 'Kontak terbuka: arus putus, pegas menarik lengan kembali') : farthest < BELL.contact ? 'Magnet terlalu lemah untuk melawan pegas' : 'Lengan bergetar, tetapi tidak sampai ke lonceng', 'k-strong', 'middle', works ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Diperlambat ${formatFixed(PLAY / SPAN, 0)} kali. Gerak lengan dilebihkan.`, 'k-muted', 'middle');
    return {
      formulaHtml: `arus terbesar yang mungkin = V / R = ${formatNumber(v.volts, 1)} / ${BELL.resistance} = ${formatNumber(v.volts / BELL.resistance, 2)} A; yang tercapai <b>${formatNumber(Math.max(...steps.map((step) => step.current)), 2)} A</b>`,
      items: [
        { label: 'Pukulan tiap detik', value: works ? formatFixed(rings, 0) : '0' },
        { label: 'Gaya pegas saat diam', value: formatNumber(v.spring * BELL.preload, 2), unit: 'N' },
        { label: 'Geser terjauh', value: formatFixed(farthest * 1000, 1), unit: 'mm dari 2 mm' },
      ],
      note: 'Ukuran bel, lilitan, dan pantulan pemukul adalah contoh. Arus tidak langsung naik atau hilang karena kumparan melawan perubahan arus; tanpa keterlambatan itu, lengan akan segera berhenti di dekat kontak.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      steps = bell(v.volts, v.spring, SPAN);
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
