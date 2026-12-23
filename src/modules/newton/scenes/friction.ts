// Menengah level: a block let go from rest on a (possibly flat) incline, pulled up the slope by a force, with
// static and kinetic friction. Static friction adjusts to the pull up to mu_s N; beyond that the block slides.
// Positive numbers point up the slope. Position follows s = a t^2 / 2 exactly.
import { slidingOnIncline, timeToTravel } from '../../../core/physics/newton';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d, floor, forceArrow } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

export const LIMIT_M = 3.5; // the block may travel this far up or down the slope before the run ends
const SLOPE_M = 8; // drawn slope length
const PX_PER_M = 35;
const START_M = 4; // block starts at this distance along the slope
const FOOT_X = -140; // foot of the slope, px from the middle
const DEPTH = 56; // px, slope
const HALF = { length: 18, height: 12 };
const ARROW_MAX = 46;

const STATE_TEXT: Record<string, string> = { diam: 'Diam', naik: 'Meluncur naik', turun: 'Meluncur turun' };

/** Pure physics for this scene. mass kg, force N, angle degrees. Returns the incline result plus `duration` (s). */
export function computeFriction({ mass, force, angle, muS, muK }: { mass: number; force: number; angle: number; muS: number; muK: number }) {
  const result = slidingOnIncline({ mass, appliedForce: force, angleDeg: angle, muStatic: muS, muKinetic: muK });
  const duration = result.state === 'diam' ? Infinity : timeToTravel(LIMIT_M, 0, Math.abs(result.acceleration));
  return { ...result, duration };
}

export interface FrictionValues {
  mass: number;
  force: number;
  angle: number;
  muS: number;
  muK: number;
}

export function createScene(host: HTMLElement): Scene<FrictionValues> {
  const { root, svg } = mountSvg(host, 'Balok di bidang miring dengan gesekan dan diagram gaya');

  const info = svgEl('text', { class: 'nw-muted', x: 10, y: 18 });
  const stateLabel = svgEl('text', { class: 'nw-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const timeLabel = svgEl('text', { class: 'nw-muted', x: 390, y: 34, 'text-anchor': 'end' });

  svg.append(
    info,
    stateLabel,
    timeLabel,
    svgEl('text', { class: 'nw-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Panjang panah memakai satu skala. Positif = ke atas lereng.'),
  );
  const picture = createPicture3d(svg, { cx: 200, cy: 238, scale: 1, yaw: -0.25, pitch: 0.28 }, (view) => {
    const theta = (values.angle * Math.PI) / 180;
    const u: Vec3 = [Math.cos(theta), Math.sin(theta), 0]; // up the slope
    const n: Vec3 = [-Math.sin(theta), Math.cos(theta), 0]; // out of the surface
    const length = SLOPE_M * PX_PER_M;
    floor(view, -172, 184, 0, 110, COLORS.ground);
    if (values.angle > 0) {
      const top: [number, number] = [FOOT_X + length * u[0], length * u[1]];
      view.prism([[FOOT_X, 0], [top[0], 0], top], 0, DEPTH, COLORS.table, { bias: -500 });
      view.label([FOOT_X + 78, 0, DEPTH / 2], 'nw-muted', `θ = ${formatNumber(values.angle, 0)}°`, { dy: -5 });
    }
    const along = (START_M + slide().s) * PX_PER_M;
    const at = (up: number, out: number): Vec3 => [FOOT_X + u[0] * (along + up) + n[0] * out, u[1] * (along + up) + n[1] * out, 0];
    view.box(at(0, HALF.height), [2 * HALF.length, 2 * HALF.height, 30], COLORS.block, { turn: theta });
    const scale = ARROW_MAX / Math.max(calc.weight, calc.normal, values.force, Math.abs(calc.friction), 1e-9);
    forceArrow(view, at(0, HALF.height), [0, -1, 0], calc.weight * scale, COLORS.weight, 'W', 'nw-strong');
    forceArrow(view, at(0, HALF.height), n, calc.normal * scale, COLORS.normal, 'N', 'nw-strong');
    forceArrow(view, at(HALF.length, HALF.height), u, values.force * scale, COLORS.applied, 'F', 'nw-strong');
    const way = Math.sign(calc.friction || 1);
    forceArrow(view, at(0, 0), [u[0] * way, u[1] * way, 0], Math.abs(calc.friction) * scale, COLORS.friction, 'f', 'nw-strong');
  }, 'nw-halo', { pitch: [0.1, 1.2] });

  let values: FrictionValues;
  let calc: ReturnType<typeof computeFriction>;
  let t = 0;
  let done = false;

  function slide() {
    if (calc.state === 'diam') return { time: 0, s: 0, reached: false };
    const reached = t >= calc.duration;
    const time = reached ? calc.duration : t;
    const s = reached ? Math.sign(calc.acceleration) * LIMIT_M : 0.5 * calc.acceleration * time * time;
    return { time, s, reached };
  }

  function draw() {
    picture.redraw();
    info.textContent = `m = ${formatNumber(values.mass, 1)} kg · θ = ${formatNumber(values.angle, 0)}°`;
    stateLabel.textContent = STATE_TEXT[calc.state];
    timeLabel.textContent = `t = ${formatFixed(slide().time, 2)} s`;
  }

  function readout() {
    const { time, reached } = slide();
    // Nothing can move while static friction holds, so the clock is not left running for nothing.
    done = reached || calc.state === 'diam';
    const f = (n: number) => formatFixed(n, 2);
    const parts = `${f(values.force)} − ${f(calc.parallel)}`;
    const formulaHtml =
      calc.state === 'diam'
        ? `|f<sub>s</sub>| = |F − m g sin θ| = |${parts}| = <b>${f(Math.abs(calc.friction))}</b> N ≤ μ<sub>s</sub> N = ${f(calc.maxStatic)} N${calc.friction === 0 ? '' : calc.friction < 0 ? ' (ke bawah lereng)' : ' (ke atas lereng)'}`
        : `m a = F − m g sin θ ${calc.state === 'naik' ? '−' : '+'} μ<sub>k</sub> N<br>` +
          `${formatNumber(values.mass, 1)} · a = ${parts} ${calc.state === 'naik' ? '−' : '+'} ${f(calc.kineticFriction)} = ${f(calc.net)} N → a = <b>${f(calc.acceleration)}</b> m/s²`;
    let note: string;
    if (calc.state === 'diam') {
      note = 'Selisih antara gaya tarik dan komponen berat sejajar lereng masih lebih kecil daripada gesekan statis maksimum μs N, jadi balok diam. Gesekan statis menyesuaikan diri dengan gaya yang memaksanya bergerak, sama besar dan berlawanan arah, sampai batas μs N.';
    } else {
      note = `Gaya penggerak melebihi gesekan statis maksimum (${f(calc.maxStatic)} N), jadi balok meluncur ${calc.state === 'naik' ? 'naik' : 'turun'} dan gesekan kinetis μk N melawan geraknya.`;
    }
    if (calc.kineticClamped) note += ' Catatan: μk lebih besar dari μs, padahal biasanya μk ≤ μs, jadi dihitung dengan μk = μs.';
    if (reached) note = `Balok mencapai ujung lintasan ${LIMIT_M} m. ${note}`;
    else if (time === 0 && calc.state !== 'diam') note = `Tekan Mulai untuk melepas balok. ${note}`;
    return {
      formulaHtml,
      items: [
        { label: 'Berat (W = m g)', value: f(calc.weight), unit: 'N' },
        { label: 'Komponen berat sejajar lereng (m g sin θ)', value: f(calc.parallel), unit: 'N' },
        { label: 'Gaya normal (N = m g cos θ)', value: f(calc.normal), unit: 'N' },
        { label: 'Gesekan statis maksimum (μs N)', value: f(calc.maxStatic), unit: 'N' },
        { label: 'Gesekan yang bekerja (f)', value: `${f(Math.abs(calc.friction))} ${calc.friction > 0 ? '(ke atas lereng)' : calc.friction < 0 ? '(ke bawah lereng)' : ''}`.trim(), unit: 'N' },
        { label: 'Gaya total sejajar lereng (ΣF)', value: f(calc.net), unit: 'N' },
        { label: 'Percepatan (a)', value: f(calc.acceleration), unit: 'm/s²' },
        { label: 'Keadaan', value: STATE_TEXT[calc.state], unit: '' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: FrictionValues) {
      values = next;
      calc = computeFriction({ mass: values.mass, force: values.force, angle: values.angle, muS: values.muS, muK: values.muK });
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done && calc.state !== 'diam') {
        t += dt;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
