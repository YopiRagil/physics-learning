// Lanjut level: a chase. Car A drives at constant velocity from x = 0 and tries to catch car B, which starts a gap
// ahead and accelerates. Where the position graphs cross, the cars are side by side: there can be none, one, or two
// such meetings (A overtakes B, then the accelerating B catches up again).
// Positions come from closed formulas (core/physics/kinematics.ts), not from integration.
import { formatFixed } from '../../../core/format';
import { chase } from '../../../core/physics/kinematics';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, createGraph, createRoad, mountSvg, niceRange, sample } from './view';

const LANE_B = 54;
const LANE_A = 88;
const NO_MEETING_DURATION = 20; // s
const MAX_REAL_SECONDS = 20; // a longer run is played faster so the learner never waits more than this

export interface ChaseValues {
  gap: number;
  vA: number;
  vB0: number;
  aB: number;
}

/** Pure physics for this scene: the run length (an even number of seconds, 1.3 times the last meeting so every meeting shows; long runs are played faster) and the road range. */
export function computeChase(values: ChaseValues) {
  const model = chase(values);
  const last = model.times.length > 0 ? model.times[model.times.length - 1] : null;
  const duration = last === null ? NO_MEETING_DURATION : Math.max(10, Math.ceil((last * 1.3) / 2) * 2);
  const farthest = Math.max(model.positionA(duration), model.positionB(duration));
  return { model, duration, range: niceRange([0, farthest], 20) };
}

function meetingText(times: number[], tangent: boolean, model: ReturnType<typeof chase>): string {
  if (times.length === 0) return 'tidak pernah bertemu';
  const at = (t: number): string => `t = ${formatFixed(t, 2)} s di x = ${formatFixed(model.positionA(t), 1)} m`;
  if (tangent) return `hanya bersinggungan: ${at(times[0])}`;
  if (times.length === 1) return at(times[0]);
  return `${at(times[0])}; lalu ${at(times[1])}`;
}

function explain(values: ChaseValues, times: number[], tangent: boolean): string {
  const closing = values.vA - values.vB0;
  if (times.length === 2) {
    return 'A menyusul B pada pertemuan pertama, lalu B yang terus dipercepat menyusul balik pada pertemuan kedua. Dua kali bertemu mungkin karena posisi B berbentuk parabola, sedangkan posisi A garis lurus: keduanya bisa berpotongan dua kali.';
  }
  if (tangent) return 'Garis A hanya menyentuh parabola B: A tepat menyamai B satu saat, lalu B kembali di depan. Kalau A sedikit lebih lambat, mereka tidak bertemu; sedikit lebih cepat, mereka bertemu dua kali.';
  if (times.length === 1) return 'Percepatan B nol, jadi kedua posisi berupa garis lurus dan hanya berpotongan satu kali: A menyusul B lalu terus di depan.';
  if (closing <= 0) return 'Sejak awal A tidak lebih cepat dari B, dan B tidak melambat, jadi jarak keduanya hanya bertambah: tidak pernah bertemu.';
  return 'A sempat mendekat, tetapi B yang terus dipercepat lebih dulu menjauh: selisih posisi tidak pernah mencapai nol, jadi tidak bertemu.';
}

export function createScene(host: HTMLElement): Scene<ChaseValues> {
  const { root, svg } = mountSvg(host, 'Dua mobil berkejaran: mobil A berkecepatan tetap dan mobil B dipercepat, dengan grafik posisi keduanya');
  const road = createRoad(svg, [LANE_B, LANE_A]);
  const carB = road.addCar(COLORS.b, 'B', 0);
  const carA = road.addCar(COLORS.a, 'A', 1);
  const graph = createGraph(svg, { x: 48, y: 150, width: 326, height: 100, xMax: 10, xLabel: 't (s)', yLabel: 'x (m): garis A lurus, kurva B melengkung', color: COLORS.a });
  const ghostB = svgEl('polyline', { class: 'lm-ghost', stroke: COLORS.b });
  const solidB = svgEl('polyline', { class: 'lm-curve', stroke: COLORS.b });
  const dotB = svgEl('circle', { r: 4.5, fill: COLORS.b, stroke: '#0f172a', 'stroke-width': 1.5 });
  const meetLines = [0, 1].map(() => svgEl('line', { y1: LANE_B - 30, y2: LANE_A + 6, stroke: '#f8fafc', 'stroke-dasharray': '3 3', visibility: 'hidden' }));
  const meetDots = [0, 1].map(() => svgEl('circle', { r: 5, fill: '#f8fafc', stroke: '#0f172a', 'stroke-width': 1.5, visibility: 'hidden' }));
  const meetLabels = [0, 1].map((i) => svgEl('text', { class: 'lm-strong lm-halo', 'text-anchor': 'middle', visibility: 'hidden' }, String(i + 1)));
  const timeLabel = svgEl('text', { class: 'lm-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'lm-muted', x: 10, y: 18 }, 'A: kecepatan tetap · B: dipercepat'),
    timeLabel,
    ghostB,
    solidB,
    dotB,
    ...meetLines,
    ...meetDots,
    ...meetLabels,
    carB.group,
    carA.group,
  );

  let values: ChaseValues;
  let calc: ReturnType<typeof computeChase>;
  let t = 0;
  let done = false;
  let rate = 1; // simulated seconds per real second

  function draw() {
    const { model, duration } = calc;
    const time = Math.min(t, duration);
    road.moveCar(carA, model.positionA(time));
    road.moveCar(carB, model.positionB(time));
    const count = Math.max(1, Math.round(time * 4));
    graph.setSolid(sample(model.positionA, time, count));
    graph.setDot(time, model.positionA(time));
    solidB.setAttribute('points', sample(model.positionB, time, count).map(([s, v]) => `${graph.px(s).toFixed(1)},${graph.py(v).toFixed(1)}`).join(' '));
    dotB.setAttribute('cx', graph.px(time).toFixed(1));
    dotB.setAttribute('cy', graph.py(model.positionB(time)).toFixed(1));
    model.times.forEach((meet, i) => {
      const shown = time >= meet;
      const x = model.positionA(meet);
      meetLines[i].setAttribute('x1', road.toPx(x).toFixed(1));
      meetLines[i].setAttribute('x2', road.toPx(x).toFixed(1));
      meetDots[i].setAttribute('cx', graph.px(meet).toFixed(1));
      meetDots[i].setAttribute('cy', graph.py(x).toFixed(1));
      meetLabels[i].setAttribute('x', graph.px(meet).toFixed(1));
      meetLabels[i].setAttribute('y', Math.max(graph.py(x) - 9, 164).toFixed(1));
      for (const el of [meetLines[i], meetDots[i], meetLabels[i]]) el.setAttribute('visibility', shown ? 'visible' : 'hidden');
    });
    for (let i = model.times.length; i < 2; i += 1) for (const el of [meetLines[i], meetDots[i], meetLabels[i]]) el.setAttribute('visibility', 'hidden');
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const { model, duration } = calc;
    const time = Math.min(t, duration);
    done = t >= duration;
    const xA = model.positionA(time);
    const xB = model.positionB(time);
    const gap = xB - xA;
    const vB = values.vB0 + values.aB * time;
    let note = explain(values, model.times, model.tangent);
    if (rate > 1) note = `${note} Waktu pada layar berjalan ${formatFixed(rate, 1)} kali lebih cepat dari waktu sebenarnya supaya tidak terlalu lama.`;
    if (time === 0) note = `Tekan Mulai untuk menjalankan kedua mobil. ${note}`;
    else if (done) note = `Selesai setelah ${formatFixed(duration, 0)} s. ${note}`;
    return {
      formulaHtml:
        'x<sub>A</sub> = v<sub>A</sub> · t, x<sub>B</sub> = d + v<sub>B0</sub> t + ½ a<sub>B</sub> t²<br>' +
        `x<sub>A</sub> = <b>${formatFixed(xA, 1)}</b> m, x<sub>B</sub> = <b>${formatFixed(xB, 1)}</b> m<br>` +
        'bertemu bila x<sub>A</sub> = x<sub>B</sub>: ½ a<sub>B</sub> t² − (v<sub>A</sub> − v<sub>B0</sub>) t + d = 0',
      items: [
        { label: 'Jarak awal (d, B di depan A)', value: formatFixed(values.gap, 0), unit: 'm' },
        { label: 'Kecepatan A (v_A)', value: formatFixed(values.vA, 1), unit: 'm/s' },
        { label: 'Kecepatan awal B (v_B0)', value: formatFixed(values.vB0, 1), unit: 'm/s' },
        { label: 'Percepatan B (a_B)', value: formatFixed(values.aB, 1), unit: 'm/s²' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Kecepatan B sekarang', value: formatFixed(vB, 2), unit: 'm/s' },
        { label: 'Posisi A (x_A)', value: formatFixed(xA, 1), unit: 'm' },
        { label: 'Posisi B (x_B)', value: formatFixed(xB, 1), unit: 'm' },
        { label: gap >= 0 ? 'B di depan A sejauh' : 'A di depan B sejauh', value: formatFixed(Math.abs(gap), 1), unit: 'm' },
        { label: 'Pertemuan', value: meetingText(model.times, model.tangent, model) },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeChase(values);
    const { model, duration, range } = calc;
    rate = Math.max(1, duration / MAX_REAL_SECONDS);
    road.setRange(range.lo, range.hi, range.step);
    graph.setXMax(duration);
    graph.setYRange(range.lo, range.hi, range.step);
    graph.setGhost(sample(model.positionA, duration, 2));
    ghostB.setAttribute('points', sample(model.positionB, duration, 40).map(([s, v]) => `${graph.px(s).toFixed(1)},${graph.py(v).toFixed(1)}`).join(' '));
  }

  return {
    update(next: ChaseValues) {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt * rate;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
