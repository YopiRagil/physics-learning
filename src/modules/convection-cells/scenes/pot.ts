// Dasar level: a pot of water with the temperature at the bottom and at the surface held fixed. Warm below: it turns.
import { waterDensity } from '../../../core/physics/convection-cells';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, frame, hash, heat, onLoop, runner, span, stage } from './view';

interface Values { bottom: number; top: number }

const R = 78;
const DEEP = 104; // px
const BASE = 26;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 232, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Panci berisi air. Bola menunjukkan air hangat dan sejuk, butir putih adalah nasi, dan grafik massa satu liter air', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.8, pitch: [0.1, 0.6] });

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const gram = (celsius: number) => Math.round(waterDensity(celsius) * 10) / 10;
    const [low, high] = [gram(v.bottom), gram(v.top)];
    const gap = Math.round((high - low) * 10) / 10; // g per litre; positive: the water below is lighter
    const turning = v.bottom > v.top;
    // turns made so far: speeds up from rest; the pace only illustrates that a larger difference drives harder
    const pace = turning ? 0.2 * Math.sqrt(gap / 20) : 0;
    const turns = pace * (t - 1.5 * (1 - Math.exp(-t / 1.5)));
    const colorOf = (celsius: number) => heat((celsius - 20) / 70);
    const place = (x: number, y: number, angle: number): Vec3 => [R * 0.93 * x * Math.cos(angle), BASE + 6 + (DEEP - 12) * y, R * 0.93 * x * Math.sin(angle)];
    // temperature inside: layered at rest, bent by the rising middle while it turns
    const bend = turning ? clamp(t / 3) : 0;
    const warmth = (x: number, y: number) => {
      const share = clamp(1 - y + bend * 0.45 * Math.cos(Math.PI * x) * Math.sin(Math.PI * y));
      return v.top + (v.bottom - v.top) * share;
    };

    view.box([0, -4, 0], [196, 6, 150], '#1e293b', { bias: -900 });
    view.cylinder([0, 4, 0], 62, 10, v.bottom > 20 ? '#ea580c' : COLORS.plate, { bias: -700 });
    view.cylinder([0, BASE - 7, 0], R + 3, 7, colorOf(v.bottom), { bias: -500 });
    view.cylinder([0, BASE, 0], R + 2, DEEP + 12, COLORS.pot, { opacity: 0.16, bias: 300, top: 'none' });
    const ring = (y: number): Vec3[] => span(0, 2 * Math.PI, 36).map((a) => [(R + 2) * Math.cos(a), y, (R + 2) * Math.sin(a)]);
    view.line(ring(BASE + DEEP + 12), COLORS.pot, 2, { bias: 310 });
    view.line(ring(BASE + DEEP), colorOf(v.top), 1.6, { bias: 250 });
    for (let i = 0; i < 56; i += 1) {
      const [x, y] = onLoop(i % 4, hash(i) + turns);
      const angle = 2 * Math.PI * hash(i + 100);
      view.ball(place(x, y, angle), 4, colorOf(warmth(x, y)));
    }
    // one grain of rice on a loop in the plane of the picture; it rests on the bottom when nothing carries it
    const lift = turning ? clamp((t - 0.6) / 1.4) : 0;
    const grainAt = (n: number): [number, number] => {
      const [x, y] = onLoop(1, 0.68 + n);
      return [x, y * lift];
    };
    const [gx, gy] = grainAt(turns);
    if (turns > 0.02) view.line(span(Math.max(0, turns - 0.3), turns, 14).map((n) => place(...grainAt(n), 0)), COLORS.mark, 1.6, { bias: 120, dash: '3 3' });
    const g = place(gx, gy, 0);
    view.line([[g[0] - 4, g[1] - 1, g[2]], [g[0] + 4, g[1] + 1, g[2]]], COLORS.rice, 6, { bias: 140 });
    view.label(g, 'k-text', 'nasi', { dx: 8, dy: -8, anchor: 'start', fill: COLORS.mark });
    if (turning) {
      view.arrow([0, BASE + 34, 20], [0, BASE + 74, 20], COLORS.hot, 5, { bias: 200 });
      for (const side of [-1, 1]) view.arrow([side * R * 0.86, BASE + 74, 0], [side * R * 0.86, BASE + 34, 0], COLORS.cold, 5, { bias: 200 });
    }
    view.label([R + 4, BASE + DEEP, 0], 'k-text', `${v.top} °C`, { dx: 6, anchor: 'start', fill: '#e2e8f0' });
    view.label([R + 4, BASE, 0], 'k-text', `${v.bottom} °C`, { dx: 6, anchor: 'start', fill: '#e2e8f0' });
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [20, 90], [960, 1000], [[20, '20'], [55, '55'], [90, '90']], [[960, '960'], [980, '980'], [1000, '1.000']], 'suhu (°C)', 'massa 1 liter air (g)');
    kit.path(curve(span(20, 90).map((c) => [X(c), Y(waterDensity(c))])), COLORS.calm, 2);
    kit.circle(X(v.top), Y(high), 5, '#ffffff', '#0f172a');
    kit.circle(X(v.bottom), Y(low), v.top === v.bottom ? 3 : 5, COLORS.mark, '#0f172a');
    kit.text(332, 240, 'kuning: air di dasar', 'k-muted', 'middle', COLORS.mark);
    kit.text(332, 254, 'putih: air di atas', 'k-muted', 'middle', '#ffffff');

    const text = (value: number) => formatNumber(value, 1);
    kit.text(12, 18, `Dasar ${v.bottom} °C, atas ${v.top} °C`, 'k-strong');
    kit.text(388, 18, turning ? 'berputar' : 'diam', 'k-strong', 'end', turning ? COLORS.good : COLORS.calm);
    kit.text(12, 34, `1 liter air: dasar ${text(low)} g, atas ${text(high)} g`, 'k-text');
    const status = turning ? 'Air di dasar lebih ringan: naik, dan air atas turun' : v.bottom === v.top ? 'Suhunya sama: tidak ada yang naik atau turun' : 'Air yang ringan sudah di atas: tidak ada putaran';
    kit.text(200, 272, status, 'k-strong', 'middle', turning ? COLORS.good : COLORS.calm);
    kit.text(200, 288, 'Jingga: hangat. Biru: sejuk. Laju putaran hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `selisih massa 1 liter = ${text(high)} g − ${text(low)} g = <b>${text(gap)} g</b>`,
      items: [
        { label: 'Massa 1 liter air di dasar', value: text(low), unit: 'g' },
        { label: 'Massa 1 liter air di atas', value: text(high), unit: 'g' },
        { label: 'Beda suhu (dasar − atas)', value: formatNumber(v.bottom - v.top, 0), unit: '°C' },
      ],
      note: 'Suhu dasar dan suhu permukaan dianggap dijaga tetap. Di panci sungguhan alirannya lebih acak dan gulungannya bisa lebih dari satu.',
    };
  };

  const run = runner<Values>({ bottom: 80, top: 60 }, () => 6, draw, orbit.reset, kit.destroy);
  return run.scene;
}
