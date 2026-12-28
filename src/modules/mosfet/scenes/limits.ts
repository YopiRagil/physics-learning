// Lanjut level: thermal leakage over the barrier, tunnelling through the gate insulator, the drain's reach into short channels, and
// the top speed of electrons.
import { BARRIER, BODY, decay, drainReach, filmThickness, GATES, INTERLAYER, leakCurrent, naturalLength, SAFE, SHORT, shortTransit, swing, THRESHOLD_CURRENT, tunnelOrders, type Shape } from '../../../core/physics/mosfet';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, niceMax, part, race, runner, span, stage } from './view';

interface Values { topic: 'swing' | 'oxide' | 'shape' | 'speed'; temp: number; vt: number; ratio: number; eot: number; shape: Shape; length: number }

const SWEEP = 6; // s on screen to raise the gate from 0 to the threshold
const TRIP = 3; // s on screen for one trip through the longer channel
const SHAPES: Record<Shape, string> = { flat: 'satu sisi', fin: 'FinFET, tiga sisi', around: 'melingkari saluran' };

/** Current with a readable unit. */
function amps(a: number): string {
  const [unit, name] = a >= 1e-9 ? [1e-9, 'nA'] : a >= 1e-12 ? [1e-12, 'pA'] : [1e-15, 'fA'];
  const x = a / unit;
  return x < 0.01 ? `${formatSci(x, 1)} ${name}` : `${formatNumber(x, x >= 100 ? 0 : x >= 1 ? 1 : 2)} ${name}`;
}

/** Factor such as "1,6 × 10⁴" for a power of ten with a fraction. */
const factor = (orders: number) => {
  if (orders < -6) return '< 10⁻⁶';
  const x = 10 ** orders;
  return x >= 1000 || x < 0.1 ? formatSci(x, 1) : formatNumber(x, x >= 10 ? 0 : 1);
};
const times = (orders: number) => `${factor(orders)} kali`;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 172, scale: 1, yaw: 0.28, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Batas pengecilan transistor: bocoran, isolator tipis, bentuk gerbang, dan laju elektron', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.14, 0.55] });

  /** Axes with powers of ten from `low` to `high`. */
  const logAxes = (xMin: number, xMax: number, low: number, high: number, xName: string, yName: string, digits: number) => {
    const { x, y, width, height } = GRAPH;
    const X = (value: number) => x + ((value - xMin) / (xMax - xMin)) * width;
    const Y = (value: number) => y + height * (1 - (value - low) / (high - low));
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, yName, 'k-muted');
    for (const f of [0, 0.5, 1]) {
      const power = low + (high - low) * f;
      kit.text(x - 5, Y(power) + 3.5, power === 0 ? '1' : formatSci(10 ** power, 0).replace('1 × ', ''), 'k-muted', 'end');
      kit.text(X(xMin + (xMax - xMin) * f), y + height + 14, formatNumber(xMin + (xMax - xMin) * f, digits), 'k-muted', 'middle');
    }
    kit.text(x + width / 2, y + height + 28, xName, 'k-muted', 'middle');
    return { X, Y };
  };

  const thermal = (v: Values, t: number): Readout => {
    const s = swing(v.temp, v.ratio);
    const gate = v.vt * clamp(t / SWEEP);
    const now = leakCurrent(gate, v.vt, s);
    const off = leakCurrent(0, v.vt, s);
    const onOff = v.vt / s;
    // the hill between source and drain: its height falls as the gate voltage rises
    const wall = 8 + 72 * ((v.vt - gate) / (1 + v.ratio)) / 0.5;
    const profile = (x: number) => (x < -40 ? 0 : x < -20 ? wall * (0.5 - 0.5 * Math.cos(((x + 40) / 20) * Math.PI)) : x < 20 ? wall : x < 44 ? -26 + (wall + 26) * (0.5 + 0.5 * Math.cos(((x - 20) / 24) * Math.PI)) : -26);
    const deep = 26;
    const xs = span(-98, 98, 56);
    for (let i = 0; i < 56; i += 1) {
      const [a, b] = [xs[i], xs[i + 1]];
      const color = a < -40 || a >= 44 ? COLORS.n : '#7b6594';
      view.face([[a, profile(a), -deep], [b, profile(b), -deep], [b, profile(b), deep], [a, profile(a), deep]], color, { bias: -100 });
      view.face([[a, -44, deep], [b, -44, deep], [b, profile(b), deep], [a, profile(a), deep]], '#3b3249', { bias: -50 });
    }
    // most electrons turn back; the share that gets over is drawn on a compressed scale
    const share = clamp(1 + Math.log10(now / THRESHOLD_CURRENT) / 9, 0.05, 1);
    for (let i = 0; i < 26; i += 1) {
      const cycle = t * 0.32 + hash(i);
      const p = part(cycle);
      const over = hash(i * 17 + Math.floor(cycle) * 7) < share * 0.6;
      const z = (hash(i + 70) - 0.5) * 42;
      const reach = -40 + 20 * hash(i + 31);
      const x = over ? -94 + 188 * p : p < 0.5 ? -94 + (reach + 94) * 2 * p : reach - (reach + 94) * (2 * p - 1);
      view.ball([x, profile(x) + 3, z], 2.8, over ? COLORS.mark : COLORS.electron, { bias: 60 });
    }
    view.label([-70, 0, deep], 'k-text', 'source', { dy: 18 });
    view.label([72, -26, deep], 'k-text', 'drain', { dy: 14 });
    view.label([0, wall, 0], 'k-text', 'bukit energi', { dy: -14 });
    view.paint(kit.layer);
    const { X, Y } = logAxes(0, 0.5, -10, 0, 'tegangan gerbang (V)', 'arus / arus di ambang', 2);
    kit.path(curve(span(0, 0.5, 50).map((g): [number, number] => [g, Math.log10(leakCurrent(g, v.vt, s) / THRESHOLD_CURRENT)]).filter(([g, o]) => o >= -10 && g <= v.vt + 1e-9).map(([g, o]) => [X(g), Y(o)])), COLORS.mark, 2.2);
    kit.circle(X(gate), Y(Math.max(-10, (gate - v.vt) / s)), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'satu garis kisi: 10⁵ kali', 'k-muted', 'middle');
    kit.line(X(0), Y(-5), X(0.5), Y(-5), 'var(--c-stage-muted)', 1, '2 4');
    kit.line(X(0), Y(0), X(0.5), Y(0), 'var(--c-stage-muted)', 1, '2 4');
    const mV = formatNumber(s * 1000, 1);
    kit.text(12, 18, `Gerbang ${formatNumber(gate, 2)} V, bocor ${amps(now)}`, 'k-strong');
    kit.text(388, 18, `${mV} mV/orde`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `ambang ${formatNumber(v.vt, 2)} V, suhu ${v.temp} K`, 'k-text');
    kit.text(200, 272, t >= SWEEP ? 'Gerbang mencapai ambang: transistor menyala' : gate > 0 ? 'Gerbang menurunkan bukit: arus naik 10 kali tiap S' : onOff < 4 ? 'Mati, tetapi bocor lebih dari 1/10.000 arus di ambang' : 'Mati, tetapi beberapa elektron tetap melewati bukit', 'k-strong', 'middle', t >= SWEEP ? COLORS.good : gate > 0 ? COLORS.mark : onOff < 4 ? COLORS.bad : COLORS.warn);
    kit.text(200, 288, 'Banyaknya elektron yang lolos (kuning) digambar jauh lebih banyak.', 'k-muted', 'middle');
    return {
      formulaHtml: `S = ln 10 × (kT/q) × (1 + C<sub>d</sub>/C<sub>ox</sub>) = <b>${mV} mV per orde</b>`,
      items: [
        { label: 'Bocoran saat gerbang 0 V', value: amps(off) },
        { label: 'Arus di ambang dibanding bocoran', value: times(onOff) },
        { label: 'S terkecil pada suhu ini', value: formatNumber(swing(v.temp, 0) * 1000, 1), unit: 'mV/orde' },
      ],
      note: 'Arus di ambang dipilih 100 nA sebagai contoh. V_T dianggap tidak berubah oleh suhu; pada transistor sungguhan V_T turun saat panas.',
    };
  };

  const oxide = (v: Values, t: number): Readout => {
    const eot = v.eot * 1e-9;
    const film = filmThickness(eot);
    const PX = 7e9; // px per metre: both stacks share this scale
    const orders = { sio2: tunnelOrders(eot, 'sio2'), hfo2: tunnelOrders(eot, 'hfo2') };
    const stack = (x: number, layers: [number, string][], order: number, name: string, seed: number) => {
      const [w, d] = [66, 46];
      view.box([x, -22, 0], [w, 44, d], COLORS.p, { bias: -200 });
      view.face([[x - w / 2, 0, d / 2 + 0.5], [x + w / 2, 0, d / 2 + 0.5], [x + w / 2, -7, d / 2 + 0.5], [x - w / 2, -7, d / 2 + 0.5]], COLORS.channel, { opacity: 0.6, bias: -20 });
      let y = 0;
      for (const [thick, color] of layers) {
        view.box([x, y + (thick * PX) / 2, 0], [w, thick * PX, d], color, { bias: -100 + y });
        y += thick * PX;
      }
      view.box([x, y + 8, 0], [w, 16, d], COLORS.gate, { bias: y });
      for (let i = 0; i < 7; i += 1) view.ball([x - 28 + 9.3 * i, -4, d / 2 + 2], 2.5, COLORS.electron, { bias: 80 });
      // the wave of an electron inside the insulator dies out; drawn as the falling edge of a bright strip
      const rate = clamp((order + 3) / 9);
      const count = Math.round(rate * 9);
      for (let i = 0; i < count; i += 1) {
        const p = part(t * 0.5 + hash(i + seed));
        view.ball([x - 27 + 54 * hash(i + seed + 40), -4 + (y + 12) * p, d / 2 + 2.5], 2.6, COLORS.mark, { bias: 160 });
      }
      view.label([x, y + 16, 0], 'k-text', name, { dy: -16 });
      view.label([x, -44, d / 2], 'k-strong', `bocor ${factor(order)}`, { dy: 14, fill: order > 2 ? COLORS.bad : order > 0 ? COLORS.warn : COLORS.good });
    };
    stack(-54, [[eot, COLORS.oxide]], orders.sio2, `SiO₂ ${formatNumber(v.eot, 1)} nm`, 1);
    stack(54, [[INTERLAYER, COLORS.oxide], [film, COLORS.highk]], orders.hfo2, `HfO₂ ${formatNumber(film * 1e9, 1)} + 0,5 nm`, 9);
    view.paint(kit.layer);
    const { X, Y } = logAxes(0.5, 2.5, -6, 6, 'tebal setara EOT (nm)', 'bocor / SiO₂ 2 nm', 1);
    for (const [kind, color] of [['sio2', COLORS.oxide], ['hfo2', COLORS.highk]] as const) {
      kit.path(curve(span(0.8, 2.5, 60).map((x): [number, number] => [x, tunnelOrders(x * 1e-9, kind)]).filter(([, o]) => o >= -6).map(([x, o]) => [X(x), Y(o)])), color, 2.2);
      if (orders[kind] >= -6) kit.circle(X(v.eot), Y(orders[kind]), 4, color, '#0f172a');
    }
    kit.text(332, 240, 'krem: SiO₂, hijau: HfO₂', 'k-muted', 'middle');
    const gain = orders.sio2 - orders.hfo2;
    kit.text(12, 18, `Tebal setara ${formatNumber(v.eot, 1)} nm`, 'k-strong');
    kit.text(388, 18, orders.hfo2 < -6 ? 'HfO₂ hampir tidak bocor' : `HfO₂ menekan ${formatSci(10 ** gain, 0)} kali`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, 'kapasitansi kedua gerbang sama', 'k-text');
    kit.text(200, 272, orders.sio2 > 2 ? 'SiO₂ terlalu tipis: elektron menerobos ke gerbang' : orders.sio2 > 0.01 ? 'SiO₂ mulai bocor lebih dari pembanding 2 nm' : 'SiO₂ masih cukup tebal untuk menahan elektron', 'k-strong', 'middle', orders.sio2 > 2 ? COLORS.bad : orders.sio2 > 0.01 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Tebal kedua isolator sesuai skala. Kuning: penerowongan, dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `EOT = 0,5 + t × 3,9/22 = 0,5 + ${formatNumber(film * 1e9, 1)} × 3,9/22 = <b>${formatNumber(v.eot, 1)} nm</b>`,
      items: [
        { label: 'Bocoran SiO₂ dibanding 2 nm', value: times(orders.sio2) },
        { label: 'Bocoran HfO₂ dibanding 2 nm SiO₂', value: times(orders.hfo2) },
        { label: 'SiO₂ menipis berapa untuk bocor 10 kali', value: formatNumber((Math.LN10 / decay(BARRIER.sio2)) * 1e9, 2), unit: 'nm' },
      ],
      note: 'Hanya faktor eksponen e^(−2κt), tanpa medan listrik dan cacat. Dinding HfO₂ 1,5 eV dan massa 0,2 mₑ adalah angka contoh; pada gerbang sungguhan perbaikannya bisa lebih kecil.',
    };
  };

  const shapeScene = (v: Values, t: number): Readout => {
    const length = v.length * 1e-9;
    const lambda = naturalLength(v.shape, v.eot * 1e-9);
    const ratio = length / lambda;
    const felt = drainReach(0.5, length, lambda);
    const good = ratio >= SAFE;
    // the channel is a bar from source to drain; its colour shows how much of the drain voltage reaches each slice
    const half = 46;
    const body: Vec3 = v.shape === 'flat' ? [0, 8, 44] : v.shape === 'fin' ? [0, 40, 14] : [0, 18, 18];
    const mid = v.shape === 'flat' ? 14 : v.shape === 'fin' ? 20 : 30;
    if (v.shape !== 'around') view.box([0, -7, 0], [196, 14, 70], v.shape === 'flat' ? COLORS.oxide : COLORS.p, { bias: -500 });
    if (v.shape === 'flat') view.box([0, 5, 0], [196, 10, 60], '#a08b58', { bias: -450 });
    const slices = 23;
    const dx = (2 * half) / slices;
    const mix = (a: number, b: number, f: number) => Math.round(a + (b - a) * f).toString(16).padStart(2, '0');
    const order = Math.sin(camera.yaw) > 0 ? -1 : 1; // slices nearer to the viewer are painted later
    for (let i = 0; i < slices; i += 1) {
      const f = drainReach((i + 0.5) / slices, length, lambda);
      view.box([-half + (i + 0.5) * dx, mid, 0], [dx, body[1], body[2]], `#${mix(0x25, 0xf8, f)}${mix(0x63, 0x71, f)}${mix(0xb0, 0x71, f)}`, { bias: -100 + order * i * 0.01 });
    }
    for (const side of [-1, 1]) view.box([side * (half + 24), mid, 0], [48, body[1] + 6, body[2] + 8], side > 0 ? '#c2554f' : COLORS.n, { bias: side * order * 60 - 90 });
    // gate plates on the covered sides; the near ones are see-through
    const glass = 0.38;
    const [h, d, g] = [body[1], body[2], 6];
    view.box([0, mid + h / 2 + g / 2 + 1, 0], [2 * half - 8, g, v.shape === 'flat' ? d : d + 2 * g + 2], COLORS.gate, { opacity: glass, bias: 200 });
    if (v.shape !== 'flat') {
      view.box([0, mid, d / 2 + g / 2 + 1], [2 * half - 8, h, g], COLORS.gate, { opacity: glass, bias: 180 });
      view.box([0, mid, -d / 2 - g / 2 - 1], [2 * half - 8, h, g], COLORS.gate, { bias: -300 });
    }
    if (v.shape === 'around') view.box([0, mid - h / 2 - g / 2 - 1, 0], [2 * half - 8, g, d + 2 * g + 2], COLORS.gate, { bias: -320 });
    // leakage: more electrons slip through when the drain pulls the middle of the channel
    const count = Math.round(clamp(felt / 0.35) * 14);
    for (let i = 0; i < count; i += 1) {
      const p = part(t * 0.4 + hash(i + 2));
      view.ball([-half + 2 * half * p, mid + (hash(i + 20) - 0.5) * h * 0.8, d / 2 + 0.5], 2.5, COLORS.mark, { bias: 260 });
    }
    view.label([-half - 24, mid + h / 2 + 3, 0], 'k-text', 'source', { dy: -14 });
    view.label([half + 24, mid + h / 2 + 3, 0], 'k-text', 'drain', { dy: -14 });
    view.label([0, mid + h / 2 + 8, 0], 'k-text', 'gerbang', { dy: -18 });
    view.label([0, -14, 30], 'k-text', `L = ${v.length} nm`, { dy: 20 });
    view.paint(kit.layer);
    const { X, Y } = axes(kit, GRAPH, v.length, 100, 'jarak dari source (nm)', 'pengaruh drain (%)');
    kit.path(curve(span(0, 1, 60).map((x) => [X(x * v.length), Y(100 * drainReach(x, length, lambda))])), COLORS.bad, 2.2);
    kit.line(X(v.length / 2), Y(0), X(v.length / 2), Y(100), 'var(--c-stage-muted)', 1, '4 3');
    kit.circle(X(v.length / 2), Y(100 * felt), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'titik: tengah saluran', 'k-muted', 'middle');
    const nm = formatNumber(lambda * 1e9, 1);
    const pct = formatNumber(100 * felt, 1);
    kit.text(12, 18, `Gerbang ${SHAPES[v.shape]}`, 'k-strong');
    kit.text(388, 18, `L/λ = ${formatNumber(ratio, 1)}`, 'k-strong', 'end', good ? COLORS.good : COLORS.bad);
    kit.text(12, 34, `λ = ${nm} nm, EOT ${formatNumber(v.eot, 1)} nm`, 'k-text');
    kit.text(200, 272, good ? `Gerbang berkuasa: drain hanya terasa ${100 * felt < 0.1 ? 'kurang dari 0,1' : pct}% di tengah` : `Terlalu pendek: ${pct}% tegangan drain terasa di tengah`, 'k-strong', 'middle', good ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'Merah: pengaruh drain. Kuning: bocoran, dilebihkan. Gerbang tembus pandang.', 'k-muted', 'middle');
    return {
      formulaHtml: `λ = √[(ε<sub>Si</sub>/ε<sub>ox</sub>) t<sub>Si</sub> t<sub>ox</sub> / n] = √(3 × 8 × ${formatNumber(v.eot, 1)} / ${GATES[v.shape]}) = <b>${nm} nm</b>`,
      items: [
        { label: 'Pengaruh drain di tengah saluran', value: pct, unit: '%' },
        { label: `L terpendek menurut aturan ${SAFE}λ`, value: formatNumber(SAFE * lambda * 1e9, 1), unit: 'nm' },
        { label: 'Tebal silikon', value: formatNumber(BODY * 1e9, 0), unit: 'nm' },
      ],
      note: 'λ adalah model sederhana. n = 1, 3, 4 adalah banyaknya sisi gerbang. Batas 5λ adalah aturan praktis, bukan tepi yang tajam.',
    };
  };

  const topSpeed = (v: Values, t: number): Readout => {
    const long = shortTransit(v.length * 1e-9);
    const short = shortTransit((v.length * 1e-9) / 2);
    const gain = long.time / short.time;
    race(view, t / TRIP, (gain * t) / TRIP, [`L = ${v.length} nm`, `L = ${formatNumber(v.length / 2, 1)} nm`]);
    view.paint(kit.layer);
    const ps = (s: number) => formatNumber(s * 1e12, 2);
    const { X, Y } = axes(kit, GRAPH, 100, 2, 'panjang saluran (nm)', 'waktu tempuh (ps)');
    kit.path(curve(span(1, 100, 60).map((nm) => [X(nm), Y(shortTransit(nm * 1e-9).time * 1e12)])), COLORS.electron, 2.2);
    kit.path(curve(span(1, 100, 60).map((nm) => [X(nm), Y(shortTransit(nm * 1e-9).idealTime * 1e12)])), COLORS.mark, 1.4);
    kit.circle(X(v.length), Y(long.time * 1e12), 4, '#ffffff', '#0f172a');
    kit.circle(X(v.length / 2), Y(short.time * 1e12), 4, COLORS.good, '#0f172a');
    kit.text(332, 240, 'kuning: tanpa batas laju', 'k-muted', 'middle', COLORS.mark);
    kit.text(332, 254, 'hijau: L separuhnya', 'k-muted', 'middle', COLORS.good);
    const km = (x: number) => formatNumber(x / 1000, 0);
    kit.text(12, 18, `Tempuh ${ps(long.time)} ps`, 'k-strong');
    kit.text(388, 18, `separuhnya: ${ps(short.time)} ps`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `laju ${km(long.speed)} km/s, batasnya 80 km/s`, 'k-text');
    kit.text(200, 272, `Separuh panjang kini hanya ${formatNumber(gain, 1)} kali lebih cepat, bukan 4`, 'k-strong', 'middle', COLORS.warn);
    kit.text(200, 288, `Diperlambat ${formatNumber(Number((TRIP / long.time / 1e12).toPrecision(2)), 1)} triliun kali. Tegangan drain 0,7 V.`, 'k-muted', 'middle');
    return {
      formulaHtml: `v = μE / (1 + μE/v<sub>maks</sub>) = <b>${km(long.speed)} km/s</b>, tanpa batas: ${km(long.ideal)} km/s`,
      items: [
        { label: 'Medan rata-rata V/L', value: formatNumber(SHORT.drain / (v.length * 1e-9) / 1e6, 1), unit: 'MV/m' },
        { label: 'Waktu tempuh menurut L²/(μV)', value: formatNumber(long.idealTime * 1e12, 3), unit: 'ps' },
        { label: 'Waktu tempuh dengan batas laju', value: ps(long.time), unit: 'ps' },
      ],
      note: 'v maks 8 × 10⁴ m/s untuk elektron di saluran silikon. Pada saluran belasan nanometer elektron bisa melaju hampir tanpa tumbukan, dan model ini tidak lagi tepat.',
    };
  };

  const run = runner<Values>({ topic: 'swing', temp: 300, vt: 0.3, ratio: 0.2, eot: 1, shape: 'flat', length: 20 }, (v) => (v.topic === 'swing' ? 0 : 1.2), (v, t) => {
    kit.clear();
    return v.topic === 'oxide' ? oxide(v, t) : v.topic === 'shape' ? shapeScene(v, t) : v.topic === 'speed' ? topSpeed(v, t) : thermal(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
