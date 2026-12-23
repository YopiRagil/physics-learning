// Lanjut level: padding must be soft enough to be gentle, yet stiff enough not to run out.
import { G, headStop, hic, type HeadStep } from '../../../core/physics/vehicle-safety';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  speed: number; // m/s
  stiffness: number; // kN/m
  thickness: number; // cm
}

const PLAY = 10;
const LIMIT = 700;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.4, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Kepala boneka uji menekan bantalan di depan setir, dan grafik perlambatan kepala terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 8, stiffness: 8, thickness: 30 };
  let steps: HeadStep[] = headStop(v.speed, v.stiffness * 1000, v.thickness / 100);
  let score = hic(steps);
  let played: number | null = null;

  const draw = (): Readout => {
    const last = steps[steps.length - 1].t;
    const before = 0.012; // s before the touch
    const peak = steps.reduce((most, step) => (step.a > most.a ? step : most), steps[0]);
    const t = played === null ? peak.t * 0.6 : (played / PLAY) * (last * 1.1 + before) - before;
    const now = t < 0 ? { x: v.speed * t, a: 0 } : (steps[Math.min(steps.length - 1, Math.round(t / 2e-4))] ?? steps[0]);
    const thick = v.thickness / 100;
    const deepest = Math.max(...steps.map((step) => step.x));
    const through = deepest > thick;

    kit.clear();
    view.box([0, -58, 0], [196, 6, 90], '#1e293b', { bias: -400 });
    const px = 270; // px per metre
    const wheel = 72;
    const face = wheel - thick * px;
    // steering wheel behind the padding
    const ring = Array.from({ length: 41 }, (_, i): Vec3 => [wheel + 3, 46 * Math.sin((i * Math.PI) / 20), 46 * Math.cos((i * Math.PI) / 20)]);
    view.line(ring, COLORS.dark, 7, { bias: -10 });
    view.line([[wheel + 4, 0, 0], [96, -14, 0]], COLORS.dark, 9, { bias: -20 });
    view.box([wheel + 3, 0, 0], [6, 26, 30], through && now.x > thick ? COLORS.bad : COLORS.wall, { bias: -5 });
    // padding, pressed in by the head
    const inside = Math.max(0, Math.min(now.x, thick * 0.97)) * px;
    view.box([(face + inside + wheel) / 2, 0, 0], [Math.max(1.5, wheel - face - inside), 74, 66], COLORS.pad, { opacity: 0.75, bias: 0 });
    // test dummy
    const R = 24;
    const x = face + now.x * px - R;
    view.line([[x - 6, -20, 0], [x - 18, -46, 0]], COLORS.wall, 14, { bias: 5 });
    view.ball([x, 0, 0], R, COLORS.belt, { bias: 30 });
    view.ball([x + 13, 6, 14], 2.6, '#0f172a', { bias: 60 });
    if (now.a > 0) view.arrow([x, 36, 0], [x - 8 - Math.min(46, now.a / G / 2.5), 36, 0], COLORS.force, 4, { bias: 70 });
    view.paint(kit.layer);

    const top = niceMax(peak.a / G);
    const { X, Y } = axes(kit, GRAPH, niceMax(1000 * last), top, 'waktu (ms)', 'perlambatan (g)');
    kit.path(`M ${steps.map((step) => `${X(1000 * step.t).toFixed(1)} ${Y(step.a / G).toFixed(1)}`).join(' L ')}`, score < LIMIT ? COLORS.good : COLORS.bad, 2);
    kit.circle(X(Math.max(0, Math.min(1000 * last, 1000 * t))), Y(now.a / G), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `HIC ${formatNumber(score, 0)}`, 'k-strong', 'start', score < LIMIT ? COLORS.good : COLORS.bad);
    kit.text(388, 18, `puncak ${formatNumber(peak.a / G, 0)} g`, 'k-strong', 'end', COLORS.force);
    kit.text(12, 34, `bantalan tertekan ${formatFixed(100 * Math.max(0, now.x), 1)} cm`, 'k-text');
    kit.text(200, 256, score < LIMIT ? 'Di bawah batas uji 700' : 'Melewati batas uji 700', 'k-text', 'middle', score < LIMIT ? COLORS.good : COLORS.bad);
    kit.text(200, 272, through ? 'Bantalan habis tertekan: kepala membentur setir' : deepest < 0.5 * thick ? 'Bantalan terlalu kaku: tebalnya tidak terpakai' : 'Tebal bantalan terpakai tanpa habis', 'k-strong', 'middle', through ? COLORS.bad : deepest < 0.5 * thick ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Boneka uji. Diperlambat ${formatFixed(PLAY / (last * 1.1 + before), 0)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `a<sub>maks</sub> = v √(k / m) = ${formatNumber(v.speed, 1)} × √(${formatNumber(v.stiffness * 1000, 0)} / 4,5) = ${formatNumber((v.speed * Math.sqrt((v.stiffness * 1000) / 4.5)) / G, 0)} g${through ? ', bila bantalannya cukup tebal' : ''}; HIC = <b>${formatNumber(score, 0)}</b>`,
      items: [
        { label: 'Tertekan paling dalam', value: formatFixed(100 * Math.min(deepest, thick), 1), unit: `dari ${formatNumber(v.thickness, 0)} cm` },
        { label: 'Lama sentuhan', value: formatNumber(1000 * last, 0), unit: 'ms' },
        { label: 'Tebal yang diperlukan', value: formatNumber(100 * v.speed * Math.sqrt(4.5 / (v.stiffness * 1000)), 1), unit: 'cm' },
      ],
      note: 'Kepala 4,5 kg, bantalan seperti pegas yang mengempis setelah tertekan, dan setir kaku di belakangnya. HIC dihitung pada jendela terbaik sampai 15 ms. HIC adalah angka uji kendaraan, bukan alat untuk menilai cedera seseorang.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      steps = headStop(v.speed, v.stiffness * 1000, v.thickness / 100);
      score = hic(steps);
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
