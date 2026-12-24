// Lanjut level: the Schrodinger equation turns the wave function in a well; only mixtures make the density move.
import { meanLevel, mixture, swing, well, wellWave, type Mix } from '../../../core/physics/wave-function';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  mix: string;
  level: number;
  spacing: number; // eV
}

const LAP = 6; // s on screen for one swing
const REACH = 5; // length units to each side

/** Δx Δp in ħ for equal parts of n and n + 1: both second moments are n + 1, and the means move on a circle. */
function spreadProduct(n: number, phase: number): number {
  const half = (n + 1) / 2;
  return Math.sqrt((n + 1 - half * Math.cos(phase) ** 2) * (n + 1 - half * Math.sin(phase) ** 2));
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 128, scale: 1, yaw: 0.42, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Fungsi gelombang berputar seperti pilinan di atas batang peluang, dan diagram energi sumur', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mix: 'one', level: 2, spacing: 0.5 };
  let time = 0;

  const draw = (): Readout => {
    const kind = v.mix as Mix;
    const amounts = mixture(kind, v.level);
    const phase = (2 * Math.PI * time) / LAP;
    const size = well(v.spacing);
    const far = swing(kind, v.level);
    const middle = far * Math.cos(phase);
    const energy = meanLevel(kind, v.level) * v.spacing;

    kit.clear();
    const M = 95 / REACH; // px per length unit
    const count = 120;
    const wave = Array.from({ length: count + 1 }, (_, i) => { const x = -REACH + (2 * REACH * i) / count; return { x: x * M, ...wellWave(amounts, x, phase) }; });
    // chance of finding the electron, as a bar chart on the floor
    const floor = -78;
    view.face([[-95, floor, -26], [95, floor, -26], [95, floor, 26], [-95, floor, 26]], '#1e293b', { bias: -400 });
    for (let i = 0; i < 38; i += 1) {
      const x = -REACH + (2 * REACH * (i + 0.5)) / 38;
      const tall = 46 * wellWave(amounts, x, phase).chance;
      if (tall > 0.4) view.box([x * M, floor + tall / 2, 0], [4.2, tall, 22], COLORS.chance, { bias: -200 + i * 0.1 });
    }
    // the wave function: real part up, imaginary part towards the viewer
    const [base, H] = [18, 42];
    view.line([[-95, base, 0], [95, base, 0]], '#94a3b8', 1, { bias: 0 });
    const tip = (p: (typeof wave)[number]): Vec3 => [p.x, base + H * p.re, H * p.im];
    for (let i = 0; i <= count; i += 2) if (wave[i].chance > 0.002) view.line([[wave[i].x, base, 0], tip(wave[i])], COLORS.wave, 1, { opacity: 0.4, bias: 10 });
    view.line(wave.map(tip), COLORS.wave, 2.4, { bias: 40 });
    if (kind !== 'one') view.ball([middle * M, floor - 3, 30], 4.5, COLORS.warn, { bias: 100 });
    view.label([-95, base, 0], 'k-text', 'Ψ', { dx: 2, dy: -8, fill: COLORS.wave });
    view.label([-95, floor, 26], 'k-text', 'peluang', { dx: 20, dy: 16, fill: COLORS.chance });
    view.paint(kit.layer);

    // energy diagram of the well
    const top = 10.5;
    const X = (x: number) => 330 + x * (54 / REACH);
    const Y = (e: number) => 196 - (e / top) * 130;
    kit.text(256, 54, 'energi (eV)', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    const edge = Math.sqrt(2 * top);
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => -edge + (edge * i) / 20).map((x) => `${X(x).toFixed(1)} ${Y((x * x) / 2).toFixed(1)}`).join(' L ')}`, COLORS.well, 1.6);
    for (let k = 0; k < 10; k += 1) {
      const share = (amounts[k] ?? 0) ** 2;
      const wide = Math.sqrt(2 * k + 1);
      kit.line(X(-wide), Y(k + 0.5), X(wide), Y(k + 0.5), share > 0.005 ? COLORS.wave : '#334155', share > 0.005 ? 1 + 3 * Math.sqrt(share) : 1);
    }
    for (const e of [0, top / 2, top]) kit.text(272, Y(e) + 4, formatNumber(e * v.spacing, 2), 'k-muted', 'end');
    kit.circle(X(middle), Y(energy / v.spacing), 4, COLORS.warn, '#0f172a');
    for (const x of [-4, 0, 4]) kit.text(X(x), 210, formatNumber(x * size.unit, 1).replace('-', '−'), 'k-muted', 'middle');
    kit.text(330, 224, 'posisi (nm)', 'k-muted', 'middle');
    kit.text(326, 240, 'kuning: tingkat yang dipakai', 'k-muted', 'middle');

    const still = far === 0;
    kit.text(12, 18, kind === 'one' ? `Satu tingkat, n = ${v.level}` : kind === 'two' ? `Campuran n = ${v.level} dan ${v.level + 1}` : v.level === 0 ? 'Paket di dasar sumur' : `Paket berayun, rata-rata n = ${v.level}`, 'k-strong');
    kit.text(388, 18, `⟨E⟩ ${formatNumber(energy, 2)} eV`, 'k-strong', 'end', COLORS.wave);
    kit.text(12, 34, `jarak antartingkat ${formatNumber(v.spacing, 1)} eV`, 'k-text');
    kit.text(200, 272, still ? 'Ψ terus berputar, tetapi peluangnya tidak berubah' : kind === 'two' ? 'Dua tingkat berputar beda laju: peluangnya bergoyang' : 'Paketnya berayun seperti bola di mangkuk', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Ke atas: bagian nyata Ψ. Ke arah kita: bagian imajiner.', 'k-muted', 'middle');
    return {
      formulaHtml: `iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² + ½ m ω² x² Ψ, E<sub>n</sub> = (n + ½) ħω → ⟨E⟩ = <b>${formatNumber(energy, 2)} eV</b>`,
      items: [
        { label: 'Waktu satu ayunan', value: formatNumber(size.period, 1), unit: 'fs' },
        { label: 'Simpangan terjauh posisi rata-rata', value: formatNumber(far * size.unit, 2), unit: 'nm' },
        { label: 'Δx Δp', value: formatNumber(kind === 'one' ? v.level + 0.5 : kind === 'swing' ? 0.5 : spreadProduct(v.level, phase), 2), unit: 'ħ' },
      ],
      note: 'Elektron di sumur berbentuk parabola; jarak tingkatnya contoh. Satu ayunan ditampilkan selama 6 detik. Bola jingga menandai posisi rata-rata, bukan letak elektron yang sebenarnya.',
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
