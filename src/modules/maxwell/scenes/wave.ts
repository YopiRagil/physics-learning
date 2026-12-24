// Lanjut level: two laws ask for a magnetic field behind the front, and they agree at one speed only.
import { front, MEDIA } from '../../../core/physics/maxwell';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  medium: string;
  speed: number; // 10⁸ m/s, trial value
  electric: number; // V/m
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.52, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Muka gelombang berisi medan listrik tegak dan medan magnet mendatar yang bergerak ke kanan, dengan dua lintasan uji', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { medium: 'vacuum', speed: 3, electric: 1000 };
  let time = 0;

  const draw = (): Readout => {
    const medium = MEDIA[v.medium];
    const trial = v.speed * 1e8;
    const now = front(v.electric, trial, medium.index);
    const off = trial / now.allowed - 1;
    const fits = Math.abs(off) < 0.01;

    kit.clear();
    const span = 178;
    const head = -84 + ((time * v.speed * 14 + 120) % span); // the front, px
    const tall = 14 + 26 * (v.electric / 1500);
    const wide = (b: number) => Math.min(62, (30 * b) / now.magnetic);
    view.face([[-92, -46, -50], [94, -46, -50], [94, -46, 50], [-92, -46, 50]], '#1e293b', { bias: -500 });
    view.line([[-92, 0, 0], [94, 0, 0]], '#94a3b8', 1, { bias: -100 });
    for (let x = -84; x <= head - 3; x += 14) {
      view.arrow([x, 0, 0], [x, tall, 0], COLORS.electric, 3, { bias: 0 });
      view.arrow([x, 0, 0], [x, 0, wide(now.faraday)], '#f472b6', 3, { bias: 20 });
      view.arrow([x + 5, 0, 0], [x + 5, 0, wide(now.ampere)], COLORS.magnetic, 3, { bias: 20 });
    }
    view.face([[head, -40, -46], [head, 46, -46], [head, 46, 46], [head, -40, 46]], '#e2e8f0', { opacity: 0.14, bias: 60 });
    view.line([[head, -40, -46], [head, 46, -46], [head, 46, 46], [head, -40, 46], [head, -40, -46]], '#e2e8f0', 1.2, { opacity: 0.8, bias: 61 });
    // test loops that the front passes: one holds E, the other holds B
    const [a, c] = [6, 52];
    view.line([[a, 0, 0], [c, 0, 0], [c, 48, 0], [a, 48, 0], [a, 0, 0]], '#f472b6', 1.8, { dash: '5 3', bias: 80 });
    view.line([[a, 0, 0], [c, 0, 0], [c, 0, 48], [a, 0, 48], [a, 0, 0]], COLORS.magnetic, 1.8, { dash: '5 3', bias: 80 });
    view.arrow([head, 0, 0], [head + 9 + 13 * Math.min(1, v.electric / 1000), 0, 0], COLORS.along, 5, { bias: 100 });
    view.label([-84, tall, 0], 'k-text', 'E', { dy: -7, fill: COLORS.electric });
    view.label([-84, 0, Math.max(wide(now.faraday), wide(now.ampere))], 'k-text', 'B', { dy: 14, fill: COLORS.magnetic });
    view.paint(kit.layer);

    const top = niceMax(v.electric / 1e8 * 1e6);
    const { X, Y } = axes(kit, GRAPH, 4, top, 'laju (10⁸ m/s)', 'B yang diminta (µT)');
    const list = Array.from({ length: 61 }, (_, i) => 1 + i * 0.05);
    for (const [field, color] of [['faraday', '#f472b6'], ['ampere', COLORS.magnetic]] as const) kit.path(`M ${list.map((s) => [s, front(v.electric, s * 1e8, medium.index)[field] * 1e6] as const).filter(([, y]) => y <= top * 1.001).map(([s, y]) => `${X(s).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L ')}`, color, 2);
    kit.line(X(v.speed), 196, X(v.speed), 66, '#f8fafc', 1, '3 3');
    kit.circle(X(v.speed), Y(Math.min(top, now.faraday * 1e6)), 4, '#f472b6', '#f8fafc');
    kit.circle(X(v.speed), Y(Math.min(top, now.ampere * 1e6)), 4, COLORS.magnetic, '#f8fafc');
    kit.text(326, 240, 'merah muda: Faraday', 'k-muted', 'middle', '#f9a8d4');
    kit.text(326, 254, 'biru: Ampère–Maxwell', 'k-muted', 'middle', COLORS.magnetic);

    kit.text(12, 18, `${medium.name}, ${formatFixed(v.speed, 2)} × 10⁸ m/s`, 'k-strong');
    kit.text(388, 18, fits ? 'kedua hukum cocok' : 'belum cocok', 'k-strong', 'end', fits ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `E = ${formatNumber(v.electric, 0)} V/m`, 'k-text');
    kit.text(200, 272, fits ? 'Hanya pada laju ini kedua medan bisa saling menghidupi' : off > 0 ? 'Terlalu cepat: hukum Ampère–Maxwell meminta B lebih besar' : 'Terlalu lambat: hukum Faraday meminta B lebih besar', 'k-strong', 'middle', fits ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Garis putus-putus: dua lintasan uji. Hijau: arah energi.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = 1 / √(ε μ<sub>0</sub>) = <b>${formatFixed(now.allowed / 1e8, 3)} × 10⁸ m/s</b>, S = E B / μ<sub>0</sub> = <b>${formatNumber(now.flow, 0)} W/m²</b>`,
      items: [
        { label: 'B menurut Faraday, E / v', value: formatNumber(now.faraday * 1e6, 2), unit: 'µT' },
        { label: 'B menurut Ampère–Maxwell, ε μ₀ v E', value: formatNumber(now.ampere * 1e6, 2), unit: 'µT' },
        { label: 'Energi tiap meter kubik', value: formatNumber(now.density * 1e6, 2), unit: 'µJ' },
      ],
      note: 'Muka gelombang datar dengan E dan B tetap di belakangnya. Aliran energi S dihitung pada laju yang cocok. Air dan kaca memakai indeks bias untuk cahaya tampak; pada frekuensi lain nilainya berbeda. Geraknya sangat diperlambat.',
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
