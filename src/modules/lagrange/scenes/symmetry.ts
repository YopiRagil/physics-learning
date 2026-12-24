// Lanjut level: a pendulum that may swing in every direction. Turning the picture changes nothing, so one quantity is conserved.
import { conicalSpeed, effectivePotential, otherTurn, pushMomentum, sphericalMotion, totalEnergy, verticalMomentum } from '../../../core/physics/lagrange';
import { STANDARD_GRAVITY as G } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { circle, COLORS, frame, GRAPH, niceMax, plate, signed, stage } from './view';

interface Values {
  world: string;
  push: number; // m/s
  angle: number; // degrees
  length: number; // m
}

const PLAY = 14;
const STEP = 0.02; // s
const WIND = 2; // N
const DEG = Math.PI / 180;
const TOP = 42; // height of the pivot in the drawing
const FLOOR = -66;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.35, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Bandul yang bisa berayun ke segala arah dengan jejaknya, dan grafik energi efektif atau momentum sudut', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { world: 'even', push: 1, angle: 50, length: 1 };
  let played: number | null = null;
  let known = '';
  let motion: number[][] = [];

  const draw = (): Readout => {
    const time = played ?? 0;
    const windy = v.world === 'wind';
    const wind = windy ? WIND : 0;
    const start = v.angle * DEG;
    const key = `${v.world} ${v.push} ${v.angle} ${v.length}`;
    if (key !== known) { known = key; motion = sphericalMotion(v.length, start, v.push, wind, PLAY, STEP); }
    const place = Math.min(motion.length - 1, time / STEP);
    const i = Math.min(motion.length - 2, Math.floor(place));
    const now = motion[i].map((value, k) => value + (motion[i + 1][k] - value) * (place - i));
    const tilt = Math.acos(Math.max(-1, Math.min(1, -now[1] / v.length)));
    const momentum = verticalMomentum(now);
    const energy = totalEnergy(motion[0], wind);
    const other = otherTurn(v.length, start, v.push);
    const [low, high] = [Math.min(start, other), Math.max(start, other)];

    kit.clear();
    const m = (64 + (v.length - 0.5) * 24) / v.length; // px per metre
    const at = (s: number[]): Vec3 => [s[0] * m, TOP + s[1] * m, s[2] * m];
    const shadow = (s: number[]): Vec3 => [s[0] * m, FLOOR, s[2] * m];
    view.face(plate([0, FLOOR, 0], 92), COLORS.floor, { bias: -900 });
    view.line(circle(FLOOR, 46), '#334155', 1, { bias: -880 });
    // stand behind the pendulum
    view.line([[-80, FLOOR, -62], [-80, TOP + 14, -62], [0, TOP + 14, 0], [0, TOP, 0]], '#475569', 4, { bias: -400 });
    view.line([[0, TOP, 0], [0, FLOOR, 0]], COLORS.muted, 1, { dash: '3 4', bias: -300 });
    const ring = (a: number, color: string, width: number) => view.line(circle(TOP - v.length * m * Math.cos(a), v.length * m * Math.sin(a)), color, width, { dash: '4 4', bias: -200 });
    if (!windy) for (const a of high - low < 0.02 ? [high] : [low, high]) ring(a, COLORS.good, 1.4);
    // trail on the sphere and on the floor
    const seen = motion.slice(0, i + 1);
    if (seen.length > 2) {
      const thin = seen.filter((_, k) => k % 3 === 0);
      view.line(thin.map(shadow), COLORS.bob, 1.1, { opacity: 0.45, bias: -850 });
      view.line([...thin.slice(-70), now].map(at), COLORS.bob, 1.8, { opacity: 0.85, bias: -20 });
    }
    view.line([[0, TOP, 0], at(now)], '#e2e8f0', 2.6, { bias: 10 });
    view.ball(at(now), 8, COLORS.bob, { bias: 40 });
    view.ball([0, TOP, 0], 3.5, COLORS.metal, { bias: 30 });
    view.face(plate(shadow(now), 5), '#020617', { bias: -840, opacity: 0.8 });
    if (played === null && v.push > 0) {
      const speed = 12 + v.push * 9;
      const from = at(now);
      view.arrow(from, [from[0] + (now[3] / v.push) * speed, from[1], from[2] + (now[5] / v.push) * speed], COLORS.path, 2.8, { bias: 60 });
    }
    if (Math.abs(momentum) > 0.02) view.arrow([0, TOP, 0], [0, TOP + Math.sign(momentum) * (8 + 24 * Math.sqrt(Math.abs(momentum))), 0], COLORS.spin, 3.4, { bias: 80 });
    if (windy) for (let k = 0; k < 9; k += 1) {
      const x = -92 + (((k * 47) % 170) + time * 60) % 170;
      const y = -48 + ((k * 31) % 100);
      const z = -50 + ((k * 23) % 90);
      view.line([[x, y, z], [x + 16, y, z]], COLORS.wind, 1.4, { opacity: 0.6, bias: -250 });
    }
    view.paint(kit.layer);

    const p0 = pushMomentum(v.length, start, v.push);
    if (windy) {
      const all = motion.map(verticalMomentum);
      const top = niceMax(Math.max(...all.map(Math.abs)));
      const { X, Y, curve } = frame(kit, [0, PLAY], [-top, top], [[7, '7'], [14, '14']], [[-top, `−${formatNumber(top, 2)}`], [0, '0'], [top, formatNumber(top, 2)]], 'waktu (s)', 'p (kg m²/s)');
      kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), COLORS.muted, 1, '3 3');
      kit.path(curve(all.map((p, k) => [k * STEP, p] as const).filter((_, k) => k % 4 === 0)), COLORS.spin, 1.8);
      kit.line(X(0), Y(p0), X(PLAY), Y(p0), COLORS.good, 1.2, '5 4');
      kit.circle(X(time), Y(momentum), 4.5, '#ffffff', '#0f172a');
      kit.text(326, 240, 'hijau: p bila tanpa angin', 'k-muted', 'middle');
    } else {
      const gl = G * v.length;
      const [bottom, top] = [-1.1 * gl, energy + 0.7 * gl];
      const wide = high > 100 * DEG ? 180 : 120;
      const { X, Y, curve } = frame(kit, [0, wide], [bottom, top], [[wide / 2, String(wide / 2)], [wide, String(wide)]], [[bottom, signed(bottom, 1)], [energy, signed(energy, 1)], [top, signed(top, 1)]], 'sudut dari tegak θ (°)', 'energi (J)');
      const shape = (from: number, to: number) => Array.from({ length: 121 }, (_, k) => from + ((to - from) * k) / 120).map((a) => [a / DEG, effectivePotential(v.length, p0, a)] as const);
      kit.path(curve(shape(0.004, wide * DEG - 0.004)), COLORS.muted, 1.8);
      if (high - low > 0.001) kit.path(curve(shape(Math.max(0.004, low + 1e-6), high - 1e-6)), COLORS.good, 2.6);
      kit.line(GRAPH.x, Y(energy), GRAPH.x + GRAPH.width, Y(energy), COLORS.path, 1.2, '5 4');
      kit.circle(X(tilt / DEG), Y(Math.min(energy, effectivePotential(v.length, p0, Math.max(0.004, tilt)))), 4.5, '#ffffff', '#0f172a');
      kit.text(326, 240, 'kuning: energi total', 'k-muted', 'middle');
    }

    const cone = v.push > 0 && high - low < 1.2 * DEG;
    const status = windy ? 'Angin membuat satu arah istimewa: p tidak tetap lagi'
      : v.push === 0 ? 'Tanpa dorongan samping p = 0: bandul lewat titik terendah'
        : cone ? 'Sudutnya tetap: bandul bergerak seperti kerucut'
          : 'Semua arah mendatar sama saja, jadi p tetap';
    kit.text(12, 18, `p = ${formatFixed(momentum, 2).replace('-', '−')} kg m²/s`, 'k-strong', 'start', COLORS.spin);
    kit.text(388, 18, `θ = ${formatNumber(tilt / DEG, 0)}°`, 'k-strong', 'end');
    kit.text(12, 34, windy ? `angin mendorong dengan ${WIND} N` : `sudut antara ${formatNumber(low / DEG, 1)}° dan ${formatNumber(high / DEG, 1)}°`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', windy ? COLORS.warn : COLORS.good);
    kit.text(200, 288, windy ? 'Panah ungu: momentum sudut p. Garis biru: jejak bandul.' : 'Panah ungu: momentum sudut p. Lingkaran hijau: batas sudutnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `p<sub>φ</sub> = m ℓ² sin²θ φ′ = <b>${formatFixed(momentum, 2).replace('-', '−')} kg m²/s</b>`,
      items: [
        { label: 'Energi total', value: signed(energy, 2), unit: 'J' },
        { label: 'Laju bandul sekarang', value: formatNumber(Math.hypot(now[3], now[4], now[5]), 2), unit: 'm/s' },
        { label: 'Dorongan agar sudutnya tetap', value: formatNumber(conicalSpeed(v.length, start), 2), unit: 'm/s' },
      ],
      note: windy
        ? 'Beban 1 kg pada batang ringan, tanpa gesekan. Angin dianggap gaya tetap ke satu arah, dan energinya ikut dihitung, sehingga energi total tetap. Dorongan agar sudutnya tetap hanya berlaku tanpa angin.'
        : 'Beban 1 kg pada batang ringan, tanpa gesekan. Energi ketinggian dihitung dari gantungan, jadi nilainya bisa negatif. Panjang batang tidak digambar sesuai skala.',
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
