// Menengah level: the wave travels, the water only circles. Orbits are round in deep water and flat in shallow water.
import { breakingHeight, groupSpeed, orbit as particleOrbit, phaseSpeed, wavelength } from '../../../core/physics/water-waves';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  depth: number;
  period: number;
  height: number;
}

const WIDE = 320; // px for 1.5 wavelengths
const TALL = 122; // px for the drawn water column
const WAVES = 1.5;
const Z = 26;
const ROWS = 5;
const COLUMNS = 7;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 98, scale: 1, yaw: 0.14, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Potongan air laut dengan gelombang lewat; titik kuning menunjukkan air yang bergerak melingkar', camera);
  const turning = attachOrbit(svg, camera, () => draw());
  let v: Values = { depth: 20, period: 6, height: 1 };
  let time = 0;

  const draw = (): Readout => {
    const length = wavelength(v.period, v.depth);
    const speed = phaseSpeed(v.period, v.depth);
    const limit = breakingHeight(v.period, v.depth);
    const breaks = v.height > limit;
    const ratio = v.depth / length;
    // deep water: only the upper part that the wave reaches is drawn
    const drawn = Math.min(v.depth, 0.6 * length);
    const surface = particleOrbit(v.height, v.period, v.depth, 0);
    const px = Math.min((4 + 3 * v.height) / surface.up, 21 / surface.across); // px per metre of motion
    const phaseAt = (part: number) => 2 * Math.PI * (WAVES * part - time / v.period);
    const top = (part: number) => surface.up * px * Math.cos(phaseAt(part));
    const xOf = (part: number) => (part - 0.5) * WIDE;

    kit.clear();
    const parts = Array.from({ length: 81 }, (_, i) => i / 80);
    const line = (z: number): Vec3[] => parts.map((p) => [xOf(p), top(p), z]);
    view.face([...line(-Z), [WIDE / 2, -TALL, -Z], [-WIDE / 2, -TALL, -Z]], '#082f49', { bias: -300 });
    for (let i = 0; i < 80; i += 1) {
      const fill = top(parts[i + 1]) > top(parts[i]) ? '#0ea5e9' : '#38bdf8';
      view.face([[xOf(parts[i]), top(parts[i]), -Z], [xOf(parts[i + 1]), top(parts[i + 1]), -Z], [xOf(parts[i + 1]), top(parts[i + 1]), Z], [xOf(parts[i]), top(parts[i]), Z]], fill, { opacity: 0.55, bias: -100 });
    }
    view.face([...line(Z), [WIDE / 2, -TALL, Z], [-WIDE / 2, -TALL, Z]], COLORS.water, { opacity: 0.3, bias: -50 });
    if (drawn === v.depth) view.box([0, -TALL - 4, 0], [WIDE, 8, 2 * Z], COLORS.sand, { bias: -200 });
    for (let row = 0; row < ROWS; row += 1) {
      const z = (-drawn * row) / (ROWS - 1);
      const o = particleOrbit(v.height, v.period, v.depth, z);
      const y0 = (-TALL * row) / (ROWS - 1);
      for (let column = 0; column < COLUMNS; column += 1) {
        const part = (column + 0.5) / COLUMNS;
        const phase = phaseAt(part);
        const at = (angle: number): Vec3 => [xOf(part) - o.across * px * Math.sin(angle), y0 + o.up * px * Math.cos(angle), Z];
        view.line(Array.from({ length: 25 }, (_, i) => at((i * Math.PI) / 12)), COLORS.orbit, 0.8, { opacity: 0.6, bias: 50 });
        view.ball(at(phase), row === 0 ? 4 : 3, COLORS.orbit, { bias: 60 });
      }
    }
    // the crest moves on
    const crest = ((time / v.period) % 1) / WAVES;
    view.arrow([xOf(crest), surface.up * px + 14, 0], [xOf(crest) + 34, surface.up * px + 14, 0], COLORS.crest, 3, { bias: 80 });
    view.paint(kit.layer);

    kit.text(12, 18, `Panjang gelombang ${formatFixed(length, 1)} m`, 'k-strong');
    kit.text(388, 18, `gelombang ${formatFixed(speed, 1)} m/s`, 'k-strong', 'end', COLORS.surface);
    kit.text(12, 34, drawn === v.depth ? `dalam air ${formatNumber(v.depth, 0)} m, sampai dasar` : `digambar sampai ${formatNumber(drawn, 0)} m dari ${formatNumber(v.depth, 0)} m`, 'k-text');
    kit.text(388, 34, `air paling cepat ${formatFixed((2 * Math.PI * surface.across) / v.period, 2)} m/s`, 'k-text', 'end', COLORS.orbit);
    const kind = ratio > 0.5 ? 'Air dalam: air bergerak dalam lingkaran, dasar tidak terasa' : ratio < 0.05 ? 'Air dangkal: air bergerak bolak-balik sampai ke dasar' : 'Peralihan: lingkarannya memipih ke arah dasar';
    kit.text(200, 272, breaks ? `Ombak setinggi ini sudah pecah (batas ${formatFixed(limit, 1)} m)` : kind, 'k-strong', 'middle', breaks ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Tinggi dan lingkaran dilebihkan. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `ω² = g k tanh(k h) → λ = <b>${formatFixed(length, 1)} m</b>, c = λ / T = <b>${formatFixed(speed, 2)} m/s</b>`,
      items: [
        { label: 'Kedalaman dibagi panjang gelombang (h / λ)', value: formatFixed(ratio, 3), unit: '' },
        { label: 'Kelajuan energi (kelompok gelombang)', value: formatFixed(groupSpeed(v.period, v.depth), 2), unit: 'm/s' },
        { label: 'Lebar gerak air di permukaan: mendatar; tegak', value: `${formatFixed(2 * surface.across, 2)}; ${formatFixed(2 * surface.up, 2)}`, unit: 'm' },
        { label: 'Lebar gerak air di dasar, mendatar', value: formatFixed(2 * particleOrbit(v.height, v.period, v.depth, -v.depth).across, 2), unit: 'm' },
        { label: 'Tinggi ombak sebelum pecah, paling besar', value: formatFixed(limit, 1), unit: 'm' },
      ],
      note: 'Teori gelombang linear, berlaku baik untuk ombak yang rendah dibandingkan panjang dan kedalamannya. Batas pecah memakai kriteria Miche. Skala tegak dan mendatar di gambar tidak sama.',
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
      turning.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
