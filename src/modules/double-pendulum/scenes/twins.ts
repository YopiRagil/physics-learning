// Menengah level: two pendulums whose first angle differs by delta, and the distance between their lower bobs against time.
import { DEFAULT_PARAMS, separation } from '../../../core/physics/double-pendulum';
import { svgEl } from '../../../core/svg';
import type { ReadoutItem, Scene } from '../../../core/types';
import { COLORS, DURATION, SAMPLE, atRest, distance, drawDot, drawPendulum, drawStand, drawTrail, fixed, mountStage, plain, playedScene, runAt } from './view';
import type { Run } from './view';

interface Values {
  theta1: number;
  delta: string;
}

const P = DEFAULT_PARAMS;
const THETA2 = -10; // degrees, the same for both pendulums
const THRESHOLD = 0.5; // m
// Both pendulums hang on one axle, B just in front of A, so they can swing past each other.
const FRAME_A = { scale: 47, z: -6 };
const FRAME_B = { scale: 47, z: 6, bias: 200 };
const PLOT = { x: 246, y: 60, width: 138, height: 160, max: 4 };

const plotX = (t: number): number => PLOT.x + (t / DURATION) * PLOT.width;
const plotY = (d: number): number => PLOT.y + PLOT.height * (1 - d / PLOT.max);

export function createScene(host: HTMLElement): Scene<Values> {
  const label = 'Dua bandul ganda dengan sudut awal hampir sama, dan grafik jarak bandul bawahnya terhadap waktu';
  const stage = mountStage(host, label, { cx: 105, cy: 132, scale: 1, yaw: 0.15, pitch: 0.16 }, { yaw: 0.8, pitch: [0.08, 0.5] });
  const { kit, view } = stage;
  // Distances for the current pair of runs, computed once per pair.
  let pair: { a: Run['states']; b: Run['states']; gaps: number[]; crossing: number } | null = null;

  function compare(a: Run['states'], b: Run['states']) {
    if (!pair || pair.a !== a || pair.b !== b) {
      const gaps = a.map((s, i) => separation(P, s, b[i]));
      pair = { a, b, gaps, crossing: gaps.findIndex((d) => d > THRESHOLD) };
    }
    return pair;
  }

  function drawPlot(gaps: number[], index: number, crossed: number | null): void {
    const bottom = PLOT.y + PLOT.height;
    kit.text(PLOT.x + PLOT.width / 2, 28, 'Jarak bandul bawah (m)', 'k-text', 'middle');
    for (let d = 0; d <= PLOT.max; d++) {
      kit.line(PLOT.x, plotY(d), PLOT.x + PLOT.width, plotY(d), 'rgba(148,163,184,0.2)', 1);
      kit.text(PLOT.x - 5, plotY(d) + 3, String(d), 'k-muted', 'end');
    }
    for (let t = 0; t <= DURATION; t += 10) kit.text(plotX(t), bottom + 14, String(t), 'k-muted', 'middle');
    kit.text(PLOT.x + PLOT.width / 2, bottom + 28, 'waktu (s)', 'k-muted', 'middle');
    kit.line(PLOT.x, plotY(THRESHOLD), PLOT.x + PLOT.width, plotY(THRESHOLD), COLORS.mark, 1, '4 3');
    kit.text(PLOT.x - 5, plotY(THRESHOLD) + 3, '0,5', 'k-muted', 'end', COLORS.mark);
    kit.line(PLOT.x, PLOT.y, PLOT.x, bottom, '#94a3b8', 1);
    const points = gaps.slice(0, index + 1).map((d, i) => `${plotX(i * SAMPLE).toFixed(1)},${plotY(d).toFixed(1)}`);
    kit.layer.append(svgEl('polyline', { class: 'dpe-curve', points: points.join(' '), stroke: '#f472b6' }));
    if (crossed !== null) {
      kit.line(plotX(crossed), PLOT.y - 4, plotX(crossed), bottom, COLORS.mark, 1, '2 3');
      kit.text(plotX(crossed), PLOT.y - 9, `${fixed(crossed, 2)} s`, 'k-muted', 'middle', COLORS.mark);
    }
  }

  return playedScene<Values>(stage, { theta1: 120, delta: '0.01' }, ({ theta1, delta }, time) => {
    const other = theta1 + Number(delta);
    const a = runAt(P, atRest(theta1, THETA2), time);
    const b = runAt(P, atRest(other, THETA2), time);
    const { gaps, crossing } = compare(a.states, b.states);
    const index = a.index;
    const crossed = crossing >= 0 && crossing <= index ? crossing * SAMPLE : null;

    drawStand(view, 104, 12);
    drawTrail(view, FRAME_A, P, a, COLORS.first, 1, false);
    drawTrail(view, FRAME_B, P, b, COLORS.second, 1, false);
    // Pendulum A is drawn larger so it stays visible behind B while they overlap.
    drawPendulum(view, FRAME_A, P, a.shown, { rod: COLORS.first, upper: COLORS.first, lower: COLORS.first, radius1: 7, radius2: 9 });
    drawPendulum(view, FRAME_B, P, b.shown, { rod: COLORS.second, upper: COLORS.second, lower: COLORS.second, radius1: 4, radius2: 5 });
    view.paint(kit.layer);
    drawPlot(gaps, index, crossed);

    kit.text(10, 18, `t = ${fixed(time, 1)} s`, 'k-strong');
    drawDot(kit, 14, 266, 5, COLORS.first);
    kit.text(24, 270, `A: θ₁ awal = ${plain(theta1)}°`);
    drawDot(kit, 14, 284, 5, COLORS.second);
    kit.text(24, 288, `B: θ₁ awal = ${plain(other)}°`);

    let first: ReadoutItem = { label: 'Jarak pertama kali > 0,5 m', value: 'belum terjadi' };
    if (crossed !== null) first = { ...first, value: fixed(crossed, 2), unit: 's' };
    else if (time >= DURATION) first = { ...first, value: 'tidak terjadi sampai akhir' };
    return {
      formulaHtml: `θ<sub>1</sub> awal: A = <b>${plain(theta1)}°</b>, B = <b>${plain(other)}°</b> (beda δ = ${plain(Number(delta))}°); θ<sub>2</sub> awal keduanya ${plain(THETA2)}°`,
      items: [
        { label: 'Waktu', value: fixed(time, 1), unit: 's' },
        { label: 'Jarak bandul bawah A dan B', value: distance(gaps[index]), unit: 'm' },
        { label: 'Jarak terbesar sejauh ini', value: distance(gaps.slice(0, index + 1).reduce((m, d) => Math.max(m, d), 0)), unit: 'm' },
        first,
      ],
      note: 'Batas 0,5 m dipilih untuk contoh ini; batas lain memberi waktu lain. Angkanya hasil perhitungan komputer untuk bandul ideal, bukan ramalan untuk bandul nyata.',
    };
  });
}
