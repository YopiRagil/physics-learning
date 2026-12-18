// Menengah level: uniformly accelerated motion (GLBB). A car with initial velocity v0 and constant acceleration a:
// the position graph is a parabola, the velocity graph a straight line, and the area under the velocity graph is the
// displacement. When v0 and a point opposite ways the car stops for an instant and turns around.
// Positions come from x = v0 t + a t^2 / 2 (core/physics/kinematics.ts), not from integration.
import { formatFixed } from '../../../core/format';
import { acceleratedMotion, distanceTravelled, turnaroundTime } from '../../../core/physics/kinematics';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, createGraph, createRoad, mountSvg, niceRange, sample } from './view';

export const DURATION = 8; // s
const LANE_Y = 70;

export interface AcceleratedValues {
  acceleration: number;
  v0: number;
}

/** Pure physics for this scene: the turnaround (or null) and the ranges the drawing needs. */
export function computeAccelerated({ acceleration, v0 }: AcceleratedValues) {
  const turn = turnaroundTime(v0, acceleration);
  const xAtTurn = turn !== null && turn <= DURATION ? acceleratedMotion(0, v0, acceleration, turn).x : null;
  const xEnd = acceleratedMotion(0, v0, acceleration, DURATION).x;
  const xs = [0, xEnd, ...(xAtTurn === null ? [] : [xAtTurn])];
  const vEnd = acceleratedMotion(0, v0, acceleration, DURATION).v;
  return {
    turn: turn !== null && turn <= DURATION ? turn : null,
    xAtTurn,
    xRange: niceRange(xs, 10),
    vRange: niceRange([v0, vEnd, 0], 4),
  };
}

function signed(value: number, digits = 2): string {
  return value > 0 ? `+${formatFixed(value, digits)}` : formatFixed(value, digits);
}

function nature(v: number, a: number, time: number): string {
  if (a === 0) return Math.abs(v) < 1e-9 ? 'diam (v = 0, a = 0)' : 'kecepatan tetap (GLB)';
  if (Math.abs(v) < 1e-9) return time === 0 ? 'mulai dari diam' : 'berhenti sesaat (v = 0)';
  return v * a > 0 ? 'dipercepat (laju bertambah)' : 'diperlambat (laju berkurang)';
}

export function createScene(host: HTMLElement): Scene<AcceleratedValues> {
  const { root, svg } = mountSvg(host, 'Mobil dengan percepatan tetap, grafik posisi dan grafik kecepatan terhadap waktu');
  const road = createRoad(svg, [LANE_Y]);
  const car = road.addCar(COLORS.a, 'mobil', 0);
  const xGraph = createGraph(svg, { x: 44, y: 140, width: 140, height: 112, xMax: DURATION, xLabel: 't (s)', yLabel: 'x (m)', color: COLORS.a });
  const vGraph = createGraph(svg, { x: 242, y: 140, width: 140, height: 112, xMax: DURATION, xLabel: 't (s)', yLabel: 'v (m/s): luas = Δx', color: COLORS.velocity });
  const areaA = svgEl('polygon', { fill: COLORS.velocity, 'fill-opacity': 0.32 });
  const areaB = svgEl('polygon', { fill: COLORS.velocity, 'fill-opacity': 0.32 });
  const turnLine = svgEl('line', { y1: LANE_Y - 36, y2: LANE_Y + 6, stroke: COLORS.turn, 'stroke-dasharray': '3 3', visibility: 'hidden' });
  const turnLabel = svgEl('text', { class: 'lm-muted lm-halo', y: LANE_Y - 40, 'text-anchor': 'middle', fill: COLORS.turn, visibility: 'hidden' }, 'titik balik');
  const turnDotX = svgEl('circle', { r: 4, fill: COLORS.turn, stroke: '#0f172a', 'stroke-width': 1.5, visibility: 'hidden' });
  const turnDotV = svgEl('circle', { r: 4, fill: COLORS.turn, stroke: '#0f172a', 'stroke-width': 1.5, visibility: 'hidden' });
  const timeLabel = svgEl('text', { class: 'lm-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const accelLabel = svgEl('text', { class: 'lm-muted', x: 10, y: 18 });
  svg.insertBefore(areaA, vGraph.group.nextSibling);
  svg.insertBefore(areaB, vGraph.group.nextSibling);
  svg.append(accelLabel, timeLabel, turnLine, turnLabel, turnDotX, turnDotV, car.group);

  let values: AcceleratedValues;
  let calc: ReturnType<typeof computeAccelerated>;
  let t = 0;
  let done = false;

  const stateAt = (time: number) => acceleratedMotion(0, values.v0, values.acceleration, time);

  function areaPolygon(poly: SVGPolygonElement, from: number, to: number) {
    if (to - from < 1e-9) {
      poly.setAttribute('points', '');
      return;
    }
    const vFrom = stateAt(from).v;
    const vTo = stateAt(to).v;
    const mid = (vFrom + vTo) / 2;
    poly.setAttribute('fill', mid >= 0 ? COLORS.velocity : COLORS.turn);
    poly.setAttribute(
      'points',
      [
        [vGraph.px(from), vGraph.py(0)],
        [vGraph.px(from), vGraph.py(vFrom)],
        [vGraph.px(to), vGraph.py(vTo)],
        [vGraph.px(to), vGraph.py(0)],
      ]
        .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
        .join(' '),
    );
  }

  function draw() {
    const time = Math.min(t, DURATION);
    const { x, v } = stateAt(time);
    road.moveCar(car, x);
    xGraph.setSolid(sample((s) => stateAt(s).x, time, Math.max(1, Math.round(time * 8))));
    xGraph.setDot(time, x);
    vGraph.setSolid(sample((s) => stateAt(s).v, time, Math.max(1, Math.round(time * 4))));
    vGraph.setDot(time, v);
    const turn = calc.turn;
    if (turn !== null && time > turn) {
      areaPolygon(areaA, 0, turn);
      areaPolygon(areaB, turn, time);
    } else {
      areaPolygon(areaA, 0, time);
      areaPolygon(areaB, 0, 0);
    }
    const reached = turn !== null && time >= turn;
    for (const el of [turnLine, turnLabel, turnDotX, turnDotV]) el.setAttribute('visibility', reached ? 'visible' : 'hidden');
    if (turn !== null && calc.xAtTurn !== null) {
      const px = road.toPx(calc.xAtTurn).toFixed(1);
      turnLine.setAttribute('x1', px);
      turnLine.setAttribute('x2', px);
      turnLabel.setAttribute('x', px);
      turnDotX.setAttribute('cx', xGraph.px(turn).toFixed(1));
      turnDotX.setAttribute('cy', xGraph.py(calc.xAtTurn).toFixed(1));
      turnDotV.setAttribute('cx', vGraph.px(turn).toFixed(1));
      turnDotV.setAttribute('cy', vGraph.py(0).toFixed(1));
    }
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const time = Math.min(t, DURATION);
    const { x, v } = stateAt(time);
    const { acceleration, v0 } = values;
    done = t >= DURATION;
    const path = distanceTravelled(v0, acceleration, time);
    let note =
      'Percepatan adalah perubahan kecepatan tiap detik. Grafik v–t berupa garis lurus dengan kemiringan a, dan luas di bawahnya (daerah berwarna) adalah perpindahan. Grafik x–t melengkung karena kecepatan terus berubah.';
    if (calc.turn !== null) {
      note =
        `Karena a dan v₀ berlawanan arah, mobil melambat, berhenti sesaat pada t = ${formatFixed(calc.turn, 2)} s (v = 0, tetapi a tidak nol), lalu berbalik. ` +
        'Setelah titik balik, luas di bawah sumbu t dihitung negatif, jadi perpindahan lebih kecil dari jarak tempuh. ' +
        note;
    } else if (acceleration < 0 && v0 <= 0 && acceleration !== 0) {
      note = `Percepatan negatif tidak selalu berarti melambat: di sini v dan a sama-sama ke kiri, jadi laju bertambah. ${note}`;
    }
    if (time === 0) note = `Tekan Mulai untuk menjalankan mobil. ${note}`;
    else if (done) note = `Selesai setelah ${DURATION} s. ${note}`;
    return {
      formulaHtml:
        `v = v<sub>0</sub> + a · t = ${formatFixed(v0, 1)} + (${formatFixed(acceleration, 1)}) × ${formatFixed(time, 2)} = <b>${formatFixed(v, 2)}</b> m/s<br>` +
        `x = v<sub>0</sub> t + ½ a t² = <b>${formatFixed(x, 2)}</b> m`,
      items: [
        { label: 'Percepatan (a)', value: formatFixed(acceleration, 1), unit: 'm/s²' },
        { label: 'Kecepatan awal (v₀)', value: formatFixed(v0, 1), unit: 'm/s' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Kecepatan sekarang (v)', value: formatFixed(v, 2), unit: 'm/s' },
        { label: 'Sifat gerak', value: nature(v, acceleration, time) },
        { label: 'Posisi (x, dari x₀ = 0)', value: formatFixed(x, 2), unit: 'm' },
        { label: 'Perpindahan (luas bertanda di bawah grafik v–t)', value: signed(x, 2), unit: 'm' },
        { label: 'Jarak tempuh', value: formatFixed(path, 2), unit: 'm' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeAccelerated(values);
    road.setRange(calc.xRange.lo, calc.xRange.hi, calc.xRange.step);
    xGraph.setYRange(calc.xRange.lo, calc.xRange.hi, calc.xRange.step);
    vGraph.setYRange(calc.vRange.lo, calc.vRange.hi, calc.vRange.step);
    xGraph.setGhost(sample((s) => stateAt(s).x, DURATION, 40));
    vGraph.setGhost(sample((s) => stateAt(s).v, DURATION, 2));
    accelLabel.textContent = `GLBB: a = ${formatFixed(values.acceleration, 1)} m/s² (tetap)`;
  }

  return {
    update(next: AcceleratedValues) {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt;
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
