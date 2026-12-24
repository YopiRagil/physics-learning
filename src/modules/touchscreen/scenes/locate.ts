// Menengah level: the position between the electrodes follows from how the signal is shared among neighbours.
import { added, GLASS, locate, stripShare, THINGS } from '../../../core/physics/touchscreen';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  position: number; // mm
  pitch: number; // mm
  glass: number; // mm
  method: string;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const FINGER = 8; // mm, width of the contact
const K = 2.8; // px per mm
const BASE = -84; // floor of the bars

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.16, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Jari bergeser di atas deretan elektrode, dengan batang sinyal tiap elektrode, dan grafik kesalahan letak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { position: 2, pitch: 5, glass: 0.7, method: 'three' };
  let time = 0;

  const draw = (): Readout => {
    const reach = v.method === 'one' ? 0 : v.method === 'three' ? 1 : 2;
    const x = 8 * Math.sin(Math.asin(v.position / 8) + time * 0.6);
    const total = added(THINGS.finger, 0, { thickness: v.glass / 1000, kappa: GLASS.kappa }) * 1e12; // pF
    const found = locate(x, v.pitch, FINGER, v.glass, reach);

    kit.clear();
    const thick = Math.max(2, v.glass * K);
    const sideways = 34; // half depth of the strips
    const last = Math.floor(32 / v.pitch);
    view.box([0, thick / 2, 0], [190, thick, 74], COLORS.glass, { opacity: 0.35, bias: -40 });
    view.face([[-95, BASE, 12], [95, BASE, 12], [95, BASE, -12], [-95, BASE, -12]], '#1e293b', { bias: -200, stroke: '#475569' });
    for (let i = -last; i <= last; i += 1) {
      const used = Math.abs(i - found.middle) <= reach;
      const share = stripShare(i * v.pitch - x, v.pitch, FINGER, v.glass);
      const color = used ? COLORS.drive : COLORS.idle;
      view.box([i * v.pitch * K, -2, 0], [v.pitch * K * 0.78, 3, sideways * 2], used ? COLORS.drive : COLORS.sense, { bias: -100 });
      const high = Math.max(0.6, share * 74);
      view.box([i * v.pitch * K, BASE + high / 2, 0], [v.pitch * K * 0.6, high, 10], color, { bias: 10 });
    }
    const r = (FINGER / 2) * K;
    view.ball([x * K, thick + r - 3, 0], r, COLORS.skin, { bias: 60 });
    view.cylinder([x * K, thick + r - 3, 0], r, 40, COLORS.skin, { bias: 70 });
    view.line([[x * K, thick, 14], [x * K, BASE, 14]], '#ffffff', 1.2, { dash: '3 3', bias: 200 });
    view.line([[found.position * K, BASE + 5, 14], [found.position * K, BASE - 10, 14]], COLORS.good, 3, { bias: 210 });
    view.label([found.position * K, BASE - 10, 14], 'k-text', `terbaca ${formatNumber(found.position, 2).replace('-', '−')} mm`, { dy: 12, fill: COLORS.good });
    view.paint(kit.layer);

    const miss = Array.from({ length: 121 }, (_, i) => Math.abs(locate((i / 120) * v.pitch, v.pitch, FINGER, v.glass, reach).error));
    const worst = Math.max(...miss);
    const { X, Y } = axes(kit, GRAPH, v.pitch, niceMax(worst), 'letak jari (mm)', 'meleset (mm)');
    kit.path(`M ${miss.map((e, i) => `${X((i / 120) * v.pitch).toFixed(1)} ${Y(e).toFixed(1)}`).join(' L ')}`, COLORS.warn, 2);
    const inside = x - Math.floor(x / v.pitch) * v.pitch;
    kit.circle(X(inside), Y(Math.min(worst, Math.abs(found.error))), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, '0 = tepat di elektrode', 'k-muted', 'middle');

    const good = worst < 0.5;
    kit.text(12, 18, `Jari di ${formatNumber(x, 2).replace('-', '−')} mm`, 'k-strong');
    kit.text(388, 18, `meleset ${formatNumber(Math.abs(found.error), 2)} mm`, 'k-strong', 'end', Math.abs(found.error) < 0.5 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `elektrode tiap ${formatNumber(v.pitch, 1)} mm, kaca ${formatNumber(v.glass, 1)} mm`, 'k-text');
    kit.text(200, 272, reach === 0 ? 'Hanya yang terkuat: letaknya meloncat antarelektrode' : good ? 'Perbandingan sinyal tetangga menunjukkan letak di antaranya' : v.pitch > FINGER ? 'Elektrode lebih lebar dari jari: tetangganya kurang merasakan' : 'Sebagian sinyal jatuh di luar elektrode yang dihitung', 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Batang: sinyal tiap elektrode. Jingga: yang dipakai menghitung.', 'k-muted', 'middle');
    return {
      formulaHtml: `x = Σ x<sub>i</sub> ΔC<sub>i</sub> / Σ ΔC<sub>i</sub> = <b>${formatNumber(found.position, 2).replace('-', '−')} mm</b>`,
      items: [
        { label: 'Meleset paling jauh', value: formatNumber(worst, 2), unit: 'mm' },
        { label: 'Sinyal elektrode terkuat', value: formatNumber(total * stripShare(found.middle * v.pitch - x, v.pitch, FINGER, v.glass), 2), unit: 'pF' },
        { label: 'Sinyal semua elektrode', value: formatNumber(total, 2), unit: 'pF' },
      ],
      note: 'Bidang sentuh jari 8 mm dianggap rata dan muatannya merata; derau belum dihitung. Layar sungguhan memakai koreksi tambahan.',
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
