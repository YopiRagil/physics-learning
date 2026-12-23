// Lanjut level: does a plasma keep itself hot? Fusion power against heat losses, and the triple product.
import { balance, ignition, MILLION_KELVIN } from '../../../core/physics/fusion';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, ring, ringPoint, stage } from './view';

interface Values {
  temperature: number; // keV
  density: number; // 1e20 per m^3
  confinement: number; // s
}

const GRAPH = { x: 262, y: 150, width: 122, height: 78 };
const BARS = { x: 212, y: 52, width: 174 };
const GOLDEN = 2.39996;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.2, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Plasma berbentuk donat yang melepas neutron, batang daya masuk dan keluar, dan grafik hasil kali tiga', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { temperature: 10, density: 1, confinement: 2 };
  let time = 0;

  const draw = (): Readout => {
    const n = v.density * 1e20;
    const b = balance(n, v.temperature, v.confinement);
    const burns = b.heating <= 0;
    const triple = n * v.temperature * v.confinement;
    const mw = (w: number) => formatNumber(w / 1e6, Math.abs(w) < 1e7 ? 1 : 0);

    kit.clear();
    const heat = Math.min(1, v.temperature / 30);
    const glow = `#${[230 + 20 * heat, 90 + 130 * heat, 200 + 50 * heat].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
    ring(view, 62, 23, glow, 0.08 + 0.1 * Math.min(1, v.density / 2));
    ring(view, 62, 12, glow, 0.16);
    // neutrons leave the ring, helium nuclei stay inside; more fusion, more of them
    const shown = Math.max(1, Math.min(26, Math.round(5 * Math.log10(1 + b.fusion / 1e6))));
    for (let i = 0; i < shown; i += 1) {
      const clock = time * 0.45 + i * 0.618034;
      const part = clock % 1;
      const seed = i * 7 + Math.floor(clock) * 13;
      const a = seed * GOLDEN;
      const tube = seed * 1.7;
      const start = ringPoint(62, 6, a, tube);
      const d = 55 * part;
      const end = ringPoint(62, 6 + d, a, tube);
      view.line([start, end], COLORS.neutron, 1, { opacity: 0.5 * (1 - part) });
      view.ball(end, 2.8, COLORS.neutron, { opacity: 1 - part * 0.7, bias: 20 });
      const stay = a + time * 0.9;
      view.ball(ringPoint(62, 9, stay, tube + time), 3, COLORS.proton, { bias: 10 });
    }
    view.paint(kit.layer);

    // powers
    const out = b.lost + b.radiation;
    const top = Math.max(out, b.alpha, 1);
    const px = BARS.width / top;
    kit.text(BARS.x, BARS.y - 6, `panas keluar ${mw(out)} MW`, 'k-text', 'start', COLORS.bad);
    kit.rect(BARS.x, BARS.y, out * px, 11, COLORS.bad, 'none', 0);
    kit.text(BARS.x, BARS.y + 28, `inti He ${mw(b.alpha)}${burns ? '' : ` + pemanas ${mw(b.heating)}`} MW`, 'k-text', 'start', COLORS.good);
    kit.rect(BARS.x, BARS.y + 34, b.alpha * px, 11, COLORS.good, 'none', 0);
    if (!burns) kit.rect(BARS.x + b.alpha * px, BARS.y + 34, b.heating * px, 11, COLORS.wall, 'none', 0);

    // triple product on a logarithmic axis, 1e20 to 1e23
    const X = (t: number) => GRAPH.x + ((t - 4) / 26) * GRAPH.width;
    const Y = (m: number) => GRAPH.y + GRAPH.height * (1 - Math.min(1, Math.max(0, Math.log10(m / 1e20) / 3)));
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 26, GRAPH.y - 12, 'n T τ (keV s/m³)', 'k-muted');
    for (const [m, name] of [[1e20, '10²⁰'], [1e21, '10²¹'], [1e22, '10²²']] as const) kit.text(GRAPH.x - 5, Y(m) + 3.5, name, 'k-muted', 'end');
    for (const t of [10, 20, 30]) kit.text(X(t), GRAPH.y + GRAPH.height + 14, String(t), 'k-muted', 'middle');
    kit.text(GRAPH.x + 8, GRAPH.y + GRAPH.height + 27, 'suhu (keV)', 'k-muted');
    const curve = Array.from({ length: 53 }, (_, i) => 4 + i / 2).filter((t) => ignition(t) < 1e23);
    kit.path(`M ${curve.map((t) => `${X(t).toFixed(1)} ${Y(ignition(t)).toFixed(1)}`).join(' L ')}`, COLORS.good, 2.2);
    kit.text(X(30), Y(ignition(30)) - 8, 'menyala sendiri', 'k-text', 'end', COLORS.good);
    kit.circle(X(v.temperature), Y(triple), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Daya fusi ${mw(b.fusion)} MW`, 'k-strong');
    kit.text(388, 18, burns ? 'Q tak terhingga' : `Q = ${formatFixed(b.gain, 1)}`, 'k-strong', 'end', burns || b.gain >= 5 ? COLORS.good : b.gain >= 1 ? COLORS.particle : COLORS.bad);
    kit.text(12, 34, `${formatNumber(v.temperature * MILLION_KELVIN, 0)} juta K`, 'k-text');
    const status = burns ? 'Menyala sendiri: pemanas luar bisa dimatikan' : b.gain >= 5 ? 'Inti helium sudah menjadi pemanas utama' : b.gain >= 1 ? 'Daya fusi melebihi daya pemanas' : 'Pemanas butuh daya lebih besar daripada hasil fusinya';
    kit.text(200, 272, status, 'k-strong', 'middle', b.gain >= 5 ? COLORS.good : b.gain >= 1 ? COLORS.particle : COLORS.bad);
    kit.text(200, 288, 'Abu-abu: neutron keluar. Merah: inti helium tinggal di plasma.', 'k-muted', 'middle');
    return {
      formulaHtml: `n T τ = <b>${formatFixed(triple / 1e21, 2)} × 10²¹ keV s/m³</b>; perlu ${formatFixed(ignition(v.temperature) / 1e21, 2)} × 10²¹ untuk menyala sendiri`,
      items: [
        { label: 'Daya fusi', value: mw(b.fusion), unit: 'MW' },
        { label: 'Bagian yang dibawa inti helium', value: mw(b.alpha), unit: 'MW' },
        { label: 'Panas bocor; pancaran', value: `${mw(b.lost)}; ${mw(b.radiation)}`, unit: 'MW' },
        { label: 'Pemanas yang dibutuhkan', value: burns ? '0' : mw(b.heating), unit: 'MW' },
        { label: 'Q (daya fusi dibagi pemanas)', value: burns ? 'tak terhingga' : formatFixed(b.gain, 1), unit: '' },
      ],
      note: 'Plasma 840 m³ (seukuran ITER), separuh deuterium dan separuh tritium, dengan suhu dan kerapatan sama di mana-mana. Q di sini bukan untung listrik: pembangkit masih kehilangan banyak energi saat mengubah panas menjadi listrik. Batas kerapatan dan tekanan tokamak tidak dihitung.',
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
