// Lanjut level: two resonant coils pass energy well as long as coupling times quality stays large.
import { COIL, coupling, linkEfficiency } from '../../../core/physics/induction-cooker';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  gap: number; // mm
  offset: number; // mm
  quality: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 190, scale: 1, yaw: 0.35, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Dua kumparan datar yang berhadapan, satu di alas pengisi dan satu di ponsel, serta grafik efisiensi terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gap: 5, offset: 0, quality: 50 };
  let time = 0;

  const draw = (): Readout => {
    const k = coupling(v.gap, v.offset);
    const share = linkEfficiency(k, v.quality);
    const best = linkEfficiency(coupling(v.gap, 0), v.quality);
    const input = 5 / Math.max(1e-6, share);

    kit.clear();
    const px = 1.55; // per mm
    const mm = COIL.radius * 1000;
    const spiral = (x0: number, y: number) => Array.from({ length: 97 }, (_, i): Vec3 => {
      const a = (i * Math.PI) / 12;
      const r = (mm - 7 + (14 * i) / 96) * px;
      return [x0 + r * Math.cos(a), y, r * Math.sin(a)];
    });
    view.box([-14, -9, 0], [124, 10, 96], '#334155', { bias: -500 });
    view.line(spiral(-14, -2), COLORS.copper, 2.6, { bias: -100 });
    const up = 6 + v.gap * px;
    const x = -14 + v.offset * px;
    // field lines through both coils; paler where the coupling is weak
    const beat = Math.sin(time * 5);
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3 + 0.3;
      const wide = 24 + 10 * (i % 2);
      const loop = Array.from({ length: 25 }, (_, q): Vec3 => {
        const b = (q * Math.PI) / 12;
        const r = mm * px + wide * Math.cos(b);
        return [-14 + r * Math.cos(a), -2 + 1.1 * wide * Math.sin(b), r * Math.sin(a)];
      });
      view.line(loop, COLORS.field, 1.6, { opacity: 0.25 + 0.55 * Math.abs(beat), bias: 0 });
    }
    view.line(spiral(x, up), share > 0.5 ? COLORS.good : COLORS.warn, 2.6, { bias: 200 });
    view.box([x, up + 5, 0], [74, 7, 112], '#94a3b8', { opacity: 0.35, bias: 260 });
    view.label([x, up + 9, -56], 'k-text', 'ponsel', { dy: -8 });
    view.label([-14, -13, 48], 'k-text', 'alas pengisi', { dy: 16 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, 100, 'jarak (mm)', 'efisiensi (%)');
    const curve = (offset: number) => `M ${Array.from({ length: 49 }, (_, i) => i + 2).map((gap) => `${X(gap).toFixed(1)} ${Y(100 * linkEfficiency(coupling(gap, offset), v.quality)).toFixed(1)}`).join(' L ')}`;
    if (v.offset > 0) kit.path(curve(0), COLORS.muted, 1.2);
    kit.path(curve(v.offset), COLORS.good, 2.2);
    kit.circle(X(v.gap), Y(100 * share), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: tepat di tengah', 'k-muted', 'middle');

    kit.text(12, 18, `Efisiensi ${formatNumber(100 * share, 0)}%`, 'k-strong', 'start', share > 0.7 ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `kopling k = ${formatNumber(k, 3)}`, 'k-strong', 'end', COLORS.field);
    kit.text(12, 34, `butuh ${formatNumber(input, input < 100 ? 1 : 0)} W untuk 5 W`, 'k-text');
    kit.text(200, 272, share > 0.85 ? 'Kedua kumparan berbagi banyak garis medan' : v.offset > 10 && best - share > 0.1 ? 'Geser ke tengah: garis medan tidak lewat kumparan ponsel' : share > 0.5 ? 'Makin jauh, makin banyak energi menjadi panas' : 'Terlalu jauh: hampir semua energi hilang di kumparan', 'k-strong', 'middle', share > 0.7 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jarak dan ukuran kumparan digambar sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `U = k √(Q<sub>1</sub>Q<sub>2</sub>) = ${formatNumber(k * v.quality, 2)} &nbsp;→&nbsp; η = U<sup>2</sup> / (1 + √(1 + U<sup>2</sup>))<sup>2</sup> = <b>${formatNumber(100 * share, 1)}%</b>`,
      items: [
        { label: 'Panas di kedua kumparan', value: formatNumber(input - 5, input < 15 ? 2 : 0), unit: 'W' },
        { label: 'Bila tepat di tengah', value: formatNumber(100 * best, 0), unit: '%' },
        { label: 'Angka mutu U', value: formatNumber(k * v.quality, 2) },
      ],
      note: 'Ini efisiensi terbaik kedua kumparan saja, dengan beban yang disetel tepat. Rugi elektronik dan pengisian baterai membuat hasil sungguhan lebih rendah. Pelat feri di belakang kumparan diabaikan.',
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
