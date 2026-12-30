// Menengah level: two opposing beams brake an atom (or drive it), the Doppler limit of a cloud, and the magnetic field that adds a centre.
import { ATOMS, type AtomId, beamForce, coolingTime, dopplerLimit, dopplerTemperature, molasses, pairForce, type Path, spread, TRAP, trapped } from '../../../core/physics/laser-cooling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, digits3, duration, frame, GRAPH, hash, legend, num, part, roughly, runner, span, stage, texts } from './view';

interface Values {
  topic: 'force' | 'cloud' | 'trap';
  atom: AtomId;
  side: 'below' | 'above';
  offset: number; // natural widths
  power: number; // s
  speed: number; // m/s
  gradient: number; // G/cm
}

const SHOW = 8;
const HOLD = 2;
const FASTEST = 30; // m/s, edge of the graph
const START = 5e-3; // K
const WEAK = 0.1;
const CLOUD = 34;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 156, scale: 1, yaw: 0.3, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Atom di antara berkas laser yang berlawanan arah, awan atom yang mendingin, dan jebakan magnet', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.12, 0.6] });
  let key = '';
  let path: Path = { time: [0], x: [0], v: [0], end: 'late' };
  const cached = (name: string, make: () => Path) => { if (key !== name) { key = name; path = make(); } return path; };
  const beside = (v: Values) => `δ = ${v.side === 'below' ? '−' : '+'}${formatNumber(v.offset, 1)} Γ`;
  const signed = (v: Values) => (v.side === 'below' ? -v.offset : v.offset);

  /** Photons streaming from both ends towards x. */
  const beams = (t: number, x: number, color: string) => {
    for (const side of [-1, 1]) {
      view.box([side * 101, 0, 0], [14, 18, 18], COLORS.laser);
      for (let k = 0; k < 6; k += 1) {
        const far = 92 - ((t * 90 + k * 26) % 156);
        if (far > side * x + 12) view.ball([side * far, 0, 0], 2.5, color, { bias: 10 });
      }
    }
  };

  const force = (v: Values, t: number): Readout => {
    const atom = ATOMS[v.atom];
    const delta = signed(v);
    const run1 = cached(`f ${v.atom} ${v.side} ${v.offset} ${v.power} ${v.speed}`, () => molasses(atom, v.power, delta, v.speed));
    const last = run1.time.length - 1;
    const u = clamp((t % (SHOW + HOLD)) / SHOW);
    const at = Math.round(u * last);
    const now = run1.v[at];
    const pull = pairForce(atom, v.power, delta, now);
    const strongest = beamForce(atom, v.power);
    const x = -52 + 104 * (run1.x[at] / run1.x[last]);
    view.box([0, -34, 0], [204, 8, 60], COLORS.slab, { bias: -300 });
    beams(t, x, COLORS[v.atom]);
    view.ball([x, 0, 0], 11, COLORS.atom, { bias: 30 });
    view.arrow([x, 24, 0], [x + 6 + 40 * (now / FASTEST), 24, 0], COLORS.good, 4, { bias: 40 });
    const size = (Math.sign(pull) * Math.max(8, 56 * Math.abs(pull / strongest)));
    view.arrow([x, -20, 0], [x + size, -20, 0], COLORS.bad, 4, { bias: 40 });
    view.paint(kit.layer);

    const line = span(-FASTEST, FASTEST, 120).map((speed): [number, number] => [speed, pairForce(atom, v.power, delta, speed) / strongest]);
    const { X, Y } = frame(kit, [-FASTEST, FASTEST], [-1, 1], ['laju (m/s)', 'gaya (1 = terbesar)'], [[-FASTEST, `−${FASTEST}`], [0, '0'], [FASTEST, `${FASTEST}`]], [[-1, '−1'], [0, '0'], [1, '1']]);
    kit.line(X(-FASTEST), Y(0), X(FASTEST), Y(0), COLORS.muted, 0.8, '3 3');
    kit.line(X(0), Y(-1), X(0), Y(1), COLORS.muted, 0.8, '3 3');
    kit.path(curve(line.map(([a, b]) => [X(a), Y(b)])), COLORS.line, 2.2);
    kit.circle(X(now), Y(pull / strongest), 4.5, COLORS.mark);
    legend(kit, 0, 'hijau: gerak, merah: gaya');
    const cooled = v.side === 'below';
    const end = run1.end === 'slow' ? `Gaya melawan gerak: hampir berhenti dalam ${duration(run1.time[last])}` : cooled ? `Mengerem, tetapi lemah: ${duration(run1.time[last])} belum cukup` : 'Gaya searah gerak: atom makin cepat';
    texts(kit, 'Dua laser berhadapan', beside(v), `${atom.name}, ${num(now, 1)} m/s, kuat laser s = ${formatNumber(v.power, 1)}`, end,
      `Diperlambat sekitar ${roughly(SHOW / run1.time[last])} kali. Panah tidak berskala sama.`, run1.end === 'slow' ? COLORS.good : cooled ? COLORS.warn : COLORS.bad);
    return {
      formulaHtml: `F = (h/λ) (R<sub>kiri</sub> − R<sub>kanan</sub>) = <b>${num(pull * 1e21, Math.abs(pull * 1e21) >= 10 ? 1 : 2)} × 10⁻²¹ N</b>`,
      items: [
        { label: 'Laju sekarang', value: num(now, 1), unit: 'm/s' },
        { label: 'Percepatan', value: num(pull / atom.mass / 1e3, Math.abs(pull / atom.mass) >= 1e5 ? 0 : 1), unit: 'km/s²' },
        { label: 'Waktu yang ditayangkan', value: duration(run1.time[last]) },
      ],
      note: 'Perhitungan berhenti saat laju tinggal 5%, mencapai 30 m/s, atau setelah 4 ms. Kedua berkas dianggap tidak saling memengaruhi.',
    };
  };

  const cloud = (v: Values, t: number): Readout => {
    const atom = ATOMS[v.atom];
    const cooled = v.side === 'below';
    const goal = dopplerTemperature(atom, v.offset);
    const tau = coolingTime(atom, WEAK, v.offset);
    const total = (cooled ? 6 : 1.5) * tau;
    const u = clamp((t % (SHOW + HOLD)) / SHOW);
    const heat = (w: number) => (cooled ? goal + (START - goal) * Math.exp(-6 * w) : START * Math.exp(1.5 * w));
    const now = heat(u);
    // path length of every atom: its speed follows the square root of the temperature
    const speed = (w: number) => 52 * Math.sqrt(heat(w) / START);
    const steps = 40;
    let walked = 0;
    for (let i = 0; i < steps; i += 1) walked += (speed(((i + 0.5) / steps) * u) * SHOW * u) / steps;
    walked += speed(1) * Math.max(0, (t % (SHOW + HOLD)) - SHOW);
    const reach = 36;
    const fold = (s: number) => Math.abs(part(s / (4 * reach) + 0.25) * 4 * reach - 2 * reach) - reach;
    for (const [a, b] of [[[-98, 0, 0], [98, 0, 0]], [[0, -72, 0], [0, 72, 0]], [[0, 0, -98], [0, 0, 98]]] as [Vec3, Vec3][]) {
      const cut = (p: Vec3): Vec3 => [p[0] * 0.5, p[1] * 0.62, p[2] * 0.5];
      view.arrow(a, cut(a), COLORS[v.atom], 4, { bias: a[2] < 0 ? -80 : 0 });
      view.arrow(b, cut(b), COLORS[v.atom], 4, { bias: b[2] > 0 ? 80 : 0 });
    }
    for (let k = 0; k < CLOUD; k += 1) {
      const pace = 0.5 + hash(k + 500);
      const place = [0, 1, 2].map((axis) => fold(400 * hash(k * 7 + axis) + walked * pace * (hash(k * 11 + axis + 90) * 1.6 - 0.8))) as [number, number, number];
      view.ball(place, 3.6, COLORS.atom);
    }
    view.paint(kit.layer);

    const scale = 1e6;
    const high = v.atom === 'na' ? 800 : 500;
    const { X, Y } = frame(kit, [0, 3], [0, high], ['jarak dari warna atom (Γ)', 'suhu akhir (µK)'], [[0, '0'], [0.5, '½'], [1.5, '1,5'], [3, '3']], [[0, '0'], [high / 2, String(high / 2)], [high, String(high)]]);
    if (cooled) {
      const from = span(0.05, 3, 120).filter((d) => dopplerTemperature(atom, d) * scale <= high);
      kit.path(curve(from.map((d) => [X(d), Y(dopplerTemperature(atom, d) * scale)])), COLORS.line, 2.2);
      kit.circle(X(v.offset), Y(goal * scale), 4.5, COLORS.mark);
      kit.line(X(0), Y(dopplerLimit(atom) * scale), X(3), Y(dopplerLimit(atom) * scale), COLORS.good, 1, '4 3');
      legend(kit, 0, `hijau: batas Doppler ${formatNumber(dopplerLimit(atom) * scale, 0)} µK`);
    } else kit.text(GRAPH.x + GRAPH.width / 2, Y(high / 2), 'terus naik', 'k-muted', 'middle');
    const best = Math.abs(v.offset - 0.5) < 0.01;
    const kelvin = (k: number) => (k >= 0.9995e-3 ? `${digits3(k * 1e3)} mK` : `${formatNumber(k * 1e6, 0)} µK`);
    texts(kit, `Awan ${atom.name}, ${kelvin(now)}`, beside(v), `enam berkas, mulai dari ${kelvin(START)}`,
      !cooled ? 'Laser di atas warna atom: awan makin panas' : best ? 'Jarak terbaik: suhu akhir di batas Doppler' : `Suhu akhir ${kelvin(goal)}, di atas batas Doppler`,
      `Diperlambat sekitar ${roughly(SHOW / total)} kali. Banyak dan ukuran atom hanya gambaran.`, !cooled ? COLORS.bad : best ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: cooled ? `T = (ħΓ/8k) (1 + 4δ²/Γ²)/(|δ|/Γ) = <b>${kelvin(goal)}</b>` : `T<sub>D</sub> = ħΓ/2k hanya untuk laser di bawah warna atom`,
      items: [
        { label: 'Batas Doppler', value: formatNumber(dopplerLimit(atom) * scale, 0), unit: 'µK' },
        { label: 'Laju khas satu arah', value: formatNumber(spread(atom.mass, now), 2), unit: 'm/s' },
        { label: 'Waktu yang ditayangkan', value: duration(total) },
      ],
      note: 'Rumus untuk atom dua tingkat dan laser lemah, di sini s = 0,1 tiap berkas. Slider kuat laser tidak dipakai di topik ini.',
    };
  };

  const trap = (v: Values, t: number): Readout => {
    const atom = ATOMS[v.atom];
    const run1 = cached(`t ${v.atom} ${v.side} ${v.offset} ${v.power} ${v.gradient}`, () => trapped(atom, v.power, signed(v), v.gradient / 100));
    const last = run1.time.length - 1;
    const u = clamp((t % (SHOW + HOLD)) / SHOW);
    const at = Math.round(u * last);
    const x = run1.x[at] * 1e3; // mm
    const scale = 15; // px per mm
    view.box([0, -52, 0], [204, 8, 70], COLORS.slab, { bias: -300 });
    beams(t, x * scale, COLORS[v.atom]);
    if (v.gradient > 0) for (const side of [-1, 1]) {
      const ring = span(0, 2 * Math.PI, 28).map((a): Vec3 => [44 * Math.cos(a), side * 38, 26 * Math.sin(a)]);
      view.line(ring, COLORS.warn, 4, { bias: side * -20 });
    }
    view.line([[0, -30, 0], [0, 30, 0]], COLORS.good, 1.2, { dash: '4 3', bias: 5 });
    view.ball([x * scale, 0, 0], 9, COLORS.atom, { bias: 30 });
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, TRAP.time * 1e3], [-5, 5], ['waktu (ms)', 'letak (mm)'], [[0, '0'], [5, '5'], [10, '10']], [[-5, '−5'], [0, '0'], [5, '5']]);
    kit.line(X(0), Y(0), X(10), Y(0), COLORS.good, 1, '4 3');
    kit.path(curve(run1.x.slice(0, at + 1).map((p, i) => [X(run1.time[i] * 1e3), Y(clamp(p * 1e3, -5, 5))])), COLORS.line, 2);
    kit.circle(X(run1.time[at] * 1e3), Y(clamp(x, -5, 5)), 4, COLORS.mark);
    legend(kit, 0, 'hijau: tengah jebakan');
    legend(kit, 1, v.gradient > 0 ? 'jingga: kumparan' : 'tanpa kumparan');
    const tail = Math.max(...run1.x.slice(Math.round(last * 0.8)).map(Math.abs)) * 1e3;
    const out = run1.end === 'out';
    const status = out ? (v.side === 'above' ? 'Laser di atas warna atom: atom terlempar keluar' : 'Remnya terlalu lemah: atom lolos dari jebakan')
      : v.gradient === 0 ? 'Atom direm, tetapi tidak ditarik ke tengah'
        : tail < 0.5 ? 'Atom terkumpul di tengah jebakan' : run1.x.some((p) => p < -2e-4) ? 'Atom masih berayun melewati tengah' : 'Atom ditarik ke tengah, tetapi belum sampai';
    texts(kit, 'Jebakan magnet-optik', `letak ${num(x, 2)} mm`, `${atom.name}, ${beside(v)}, medan ${v.gradient} G/cm`, status,
      `Diperlambat sekitar ${roughly(SHOW / run1.time[last])} kali. Awal: 3 mm, 1 m/s menjauh.`, out ? COLORS.bad : tail < 0.5 ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: 'geseran warna = v/λ + μ<sub>B</sub> B(x)/h',
      items: [
        { label: 'Laju sekarang', value: num(run1.v[at], 2), unit: 'm/s' },
        { label: 'Medan di letak atom', value: num((v.gradient * x) / 10, 2), unit: 'G' },
        { label: 'Waktu', value: formatNumber(run1.time[at] * 1e3, 2), unit: 'ms' },
      ],
      note: '1 gauss (G) = 0,0001 tesla. Dianggap satu arah saja, dengan pergeseran Zeeman sebesar satu magneton Bohr. Atom dianggap lolos bila lebih dari 5 mm dari tengah.',
    };
  };

  const run = runner<Values>(
    { topic: 'force', atom: 'na', side: 'below', offset: 1, power: 0.5, speed: 10, gradient: 10 },
    (v) => (v.topic === 'force' ? 2 : v.topic === 'cloud' ? SHOW : 2.4),
    (v, t) => { kit.clear(); return v.topic === 'force' ? force(v, t) : v.topic === 'cloud' ? cloud(v, t) : trap(v, t); },
    orbit.reset,
    kit.destroy,
  );
  return run.scene;
}
