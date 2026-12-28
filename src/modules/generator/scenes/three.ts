// Menengah level: three coils that give three shifted voltages, the voltage between two lines, and the current in the neutral wire.
import { frequency, lineVoltage, neutralCurrent, phaseWave } from '../../../core/physics/generator';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, curve, mix, NAMES, niceMax, PHASES, plot, sig, stage, TAU } from './view';

interface Values {
  topic: 'coils' | 'line' | 'star';
  pairs: number;
  rpm: number;
  voltage: number; // V, phase, rms
  a: number; // A, rms
  b: number;
  c: number;
}

const CYCLES = 2;
const PLAY = 10; // s
const FIRST = 0.6; // rad, electrical angle before the start
const STEEL = '#64748b';

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Generator tiga fase: tiga kumparan, tegangan antarkabel, dan arus kabel netral', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { topic: 'coils', pairs: 1, rpm: 3000, voltage: 220, a: 6, b: 6, c: 6 };
  let time = 0;
  const progress = () => (CYCLES * time) / PLAY;
  const angle = () => FIRST + TAU * progress();

  /** Slow-down rounded to two digits. */
  const slowed = (hertz: number) => sig(Number(((PLAY * hertz) / CYCLES).toPrecision(2)));
  const graph = (hertz: number, high: number, name: string) => {
    const span = (1000 * CYCLES) / hertz;
    const axes = plot(kit, span, -high, high, 0, { x: 'waktu (ms)', y: name, xMarks: [span / 2, span], yMarks: [-high, 0, high] });
    const wave = (f: (x: number) => number, color: string, width: number) => {
      kit.path(curve(span, 120, axes.X, axes.Y, (ms) => f(FIRST + (TAU * ms * hertz) / 1000)), color, width);
      kit.circle(axes.X(span * (progress() / CYCLES)), axes.Y(f(angle())), 3.4, color, '#0f172a');
    };
    return wave;
  };

  const coils = (): Readout => {
    const hertz = frequency(v.pairs, v.rpm);
    const now = angle();
    const turn = now / v.pairs; // mechanical angle of the first north pole
    const count = 3 * v.pairs;
    for (let k = 0; k < count; k += 1) {
      const place = (TAU * k) / count;
      const at = (r: number): Vec3 => [r * Math.cos(place), r * Math.sin(place), 0];
      const level = phaseWave(now, k % 3);
      const width = v.pairs > 2 ? 17 : 24;
      view.box(at(74), [7, width + 10, 26], STEEL, { turn: place, bias: -10 });
      view.box(at(62), [18, 9, 14], STEEL, { turn: place, bias: 0 });
      view.box(at(62), [11, width, 22], mix('#334155', PHASES[k % 3], level > 0 ? 0.25 + 0.75 * level : 0.12), { turn: place, bias: 6 });
      if (k < 3) view.label(at(88), 'k-strong', NAMES[k], { dy: 4, fill: PHASES[k] });
    }
    view.wheel([0, 0, 0], 26, 16, '#334155', { turn, bias: -4 });
    for (let k = 0; k < 2 * v.pairs; k += 1) {
      const place = turn + (Math.PI * k) / v.pairs;
      view.box([37 * Math.cos(place), 37 * Math.sin(place), 0], [22, v.pairs > 2 ? 13 : 20, 18], k % 2 === 0 ? COLORS.north : COLORS.south, { turn: place, bias: 4 });
    }
    view.paint(kit.layer);
    const wave = graph(hertz, 1, 'tegangan (bagian puncak)');
    NAMES.forEach((_, k) => wave((x) => phaseWave(x, k), PHASES[k], 1.8));
    kit.text(330, 240, 'jumlah ketiganya: 0', 'k-text', 'middle');

    kit.text(12, 18, `Frekuensi ${sig(hertz)} Hz`, 'k-strong');
    kit.text(388, 18, `${v.pairs} pasang kutub`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, `${sig(v.rpm)} putaran tiap menit`, 'k-text');
    const right = Math.abs(hertz - 50) < 1e-9;
    kit.text(200, 272, right ? 'Tepat 50 Hz, sama dengan jaringan listrik Indonesia' : hertz > 50 ? 'Terlalu cepat untuk jaringan 50 Hz' : 'Terlalu pelan untuk jaringan 50 Hz', 'k-strong', 'middle', right ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Kumparan menyala saat tegangannya positif. Diperlambat ${slowed(hertz)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `f = p n / 60 = ${v.pairs} × ${sig(v.rpm)} / 60 = <b>${sig(hertz)} Hz</b>`,
      items: NAMES.map((name, k) => ({ label: `Tegangan ${name} saat ini`, value: sig(100 * phaseWave(now, k)), unit: '% puncak' })),
      note: 'Banyak kumparan ditambah bersama kutub: tiga kumparan untuk tiap pasang kutub. Bentuk mesin disederhanakan.',
      done: time >= PLAY,
    };
  };

  const line = (): Readout => {
    const now = angle();
    const peak = Math.SQRT2 * v.voltage;
    const R = 62 * Math.min(1, v.voltage / 240);
    const tip = (k: number, z = 0): Vec3 => [R * Math.cos(now - (k * TAU) / 3), R * Math.sin(now - (k * TAU) / 3), z];
    view.wheel([0, 0, -8], 74, 4, '#1e293b', { turn: now, bias: -200 });
    view.line([[-84, 0, 0], [84, 0, 0]], '#94a3b8', 1, { dash: '3 3', bias: -100 });
    NAMES.forEach((name, k) => {
      view.arrow([0, 0, 0], tip(k), PHASES[k], 3.4, { bias: 20 });
      const far = tip(k);
      view.label([far[0] * 1.16, far[1] * 1.16, 0], 'k-strong', name, { dy: 4, fill: PHASES[k] });
    });
    view.arrow(tip(1, 2), tip(0, 2), COLORS.good, 3.4, { bias: 40 });
    view.ball([0, 0, 0], 4, '#ffffff', { bias: 60 });
    view.paint(kit.layer);
    const high = niceMax(Math.sqrt(3) * peak);
    const wave = graph(50, high, 'tegangan (V)');
    for (const k of [0, 1]) wave((x) => peak * phaseWave(x, k), PHASES[k], 1.6);
    wave((x) => peak * (phaseWave(x, 0) - phaseWave(x, 1)), COLORS.good, 2.2);
    kit.text(330, 240, 'hijau: A dikurangi B', 'k-text', 'middle', COLORS.good);

    kit.text(12, 18, `Antarkabel ${sig(lineVoltage(v.voltage))} V`, 'k-strong');
    kit.text(388, 18, `fase ke netral ${v.voltage} V`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, `puncaknya ${sig(Math.sqrt(3) * peak)} V dan ${sig(peak)} V`, 'k-text');
    kit.text(200, 272, 'Tegangan antarkabel √3 kali tegangan fase', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, `Tinggi ujung panah = tegangan saat itu. 50 Hz diperlambat ${slowed(50)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `V<sub>antarkabel</sub> = √3 × ${v.voltage} V = <b>${sig(lineVoltage(v.voltage))} V</b>`,
      items: [
        { label: 'Tegangan A saat ini', value: sig(peak * phaseWave(now, 0)), unit: 'V' },
        { label: 'Tegangan B saat ini', value: sig(peak * phaseWave(now, 1)), unit: 'V' },
        { label: 'A dikurangi B saat ini', value: sig(peak * (phaseWave(now, 0) - phaseWave(now, 1))), unit: 'V' },
      ],
      note: 'Tegangan fase dan antarkabel ditulis sebagai nilai efektif. Panah hijau menghubungkan ujung panah B ke ujung panah A.',
      done: time >= PLAY,
    };
  };

  const star = (): Readout => {
    const now = angle();
    const rms = [v.a, v.b, v.c];
    const neutral = neutralCurrent(v.a, v.b, v.c);
    const flows = rms.map((value, k) => Math.SQRT2 * value * phaseWave(now, k));
    const sum = flows[0] + flows[1] + flows[2];
    const scale = 38 / (Math.SQRT2 * 10);
    const [low, top] = [-66, 58];
    view.box([4, low - 6, 0], [214, 12, 46], COLORS.base, { bias: -300 });
    view.box([4, top, 0], [186, 5, 12], '#cbd5e1', { bias: -20 });
    [-76, -28, 20, 82].forEach((x, k) => {
      const color = k < 3 ? PHASES[k] : '#ffffff';
      view.line([[x, low, 0], [x, top, 0]], color, 2, { opacity: 0.55, bias: -10 });
      if (k < 3) view.box([x, top - 17, 0], [18, 16, 16], mix('#334155', COLORS.lamp, (rms[k] / 10) * Math.abs(phaseWave(now, k))), { bias: 10 });
      // currents of the lines are positive towards the loads (up), the neutral carries their sum back (down)
      const size = (k < 3 ? flows[k] : -sum) * scale;
      if (Math.abs(size) > 1.5) view.arrow([x, -14 - size, 0], [x, -14 + size, 0], color, 5, { bias: 60 });
      view.label([x, low, 23], 'k-strong', k < 3 ? NAMES[k] : 'netral', { dy: 18, fill: color });
    });
    view.paint(kit.layer);
    const wave = graph(50, 20, 'arus (A)');
    rms.forEach((value, k) => wave((x) => Math.SQRT2 * value * phaseWave(x, k), PHASES[k], 1.4));
    wave((x) => rms.reduce((total, value, k) => total + Math.SQRT2 * value * phaseWave(x, k), 0), '#ffffff', 2.4);
    kit.text(330, 240, 'putih: kabel netral', 'k-text', 'middle');

    const even = neutral < 1e-9;
    const none = rms.every((value) => value === 0);
    kit.text(12, 18, `Arus netral ${sig(neutral)} A`, 'k-strong');
    kit.text(388, 18, `beban ${rms.map((x) => sig(x)).join(' / ')} A`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, 'tiga beban dalam susunan bintang', 'k-text');
    kit.text(200, 272, none ? 'Tidak ada beban, tidak ada arus' : even ? 'Beban sama besar: kabel netral tidak dialiri arus' : 'Beban tidak sama: selisihnya kembali lewat netral', 'k-strong', 'middle', even ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Panah: arus saat itu. 50 Hz diperlambat ${slowed(50)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `I<sub>N</sub> = √(A² + B² + C² − AB − BC − CA) = <b>${sig(neutral)} A</b>`,
      items: [
        { label: 'Jumlah ketiga arus saat ini', value: sig(Math.abs(sum) < 1e-9 ? 0 : sum), unit: 'A' },
        { label: 'Jumlah bila dihitung biasa', value: sig(v.a + v.b + v.c), unit: 'A' },
      ],
      note: 'Beban dianggap hambatan murni. Alat elektronik menarik arus yang bentuknya bukan sinus, sehingga netralnya bisa tetap dialiri arus.',
      done: time >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { coils, line, star }[v.topic]();
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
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
