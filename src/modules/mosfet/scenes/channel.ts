// Menengah level: the charge along a long channel with pinch-off and the I-V curves, and the race of two channel lengths.
import { along, chargeAt, LONG, oxideCapacitance, squareLaw, transitTime } from '../../../core/physics/mosfet';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, BLOCK, clamp, COLORS, curve, cut, GRAPH, hash, niceMax, part, race, runner, span, stage, transistor } from './view';

interface Values { topic: 'curve' | 'speed'; gate: number; drain: number; length: number }

const SWEEP = 5; // s on screen to raise the drain voltage to the chosen value
const TRIP = 4; // s on screen for one trip through the longer channel
const micro = (x: number) => formatNumber(x * 1e6, 0);
const REGION = { off: 'mati', linear: 'daerah linear', saturation: 'jenuh' } as const;

/** Time with a readable unit. */
const time = (s: number) => (s < 1e-9 ? `${formatNumber(s * 1e12, 0)} ps` : `${formatNumber(s * 1e9, 2)} ns`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 172, scale: 1, yaw: 0.25, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Saluran elektron di dalam MOSFET dan grafik arus atau waktu tempuhnya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.12, 0.5] });

  const curves = (v: Values, t: number): Readout => {
    const length = v.length * 1e-6;
    const drain = v.drain * clamp(t / SWEEP);
    const s = squareLaw(v.gate, drain, length);
    transistor(view);
    const { channel } = BLOCK;
    // depth of the drawn channel follows the charge at each place; it closes at the drain when the drain voltage reaches V_GS - V_T
    const depth = (x: number) => 18 * chargeAt(x, s.over, s.over - s.used) / 1.5;
    if (s.region !== 'off') {
      const xs = span(0, 1, 24);
      for (let i = 0; i < 24; i += 1) {
        const [a, b] = [xs[i], xs[i + 1]];
        const px = (x: number) => -channel + 2 * channel * x;
        view.face([cut(px(a), 0), cut(px(b), 0), cut(px(b), -depth(b)), cut(px(a), -depth(a))], COLORS.channel, { opacity: 0.6, bias: 40 });
      }
      const count = Math.round(6 + 12 * (s.over / 1.5));
      const flow = t * 0.22 * Math.min(1.5, s.used);
      for (let i = 0; i < count; i += 1) {
        const x = along(part(i / count + flow), s.over, s.over - s.used);
        view.ball(cut(-channel + 2 * channel * x, -Math.max(1, depth(x) * (0.15 + 0.7 * hash(i)))), 2.5, COLORS.electron, { bias: 120 });
      }
      if (s.region === 'saturation') view.label(cut(channel, 0), 'k-text', 'jepit', { dx: -4, dy: 20, fill: COLORS.mark });
    }
    for (let i = 0; i < 10; i += 1) view.ball(cut(-88 + 176 * hash(i + 5), -31 - 12 * hash(i + 40)), 2.5, COLORS.hole, { bias: 90 });
    for (const side of [-1, 1]) view.line([[side * 68, 6, 0], [side * 68, 44, 0]], '#64748b', 2.2, { bias: 10 });
    view.line([[0, 17, 0], [0, 44, 0]], COLORS.mark, 2.2, { bias: 60 });
    view.label([-68, 44, 0], 'k-text', 'source 0 V', { dy: -6 });
    view.label([0, 44, 0], 'k-strong', `${formatNumber(v.gate, 1)} V`, { dy: -20 });
    view.label([0, 44, 0], 'k-text', 'gerbang', { dy: -6 });
    view.label([68, 44, 0], 'k-text', `drain ${formatNumber(drain, 1)} V`, { dy: -6 });
    if (s.region !== 'off') view.arrow([-30, -30, BLOCK.deep + 3], [8, -30, BLOCK.deep + 3], COLORS.electron, 3.5, { bias: 200 });
    if (s.region !== 'off') view.label([12, -30, BLOCK.deep + 3], 'k-text', 'elektron', { dy: 4, anchor: 'start' });
    view.paint(kit.layer);

    const max = niceMax(squareLaw(2, 2, length).current * 1e6);
    const { X, Y } = axes(kit, GRAPH, 2, max, 'tegangan drain (V)', 'arus drain (µA)');
    const plot = (gate: number, color: string, width: number) => kit.path(curve(span(0, 2, 60).map((d) => [X(d), Y(squareLaw(gate, d, length).current * 1e6)])), color, width);
    for (const gate of [1, 1.5, 2]) plot(gate, '#475569', 1.2);
    kit.path(curve(span(0, 1.5, 30).map((o) => [X(o), Y(squareLaw(o + LONG.threshold, 2, length).current * 1e6)])), COLORS.mark, 1.2);
    plot(v.gate, COLORS.electron, 2.4);
    kit.circle(X(drain), Y(s.current * 1e6), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'abu: gerbang 1; 1,5; 2 V', 'k-muted', 'middle');
    kit.text(332, 254, 'kuning: mulai jenuh', 'k-muted', 'middle', COLORS.mark);
    const amps = micro(s.current);
    const over = formatNumber(s.over, 1);
    kit.text(12, 18, `Arus ${amps} µA`, 'k-strong');
    kit.text(388, 18, REGION[s.region], 'k-strong', 'end', s.region === 'off' ? COLORS.bad : s.region === 'linear' ? COLORS.good : COLORS.mark);
    kit.text(12, 34, `V_{GS} − V_{T} = ${formatNumber(v.gate - LONG.threshold, 1).replace('-', '−')} V, L = ${formatNumber(v.length, 1)} µm`, 'k-text');
    kit.text(200, 272, s.region === 'off' ? 'Gerbang tidak melewati ambang 0,5 V: tidak ada saluran' : s.region === 'linear' ? 'Linear: arus masih naik bersama tegangan drain' : 'Saluran terjepit di drain: arus tidak bertambah lagi', 'k-strong', 'middle', s.region === 'off' ? COLORS.bad : s.region === 'linear' ? COLORS.good : COLORS.mark);
    kit.text(200, 288, 'Tebal saluran mewakili muatan, dan dilebihkan. Arus berlawanan arah elektron.', 'k-muted', 'middle');
    const kp = LONG.mobility * oxideCapacitance(LONG.oxide) * (LONG.width / length) * 1e6;
    return {
      formulaHtml: s.region === 'off' ? 'V<sub>GS</sub> ≤ V<sub>T</sub> → <b>I = 0</b>' : s.region === 'linear' ? `I = μ C<sub>ox</sub> (W/L) [(V<sub>GS</sub> − V<sub>T</sub>) V<sub>DS</sub> − ½ V<sub>DS</sub>²] = <b>${amps} µA</b>` : `I = ½ μ C<sub>ox</sub> (W/L) (V<sub>GS</sub> − V<sub>T</sub>)² = ½ × ${formatNumber(kp, 0)} × ${over}² = <b>${amps} µA</b>`,
      items: [
        { label: 'Muatan saluran di ujung source', value: formatNumber(s.atSource * 1000, 1), unit: 'mC/m²' },
        { label: 'Muatan saluran di ujung drain', value: formatNumber(s.atDrain * 1000, 1), unit: 'mC/m²' },
        { label: 'μ C_ox W/L', value: formatNumber(kp, 0), unit: 'µA/V²' },
      ],
      note: 'Contoh: V_T = 0,5 V, μ = 400 cm²/(V·s), oksida 4 nm, W = 10 µm. Model saluran panjang: arus jenuh benar-benar datar.',
    };
  };

  const speed = (v: Values, t: number): Readout => {
    const length = v.length * 1e-6;
    const s = squareLaw(v.gate, v.drain, length);
    const open = s.region !== 'off';
    const drive = open ? s.used : 1;
    const slow = transitTime(length, drive);
    const fast = transitTime(length / 2, drive);
    const size = (um: number) => `L = ${formatNumber(um, 2)} µm`;
    race(view, t / TRIP, (4 * t) / TRIP, [size(v.length), size(v.length / 2)], open);
    view.paint(kit.layer);
    const inNano = transitTime(10e-6, drive) >= 1e-8;
    const unit = inNano ? 1e9 : 1e12;
    const max = niceMax(transitTime(10e-6, drive) * unit);
    const { X, Y } = axes(kit, GRAPH, 10, max, 'panjang saluran (µm)', `waktu tempuh (${inNano ? 'ns' : 'ps'})`);
    if (open) {
      kit.path(curve(span(0, 10, 60).map((um) => [X(um), Y(transitTime(um * 1e-6, drive) * unit)])), COLORS.electron, 2.2);
      kit.circle(X(v.length), Y(slow * unit), 4, '#ffffff', '#0f172a');
      kit.circle(X(v.length / 2), Y(fast * unit), 4, COLORS.good, '#0f172a');
    }
    kit.text(332, 240, 'hijau: L separuhnya', 'k-muted', 'middle', COLORS.good);
    kit.text(12, 18, open ? `Tempuh ${time(slow)}` : 'Saluran tertutup', 'k-strong');
    kit.text(388, 18, open ? `separuhnya: ${time(fast)}` : 'mati', 'k-strong', 'end', open ? COLORS.good : COLORS.bad);
    kit.text(12, 34, `V_{GS} ${formatNumber(v.gate, 1)} V, V_{DS} ${formatNumber(v.drain, 1)} V`, 'k-text');
    kit.text(200, 272, open ? 'Separuh panjang, empat kali lebih cepat' : 'Gerbang tidak melewati ambang 0,5 V: elektron tidak lewat', 'k-strong', 'middle', open ? COLORS.good : COLORS.bad);
    kit.text(200, 288, open ? `Diperlambat ${formatNumber(Number((TRIP / slow / 1e9).toPrecision(2)), 2)} miliar kali. Laju digambar rata.` : 'Naikkan tegangan gerbang untuk membuka saluran.', 'k-muted', 'middle');
    return {
      formulaHtml: open ? `t ≈ L² / (μ V) = (${formatNumber(v.length, 1)} µm)² / (400 cm²/(V·s) × ${formatNumber(drive, 1)} V) = <b>${time(slow)}</b>` : 'V<sub>GS</sub> ≤ V<sub>T</sub> → <b>tidak ada saluran</b>',
      items: [
        { label: 'V yang dipakai: terkecil dari V_DS dan V_GS − V_T', value: formatNumber(open ? s.used : 0, 1), unit: 'V' },
        { label: 'Arus transistor', value: micro(s.current), unit: 'µA' },
        { label: 'Arus bila L separuhnya', value: micro(squareLaw(v.gate, v.drain, length / 2).current), unit: 'µA' },
      ],
      note: 'Perkiraan saluran panjang. Hitungan rinci paling banyak 4/3 kali lebih lama. Pada saluran sangat pendek laju elektron terbatas (tingkat Lanjut).',
    };
  };

  const run = runner<Values>({ topic: 'curve', gate: 1.5, drain: 1.5, length: 4 }, (v) => (v.topic === 'speed' ? 1.5 : SWEEP + 0.4), (v, t) => {
    kit.clear();
    return v.topic === 'speed' ? speed(v, t) : curves(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
