// Lanjut level: a ship and its model in the same water, a car model in a wind tunnel, and the energy use of animals.
import { ANIMALS, CAR, froude, modelSpeed, powerLaw, SHIP, tunnel, wakeLength, waterReynolds, type AnimalKey } from '../../../core/physics/scaling-laws';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, beast, clamp, COLORS, curve, GRAPH, hash, runner, span, stage, wrap } from './view';

interface Values { topic: 'ship' | 'car' | 'animal'; keep: 'froude' | 'reynolds'; ship: number; scale: number; car: number; part: number; dense: number; animal: AnimalKey; power: '34' | '23' | '1' }

const POWERS = { '34': { b: 3 / 4, name: '3/4' }, '23': { b: 2 / 3, name: '2/3' }, '1': { b: 1, name: '1' } };
const three = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 0.1 ? 2 : 3);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 142, scale: 1, yaw: 0.3, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Kapal dan modelnya, mobil di terowongan angin, atau hewan dan pemakaian energinya, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.25, pitch: [0.2, 0.65] });

  /** Logarithmic axes from 10^x0 to 10^x1 and 10^y0 to 10^y1. */
  const logAxes = (x0: number, x1: number, y0: number, y1: number, xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) => {
    const X = (value: number) => GRAPH.x + ((Math.log10(value) - x0) / (x1 - x0)) * GRAPH.width;
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (Math.log10(value) - y0) / (y1 - y0));
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, yName, 'k-muted');
    for (const [value, name] of xMarks) kit.text(X(value), GRAPH.y + GRAPH.height + 14, name, 'k-muted', 'middle');
    for (const [value, name] of yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, xName, 'k-muted', 'middle');
    return { X, Y };
  };

  /** Hull 80 px long, water moving past it and the waves that follow it; `wave` is the wave length / ship length. */
  const sailing = (y: number, wave: number, pace: number, t: number, color: string) => {
    const hull = 80;
    const bow = 74;
    const stern = bow - hull;
    view.box([0, y - 4, 0], [200, 8, 74], COLORS.water, { bias: -500, opacity: 0.75 });
    const length = wave * hull;
    const visible = length < 260;
    for (const z of [-30, -20, -10, 0, 10, 20, 30]) {
      const from = stern + 6 - Math.abs(z) * 0.6;
      view.line(span(from, -98, 50).map((x): Vec3 => [x, y + 1 + (visible ? 4.5 * Math.cos((2 * Math.PI * (x - stern)) / length) * clamp((from - x) / 12) : 0), z]), COLORS.foam, 1.3, { bias: -100, opacity: 0.8 });
    }
    for (let k = 0; k < 16; k += 1) {
      const x = 98 - wrap(hash(k) + (pace * t) / 200) * 196;
      const z = (hash(k + 40) - 0.5) * 70;
      if (Math.abs(z) > 14) view.line([[x, y + 1, z], [Math.min(98, x + 4 + pace * 0.08), y + 1, z]], '#ffffff', 1.2, { bias: -80, opacity: 0.6 });
    }
    view.prism([[stern, y + 12], [stern + 5, y - 1], [bow - 12, y - 1], [bow, y + 13]], 0, 17, color, { bias: 60 });
    view.box([stern + 18, y + 18, 0], [18, 12, 12], '#e2e8f0', { bias: 70 });
  };

  const ship = (v: Values, t: number): Readout => {
    const s = v.scale;
    const speed = modelSpeed(v.ship, s, v.keep);
    const small = SHIP / s;
    const same = v.keep === 'froude';
    const wave = wakeLength(v.ship) / SHIP;
    const modelWave = wakeLength(speed) / small;
    const [fr, frModel] = [froude(v.ship, SHIP), froude(speed, small)];
    const [re, reModel] = [waterReynolds(v.ship, SHIP), waterReynolds(speed, small)];
    sailing(48, wave, 140 * fr, t, '#ef4444');
    sailing(-48, modelWave, Math.min(400, 140 * frModel), t, '#f59e0b');
    view.label([-98, 48, 37], 'k-text', `kapal ${SHIP} m, ${v.ship} m/s`, { dy: 18, anchor: 'start' });
    view.label([-98, -48, 37], 'k-text', `model ${three(small)} m, ${three(speed)} m/s`, { dy: 18, anchor: 'start', fill: COLORS.area });
    view.paint(kit.layer);

    const { X, Y } = logAxes(0, 2, -1, 4, [[1, '1'], [10, '10'], [100, '100']], [[1, '1'], [100, '100'], [1e4, '10⁴']], 'model 1 : berapa', 'laju model (m/s)');
    for (const keep of ['froude', 'reynolds'] as const) kit.path(curve([1, 100].map((q) => [X(q), Y(modelSpeed(v.ship, q, keep))])), keep === 'froude' ? COLORS.good : COLORS.volume, keep === v.keep ? 2.6 : 1.4);
    kit.circle(X(s), Y(speed), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: Fr sama', 'k-muted', 'middle', COLORS.good);
    kit.text(326, 254, 'jingga: Re sama', 'k-muted', 'middle', COLORS.volume);
    const miss = formatNumber(s ** 1.5, 0);
    kit.text(12, 18, `Model kapal 1 : ${s}`, 'k-strong');
    kit.text(388, 18, `model ${three(speed)} m/s`, 'k-strong', 'end', same ? COLORS.good : COLORS.volume);
    kit.text(12, 34, same ? 'bilangan Froude dibuat sama' : 'bilangan Reynolds dibuat sama', 'k-text');
    kit.text(200, 272, same ? `Pola ombaknya sama, tetapi Re-nya ${miss} kali terlalu kecil` : `Re-nya sama, tetapi Fr-nya ${miss} kali terlalu besar`, 'k-strong', 'middle', same ? COLORS.good : COLORS.volume);
    kit.text(200, 288, 'Kapal dan model digambar sama panjang. Tinggi ombak hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: same ? `v<sub>model</sub> = v / √s = ${v.ship} / √${s} = <b>${three(speed)} m/s</b>` : `v<sub>model</sub> = v × s = ${v.ship} × ${s} = <b>${three(speed)} m/s</b>`,
      items: [
        { label: 'Fr kapal / model', value: `${three(fr)} / ${three(frModel)}` },
        { label: 'Re kapal / model', value: `${formatSci(re, 1)} / ${formatSci(reModel, 1)}` },
        { label: 'Panjang ombak / panjang kapal, asli dan model', value: `${three(wave)} / ${modelWave >= 1000 ? formatSci(modelWave, 1) : three(modelWave)}` },
      ],
      note: 'Air untuk kapal dan model dianggap sama: ν = 1,0 × 10⁻⁶ m²/s. Ombak dihitung untuk air yang dalam.',
    };
  };

  /** Car `length` px long in a tunnel with smooth lines of air over it. */
  const driving = (y: number, length: number, pace: number, t: number, color: string, wall: boolean) => {
    view.box([0, y - 3, 0], [204, 6, 62], wall ? '#475569' : COLORS.ground, { bias: -500 });
    if (wall) for (const x of [-101, 101]) view.line([[x, y, -30], [x, y + 58, -30], [x, y + 58, 30], [x, y, 30]], COLORS.grey, 1.6, { bias: x < 0 ? -200 : 200 });
    const high = 0.34 * length;
    const over = (x: number, up: number) => y + up + high * Math.exp(-((x / (0.52 * length)) ** 4)) * Math.exp(-up / (1.1 * length));
    for (const up of [6, 16, 28, 42]) {
      view.line(span(-99, 99, 50).map((x): Vec3 => [x, Math.min(y + 56, over(x, up)), 0]), COLORS.foam, 1, { opacity: 0.45, bias: 40 });
      for (let k = 0; k < 4; k += 1) {
        const x = 99 - wrap(k / 4 + up * 0.07 + (pace * t) / 198) * 198;
        view.line(span(x, Math.min(99, x + 4 + pace * 0.06), 3).map((q): Vec3 => [q, Math.min(y + 56, over(q, up)), 0]), '#ffffff', 2, { bias: 50 });
      }
    }
    const wide = 0.42 * length;
    view.box([0, y + 0.13 * length, 0], [length, 0.15 * length, wide], color);
    view.box([-0.05 * length, y + 0.265 * length, 0], [0.52 * length, 0.13 * length, wide * 0.86], '#cbd5e1', { bias: 2 });
    for (const dx of [-0.3, 0.3]) view.ball([dx * length, y + 0.075 * length, wide / 2], 0.085 * length, '#1e293b', { bias: 8 });
  };

  const car = (v: Values, t: number): Readout => {
    const now = tunnel(v.car, v.part, v.dense);
    driving(44, 88, 60 + v.car, t, '#ef4444', false);
    driving(-52, 88 / v.part, Math.min(320, 60 + now.wind), t, '#f59e0b', true);
    view.label([-101, 44, 31], 'k-text', `mobil ${CAR.length} m, ${v.car} m/s`, { dy: 17, anchor: 'start' });
    view.label([-101, -52, 31], 'k-text', `model ${three(CAR.length / v.part)} m, angin ${three(now.wind)} m/s`, { dy: 17, anchor: 'start', fill: COLORS.area });
    view.paint(kit.layer);

    const top = 300;
    const { X, Y } = axes(kit, GRAPH, 5, top, 'model 1 : berapa', 'angin yang perlu (m/s)');
    const limit = 0.3 * 343;
    kit.line(X(0), Y(limit), X(5), Y(limit), COLORS.bad, 1.4, '4 3');
    const last = Math.min(5, (top * v.dense) / v.car);
    kit.path(curve([1, last].map((s) => [X(s), Y(tunnel(v.car, s, v.dense).wind)])), COLORS.area, 2.2);
    kit.circle(X(v.part), Y(Math.min(top, now.wind)), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'kuning: agar Re sama', 'k-muted', 'middle', COLORS.area);
    kit.text(326, 254, 'merah: 0,3 laju bunyi', 'k-muted', 'middle', COLORS.bad);
    const fine = now.mach < 0.3;
    kit.text(12, 18, `Model mobil 1 : ${formatNumber(v.part, 1)}`, 'k-strong');
    kit.text(388, 18, `angin ${three(now.wind)} m/s`, 'k-strong', 'end', fine ? COLORS.good : COLORS.bad);
    kit.text(12, 34, v.dense === 1 ? 'udara biasa di terowongan' : `udara di terowongan ${v.dense} kali lebih rapat`, 'k-text');
    kit.text(200, 272, fine ? 'Re sama, angin di bawah 0,3 laju bunyi: bisa dipakai' : now.mach < 1 ? 'Re sama, tetapi angin terlalu dekat ke laju bunyi' : 'Angin yang diperlukan melebihi laju bunyi', 'k-strong', 'middle', fine ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'Mobil dan model digambar pada skala yang sama. Garis udara disederhanakan.', 'k-muted', 'middle');
    return {
      formulaHtml: `v<sub>model</sub> = v × s / p = ${v.car} × ${formatNumber(v.part, 1)} / ${v.dense} = <b>${three(now.wind)} m/s</b>`,
      items: [
        { label: 'Bilangan Reynolds, keduanya', value: formatSci(now.reynolds, 1) },
        { label: 'Laju angin / laju bunyi', value: formatNumber(now.mach, 2) },
        { label: 'Hambatan mobil / model', value: `${three(now.force)} / ${three(now.modelForce)}`, unit: 'N' },
      ],
      note: 'C_d 0,3 dan luas depan 2,2 m² adalah angka contoh. C_d dianggap sama, padahal di dekat laju bunyi nilainya berubah.',
    };
  };

  const animal = (v: Values, t: number): Readout => {
    const { b, name } = POWERS[v.power];
    const it = ANIMALS[v.animal];
    const law = powerLaw(b);
    const line = law.a * it.mass ** b;
    const perKg = it.power / it.mass;
    view.box([0, -43, 0], [204, 6, 90], COLORS.ground, { bias: -400 });
    beast(view, [-48, -40, 0], 74, 7, COLORS.body, '#c4b5fd', 0);
    // one kilogram of this animal: each dot that leaves is one joule, in real time
    const cube: Vec3 = [62, -24, 4];
    view.box(cube, [32, 32, 32], '#f97316');
    const life = 2.4;
    for (let k = Math.ceil((t + 40 - life) * perKg); k <= (t + 40) * perKg; k += 1) {
      const age = t + 40 - k / perKg;
      const a = 2 * Math.PI * hash(k);
      const at: Vec3 = [cube[0] + (6 + 9 * age) * Math.cos(a), cube[1] + 16 + age * 40, cube[2] + (6 + 9 * age) * Math.sin(a)];
      view.ball(at, 2.6, COLORS.area, { opacity: Number(clamp(1.2 - age / life).toFixed(2)), bias: 40 });
    }
    view.label([-48, -40, 30], 'k-text', `${it.name}, ${formatNumber(it.mass, it.mass < 1 ? 3 : 1)} kg`, { dy: 24, fill: COLORS.body });
    view.label([62, -40, 30], 'k-text', '1 kg tubuhnya', { dy: 24, fill: COLORS.volume });
    view.paint(kit.layer);

    const { X, Y } = logAxes(-2, 3, -1.3, 3.2, [[0.01, '0,01'], [1, '1'], [100, '100']], [[0.1, '0,1'], [1, '1'], [10, '10'], [100, '100'], [1000, '1.000']], 'massa (kg)', 'daya istirahat (W)');
    const reach = [0.01, 1000].map((m) => clamp(law.a * m ** b, 10 ** -1.3, 10 ** 3.2));
    kit.path(curve(reach.map((p) => [X((p / law.a) ** (1 / b)), Y(p)])), COLORS.good, 2.2);
    for (const [key, other] of Object.entries(ANIMALS)) kit.circle(X(other.mass), Y(other.power), key === v.animal ? 5 : 3, key === v.animal ? '#ffffff' : COLORS.body, '#0f172a');
    kit.text(326, 240, 'titik: hasil pengukuran', 'k-muted', 'middle', COLORS.body);
    kit.text(326, 254, `garis: pangkat ${name}`, 'k-muted', 'middle', COLORS.good);
    const ratio = it.power / line;
    const off = Math.round(Math.abs(ratio - 1) * 100);
    kit.text(12, 18, `${it.name}: ${three(it.power)} W`, 'k-strong');
    kit.text(388, 18, `${three(perKg)} W tiap kg`, 'k-strong', 'end', COLORS.area);
    kit.text(12, 34, `garis pangkat ${name} memberi ${three(line)} W`, 'k-text');
    kit.text(200, 272, off === 0 ? 'Hewan ini tepat di garis' : `Hewan ini ${off}% di ${ratio > 1 ? 'atas' : 'bawah'} garis pangkat ${name}`, 'k-strong', 'middle', off <= 20 ? COLORS.good : COLORS.volume);
    kit.text(200, 288, 'Hewan digambar sama besar. Satu titik kuning adalah 1 J.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = ${three(law.a)} × M<sup>${name}</sup> = <b>${three(line)} W</b>`,
      items: [
        { label: 'Hasil pengukuran', value: three(it.power), unit: 'W' },
        { label: 'Daya tiap kilogram', value: three(perKg), unit: 'W/kg' },
        { label: 'Selisih terbesar dari enam hewan', value: formatNumber(law.worst, 2), unit: 'kali' },
      ],
      note: 'Ini pola dari data, bukan hukum yang diturunkan. Garisnya disesuaikan hanya dengan enam hewan ini.',
    };
  };

  const run = runner<Values>({ topic: 'ship', keep: 'froude', ship: 10, scale: 25, car: 30, part: 4, dense: 1, animal: 'mouse', power: '34' }, (v, t) => {
    kit.clear();
    return { ship, car, animal }[v.topic](v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
