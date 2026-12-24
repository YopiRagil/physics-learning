// Menengah level: a bigger dish or a shorter wave makes a narrower and stronger beam.
import { dish } from '../../../core/physics/radar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, ring, stage } from './view';

interface Values {
  diameter: number; // m
  frequency: number; // GHz
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 150, scale: 1, yaw: 0.5, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Antena parabola memantulkan gelombang dari pengumpan menjadi berkas sejajar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { diameter: 5, frequency: 3 };
  let time = 0;

  const draw = (): Readout => {
    const now = dish(v.diameter, v.frequency * 1e9);
    const edge = (now.beam / 2) * (Math.PI / 180);

    // parabolic dish that looks along +x
    const bowl = (x: number, y: number, radius: number, deep: number, bias: number) => {
      for (let k = 0; k < 4; k += 1) {
        const [a, b] = [k / 4, (k + 1) / 4];
        const inner = ring(x + deep * a * a, y, 0, radius * a, 16);
        const outer = ring(x + deep * b * b, y, 0, radius * b, 16);
        for (let i = 0; i < 16; i += 1) view.face([inner[i], inner[i + 1], outer[i + 1], outer[i]], shade(COLORS.dish, 0.55 + 0.35 * b * (0.6 + 0.4 * Math.cos((i * Math.PI) / 8))), { bias });
      }
    };

    kit.clear();
    const R = 14 + v.diameter * 4.4;
    const deep = R * 0.45;
    const x0 = -84;
    const focus = (R * R) / (4 * deep); // distance of the focus from the bottom of the bowl
    view.face([[-98, -72, -40], [92, -72, -40], [92, -72, 40], [-98, -72, 40]], COLORS.ground, { bias: -500 });
    view.cylinder([x0 - 5, -72, 0], 6, 72 - R * 0.35, COLORS.mast, { bias: -120 });
    bowl(x0, 0, R, deep, -60);
    for (const a of [0.5, 2.6, 4.7]) view.line([[x0 + deep, R * Math.cos(a), R * Math.sin(a)], [x0 + focus, 0, 0]], COLORS.mast, 1.4, { bias: 30 });
    view.box([x0 + focus + 2, 0, 0], [7, 7, 7], '#f97316', { bias: 60 });
    // beam with its true opening angle
    const end = 92;
    const tip = R + (end - x0 - deep) * Math.tan(edge);
    for (const side of [1, -1]) view.line([[x0 + deep, side * R, 0], [end, side * tip, 0]], COLORS.wave, 1.2, { dash: '5 4', bias: 20 });
    view.line(ring(end, 0, 0, tip), COLORS.wave, 1.2, { opacity: 0.6, bias: 10 });
    // every path from the feed by way of the dish to the outside is equally long
    const total = focus + deep + (end - x0);
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4 + 0.3;
      const r = R * (i % 2 ? 0.85 : 0.5);
      const hit: Vec3 = [x0 + deep * (r / R) ** 2, r * Math.cos(a), r * Math.sin(a)];
      const first = Math.hypot(hit[0] - x0 - focus, r);
      view.line([[x0 + focus, 0, 0], hit, [end, hit[1] * (tip / R), hit[2] * (tip / R)]], COLORS.wave, 1, { opacity: 0.4, bias: 15 });
      for (let k = 0; k < 4; k += 1) {
        const s = ((time * 0.3 + k / 4) % 1) * total;
        const part = Math.min(1, s / first);
        const out = Math.max(0, s - first) / (end - hit[0]);
        if (out > 1) continue;
        const grow = 1 + out * (tip / R - 1);
        view.ball(part < 1 ? [x0 + focus + (hit[0] - x0 - focus) * part, hit[1] * part, hit[2] * part] : [hit[0] + (end - hit[0]) * out, hit[1] * grow, hit[2] * grow], 2.2, COLORS.wave, { bias: 70 });
      }
    }
    view.label([x0 + focus, -R, 0], 'k-text', 'jingga: pengumpan', { dx: 4, dy: 16, anchor: 'start', fill: '#fdba74' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 10, 100, 'sudut dari sumbu (°)', 'kuat berkas (%)');
    const curve = Array.from({ length: 101 }, (_, i) => i / 10);
    kit.path(`M ${curve.map((a) => `${X(a).toFixed(1)} ${Y(100 * Math.exp((-4 * Math.LN2 * a * a) / now.beam ** 2)).toFixed(1)}`).join(' L ')}`, COLORS.wave, 2);
    kit.line(X(0), Y(50), X(Math.min(10, now.beam / 2)), Y(50), '#f8fafc', 1, '3 3');

    const wide = 2 * 50000 * Math.tan(edge);
    kit.text(12, 18, `Diameter ${formatNumber(v.diameter, 1)} m, ${formatNumber(v.frequency, 1)} GHz`, 'k-strong');
    kit.text(388, 18, `penguatan ${formatNumber(now.db, 1)} dB`, 'k-strong', 'end', COLORS.wave);
    kit.text(12, 34, `panjang gelombang ${formatNumber(now.wave * 100, 1)} cm`, 'k-text');
    kit.text(200, 272, now.beam < 1 ? 'Berkasnya sempit: arahnya teliti dan jangkauannya jauh' : now.beam < 5 ? 'Berkasnya cukup sempit untuk menentukan arah' : 'Berkasnya lebar: energinya tersebar', 'k-strong', 'middle', now.beam < 5 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Semua jalan lewat mangkuk sama panjang, jadi gelombangnya sefase.', 'k-muted', 'middle');
    return {
      formulaHtml: `G = η (π d / λ)² = 0,6 × (π × ${formatNumber(v.diameter, 1)} / ${formatNumber(now.wave, 4)})² = <b>${formatNumber(now.gain, 0)}</b>`,
      items: [
        { label: 'Lebar berkas', value: formatNumber(now.beam, 2), unit: '°' },
        { label: 'Lebar berkas pada jarak 50 km', value: formatNumber(wide / 1000, 2), unit: 'km' },
        { label: 'Diameter dibanding panjang gelombang', value: formatNumber(v.diameter / now.wave, 0), unit: 'kali' },
      ],
      note: 'Lebar berkas memakai aturan praktis 70 λ/d dan efisiensi 0,6. Grafik hanya menunjukkan berkas utama; antena sebenarnya juga punya berkas samping yang lemah.',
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
