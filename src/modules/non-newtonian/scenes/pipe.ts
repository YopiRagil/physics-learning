// Lanjut level: speed profile in a round pipe for shear-thinning, shear-thickening and yield-stress fluids, and flow against pressure.
import { pipe, pipeFluid } from '../../../core/physics/non-newtonian';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, niceMax, stage, track } from './view';

interface Values {
  index: number; // n
  yieldStress: number; // Pa
  gradient: number; // kPa/m
  radius: number; // mm
}

const HALF = 98;
const FLUID = '#0369a1';

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.2, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Pipa yang dibelah memanjang dengan profil laju fluida, serta grafik debit terhadap tekanan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.9 });
  let v: Values = { index: 1, yieldStress: 25, gradient: 10, radius: 10 };
  let time = 0;

  const draw = (): Readout => {
    const f = pipeFluid(v.index, v.yieldStress);
    const R = v.radius / 1000;
    const now = pipe(f, v.gradient * 1000, R);
    const still = now.top === 0;
    const plug = now.plug * 1000; // mm
    const px = 4.4; // per mm
    const wall = v.radius * px;
    const reach = still ? 0 : 26 + 46 * Math.sqrt(Math.min(1, now.top / 3)); // px, longest arrow

    kit.clear();
    // rear half of the wall, open towards the viewer
    const arc = (a: number, r: number, x: number): Vec3 => [x, r * Math.cos(a), -r * Math.sin(a)];
    for (let i = 0; i < 12; i += 1) {
      const [a, b] = [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12];
      view.face([arc(a, wall, -HALF), arc(b, wall, -HALF), arc(b, wall, HALF), arc(a, wall, HALF)], shade('#94a3b8', 0.35 + 0.3 * Math.abs(Math.cos((a + b) / 2))), { bias: -300 });
    }
    for (const side of [-1, 1]) view.box([0, side * (wall + 2.5), 0], [HALF * 2, 5, 5], '#94a3b8', { bias: side < 0 ? -20 : 20 });
    const plane = (h: number, color: string, opacity: number, bias: number) => view.face([[-HALF, -h, 0], [HALF, -h, 0], [HALF, h, 0], [-HALF, h, 0]], color, { opacity, bias });
    plane(wall, FLUID, 0.75, -100);
    if (plug > 0) plane(Math.min(wall, plug * px), '#7c3aed', 0.75, -90);
    // tracers: true speed ratios inside one pipe, overall pace squeezed
    const pace = still ? 0 : (22 + 60 * Math.sqrt(Math.min(1, now.top / 3))) / now.top; // px/s per m/s
    const rows = 9;
    for (let row = 0; row < rows; row += 1) {
      const share = ((row + 0.5) / rows) * 2 - 1;
      const u = now.speed(Math.abs(share) * R);
      for (let i = 0; i < 6; i += 1) {
        const x = (((i + (row % 2) / 2) * HALF * 2) / 6 + time * u * pace) % (HALF * 2);
        view.ball([x - HALF, share * wall, 1], 2, '#e0f2fe', { bias: 40 });
      }
    }
    if (!still) {
      const base = -HALF + 46;
      const at = (s: number, u: number): Vec3 => [base + (u / now.top) * reach, s * wall, 2];
      const shape = Array.from({ length: 41 }, (_, i) => i / 20 - 1);
      view.line([[base, -wall, 2], [base, wall, 2]], '#e2e8f0', 1.3, { bias: 60 });
      view.line(shape.map((s) => at(s, now.top * (1 - s * s))), '#e2e8f0', 1.4, { bias: 61, dash: '3 3' });
      view.line(shape.map((s) => at(s, now.speed(Math.abs(s) * R))), COLORS.flow, 2.6, { bias: 64 });
      for (let i = 1; i < 8; i += 1) {
        const s = i / 4 - 1;
        const u = now.speed(Math.abs(s) * R);
        if ((u / now.top) * reach > 7) view.arrow([base, s * wall, 2], at(s, u), COLORS.flow, 2.6, { bias: 63 });
      }
    }
    if (plug > 0) view.label([HALF - 34, 0, 2], 'k-text', still ? 'diam' : 'sumbat', { dy: 4, fill: '#ddd6fe' });
    view.paint(kit.layer);

    const list = Array.from({ length: 41 }, (_, i) => i / 2);
    const flows = list.map((g) => [g, pipe(f, g * 1000, R).flow * 1e6] as const);
    const plain = list.map((g) => [g, pipe(pipeFluid(1, 0), g * 1000, R).flow * 1e6] as const);
    const yMax = niceMax(Math.max(flows[40][1], plain[40][1]));
    const { X, Y } = axes(kit, GRAPH, 20, yMax, 'tekanan (kPa/m)', 'debit (mL/s)');
    kit.line(X(0), Y(0), X(20), Y(plain[40][1]), COLORS.muted, 1.4, '4 3');
    kit.path(track(flows.map(([g, q]) => [X(g), Y(q)] as const)), COLORS.flow, 2.4);
    kit.circle(X(v.gradient), Y(now.flow * 1e6), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: fluida Newton', 'k-muted', 'middle');

    const ml = now.flow * 1e6;
    const digits = ml < 10 ? 2 : ml < 100 ? 1 : 0;
    const tone = still || (v.index > 1 && plug === 0) ? COLORS.warn : COLORS.good;
    const status = still ? 'Dorongan di dinding belum melewati tegangan luluh: mampet'
      : plug > 0 ? 'Bagian tengah bergerak utuh seperti sumbat'
      : v.index < 1 ? 'Mengencer di dekat dinding, jadi bagian tengahnya rata'
      : v.index > 1 ? 'Mengental di dekat dinding, jadi profilnya meruncing' : 'Fluida Newton: profilnya parabola';
    kit.text(12, 18, `Debit ${formatNumber(ml, digits)} mL/s`, 'k-strong');
    kit.text(388, 18, `di tengah ${formatNumber(now.top * 100, 1)} cm/s`, 'k-strong', 'end', tone);
    kit.text(12, 34, `di dinding ${formatNumber(now.wall, 1)} Pa${v.yieldStress ? `, luluh ${formatNumber(v.yieldStress, 0)} Pa` : ''}`, 'k-text');
    kit.text(12, 50, `tekanan turun ${formatNumber(v.gradient, 0)} kPa tiap meter`, 'k-muted');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, still ? 'Ungu: bagian yang tidak bergeser.' : 'Putus-putus di pipa: parabola dengan laju tengah yang sama.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ<sub>dinding</sub> = G R / 2 = ${formatNumber(v.gradient * 1000, 0)} × ${formatNumber(R, 3)} / 2 = <b>${formatNumber(now.wall, 1)} Pa</b>`,
      items: [
        { label: 'Jari-jari sumbat', value: formatNumber(plug, 1), unit: 'mm' },
        { label: 'Laju tengah dibagi laju rata-rata', value: still ? '–' : formatNumber(now.top / now.mean, 2), unit: '' },
        { label: 'Laju rata-rata', value: formatNumber(now.mean * 100, 1), unit: 'cm/s' },
      ],
      note: 'Aliran laminar dan tetap di pipa bundar yang panjang. K dipilih agar semua contoh berkekentalan 2 Pa·s pada laju geser 10 per sekon bila tanpa tegangan luluh. Laju titik diringkas, tetapi perbandingannya di dalam satu pipa benar.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
