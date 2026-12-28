// Dasar level: the gate voltage opens a channel and lights a lamp; the gate itself only takes a short pulse of charge.
import { gateCharge, lampCurrent, SWITCH } from '../../../core/physics/mosfet';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, BLOCK, clamp, COLORS, curve, cut, GRAPH, hash, niceMax, part, runner, span, stage, transistor } from './view';

interface Values { topic: 'switch' | 'gate'; gate: number; battery: number; size: number }

const RAMP = 3; // s on screen to bring the gate to the chosen voltage
const PACE = 2; // µs per second on screen
const HALF = 10; // µs with the gate driven, then the same time at 0 V
const VT = SWITCH.threshold;
const signed = (x: number) => formatNumber(x, 1).replace('-', '−');

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 194, scale: 1, yaw: 0.28, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Transistor MOSFET yang dibelah, lampu, baterai, dan grafik arusnya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.12, 0.4] });

  /** The whole circuit: `gate` V now on the gate, `current` A through the lamp, `flow` moves the electrons. */
  const circuit = (gate: number, current: number, battery: number, flow: number) => {
    transistor(view);
    const over = gate - VT;
    const { channel, high } = BLOCK;
    const [left, right, top] = [-(channel + 26), channel + 26, 92];
    view.line([[left, 6, 0], [left, top, 0], [-34, top, 0]], '#64748b', 2.2);
    view.line([[right, 6, 0], [right, top, 0], [-6, top, 0]], '#64748b', 2.2);
    view.box([-20, top, 0], [28, 15, 15], '#475569', { bias: 10 });
    view.box([-3, top, 0], [6, 8, 8], COLORS.plus, { bias: 12 });
    view.label([-20, top, 0], 'k-text', `${battery} V`, { dy: -16 });
    view.label([2, top, 0], 'k-text', '+', { dy: 17 });
    const power = current ** 2 * SWITCH.lamp;
    const glow = clamp(Math.sqrt(power / 3));
    if (glow > 0) view.ball([right, 56, 0], 12 + 13 * glow, '#fde047', { opacity: Number((0.12 + 0.3 * glow).toFixed(2)), bias: 20 });
    view.ball([right, 56, 0], 10, glow > 0 ? '#fde047' : '#475569', { bias: 30, opacity: glow > 0 ? Number((0.45 + 0.55 * glow).toFixed(2)) : 1 });
    view.label([right, 56, 0], 'k-text', 'lampu', { dx: -14, dy: 4, anchor: 'end' });
    view.line([[0, 17, 0], [0, 32, 0]], COLORS.mark, 2.2, { bias: 60 });
    view.label([0, 32, 0], 'k-strong', `gerbang ${formatNumber(gate, 1)} V`, { dy: -6 });
    // positive charge on the gate, holes pushed down, electrons of the channel
    const plus = Math.round(gate * 2);
    for (let i = 0; i < plus; i += 1) view.label([-channel + ((i + 0.5) * 2 * channel) / plus, 11, BLOCK.deep], 'k-text', '+', { dy: 4, fill: '#7f1d1d' });
    const push = 13 * clamp(gate / VT);
    for (let i = 0; i < 15; i += 1) {
      const x = -36 + 72 * hash(i + 3);
      const free = 5 + (high - 11) * hash(i + 60);
      view.ball(cut(x, -Math.max(free, 5 + push + 5 * hash(i + 9))), 2.6, COLORS.hole, { bias: 90 });
    }
    for (const side of [-1, 1]) for (let i = 0; i < 12; i += 1) view.ball(cut(side * (channel + 5 + 42 * hash(i + side * 20 + 60)), -4 - 15 * hash(i + 110)), 2.4, COLORS.electron, { bias: 90 });
    if (over > 1e-9) {
      const thick = 2 + 2.2 * Math.min(over, 3);
      view.face([cut(-channel, 0), cut(channel, 0), cut(channel, -thick), cut(-channel, -thick)], COLORS.channel, { opacity: 0.55, bias: 40 });
      const count = Math.round(5 + 5 * Math.min(over, 3));
      for (let i = 0; i < count; i += 1) view.ball(cut(-channel + 2 * channel * part(i / count + flow), -thick / 2 - 0.5), 2.4, COLORS.electron, { bias: 120 });
      // the same electrons run on through the wire: drain, lamp, plus pole, and back to the source
      const path: Vec3[] = [[right, 8, 0], [right, top, 0], [2, top, 0]];
      const back: Vec3[] = [[-36, top, 0], [left, top, 0], [left, 8, 0]];
      for (const leg of [path, back]) for (let i = 0; i < 6; i += 1) {
        const s = part(i / 6 + flow) * 2;
        const [from, to, f] = s < 1 ? [leg[0], leg[1], s] : [leg[1], leg[2], s - 1];
        view.ball([from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f, 2], 2.4, COLORS.electron, { bias: 40 });
      }
    }
    view.label(cut(-(channel + 26), -BLOCK.well), 'k-text', 'source', { dy: 12 });
    view.label(cut(channel + 26, -BLOCK.well), 'k-text', 'drain', { dy: 12 });
  };

  const lampGraph = (v: Values, gate: number, current: number) => {
    const max = niceMax(Math.max(v.battery / SWITCH.lamp, 0.25));
    const { X, Y } = axes(kit, GRAPH, 5, max, 'tegangan gerbang (V)', 'arus lampu (A)');
    kit.path(curve(span(0, 5, 100).map((g) => [X(g), Y(lampCurrent(g, v.battery))])), COLORS.electron, 2.2);
    kit.line(X(VT), Y(0), X(VT), Y(max), COLORS.mark, 1.2, '4 3');
    kit.circle(X(gate), Y(current), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'kuning: ambang 2 V', 'k-muted', 'middle', COLORS.mark);
  };

  const tap = (v: Values, t: number): Readout => {
    const gate = v.gate * clamp(t / RAMP);
    const current = lampCurrent(gate, v.battery);
    circuit(gate, current, v.battery, t * 0.35);
    view.paint(kit.layer);
    lampGraph(v, gate, current);
    const open = gate - VT > 1e-9;
    const rising = t < RAMP && v.gate > 0;
    const share = (current * SWITCH.lamp) / v.battery;
    const amps = formatNumber(current, 2);
    kit.text(12, 18, open ? 'Saklar tersambung' : 'Saklar terputus', 'k-strong', 'start', open ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `lampu ${amps} A`, 'k-strong', 'end');
    kit.text(12, 34, open ? 'elektron: source ke drain. Arus: arah sebaliknya' : 'tidak ada jalan dari source ke drain', 'k-text');
    kit.text(200, 272, !open ? (rising && v.gate > VT ? 'Tegangan gerbang naik, tetapi belum melewati ambang' : 'Belum melewati ambang 2 V: tidak ada saluran, lampu padam') : share > 0.8 ? 'Saluran terbuka lebar: lampu menyala penuh' : 'Saluran masih tipis: arus terbatas, lampu redup', 'k-strong', 'middle', !open ? COLORS.warn : share > 0.8 ? COLORS.good : COLORS.mark);
    kit.text(200, 288, 'Biru muda: elektron. Jingga: lubang. Ukuran dan laju tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `Tegangan gerbang ${formatNumber(gate, 1)} V ${open ? '&gt;' : '≤'} ambang 2 V → <b>${open ? 'saluran terbuka' : 'saluran tertutup'}</b>`,
      items: [
        { label: 'Arus lampu', value: amps, unit: 'A' },
        { label: 'Tegangan pada lampu', value: formatNumber(current * SWITCH.lamp, 1), unit: 'V' },
        { label: 'Arus tetap ke gerbang', value: 'hampir 0' },
      ],
      note: 'Contoh: ambang 2 V, lampu 12 Ω yang hambatannya dianggap tetap. Bocoran kecil di bawah ambang dibahas di tingkat Lanjut.',
    };
  };

  const gateScene = (v: Values, t: number): Readout => {
    const c = v.size * 1e-9;
    const now = (t * PACE) % (2 * HALF);
    const { voltage, current } = gateCharge(now * 1e-6, v.gate, c, HALF * 1e-6);
    const lamp = lampCurrent(voltage, v.battery);
    circuit(voltage, lamp, v.battery, t * 0.35);
    const mA = current * 1000;
    if (Math.abs(mA) > 0.05) {
      const long = 7 + 7 * Math.min(1, Math.abs(mA) / 3);
      const [a, b]: Vec3[] = [[12, 31, 0], [12, 31 - long, 0]];
      view.arrow(mA > 0 ? a : b, mA > 0 ? b : a, COLORS.mark, 4, { bias: 200 });
    }
    view.paint(kit.layer);
    const peak = v.gate / SWITCH.lead * 1000;
    const max = niceMax(Math.max(peak, 1));
    // current axis runs both ways: charge flows in, later out again
    const { x, y, width, height } = GRAPH;
    const X = (us: number) => x + (us / (2 * HALF)) * width;
    const Y = (m: number) => y + height * (0.5 - m / (2 * max));
    kit.path(`M ${x} ${y} V ${y + height} M ${x} ${Y(0)} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'arus gerbang (mA)', 'k-muted');
    for (const m of [max, 0, -max]) kit.text(x - 5, Y(m) + 3.5, signed(m), 'k-muted', 'end');
    for (const us of [10, 20]) kit.text(X(us), y + height + 14, String(us), 'k-muted', 'middle');
    kit.text(x + width / 2, y + height + 28, 'waktu (µs)', 'k-muted', 'middle');
    if (v.gate > 0) kit.path(curve([...span(0, HALF, 60), ...span(HALF + 0.001, 2 * HALF, 60)].map((us) => [X(us), Y(gateCharge(us * 1e-6, v.gate, c, HALF * 1e-6).current * 1000)])), COLORS.mark, 2);
    kit.circle(X(now), Y(mA), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, `muatan ${formatNumber(v.gate * v.size, 1)} nC`, 'k-muted', 'middle');
    const on = now <= HALF;
    const open = voltage - VT > 1e-9;
    const moving = Math.abs(mA) >= 0.05;
    kit.text(12, 18, `${on ? 'Kendali nyala' : 'Kendali mati'}, ${formatNumber(now, 1)} µs`, 'k-strong');
    kit.text(388, 18, `gerbang ${signed(mA)} mA`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `lampu ${formatNumber(lamp, 2)} A`, 'k-text');
    kit.text(200, 272, v.gate === 0 ? 'Gerbang 0 V: tidak ada muatan yang masuk' : moving ? (on ? 'Muatan masuk sebentar dan mengisi gerbang' : 'Muatan gerbang mengalir keluar') : on ? (open ? 'Gerbang penuh: arusnya habis, lampu tetap menyala' : 'Gerbang penuh, tetapi belum melewati ambang') : 'Gerbang kosong: saluran tertutup, lampu padam', 'k-strong', 'middle', moving ? COLORS.mark : on && open ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Diperlambat 500.000 kali. Panah kuning: arus ke gerbang.', 'k-muted', 'middle');
    return {
      formulaHtml: `Q = C V = ${formatNumber(v.size, 1)} nF × ${formatNumber(v.gate, 1)} V = <b>${formatNumber(v.gate * v.size, 1)} nC</b>`,
      items: [
        { label: 'Tegangan gerbang sekarang', value: formatNumber(voltage, 1), unit: 'V' },
        { label: 'Arus gerbang', value: signed(mA), unit: 'mA' },
        { label: 'Arus lampu', value: formatNumber(lamp, 2), unit: 'A' },
      ],
      note: 'Contoh dengan hambatan 1 kΩ di kabel gerbang. Kapasitansi gerbang dianggap tetap; pada MOSFET sungguhan nilainya berubah saat menyala.',
    };
  };

  const run = runner<Values>({ topic: 'switch', gate: 4, battery: 6, size: 1 }, (v) => (v.topic === 'switch' ? RAMP + 0.6 : 0.4), (v, t) => {
    kit.clear();
    return v.topic === 'gate' ? gateScene(v, t) : tap(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
