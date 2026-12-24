// Dasar level: a Geiger counter clicks for each particle that gets through the air and the shield.
import { BACKGROUND, countRate, RAYS } from '../../../core/physics/radiation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, ring, scatter, stage } from './view';

interface Values {
  ray: string;
  shield: string;
  distance: number; // cm
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const PLATES: Record<string, { name: string; thick: number; color: string } | undefined> = {
  paper: { name: 'kertas', thick: 1.5, color: '#f8fafc' },
  aluminium: { name: 'aluminium 3 mm', thick: 4, color: '#cbd5e1' },
  lead: { name: 'timbal 1 cm', thick: 9, color: '#64748b' },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.3, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Sumber radiasi, pelat penahan, dan pencacah Geiger, serta grafik cacahan terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { ray: 'beta', shield: 'none', distance: 5 };
  let time = 0;

  const draw = (): Readout => {
    const now = countRate(v.ray, v.shield, v.distance);
    const color = COLORS[v.ray as 'alpha' | 'beta' | 'gamma'];
    const plate = PLATES[v.shield];

    kit.clear();
    view.box([0, -34, 0], [196, 8, 70], '#334155', { bias: -500 });
    const from = -84;
    const M = 5.2; // px per cm
    const mouth = from + 12 + v.distance * M * (v.distance > 20 ? 20 / v.distance : 1);
    view.box([from, -18, 0], [14, 24, 20], COLORS.lead, { bias: -20 });
    view.ball([from + 6, -6, 0], 5, COLORS.source, { bias: 10 });
    const wallAt = from + 12 + (mouth - from - 12) * 0.5;
    if (plate) view.box([wallAt, -8, 0], [plate.thick, 44, 46], plate.color, { opacity: 0.92, bias: 0 });
    // counter tube
    const long = 52;
    for (let i = 0; i <= 8; i += 1) view.line(ring(mouth + (long * i) / 8, -6, 0, 9), i === 0 ? '#f8fafc' : COLORS.tube, i === 0 ? 2 : 6, { bias: 30 + i });
    view.box([mouth + long / 2, -24, 0], [22, 12, 14], '#1e293b', { bias: 20 });
    const beat = Math.floor(time * 12);
    const click = scatter(beat, 1) < 1 - Math.exp(-now.shown / 12);
    view.ball([mouth + long + 6, -6, 0], 5.5, click ? '#f8fafc' : '#7f1d1d', { bias: 80 });
    if (click) view.ball([mouth + long + 6, -6, 0], 11, '#fde047', { opacity: 0.4, bias: 81 });
    for (let i = 0; i < 110; i += 1) {
      const part = (scatter(i, 5) + time * 0.55) % 1;
      const turn = 2 * Math.PI * scatter(i, 2);
      const lean = i % 3 === 0 ? 0.12 * scatter(i, 3) : Math.acos(1 - 1.3 * scatter(i, 3));
      const far = part * 170;
      const x = from + 8 + far * Math.cos(lean);
      const off = far * Math.sin(lean);
      const p: Vec3 = [x, -6 + off * Math.cos(turn), off * Math.sin(turn)];
      if (p[1] < -30 || off > 60 || x > mouth + long * 0.4) continue;
      if (v.ray === 'alpha' && far > 4 * M * (v.distance > 20 ? 20 / v.distance : 1)) continue;
      if (plate && x > wallAt && off < 24 && scatter(i, 4) > now.arrives) continue;
      view.ball(p, v.ray === 'alpha' ? 3.4 : v.ray === 'beta' ? 2.2 : 1.7, color, { opacity: 1 - 0.5 * part, bias: 50 });
    }
    view.label([from, -30, 10], 'k-text', 'sumber', { dy: 22 });
    view.label([mouth + long / 2 + 8, -30, 7], 'k-text', 'pencacah', { dy: 22 });
    if (plate) view.label([wallAt, 14, 0], 'k-text', plate.name, { dy: -12 });
    view.paint(kit.layer);

    const curve = Array.from({ length: 59 }, (_, i) => 1 + i / 2);
    const top = niceMax(Math.max(1, ...curve.map((d) => countRate(v.ray, v.shield, d).shown)));
    const { X, Y } = axes(kit, GRAPH, 30, top, 'jarak (cm)', 'cacahan per detik');
    kit.path(`M ${curve.map((d) => `${X(d).toFixed(1)} ${Y(countRate(v.ray, v.shield, d).shown).toFixed(1)}`).join(' L ')}`, color, 2);
    kit.circle(X(v.distance), Y(now.shown), 4.5, '#ffffff', '#0f172a');

    const seen = now.real > BACKGROUND * 1.5;
    kit.text(12, 18, `Sinar ${RAYS[v.ray].name.toLowerCase()}, ${formatNumber(v.distance, 0)} cm`, 'k-strong', 'start', color);
    kit.text(388, 18, `${formatNumber(now.shown, now.shown < 100 ? 1 : 0)} cacahan per detik`, 'k-strong', 'end');
    kit.text(12, 34, plate ? `penahan: ${plate.name}` : 'tanpa penahan', 'k-text');
    kit.text(200, 272, !seen ? (v.ray === 'alpha' && v.shield === 'none' ? 'Alfa habis di udara sebelum sampai: tinggal radiasi latar' : 'Semua tertahan: yang terdengar hanya radiasi latar') : now.arrives < 1 ? 'Sebagian tertahan, sisanya masih sampai' : 'Makin dekat, makin banyak yang masuk ke tabung', 'k-strong', 'middle', seen ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Lampu di ujung tabung menyala setiap ada cacahan.', 'k-muted', 'middle');
    return {
      formulaHtml: `terbaca = N / (1 + N × 100 µs), N = ${formatNumber(now.real, 1)} → <b>${formatNumber(now.shown, 1)} per detik</b>`,
      items: [
        { label: 'Bagian yang menuju jendela tabung', value: formatNumber(100 * now.caught, 2), unit: '%' },
        { label: 'Menembus udara dan penahan', value: formatNumber(100 * now.arrives, 0), unit: '%' },
        { label: 'Yang tercacah dari yang masuk', value: formatNumber(100 * RAYS[v.ray].counted, 0), unit: '%' },
      ],
      note: 'Sumber 10.000 peluruhan per detik, latar 0,5 cacahan per detik, dan daya tembus tiap penahan adalah contoh. Jangkauan alfa di udara sekitar 4 cm. Tabung menangkap hanya sekitar 1% sinar gamma.',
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
