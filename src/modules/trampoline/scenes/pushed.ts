// Menengah level: a swing grows only when the pushes come at its own rhythm.
import { lowestSpeed, pushedSwing, ropePull, swingPeriod } from '../../../core/physics/trampoline';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GROUND, niceMax, onSwing, stage, swingFrame, swingScale, TOP } from './view';

interface Values {
  length: number; // m
  interval: number; // s
  impulse: number; // N s
  mass: number; // kg
}

const PLAY = 30;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SPAN = 45; // s of real swinging
const STEP = 0.02; // s
const largest = (list: number[]) => list.reduce((most, a) => Math.max(most, Math.abs(a)), 0);
let kept: { trackKey: string; track: number[]; curveKey: string; curve: number[] } = { trackKey: '', track: [], curveKey: '', curve: [] };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 164, scale: 1, yaw: 0.32, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Anak di ayunan didorong berkala, dan grafik sudut terbesar terhadap jeda dorongan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { length: 2, interval: 2.8, impulse: 9, mass: 30 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const kick = v.impulse / v.mass;
    const trackKey = `${v.length} ${kick} ${v.interval}`;
    if (trackKey !== kept.trackKey) kept = { ...kept, trackKey, track: pushedSwing(v.length, v.interval, kick, SPAN, STEP) };
    const curveKey = `${v.length} ${kick}`;
    if (curveKey !== kept.curveKey) kept = { ...kept, curveKey, curve: Array.from({ length: 51 }, (_, i) => largest(pushedSwing(v.length, 1.5 + i * 0.05, kick, SPAN, STEP))) };
    const { track, curve } = kept;
    const now = time * (SPAN / PLAY);
    const index = Math.min(track.length - 1, Math.round(now / STEP));
    const angle = track[index];
    const reached = played === null ? 0 : largest(track.slice(0, index + 1));
    const final = largest(track);
    const best = Math.max(...curve, final);
    const period = swingPeriod(v.length);
    const since = now % v.interval;
    const push = played !== null && since < 0.4 ? 1 - since / 0.4 : 0;
    const degrees = (a: number) => (a * 180) / Math.PI;

    kit.clear();
    swingFrame(view);
    const u = swingScale(v.length) / 33; // size of the figures
    const on = onSwing(v.length, angle);
    const L = v.length;
    view.line(Array.from({ length: 25 }, (_, i) => onSwing(L, final * (i / 12 - 1))(L, 0)), COLORS.muted, 1.2, { dash: '3 4', bias: -300 });
    for (const z of [-11, 11]) {
      view.line([[0, TOP, z], on(L + 0.2, 0, z)], COLORS.rope, 1.8, { bias: z > 0 ? 40 : -20 });
      view.line([on(L - 0.3, 0, z * 0.6), on(L - 0.2, 0.12, z)], COLORS.skin, 4.5 * u, { bias: z > 0 ? 42 : -18 });
      view.line([on(L + 0.12, 0, z * 0.4), on(L + 0.12, 0.4, z * 0.4), on(L + 0.52, 0.44, z * 0.4)], COLORS.trousers, 6.5 * u, { bias: z > 0 ? 30 : 8 });
    }
    view.face([on(L + 0.2, -0.16, -13), on(L + 0.2, 0.2, -13), on(L + 0.2, 0.2, 13), on(L + 0.2, -0.16, 13)], COLORS.plank, { bias: 5 });
    view.line([on(L + 0.2, 0.2, -13), on(L + 0.2, 0.2, 13)], COLORS.plank, 4, { bias: 6 });
    view.line([on(L + 0.1, 0), on(L - 0.33, 0)], COLORS.shirt, 12 * u, { bias: 20 });
    view.ball(on(L - 0.56, 0.02), 7 * u, COLORS.skin, { bias: 24 });
    // the helper stands beside the path of the swing
    const reach = push * 8;
    const hx = -60;
    const helper = (x: number, y: number, z: number): Vec3 => [hx + x * u, GROUND + y * u, z];
    for (const dx of [-5, 5]) view.line([helper(dx, 0, -26), helper(0, 26, -26)], '#475569', 6 * u, { bias: -120 });
    view.line([helper(0, 25, -26), helper(3, 47, -26)], COLORS.helper, 12 * u, { bias: -118 });
    view.ball(helper(4, 58, -26), 7.5 * u, COLORS.skin, { bias: -116 });
    view.line([helper(3, 43, -24), helper(12 + reach, 38, -16)], COLORS.skin, 5 * u, { bias: -114 });
    if (push > 0) {
      const [x, y] = on(L - 0.1, 0);
      view.arrow([x - 42, y, 14], [x - 12, y, 14], COLORS.mark, 5, { opacity: 0.4 + 0.6 * push, bias: 300 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 4, niceMax(degrees(best)), 'jeda dorongan (s)', 'sudut terbesar (°)');
    kit.line(X(period), GRAPH.y, X(period), GRAPH.y + GRAPH.height, COLORS.good, 1, '4 3');
    kit.path(`M ${curve.map((a, i) => `${X(1.5 + i * 0.05).toFixed(1)} ${Y(degrees(a)).toFixed(1)}`).join(' L ')}`, COLORS.height, 2);
    kit.circle(X(v.interval), Y(degrees(final)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: periode ayunan sendiri', 'k-muted', 'middle');

    const share = final / best;
    kit.text(12, 18, `Sudut ${formatNumber(Math.abs(degrees(angle)), 0)}°`, 'k-strong');
    kit.text(388, 18, `terbesar sejauh ini ${formatNumber(degrees(reached), 0)}°`, 'k-strong', 'end');
    kit.text(12, 34, `periode ${formatFixed(period, 2)} s, didorong tiap ${formatFixed(v.interval, 1)} s`, 'k-text');
    kit.text(200, 272, share > 0.8 ? 'Dorongan datang seirama: energi ayunan terkumpul' : share > 0.4 ? 'Hampir seirama: lama-lama dorongannya melawan gerak' : 'Tidak seirama: dorongan sering melawan gerak ayunan', 'k-strong', 'middle', share > 0.8 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Panah kuning: saat didorong. Geraknya dipercepat 1,5 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = 2π √(L / g) = <b>${formatFixed(period, 2)} s</b>, tarikan tali = m g + m v² / L`,
      items: [
        { label: 'Sudut terbesar dalam 45 s', value: formatNumber(degrees(final), 0), unit: '°' },
        { label: 'Laju di titik terendah dari sudut itu', value: formatNumber(lowestSpeed(v.length, final), 1), unit: 'm/s' },
        { label: 'Tarikan tali di titik terendah', value: formatNumber(v.mass * STANDARD_GRAVITY * ropePull(final), 0), unit: 'N' },
        { label: 'Dibanding berat', value: formatNumber(ropePull(final), 2), unit: 'kali' },
      ],
      note: `Panjang L diukur dari gantungan ke pusat massa. Tiap dorongan menambah laju ${formatNumber(kick, 2)} m/s ke depan. Gesekan ayunan adalah contoh, massa tali dan papan diabaikan. Ayunan yang lebih panjang digambar dengan skala lebih kecil.`,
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
