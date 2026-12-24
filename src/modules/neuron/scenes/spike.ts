// Lanjut level: the Hodgkin-Huxley equations of the squid giant axon, with the gates of both channels.
import { currents, HH, PULSE, run, SAMPLE, START, stimulusAt, WINDOW, type State } from '../../../core/physics/neuron';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { clamp, COLORS, membrane, signed, stage } from './view';

interface Values {
  kind: string;
  amplitude: number; // µA/cm²
  gap: number; // ms
}

const PLAY = 10; // s for the whole window
const STILL = 8; // ms, moment shown before Mulai
const [LEFT, WIDE] = [276, 108];
const VOLT = { y: 60, height: 74 };
const GATE = { y: 164, height: 46 };
const [NAX, KX] = [-46, 46];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Saluran natrium dan kalium di membran dengan gerbangnya, dan grafik tegangan serta gerbang terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 0.9] });
  let v: Values = { kind: 'one', amplitude: 10, gap: 12 };
  let result = run(v);
  let moved: { na: number; k: number }[] = [];
  let played: number | null = null;

  /** Charge moved up to each sample; it sets how far the drawn ions have come. */
  const integrate = () => {
    let sum = { na: 0, k: 0 };
    moved = result.states.map((s) => {
      const i = currents(s);
      sum = { na: sum.na + i.na * SAMPLE, k: sum.k + i.k * SAMPLE };
      return sum;
    });
  };
  integrate();

  const draw = (): Readout => {
    const t = played === null ? STILL : (played / PLAY) * WINDOW;
    const at = Math.min(result.states.length - 1, Math.round(t / SAMPLE));
    const state: State = result.states[at];
    const [u, m, h, n] = state;
    const flow = currents(state);
    const stimulus = stimulusAt(v, t);

    kit.clear();
    view.box([0, 42, 0], [184, 64, 50], '#0ea5e9', { opacity: 0.1, bias: -200 });
    view.box([0, -42, 0], [184, 64, 50], '#f59e0b', { opacity: 0.1, bias: -200 });
    membrane(view, [[NAX - 20, NAX + 20], [KX - 20, KX + 20]], 92, 50, 0);
    const channel = (x: number, color: string, gate: string, count: number, open: number) => {
      for (const s of [-1, 1]) view.box([x + s * 16, 0, 0], [9, 34, 26], color, { bias: 10 });
      // each gate is a slat that slides back into the wall as the gate opens
      for (let k = 0; k < count; k += 1) {
        const side = k % 2 === 0 ? -1 : 1;
        const long = 21 * (1 - open) + 1;
        view.box([x + side * (11.5 - long / 2), 12 - (24 * k) / (count - 1), 0], [long, 4, 16], gate, { bias: 40 });
      }
    };
    channel(NAX, '#7f1d1d', COLORS.m, 3, m);
    channel(KX, '#1e3a8a', COLORS.n, 4, n);
    // the h gate: a plug on a string that closes the sodium channel from the inside
    const plug = -26 - 26 * clamp(h / 0.6);
    const aside = 15 * clamp(h / 0.6);
    view.line([[NAX + 16, -17, 0], [NAX + 22, (plug - 17) / 2, 0], [NAX + aside, plug, 0]], COLORS.h, 1.6, { bias: 60 });
    view.ball([NAX + aside, plug, 0], 8, COLORS.h, { bias: 70 });

    const stream = (x: number, charge: number, current: number, color: string) => {
      const show = clamp((Math.abs(current) - 4) / 20);
      if (show === 0) return;
      for (const shift of [0, 1 / 3, 2 / 3]) {
        const y = -62 + 124 * ((((charge / 260 + shift) % 1) + 1) % 1);
        view.ball([x, y, 9], 4, color, { opacity: show, bias: 130 });
      }
    };
    stream(NAX, moved[at].na, flow.na, COLORS.sodium);
    stream(KX, moved[at].k, flow.k, COLORS.potassium);
    view.label([NAX, 74, 0], 'k-text', 'saluran Na⁺', { dy: -8, fill: COLORS.m });
    view.label([KX, 74, 0], 'k-text', 'saluran K⁺', { dy: -8, fill: COLORS.n });
    view.label([-92, -74, 25], 'k-text', 'dalam', { dx: 5, dy: -5, anchor: 'start' });
    view.label([-92, 74, 25], 'k-text', 'luar', { dx: 4, dy: 14, anchor: 'start' });
    view.paint(kit.layer);

    const X = (ms: number) => LEFT + (ms / WINDOW) * WIDE;
    const Y = (mv: number) => VOLT.y + ((50 - mv) / 140) * VOLT.height;
    const G = (value: number) => GATE.y + (1 - value) * GATE.height;
    for (const box of [VOLT, GATE]) kit.path(`M ${LEFT} ${box.y} V ${box.y + box.height} H ${LEFT + WIDE}`, 'var(--c-stage-muted)', 1);
    kit.text(256, 50, 'tegangan (mV)', 'k-muted');
    for (const mv of [40, 0, -65]) kit.text(LEFT - 5, Y(mv) + 3.5, signed(mv, 0), 'k-muted', 'end');
    kit.text(256, 156, 'gerbang', 'k-muted');
    [['m', COLORS.m], ['h', COLORS.h], ['n', COLORS.n]].forEach(([name, color], i) => kit.text(322 + 22 * i, 156, name, 'k-strong', 'middle', color));
    for (const g of [0, 1]) kit.text(LEFT - 5, G(g) + 3.5, String(g), 'k-muted', 'end');
    for (const ms of [0, 25, 50]) kit.text(X(ms), GATE.y + GATE.height + 14, String(ms), 'k-muted', 'middle');
    kit.text(330, 238, 'waktu (ms)', 'k-muted', 'middle');
    const last = played === null ? result.states.length - 1 : at;
    const curve = (place: (s: State) => number, color: string, width: number) => {
      const points: string[] = [];
      for (let i = 0; i <= last; i += 1) if (i % 2 === 0 || i === last) points.push(`${X(i * SAMPLE).toFixed(1)} ${place(result.states[i]).toFixed(1)}`);
      kit.path(`M ${points.join(' L ')}`, color, width);
    };
    curve((s) => G(s[1]), COLORS.m, 1.4);
    curve((s) => G(s[2]), COLORS.h, 1.4);
    curve((s) => G(s[3]), COLORS.n, 1.4);
    curve((s) => Y(s[0]), COLORS.good, 1.8);
    const bar = (from: number, to: number) => kit.line(X(from), 139, X(to), 139, '#fde047', 4);
    if (v.kind === 'steady') bar(START, WINDOW);
    else {
      bar(START, START + PULSE);
      if (v.kind === 'two') bar(START + v.gap, START + v.gap + PULSE);
    }
    kit.circle(X(t), Y(u), 4, '#ffffff', '#0f172a');

    const count = result.spikes.length;
    const top = Math.max(...result.states.map((s) => s[0]));
    // slope in mV/ms, so that a steady stimulus is not called "rising" between two pulses
    const next = Math.min(result.states.length - 1, at + 1);
    const slope = (result.states[next][0] - result.states[next - 1][0]) / SAMPLE;
    const phase = stimulus > 0 && u < -30 && Math.abs(slope) < 0.05 ? 'Rangsang dan arus ion seimbang, tegangannya menetap'
      : stimulus > 0 && u < -30 && slope > 0 ? 'Rangsang mengisi membran, tegangannya naik'
      : stimulus > 0 && u < -30 ? 'K⁺ mengalir keluar: tegangan turun lagi'
      : u > -30 && Math.abs(flow.na) > Math.abs(flow.k) ? 'Na⁺ menyerbu masuk: tegangan melonjak'
      : u > -60 && Math.abs(flow.na) > Math.abs(flow.k) ? 'Na⁺ mulai masuk dan mendorong tegangan naik'
      : u > -60 && n > 0.5 ? 'K⁺ mengalir keluar: tegangan turun lagi'
      : u < -67 ? 'Turun melewati −65 mV, sulit dirangsang lagi'
      : count === 0 ? 'Belum mencapai ambang: tidak ada denyut'
      : 'Membran tenang di dekat −65 mV';
    kit.text(12, 18, `Tegangan ${signed(u, 1)} mV`, 'k-strong');
    kit.text(388, 18, count === 0 ? 'tanpa denyut' : `${count} denyut dalam 50 ms`, 'k-strong', 'end', count === 0 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `waktu ${formatNumber(t, 1)} ms, rangsang ${formatNumber(stimulus, 0)} µA/cm²`, 'k-text');
    kit.text(200, 272, phase, 'k-strong', 'middle', u < -67 || count === 0 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: rangsang. Gerak diperlambat 200 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `I<sub>Na</sub> = ${HH.gNa} m³h (V − ${HH.eNa}) = <b>${signed(flow.na, 0)} µA/cm²</b>, I<sub>K</sub> = ${HH.gK} n⁴ (V + ${-HH.eK}) = <b>${signed(flow.k, 0)} µA/cm²</b>`,
      items: [
        { label: 'Tegangan tertinggi', value: signed(top, 1), unit: 'mV' },
        { label: 'Waktu denyut', value: count === 0 ? 'tidak ada' : result.spikes.map((s) => formatNumber(s, 1)).join('; '), unit: count === 0 ? undefined : 'ms' },
        { label: 'Gerbang m, h, n', value: [m, h, n].map((g) => formatNumber(g, 2)).join('; ') },
      ],
      note: 'Persamaan Hodgkin–Huxley untuk akson raksasa cumi-cumi pada 6,3 °C. Saraf manusia lebih hangat dan denyutnya lebih singkat. Satu potong membran dihitung sekaligus, tanpa perambatan. Gambar gerbang hanya lambang.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      result = run(v);
      integrate();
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
