// Lanjut level: one dark line in the light of a star. Its place tells the speed, its width tells the heat, its wings the collisions.
import { collisionTime, dopplerShift, gaussShape, LINES, lorentzShape, normalQuantile, thermalSpeed, thermalWidth, voigtShape, voigtWidth } from '../../../core/physics/spectroscopy';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, fraction, GRAPH, hash, niceMax, stage, waveColor } from './view';

interface Values {
  topic: 'shift' | 'heat' | 'press';
  line: string;
  speed: number; // km/s, away from us
  kelvin: number;
  collide: number; // pm, Lorentzian width
}

const END = 6; // s
const ATOMS = 44;
const DEPTH = 0.8; // every line is drawn equally deep
const SPREAD = Array.from({ length: ATOMS }, (_, i) => normalQuantile((i + 0.5) / ATOMS));
const pm = (value: number) => formatNumber(value, Math.abs(value) < 10 ? 2 : Math.abs(value) < 100 ? 1 : 0);
const signed = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${pm(Math.abs(value))}`;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Bintang yang bergerak, atom gas yang berlarian, atau gelombang yang terputus tumbukan, dengan bentuk garis spektrumnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.1, 0.8] });
  let v: Values = { topic: 'shift', line: 'h', speed: 100, kelvin: 10000, collide: 20 };
  let played: number | null = null;

  const dish = () => {
    view.cylinder([98, -50, 0], 5, 34, '#475569');
    view.box([96, -4, 0], [34, 15, 15], '#cbd5e1');
    view.box([78, -4, 0], [3, 19, 19], COLORS.glass);
    view.label([96, -50, 0], 'k-muted', 'teleskop', { dy: 16 });
  };

  const star = (time: number, color: string) => {
    const x = -60 - (v.speed / 300) * 24 * (time / END); // away from the telescope is to the left
    view.box([4, -53, 0], [222, 5, 60], '#1e293b', { bias: -400 });
    view.ball([x, -4, 0], 24, '#fde68a');
    if (v.speed) view.arrow([x, 30, 0], [x - (v.speed / 300) * 34 - Math.sign(v.speed) * 8, 30, 0], v.speed > 0 ? COLORS.away : COLORS.toward, 3, { bias: 60 });
    const wave = 15 * (1 + v.speed / 700); // drawn stretch, strongly exaggerated
    const [from, to] = [x + 26, 76];
    const wavePath = Array.from({ length: 121 }, (_, i): Vec3 => { const p = from + ((to - from) * i) / 120; return [p, -4 + 9 * Math.sin((2 * Math.PI * (p - 34 * time)) / wave), 0]; });
    view.line(wavePath, v.speed === 0 ? color : v.speed > 0 ? COLORS.away : COLORS.toward, 2, { bias: 40 });
    view.label([x, -30, 0], 'k-muted', 'bintang', { dy: 14 });
    dish();
  };

  const gas = (time: number, sigma: number) => {
    view.box([-24, -4, 0], [150, 88, 70], '#38bdf8', { opacity: 0.1, bias: -200 });
    const pace = sigma / 300; // px/s for one standard deviation, real speeds divided by the same number
    for (let k = 0; k < ATOMS; k += 1) {
      const along = SPREAD[k];
      const lane = (n: number) => 2 * Math.abs(2 * fraction(n / 2) - 1) - 1; // back and forth, -1..1
      // each atom keeps its speed along the line of sight while it is shown; it re-enters at the other side
      const x = -24 + 142 * (fraction(hash(k) + (along * pace * time) / 142) - 0.5);
      const y = -4 + 38 * lane(hash(k + 60) * 2 + (0.3 * pace * time * (hash(k + 7) - 0.5)) / 38);
      const z = 30 * lane(hash(k + 90) * 2 + (0.3 * pace * time * (hash(k + 8) - 0.5)) / 30);
      const fast = Math.max(-1, Math.min(1, along / 1.6));
      const color = fast > 0.25 ? COLORS.toward : fast < -0.25 ? COLORS.away : COLORS.idle;
      view.ball([x, y, z], 4, color);
      if (Math.abs(along) > 0.4) view.arrow([x, y, z], [x + along * 13, y, z], color, 1.6, { opacity: 0.75 });
    }
    view.arrow([54, 48, 0], [92, 48, 0], COLORS.idle, 2.5, { bias: 100 });
    view.label([72, 48, 0], 'k-muted', 'ke teleskop', { dy: -8 });
  };

  const collisions = (time: number, color: string) => {
    view.box([-6, -53, 0], [206, 5, 84], '#1e293b', { bias: -400 });
    // longer undisturbed trains for a narrower line
    const length = v.collide ? Math.min(400, 1500 / v.collide) : Infinity;
    [-24, 0, 24].forEach((z, lane) => {
      const y = 4 + (lane - 1) * -14;
      view.ball([-92, y, z], 8, COLORS.hot);
      const travelled = 40 * time;
      const phase = (s: number) => (Number.isFinite(length) ? 2 * Math.PI * hash(Math.floor(s / length) * 7 + lane * 31 + 500) : 0);
      const points: Vec3[] = [];
      let last = NaN;
      const flush = () => { view.line([...points], color, 1.8, { bias: 20 }); points.length = 0; };
      for (let i = 0; i <= 176; i += 1) {
        const s = i - travelled; // place along the train, fixed to the wave
        const cell = Number.isFinite(length) ? Math.floor(s / length) : 0;
        if (cell !== last && points.length) { flush(); view.ball([-82 + i, y, z], 3, COLORS.lorentz, { bias: 50 }); }
        last = cell;
        points.push([-82 + i, y + 7 * Math.sin((2 * Math.PI * s) / 13 + phase(s)), z]);
      }
      flush();
    });
    view.label([-92, -10, 24], 'k-muted', 'atom', { dy: 22 });
  };

  const draw = (): Readout => {
    const time = played ?? 0;
    const line = LINES[v.line];
    const color = waveColor(line.rest);
    const heat = thermalWidth(line, v.kelvin);
    const sigma = thermalSpeed(line, v.kelvin);
    const shift = v.topic === 'shift' ? dopplerShift(line, v.speed) : 0;
    const lorentz = v.topic === 'press' ? v.collide : 0;
    const full = voigtWidth(heat, lorentz);
    kit.clear();
    if (v.topic === 'shift') star(time, color);
    else if (v.topic === 'heat') gas(time, sigma);
    else collisions(time, color);
    view.paint(kit.layer);

    // the line itself
    const half = v.topic === 'shift' ? 800 : v.topic === 'heat' ? niceMax(thermalWidth(line, 30000)) : niceMax(1.6 * full); // pm
    const X = (d: number) => GRAPH.x + ((d + half) / (2 * half)) * GRAPH.width;
    const Y = (light: number) => GRAPH.y + GRAPH.height * (1 - light);
    kit.text(256, 54, 'terang bintang (%)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const p of [50, 100]) kit.text(GRAPH.x - 5, Y(p / 100) + 3.5, String(p), 'k-muted', 'end');
    for (const d of [-half, 0, half]) kit.text(X(d), Y(0) + 14, d ? `${d > 0 ? '+' : '−'}${formatNumber(Math.abs(d), 2)}` : '0', 'k-muted', 'middle');
    kit.text(330, Y(0) + 28, 'selisih λ (pm)', 'k-muted', 'middle');
    const steps = 160;
    const curve = (f: (d: number) => number) => Array.from({ length: steps + 1 }, (_, i) => { const d = -half + (2 * half * i) / steps; return `${i ? 'L' : 'M'} ${X(d).toFixed(1)} ${Y(1 - DEPTH * f(d)).toFixed(1)}`; }).join(' ');
    if (v.topic === 'press' && v.collide > 0) {
      kit.path(curve((d) => gaussShape(d, heat)), COLORS.gauss, 1.2);
      kit.path(curve((d) => lorentzShape(d, lorentz)), COLORS.lorentz, 1.2);
    }
    if (v.topic === 'shift') kit.line(X(0), GRAPH.y, X(0), Y(0), COLORS.idle, 1, '4 3');
    // a narrow line can fall between the steps, so its centre is drawn explicitly
    const own = (d: number) => voigtShape(d - shift, heat, lorentz);
    const grid = [...Array.from({ length: steps + 1 }, (_, i) => -half + (2 * half * i) / steps), ...[-1, -0.5, -0.25, 0, 0.25, 0.5, 1].map((k) => shift + k * full)].filter((d) => Math.abs(d) <= half).sort((a, b) => a - b);
    kit.path(grid.map((d, i) => `${i ? 'L' : 'M'} ${X(d).toFixed(1)} ${Y(1 - DEPTH * own(d)).toFixed(1)}`).join(' '), color, 2.2);
    if (v.topic !== 'shift') { const y = Y(1 - DEPTH / 2); kit.line(X(-full / 2), y, X(full / 2), y, '#ffffff', 1.4); }
    kit.text(330, 240, v.topic === 'shift' ? 'putus-putus: di lab' : v.topic === 'heat' ? 'putih: lebar garis' : v.collide ? 'biru: panas saja' : 'putih: lebar garis', 'k-muted', 'middle');

    if (v.topic === 'press' && v.collide) kit.text(330, 253, 'jingga: tumbukan saja', 'k-muted', 'middle');

    const speeds = `${formatNumber(Math.abs(v.speed), 0)} km/s`;
    const title = v.topic === 'shift' ? (v.speed ? `Bintang ${v.speed > 0 ? 'menjauh' : 'mendekat'} ${speeds}` : 'Bintang tidak mendekat atau menjauh')
      : v.topic === 'heat' ? `Gas ${line.atom}, ${formatNumber(v.kelvin, 0)} K` : `Tumbukan melebarkan ${formatNumber(v.collide, 0)} pm`;
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, v.topic === 'shift' ? `geser ${signed(shift)} pm` : `lebar ${pm(full)} pm`, 'k-strong', 'end', color);
    kit.text(12, 34, v.topic === 'heat' ? `laju acak searah pandangan ${formatFixed(sigma / 1000, 2)} km/s` : v.topic === 'press' ? `${line.name}, ${formatNumber(v.kelvin, 0)} K: panas saja ${pm(heat)} pm` : `garis ${line.name}, di laboratorium ${formatFixed(line.rest, 2)} nm`, 'k-text');
    const status = v.topic === 'shift' ? (v.speed > 0 ? 'Garis bergeser ke merah: bintang menjauh' : v.speed < 0 ? 'Garis bergeser ke biru: bintang mendekat' : 'Garis tepat di tempat laboratorium')
      : v.topic === 'heat' ? 'Biru mendekat, merah menjauh: garisnya melebar'
        : !v.collide ? 'Tanpa tumbukan: hanya gerak panas yang melebarkan' : v.collide > heat ? 'Tumbukan lebih menentukan: sayap garisnya panjang' : 'Gerak panas lebih menentukan lebar garisnya';
    kit.text(200, 272, status, 'k-strong', 'middle', v.topic === 'shift' && v.speed ? (v.speed > 0 ? COLORS.away : COLORS.toward) : COLORS.good);
    kit.text(200, 288, v.topic === 'shift' ? 'Regangan dan warna gelombang di gambar sangat dilebihkan.' : v.topic === 'heat' ? 'Semua garis digambar sama dalam. Gerak atom sangat diperlambat.' : v.collide ? 'Bola jingga: gelombang terputus tumbukan. Kedalaman digambar sama.' : 'Gelombang tidak pernah terputus. Kedalaman digambar sama.', 'k-muted', 'middle');
    const formulaHtml = v.topic === 'shift' ? `Δλ = λ₀ v / c = ${formatFixed(line.rest, 2)} nm × ${v.speed < 0 ? '−' : ''}${formatNumber(Math.abs(v.speed), 0)} / 299.792 = <b>${signed(shift)} pm</b>`
      : v.topic === 'heat' ? `Δλ<sub>D</sub> = λ₀ √(8 k T ln 2 / (m c²)) = <b>${pm(heat)} pm</b>`
        : `Δλ ≈ 0,534 Δλ<sub>L</sub> + √(0,217 Δλ<sub>L</sub>² + Δλ<sub>D</sub>²) = <b>${pm(full)} pm</b>`;
    const time0 = v.collide ? collisionTime(line, v.collide) * 1e12 : 0;
    return {
      formulaHtml,
      items: v.topic === 'shift'
        ? [{ label: 'Garis di laboratorium', value: formatFixed(line.rest, 2), unit: 'nm' }, { label: 'Garis pada bintang', value: formatFixed(line.rest + shift / 1000, 2), unit: 'nm' }, { label: 'Pergeseran', value: signed(shift), unit: 'pm' }]
        : v.topic === 'heat'
          ? [{ label: 'Lebar garis', value: pm(heat), unit: 'pm' }, { label: 'Massa atom', value: formatNumber(line.mass, 2), unit: 'u' }, { label: 'Laju acak searah pandangan', value: formatFixed(sigma / 1000, 2), unit: 'km/s' }]
          : [{ label: 'Lebar seluruhnya', value: pm(full), unit: 'pm' }, { label: 'Dari gerak panas', value: pm(heat), unit: 'pm' }, { label: 'Waktu rata-rata antartumbukan', value: v.collide ? pm(time0) : '–', unit: v.collide ? 'ps' : undefined }],
      note: 'Putaran bintang, gerak gas skala besar, dan lebar alat tidak dihitung. Apakah garis ini benar-benar tampak pada suhu itu juga tidak dihitung.',
      done: played !== null && played >= END,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
