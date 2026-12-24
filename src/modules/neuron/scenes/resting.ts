// Menengah level: each ion pulls the membrane toward its own Nernst voltage; the resting voltage is the weighted mix (GHK).
import { CHLORIDE_PERMEABILITY, goldman, goldmanCurrent, nernst, NEURON, thermalVoltage } from '../../../core/physics/neuron';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, membrane, signed, stage } from './view';

interface Values {
  state: string;
  ko: number; // mM
  nao: number; // mM
  pna: number; // relative to potassium
  temperature: number; // °C
}

const PLAY = 6;
const TAU = 1; // example time constant of the membrane, one second on screen
const OPEN = 20; // sodium permeability at the top of a pulse, relative to potassium
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const LIMIT = 120; // mV
const [HALF, DEPTH, TALL] = [84, 52, 64]; // px
const [KX, NAX] = [-38, 38];

/** Fixed scattered places in a box, the same on every run. */
const places = (count: number, seed: number): Vec3[] =>
  Array.from({ length: count }, (_, i): Vec3 => {
    const part = (k: number) => (((i + 1) * k + seed * 0.37) % 1) * 2 - 1;
    return [part(0.7549) * (HALF - 8), part(0.5698), part(0.3247) * (DEPTH / 2 - 6)];
  });

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Membran sel saraf dengan saluran kalium dan natrium di antara cairan luar dan dalam, dan grafik tegangannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 0.9] });
  let v: Values = { state: 'rest', ko: 5, nao: 145, pna: 0.04, temperature: 37 };
  let played: number | null = null;
  let [phaseK, phaseNa] = [0.3, 0.3];

  const model = () => {
    const c = { ...NEURON, ko: v.ko, nao: v.nao };
    const p = v.state === 'peak' ? OPEN : v.pna;
    const T = v.temperature;
    const final = goldman(c, p, CHLORIDE_PERMEABILITY, T);
    const now = played === null ? final : final * (1 - Math.exp(-played / TAU));
    return { c, p, T, final, now, eK: nernst(c.ko, c.ki, 1, T), eNa: nernst(c.nao, c.nai, 1, T), eCl: nernst(c.clo, c.cli, -1, T), iK: goldmanCurrent(c.ko, c.ki, 1, 1, now, T), iNa: goldmanCurrent(c.nao, c.nai, 1, p, now, T) };
  };

  const draw = (): Readout => {
    const { c, p, T, final, now, eK, eNa, eCl, iK, iNa } = model();
    const time = played ?? 0;
    kit.clear();

    view.box([0, TALL / 2 + 10, 0], [2 * HALF, TALL, DEPTH], '#0ea5e9', { opacity: 0.13, bias: -200 });
    view.box([0, -TALL / 2 - 10, 0], [2 * HALF, TALL, DEPTH], '#f59e0b', { opacity: 0.13, bias: -200 });
    membrane(view, [[KX - 9, KX + 9], [NAX - 9, NAX + 9]], HALF, DEPTH, 0);
    for (const s of [-1, 1]) {
      const gapNa = Math.min(7, 2 + 1.1 * Math.log1p(20 * p)); // a wider pore for a larger permeability
      view.box([KX + s * 8, 0, 0], [6, 26, 18], '#2563eb', { bias: 10 });
      view.box([NAX + s * (3 + gapNa), 0, 0], [6, 26, 18], '#b91c1c', { bias: 10 });
    }
    const cloud = (mm: number, seed: number, side: 1 | -1, color: string) => {
      places(Math.max(1, Math.round(mm / 10)), seed).forEach(([x, y, z], i) => {
        const wobble = (k: number) => 2.5 * Math.sin(time * 1.7 + i * k + seed);
        view.ball([x + wobble(2.1), side * (TALL / 2 + 13) + y * (TALL / 2 - 9) + wobble(1.3), z], 3.3, color, { bias: side > 0 ? 0 : -5 });
      });
    };
    cloud(c.nao, 1, 1, COLORS.sodium);
    cloud(c.ko, 2, 1, COLORS.potassium);
    cloud(c.clo, 3, 1, COLORS.chloride);
    cloud(c.nai, 4, -1, COLORS.sodium);
    cloud(c.ki, 5, -1, COLORS.potassium);
    cloud(c.cli, 6, -1, COLORS.chloride);

    // ions on their way through the channels, and arrows for the net flow
    const cross = (x: number, phase: number, flow: number, color: string, name: string) => {
      if (Math.abs(flow) < 0.5) return;
      for (const shift of [0, 0.5]) view.ball([x, -30 + 60 * ((((phase + shift) % 1) + 1) % 1), 4], 4, color, { bias: 120 });
      const long = Math.min(40, 9 + 0.12 * Math.abs(flow));
      const s = Math.sign(flow);
      view.arrow([x + 21, -s * long * 0.5, 14], [x + 21, s * long * 0.5, 14], color, 4, { bias: 200 });
      view.label([x, TALL + 10, 0], 'k-text', name, { dy: -10, fill: color });
    };
    cross(KX, phaseK, iK, COLORS.potassium, 'saluran K⁺');
    cross(NAX, phaseNa, iNa, COLORS.sodium, 'saluran Na⁺');

    const charges = Math.round(Math.abs(now) / 10);
    for (let i = 0; i < charges; i += 1) {
      const x = -HALF + 8 + ((2 * HALF - 16) * (i + 0.5)) / charges;
      view.label([x, 11, DEPTH / 2], 'k-strong', now < 0 ? '+' : '−', { dy: 1, fill: now < 0 ? '#fecaca' : '#bfdbfe' });
      view.label([x, -11, DEPTH / 2], 'k-strong', now < 0 ? '−' : '+', { dy: 9, fill: now < 0 ? '#bfdbfe' : '#fecaca' });
    }
    view.label([-HALF, TALL + 10, DEPTH / 2], 'k-text', 'luar', { dx: 4, dy: 12, anchor: 'start' });
    view.label([-HALF, -TALL - 10, DEPTH / 2], 'k-text', 'dalam', { dx: 5, dy: -5, anchor: 'start' });
    view.paint(kit.layer);

    const X = (t: number) => GRAPH.x + (t / PLAY) * GRAPH.width;
    const Y = (mv: number) => GRAPH.y + ((LIMIT - mv) / (2 * LIMIT)) * GRAPH.height;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'tegangan (mV)', 'k-muted');
    for (const mv of [100, 0, -100]) kit.text(GRAPH.x - 5, Y(mv) + 3.5, signed(mv, 0), 'k-muted', 'end');
    kit.text(330, 212, 'waktu', 'k-muted', 'middle');
    kit.line(X(0), Y(0), X(PLAY), Y(0), '#334155', 1);
    const mark = (mv: number, color: string, name: string, x: number, dy: number, anchor: 'start' | 'end') => {
      kit.line(X(0), Y(mv), X(PLAY), Y(mv), color, 1.2, '4 3');
      kit.text(x, Y(mv) + dy, name, 'k-muted', anchor, color);
    };
    mark(eNa, COLORS.sodium, 'Na⁺', 384, -4, 'end');
    mark(eCl, COLORS.chloride, 'Cl⁻', 384, eK > eCl ? 11 : -4, 'end');
    mark(eK, COLORS.potassium, 'K⁺', 384, eK > eCl ? -4 : 11, 'end');
    const until = played ?? PLAY;
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => (until * i) / 60).map((t) => `${X(t).toFixed(1)} ${Y(final * (1 - Math.exp(-t / TAU))).toFixed(1)}`).join(' L ')}`, '#ffffff', 2);
    kit.circle(X(until), Y(now), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: E tiap ion', 'k-muted', 'middle');

    const peak = v.state === 'peak';
    kit.text(12, 18, `Tegangan ${signed(now, 1)} mV`, 'k-strong');
    kit.text(388, 18, `E: K⁺ ${signed(eK, 1)}, Na⁺ ${signed(eNa, 1)} mV`, 'k-strong', 'end', '#e2e8f0');
    kit.text(12, 34, `Na⁺ ${formatNumber(p, 2)} kali semudah K⁺`, 'k-text');
    const settled = Math.abs(now - final) < 1;
    kit.text(200, 272, !settled ? 'Muatan yang menyeberang mengubah tegangan membran' : peak ? 'Na⁺ paling mudah lewat, jadi bagian dalam positif' : final > -30 ? 'Na⁺ ikut mudah lewat, tegangannya mendekati nol' : 'Arus ke luar dan ke dalam sudah seimbang', 'k-strong', 'middle', peak || final > -30 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Satu butir kira-kira 10 mM. Merah Na⁺, biru K⁺, hijau Cl⁻.', 'k-muted', 'middle');
    return {
      formulaHtml: `V = ${formatNumber(thermalVoltage(T), 1)} mV × ln[(${formatNumber(c.ko, 0)} + ${formatNumber(p, 2)} × ${formatNumber(c.nao, 0)} + 0,45 × 10) / (140 + ${formatNumber(p, 2)} × 10 + 0,45 × 110)] = <b>${signed(final, 1)} mV</b>`,
      items: [
        { label: 'E kalium', value: signed(eK, 1), unit: 'mV' },
        { label: 'E natrium', value: signed(eNa, 1), unit: 'mV' },
        { label: 'E klorida', value: signed(eCl, 1), unit: 'mV' },
      ],
      note: 'Konsentrasi di dalam sel tetap: K⁺ 140, Na⁺ 10, Cl⁻ 10 mM; Cl⁻ di luar 110 mM. Ion lain, termasuk protein bermuatan negatif, tidak digambar. Perubahan dari nol disederhanakan menjadi kurva eksponensial.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      [phaseK, phaseNa] = [0.3, 0.3];
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) {
        played = 0;
        [phaseK, phaseNa] = [0.3, 0.3];
      }
      const { iK, iNa } = model();
      const pace = (flow: number) => Math.sign(flow) * Math.min(1.2, 0.09 * Math.sqrt(Math.abs(flow)));
      phaseK += pace(iK) * dt;
      phaseNa += pace(iNa) * dt;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      [phaseK, phaseNa] = [0.3, 0.3];
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
