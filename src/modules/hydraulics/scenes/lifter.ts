// Lanjut level: a pump feeds a cylinder through a hose; pressure gives force, flow gives speed, and thin hoses waste power.
import { HOSE, lifter, RELIEF } from '../../../core/physics/hydraulics';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  load: number; // tonnes
  piston: number; // cm
  flow: number; // litres per minute
  hose: number; // mm
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 214, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Pompa mengalirkan minyak lewat selang ke silinder yang mengangkat beban berat, dan grafik tekanan pompa terhadap diameter selang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { load: 8, piston: 10, flow: 40, hose: 12 };
  let played: number | null = null;

  const draw = (): Readout => {
    const m = lifter(v.load, v.piston, v.flow, v.hose);
    const t = played ?? 0;
    const height = m.opens ? 0 : t / PLAY; // m, one metre in one run
    const real = m.opens ? 0 : height / m.rise;
    const loss = m.pump > 0 ? m.loss / m.pump : 0;

    kit.clear();
    view.box([0, -5, 0], [196, 8, 90], '#1e293b', { bias: -400 });
    // pump with tank
    view.box([-66, 16, 0], [48, 32, 40], COLORS.dark, { bias: 0 });
    view.cylinder([-66, 32, 0], 13, 16, '#64748b', { bias: 5 });
    const spin = t * 6;
    for (let i = 0; i < 3; i += 1) view.line([[-66, 49, 0], [-66 + 11 * Math.cos(spin + i * 2.094), 49, 11 * Math.sin(spin + i * 2.094)]], COLORS.steel, 3, { bias: 30 });
    view.label([-66, 0, 20], 'k-text', 'pompa', { dy: 18 });
    // relief valve
    view.box([-42, 40, 10], [9, 9, 9], m.opens ? COLORS.hot : COLORS.good, { bias: 40 });
    if (m.opens) for (let i = 0; i < 6; i += 1) {
      const part = (t * 0.8 + i / 6) % 1;
      view.ball([-42 - 20 * part, 48 + 40 * part * (1 - part), 12], 2.4, COLORS.oil, { bias: 60 });
    }
    // hose, its width follows the slider
    const hose = Array.from({ length: 25 }, (_, i): Vec3 => [-42 + (74 * i) / 24, 22 - 14 * Math.sin((i * Math.PI) / 24), 20 - (20 * i) / 24]);
    const wide = 1.5 + v.hose * 0.4;
    view.line(hose, '#0f172a', wide + 4, { bias: 20 });
    view.line(hose, loss > 0.25 ? COLORS.hot : COLORS.oil, wide, { bias: 25 });
    if (!m.opens) for (let i = 0; i < 6; i += 1) {
      const spot = (((i / 6 + t * Math.min(1.5, m.hoseSpeed / 12)) % 1) * 24);
      const k = Math.floor(spot);
      const [a, b] = [hose[k], hose[Math.min(24, k + 1)]];
      view.ball([a[0] + (b[0] - a[0]) * (spot - k), a[1] + (b[1] - a[1]) * (spot - k), a[2] + 1], 1.8, '#fef3c7', { bias: 60 });
    }
    // cylinder: one metre is 55 px
    const R = v.piston * 1.5;
    const x = 46;
    const oil = 10 + height * 55;
    view.cylinder([x, 0, 0], R, oil, COLORS.oil, { bias: 0 });
    view.cylinder([x, 0, 0], R + 3, 70, COLORS.steel, { opacity: 0.25, bias: 20 });
    view.cylinder([x, oil, 0], R, 5, COLORS.metal, { bias: 5 });
    view.cylinder([x, oil + 5, 0], R * 0.55, 64, COLORS.steel, { bias: 8 });
    const size = 14 + 9 * Math.cbrt(v.load);
    view.box([x, oil + 69 + size * 0.35, 0], [size * 1.5, size * 0.7, size], COLORS.load, { bias: 40 });
    view.label([x, oil + 69 + size * 0.35, size / 2], 'k-strong', `${formatNumber(v.load, 0)} ton`, { dy: 4 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 20, 40, 'diameter selang (mm)', 'tekanan pompa (MPa)');
    const curve = Array.from({ length: 61 }, (_, i) => 8 + i * 0.2).map((d) => [d, lifter(v.load, v.piston, v.flow, d).pump / 1e6]).filter(([, p]) => p <= 40);
    if (curve.length > 1) kit.path(`M ${curve.map(([d, p]) => `${X(d).toFixed(1)} ${Y(p).toFixed(1)}`).join(' L ')}`, COLORS.oil, 2.2);
    kit.line(X(0), Y(RELIEF / 1e6), X(20), Y(RELIEF / 1e6), COLORS.hot, 1.2, '4 3');
    kit.circle(X(v.hose), Y(Math.min(40, m.pump / 1e6)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'merah: batas katup 25 MPa', 'k-muted', 'middle');

    kit.text(12, 18, m.opens ? 'Beban tidak terangkat' : `Naik ${formatFixed(m.rise * 100, 1)} cm tiap detik`, 'k-strong', 'start', m.opens ? COLORS.warn : COLORS.load);
    kit.text(388, 18, `tekanan pompa ${formatFixed(Math.min(m.pump, RELIEF) / 1e6, 1)} MPa`, 'k-strong', 'end', COLORS.oil);
    kit.text(12, 34, m.opens ? `perlu ${formatFixed(m.pump / 1e6, 1)} MPa` : `tinggi ${formatFixed(height * 100, 0)} cm setelah ${formatFixed(real, 1)} s`, 'k-text');
    kit.text(200, 272, m.opens ? 'Tekanan melewati batas: katup pengaman membuang minyak' : loss > 0.25 ? 'Selang terlalu sempit: banyak tekanan hilang jadi panas' : 'Hampir semua tekanan sampai ke silinder', 'k-strong', 'middle', m.opens || loss > 0.25 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Animasi selalu mengangkat 1 m; waktu sebenarnya tertulis di atas.', 'k-muted', 'middle');
    return {
      formulaHtml: `p = m g / A + Δp<sub>selang</sub> = ${formatFixed(m.needed / 1e6, 2)} + ${formatFixed(m.loss / 1e6, 2)} = <b>${formatFixed(m.pump / 1e6, 2)} MPa</b>, v = Q / A`,
      items: [
        { label: 'Daya pompa ke minyak', value: formatFixed(m.input / 1000, 1), unit: 'kW' },
        { label: 'Daya untuk mengangkat', value: formatFixed(m.useful / 1000, 1), unit: 'kW' },
        { label: 'Efisiensi selang', value: m.opens ? '0' : formatFixed((100 * m.useful) / m.input, 0), unit: '%' },
        { label: 'Aliran di selang', value: `${formatFixed(m.hoseSpeed, 1)} m/s, ${m.reynolds < 2300 ? 'tenang' : 'bergolak'}` },
      ],
      note: `Selang ${HOSE} m, minyak 870 kg/m³ dengan kekentalan 0,04 Pa·s, dinding halus. Bilangan Reynolds di atas 2.300 dianggap bergolak. Bila katup terbuka, angka aliran di selang adalah yang seharusnya mengalir.`,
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
