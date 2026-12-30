// Lanjut level: twists running along a chain of pendulums, and a light pulse in a fibre at any soliton order.
import { CHAIN_LIMIT, CHAIN_STEP, dispersionLength, FIBRE, kink, kinkPair, lorentz, nonlinearLength, PULSE, pulseRun, pulseT0, restWidth, solitonOrder, solitonPower, type PulseRun } from '../../../core/physics/soliton';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, graph, legend, stage, texts } from './view';

interface Values {
  topic: 'kink' | 'pair' | 'pulse';
  speed: number; // % of the limit
  length: number; // cm
  width: number; // ps, full width at half maximum
  power: number; // W
}

const END = 10; // s on screen
const ROD = 34; // px
const COUNT = 41;
const TRAVEL = 0.7; // m run by a twist during the show
const deg = (rad: number) => (rad * 180) / Math.PI;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.45, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Puntiran yang berjalan di rantai bandul, atau pulsa cahaya di dalam serat optik', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.15, 0.9] });
  let v: Values = { topic: 'kink', speed: 50, length: 10, width: 10, power: 0.5 };
  let played: number | null = null;
  let run: PulseRun | null = null;
  let runOrder = -1;

  const chain = (time: number): Readout => {
    const pair = v.topic === 'pair';
    const share = v.speed / 100;
    const l = v.length / 100;
    const total = TRAVEL / (share * CHAIN_LIMIT); // s in the chain
    const t = total * (time / END - 0.5);
    const angle = (x: number) => (pair ? kinkPair(l, share, x, t) : kink(l, share, x, t));
    const step = 5.2; // px between pendulums
    const tips: Vec3[] = [];
    view.box([0, 0, 0], [COUNT * step + 6, 3, 3], '#94a3b8', { bias: 0 });
    for (let i = 0; i < COUNT; i += 1) {
      const n = i - (COUNT - 1) / 2;
      const f = angle(n * CHAIN_STEP);
      const tip: Vec3 = [n * step, -ROD * Math.cos(f), ROD * Math.sin(f)];
      tips.push(tip);
      const up = (1 - Math.cos(f)) / 2; // 0 hanging, 1 upside down
      const color = up > 0.5 ? COLORS.warn : up > 0.03 ? COLORS.tall : COLORS.water;
      view.line([[n * step, 0, 0], tip], '#64748b', 1.5);
      view.ball(tip, 3.4, color);
    }
    view.line(tips, '#e2e8f0', 1, { opacity: 0.5, bias: -4 });
    view.paint(kit.layer);
    kit.text(124, 246, 'rantai 80 cm, 41 bandul', 'k-muted', 'middle');

    const rest = restWidth(l);
    const width = rest / lorentz(share);
    const { X, Y, curve } = graph(kit, [0, 100], [0, 15], [[0, '0'], [50, '50'], [100, '100']], [[0, '0'], [5, '5'], [10, '10'], [15, '15']], 'laju (% batas)', 'lebar puntiran λ (cm)');
    kit.path(curve(Array.from({ length: 51 }, (_, i) => [2 * i, 100 * rest * Math.sqrt(1 - (i / 50) ** 2)] as [number, number])), COLORS.tall, 2.4);
    kit.circle(X(v.speed), Y(100 * width), 4, '#ffffff', '#0f172a');
    legend(kit, 0, `batas laju ${formatNumber(CHAIN_LIMIT, 0)} m/s (contoh)`);

    const apart = Math.abs(share * CHAIN_LIMIT * t) > 1.5 * width;
    const links = width / CHAIN_STEP;
    const status = pair
      ? apart ? (t < 0 ? 'Dua puntiran berlawanan saling mendekat' : 'Saling menembus, lalu berjalan terus dengan utuh') : 'Bertemu: puntirannya sempat saling menghapus'
      : links < 2 ? 'Sangat sempit: jarak antarbandul mulai terasa' : 'Satu puntiran penuh berjalan tanpa berubah bentuk';
    texts(kit, pair ? 'Puntiran dan lawannya' : 'Puntiran di rantai bandul', `${formatNumber(share * CHAIN_LIMIT, 2)} m/s`, `${v.speed}% dari batas, bandul ${v.length} cm`, status, `Diperlambat ${formatNumber(END / total, 1)} kali. Jingga: bandul terbalik.`, pair && !apart ? COLORS.warn : links < 2 && !pair ? COLORS.warn : COLORS.good);
    return {
      formulaHtml: pair ? 'φ = 4 arctan[ sinh(γvt/λ₀) / ((v/c) cosh(γx/λ₀)) ]' : `φ = 4 arctan e<sup>(x − vt)/λ</sup>, λ = λ₀ √(1 − v²/c²) = <b>${formatNumber(100 * width, 1)} cm</b>`,
      items: [
        { label: 'Lebar saat diam λ₀', value: formatNumber(100 * rest, 1), unit: 'cm' },
        { label: 'Lebar sekarang λ', value: formatNumber(100 * width, 1), unit: 'cm' },
        { label: 'Energi dibanding saat diam', value: formatNumber(lorentz(share), 2), unit: 'kali' },
        { label: 'Putaran bandul tengah', value: formatNumber(deg(angle(0)), 0).replace('-', '−'), unit: '°' },
      ],
      note: 'Rumus untuk bandul yang sangat rapat dan tanpa gesekan. Batas laju 1 m/s dan jarak bandul 2 cm adalah nilai contoh. Tali bandul tidak menurut skala.',
    };
  };

  const pulse = (time: number): Readout => {
    const N = solitonOrder(v.width, v.power);
    if (!run || Math.abs(N - runOrder) > 1e-9) { run = pulseRun(N); runOrder = N; }
    const LD = dispersionLength(v.width);
    const far = LD * PULSE.length;
    const now = (time / END) * PULSE.frames;
    const at = Math.min(PULSE.frames - 1, Math.floor(now));
    const mixed = (i: number) => run!.shapes[at][i] + (run!.shapes[at + 1][i] - run!.shapes[at][i]) * (now - at);
    const wide = run.widths[at] + (run.widths[at + 1] - run.widths[at]) * (now - at);
    // floor: time across, distance along the fibre toward the viewer; the vertical scale keeps the highest peak on the stage
    const top = Math.max(...run.shapes.map((s) => Math.max(...s)));
    const up = 62 / Math.max(1.6, top);
    const reach = 6; // T0 to each side
    const dt = PULSE.span / PULSE.points;
    const cells = Math.round(reach / dt);
    const place = (f: number) => -52 + (104 * f) / PULSE.frames;
    const ridge = (value: (i: number) => number, z: number): Vec3[] => Array.from({ length: 2 * cells / 2 + 1 }, (_, j): Vec3 => { const i = j * 2 - cells; return [(i / cells) * 86, up * value(PULSE.points / 2 + i), z]; });
    view.face([[-86, 0, -52], [86, 0, -52], [86, 0, 52], [-86, 0, 52]], '#12263f', { bias: -400 });
    for (let f = 0; f <= PULSE.frames; f += 4) {
      const passed = f <= now;
      const line = ridge(passed ? (i) => run!.shapes[f][i] : () => 0, place(f));
      if (passed) view.face([...line, [86, 0, place(f)], [-86, 0, place(f)]], '#0b1c33', { bias: 2 * f - 100, opacity: 0.75, stroke: 'none' });
      view.line(line, passed ? '#7dd3fc' : '#334155', passed ? 1.3 : 0.8, { bias: 2 * f - 99 });
    }
    const front = ridge(mixed, place(now));
    view.face([...front, [86, 0, place(now)], [-86, 0, place(now)]], '#f59e0b', { bias: 200, opacity: 0.55, stroke: 'none' });
    view.line(front, COLORS.tall, 2.4, { bias: 210 });
    view.label([0, 0, 52], 'k-muted', `waktu, ${formatNumber(2 * reach * pulseT0(v.width), 0)} ps`, { dy: 27 });
    view.label([-86, 0, -52], 'k-muted', 'masuk', { dx: -8, dy: -4 });
    view.label([-86, 0, 52], 'k-muted', `${formatNumber(far, 1)} km`, { dx: -4, dy: 14 });
    view.paint(kit.layer);

    const widths = run.widths.map((w, i) => [(far * i) / PULSE.frames, w * v.width] as [number, number]);
    const high = [10, 20, 40, 60].find((m) => m >= Math.max(...widths.map(([, y]) => y))) ?? 80;
    const { X, Y, curve } = graph(kit, [0, far], [0, high], [[0, '0'], [far, formatNumber(far, 1)]], [[0, '0'], [high / 2, String(high / 2)], [high, String(high)]], 'jarak di serat (km)', 'lebar pulsa (ps)');
    kit.path(curve(widths), COLORS.water, 2.4);
    kit.circle(X(far * time / END), Y(wide * v.width), 4, '#ffffff', '#0f172a');
    legend(kit, 0, `soliton: N = 1, ${formatNumber(solitonPower(v.width), 2)} W`);

    const balanced = Math.abs(N - 1) < 0.03;
    const status = balanced ? 'N hampir 1: lebar pulsa nyaris tetap' : N < 0.5 ? 'Daya terlalu kecil: pulsa melebar terus' : N < 1 ? 'Penyebaran sedikit menang: pulsa melebar' : N < 1.5 ? 'Daya sedikit berlebih: menyempit lalu menata diri' : 'Daya berlebih: pulsa menyempit dan melebar bergantian';
    texts(kit, `Pulsa ${v.width} ps, ${formatNumber(v.power, 2)} W`, `N = ${formatNumber(N, 2)}`, `sekarang ${formatNumber(wide * v.width, 1)} ps, di ${formatNumber((far * time) / END, 1)} km`, status, 'Garis biru: pulsa di jarak sebelumnya. Kamera ikut pulsa.', balanced ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `N² = γ P₀ T₀² / |β₂| = L<sub>D</sub> / L<sub>NL</sub> = <b>${formatNumber(N * N, 2)}</b>`,
      items: [
        { label: 'Panjang penyebaran L_{D}', value: formatNumber(LD, 2), unit: 'km' },
        { label: 'Panjang nonlinier L_{NL}', value: formatNumber(nonlinearLength(v.power), 2), unit: 'km' },
        { label: 'Daya untuk N = 1', value: formatNumber(solitonPower(v.width), 2), unit: 'W' },
      ],
      note: `Nilai contoh serat: |β₂| = ${formatNumber(FIBRE.beta2, 1)} ps²/km dan γ = ${formatNumber(FIBRE.gamma, 1)} per (W km). Peredupan serat diabaikan. Tinggi dan jarak disesuaikan dengan layar.`,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const readout = v.topic === 'pulse' ? pulse(clamp(played ?? 10, 0, END)) : chain(played ?? (v.topic === 'pair' ? 2 : 4.5));
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
