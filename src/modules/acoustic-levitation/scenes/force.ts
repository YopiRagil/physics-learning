// Menengah level: one small sphere, its weight and the sound force that pulls it toward the pressure node.
import { contrast, holdRatio, leastLevel, MATERIALS, peakPressure, released, sag, waveNumber, wavelength } from '../../../core/physics/acoustic-levitation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, flatRing, niceMax, stage } from './view';

interface Values {
  material: string;
  level: number; // dB
  frequency: number; // kHz
  radius: number; // mm
}

const PX = 17; // px per mm
const SLOW = 100; // the motion is shown this many times slower
const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const PAINT: Record<string, string> = { foam: '#f8fafc', water: '#38bdf8', aluminium: '#cbd5e1', steel: '#64748b' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 142, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Satu butir di dekat simpul tekanan dengan panah gaya bunyi dan berat, dan grafik gaya terhadap letak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { material: 'water', level: 160, frequency: 40, radius: 0.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const m = MATERIALS[v.material];
    const hz = v.frequency * 1e3;
    const k = waveNumber(hz);
    const ratio = holdRatio(m, hz, peakPressure(v.level));
    const quarter = (wavelength(hz) / 4) * 1e3; // mm
    const rest = sag(ratio, hz);
    const floor = -quarter - 0.6; // mm, a net below the lower antinode
    const low = (floor + v.radius) / 1e3;
    const start = rest === null ? 0.4e-3 : 0.4 * (quarter / 2e3 - rest) - rest; // released a little above its resting place
    const y = (played === null ? (rest === null ? low : -rest) : released(ratio, hz, start, played / SLOW, low)) * 1e3;
    const landed = y <= floor + v.radius + 1e-6;
    const push = -ratio * Math.sin(2 * k * (y / 1e3)); // in weights
    const weight = ((4 / 3) * Math.PI * (v.radius / 1e3) ** 3 * m.density) * 9.80665; // N

    kit.clear();
    const R = 70;
    for (let i = 0; i <= 16; i += 1) {
      const at = -quarter + (2 * quarter * i) / 16;
      const strong = Math.abs(Math.sin((k * at) / 1e3));
      view.face(flatRing(0, at * PX, 0, R).slice(0, -1), COLORS.high, { opacity: 0.02 + 0.16 * strong, bias: -300 });
    }
    view.line(flatRing(0, 0, 0, R), COLORS.node, 1.8, { bias: -200 });
    view.label([R, 0, 0], 'k-text', 'simpul', { dx: 4, dy: -3, anchor: 'start', fill: COLORS.node });
    for (const side of [-1, 1]) view.line(flatRing(0, side * quarter * PX, 0, R), COLORS.high, 1.4, { dash: '4 3', bias: -200 });
    view.label([R, quarter * PX, 0], 'k-text', 'perut', { dx: 4, dy: -3, anchor: 'start', fill: COLORS.high });
    view.line(flatRing(0, floor * PX, 0, 46), COLORS.muted, 2, { bias: -250 });
    for (let i = -3; i <= 3; i += 1) view.line([[i * 13, floor * PX, -Math.sqrt(2116 - (i * 13) ** 2)], [i * 13, floor * PX, Math.sqrt(2116 - (i * 13) ** 2)]], COLORS.muted, 0.8, { bias: -250 });
    view.ball([0, y * PX, 0], v.radius * PX, PAINT[v.material], { bias: 100 });
    // arrows in units of the weight, beside the bead
    const unit = 24;
    const long = (n: number) => Math.sign(n) * Math.min(62, unit * Math.abs(n));
    const lift = landed ? 0 : push;
    view.arrow([14, y * PX, 0], [14, y * PX - unit, 0], COLORS.weight, 4, { bias: 200 });
    if (Math.abs(lift) > 0.3) view.arrow([-14, y * PX, 0], [-14, y * PX + long(lift), 0], COLORS.force, 4, { bias: 200 });
    view.paint(kit.layer);

    // own axes: the force points both ways
    const top = niceMax(Math.max(1.5, ratio * 1.05));
    const X = (part: number) => GRAPH.x + GRAPH.width / 2 + (part * GRAPH.width) / 2; // part of a quarter wave
    const Y = (n: number) => GRAPH.y + (GRAPH.height / 2) * (1 - n / top);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height}`, 'var(--c-stage-muted)', 1);
    kit.line(276, Y(0), 384, Y(0), 'var(--c-stage-muted)', 1);
    kit.text(250, 54, 'gaya bunyi ÷ berat', 'k-muted');
    for (const mark of [top, 0, -top]) kit.text(271, Y(mark) + 3.5, formatNumber(mark, 1).replace('-', '−'), 'k-muted', 'end');
    kit.line(276, Y(1), 384, Y(1), COLORS.weight, 1.4, '4 3');
    kit.line(X(0), GRAPH.y, X(0), GRAPH.y + GRAPH.height, COLORS.node, 1, '2 3');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 30 - 1).map((p) => `${X(p).toFixed(1)} ${Y(-ratio * Math.sin(Math.PI * p)).toFixed(1)}`).join(' L ')}`, COLORS.force, 2);
    if (!landed) kit.circle(X(Math.max(-1, Math.min(1, y / quarter))), Y(push), 4.5, '#ffffff', '#0f172a');
    for (const [p, name] of [[-1, 'bawah'], [0, 'simpul'], [1, 'atas']] as const) kit.text(X(p) + (p === -1 ? 0 : p === 1 ? 2 : 0), 210, name, 'k-muted', p === -1 ? 'start' : p === 1 ? 'end' : 'middle');
    kit.text(326, 226, 'letak butir', 'k-muted', 'middle');
    kit.text(326, 240, 'merah: berat butir', 'k-muted', 'middle');

    const need = leastLevel(m, hz);
    kit.text(12, 18, `${m.name}, bunyi ${formatNumber(v.level, 0)} dB`, 'k-strong');
    kit.text(388, 18, rest === null ? `perlu ${formatNumber(need, 1)} dB` : `${formatNumber(ratio, 1)} kali berat`, 'k-strong', 'end', rest === null ? COLORS.warn : COLORS.good);
    kit.text(12, 34, rest === null ? `gaya terbesar ${formatNumber(ratio, 2)} kali berat` : `diam ${rest < 1e-4 ? `${formatNumber(rest * 1e6, 0)} µm` : `${formatNumber(rest * 1e3, 2)} mm`} di bawah simpul`, 'k-text');
    kit.text(200, 272, rest === null ? 'Gaya bunyi terbesar pun kalah dari beratnya: butir jatuh' : 'Di sedikit bawah simpul, gaya bunyi sama dengan berat', 'k-strong', 'middle', rest === null ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Hijau: gaya bunyi. Merah: berat. Gerak diperlambat 100 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `F<sub>maks</sub> / V = 3 Φ k p² / (4 ρ v²), dibagi ρ<sub>butir</sub> g = <b>${formatNumber(ratio, 2)}</b>`,
      items: [
        { label: 'Berat butir', value: formatNumber(weight * 1e6, 2), unit: 'µN' },
        { label: 'Bunyi paling lemah yang cukup', value: formatNumber(need, 1), unit: 'dB' },
        { label: 'Faktor kontras Φ', value: formatNumber(contrast(m), 2), unit: '' },
      ],
      note: `Rumusnya untuk butir yang jauh lebih kecil daripada panjang gelombang. Jari-jari butir ini ${formatNumber((v.radius / (4 * quarter)) * 100, 0)}% dari panjang gelombang. Hambatan udara adalah nilai contoh, dan aliran udara yang ditimbulkan bunyi diabaikan.`,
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
