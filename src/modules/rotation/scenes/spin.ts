// Menengah level: a ring, disc, sphere or rod at rest is turned by a constant torque about its symmetry axis (the rod: about
// its centre, perpendicular to its length). alpha = tau / I, omega = alpha t, theta = alpha t^2 / 2, L = I omega and
// Ek = I omega^2 / 2 = tau theta. Values come from core/physics/rotation.ts; the drawn angle is spin(...).angle folded
// into one turn, so the picture is exact at any speed.
import { formatFixed } from '../../../core/format';
import { spin } from '../../../core/physics/rotation';
import type { Shape } from '../../../core/physics/rotation';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, createGraph, createRotor, mountSvg, niceRange, playbackRate, rateNote, sample } from './view';

/** The run lasts until the body has turned this many times, so the picture always shows a few clear turns. */
export const TURNS = 5;
/** Shortest real time of a run: faster runs are played in slow motion. */
const MIN_REAL_SECONDS = 6;

// Slider limits. Keep in sync with the manifest (radius in m from 0.1 to 0.5).
const RADIUS_MIN = 0.1;
const RADIUS_MAX = 0.5;

// Drawing geometry (viewBox 0 0 400 300).
const CENTER = { x: 92, y: 102 };
const PX_MIN = 26;
const PX_MAX = 60;
const ARC_GAP = 9;

export interface SpinValues {
  shape: Shape;
  mass: number;
  radius: number;
  torque: number;
}

const SHAPE_TEXT: Record<Shape, string> = { cincin: 'Cincin', silinder: 'Silinder pejal', bola: 'Bola pejal', batang: 'Batang tipis' };
const FACTOR_TEXT: Record<Shape, string> = { cincin: '1', silinder: '1/2', bola: '2/5', batang: '1/3' };

/** Pure physics for this scene: the length of the run (until TURNS turns) and the end values. Mass in kg, radius in m, torque in N·m. */
export function computeSpin({ shape, mass, radius, torque }: SpinValues) {
  const alpha = spin(shape, mass, radius, torque, 0).alpha;
  const duration = Math.sqrt((2 * TURNS * 2 * Math.PI) / alpha);
  return { alpha, duration, final: spin(shape, mass, radius, torque, duration) };
}

export function createScene(host: HTMLElement): Scene<SpinValues> {
  const { root, svg } = mountSvg(host, 'Benda berputar dari diam oleh torsi tetap, dengan grafik kecepatan sudut terhadap waktu');
  const rotor = createRotor(svg, -1);
  const timeLabel = svgEl('text', { class: 'ro-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const arc = svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1.5, 'stroke-linecap': 'round' });
  const arcHead = svgEl('polygon', { fill: 'var(--c-stage-muted)' });
  const reference = svgEl('line', { class: 'ro-guide' });
  const lines = Array.from({ length: 7 }, (_, i) => svgEl('text', { class: i === 0 || i === 5 ? 'ro-strong' : 'ro-text', x: 184, y: 40 + 15 * i }));
  const graph = createGraph(svg, { x: 52, y: 192, width: 326, height: 72, yLabel: 'Kecepatan sudut ω (rad/s)' });
  const omegaCurve = graph.addCurve(COLORS.omega);
  svg.append(svgEl('text', { class: 'ro-muted', x: 10, y: 18 }, 'Benda berputar oleh torsi tetap (tampak dari arah sumbu)'), timeLabel, arc, arcHead, reference, ...lines);

  let values: SpinValues;
  let calc: ReturnType<typeof computeSpin>;
  let rate = 1;
  let t = 0;
  let done = false;

  const at = (time: number) => spin(values.shape, values.mass, values.radius, values.torque, time);
  const pxRadius = (): number => PX_MIN + ((values.radius - RADIUS_MIN) / (RADIUS_MAX - RADIUS_MIN)) * (PX_MAX - PX_MIN);

  /** Curved arrow just outside the body showing the direction of the turn (counter-clockwise on the screen). */
  function drawDirection(radiusPx: number) {
    const r = radiusPx + ARC_GAP;
    const points: string[] = [];
    for (let deg = -15; deg >= -105; deg -= 7.5) {
      const a = (deg * Math.PI) / 180;
      points.push(`${(CENTER.x + r * Math.cos(a)).toFixed(1)},${(CENTER.y + r * Math.sin(a)).toFixed(1)}`);
    }
    arc.setAttribute('points', points.join(' '));
    const a = (-105 * Math.PI) / 180;
    const tip = { x: CENTER.x + r * Math.cos(a), y: CENTER.y + r * Math.sin(a) };
    const dir = { x: Math.sin(a), y: -Math.cos(a) }; // direction of travel for a decreasing angle
    const side = { x: -dir.y, y: dir.x };
    const head = (p: number, q: number) => `${(tip.x + dir.x * p + side.x * q).toFixed(1)},${(tip.y + dir.y * p + side.y * q).toFixed(1)}`;
    arcHead.setAttribute('points', `${head(7, 0)} ${head(-2, 4.5)} ${head(-2, -4.5)}`);
  }

  function draw() {
    const time = Math.min(t, calc.duration);
    const s = at(time);
    const { shape, mass, radius, torque } = values;
    const trail = Math.min(1, 0.05 * s.omega * rate); // faint copies of the marker behind it, longer when it turns faster on the screen
    rotor.setAngle(s.angle, trail);
    omegaCurve.setSolid(sample((u) => at(u).omega, time, Math.max(1, Math.round(time * 30))));
    omegaCurve.setDot(time, s.omega);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
    lines[0].textContent = `${SHAPE_TEXT[shape]} (k = ${FACTOR_TEXT[shape]})`;
    lines[1].textContent = `m = ${formatFixed(mass, 0)} kg, R = ${formatFixed(radius, 2)} m`;
    lines[2].textContent = `τ = ${formatFixed(torque, 1)} N·m (tetap)`;
    lines[3].textContent = `I = k m R² = ${formatFixed(s.inertia, 4)} kg·m²`;
    lines[4].textContent = `α = τ / I = ${formatFixed(s.alpha, 2)} rad/s²`;
    lines[5].textContent = `ω = ${formatFixed(s.omega, 2)} rad/s`;
    lines[6].textContent = `θ = ${formatFixed(s.angle / (2 * Math.PI), 2)} putaran`;
  }

  function readout() {
    const time = Math.min(t, calc.duration);
    const s = at(time);
    done = t >= calc.duration;
    const { shape, mass, radius, torque } = values;
    let note =
      'Momen inersia I bergantung pada bentuk dan pada sumbu putarnya: massa yang sama tetapi letaknya lebih jauh dari sumbu membuat benda lebih sulit diputar. Torsi yang sama pada I yang lebih besar menghasilkan α yang lebih kecil. Garis putus-putus adalah arah awal; titik dan garis terang menunjukkan putaran. Untuk batang, R adalah setengah panjangnya dan sumbunya melewati pusat tegak lurus batang.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk memberi torsi. ${note}`;
    else if (done) note = `Selesai setelah ${TURNS} putaran. ${note}`;
    return {
      formulaHtml:
        `I = k m R² = ${FACTOR_TEXT[shape]} × ${formatFixed(mass, 0)} × ${formatFixed(radius, 2)}² = <b>${formatFixed(s.inertia, 4)}</b> kg·m², α = τ / I = <b>${formatFixed(s.alpha, 2)}</b> rad/s²<br>` +
        `ω = α t = <b>${formatFixed(s.omega, 2)}</b> rad/s, θ = ½ α t² = <b>${formatFixed(s.angle, 2)}</b> rad, L = I ω = <b>${formatFixed(s.momentum, 3)}</b> kg·m²/s<br>` +
        `E<sub>k</sub> = ½ I ω² = <b>${formatFixed(s.energy, 3)}</b> J, kerja τ θ = ${formatFixed(torque * s.angle, 3)} J`,
      items: [
        { label: 'Bentuk (faktor k = I / (m R²))', value: `${SHAPE_TEXT[shape]} (k = ${FACTOR_TEXT[shape]})` },
        { label: 'Massa (m)', value: formatFixed(mass, 0), unit: 'kg' },
        { label: 'Jari-jari (R)', value: formatFixed(radius, 2), unit: 'm' },
        { label: 'Torsi (τ)', value: formatFixed(torque, 1), unit: 'N·m' },
        { label: 'Gaya singgung di tepi (F = τ / R)', value: formatFixed(s.rimForce, 2), unit: 'N' },
        { label: 'Momen inersia (I)', value: formatFixed(s.inertia, 4), unit: 'kg·m²' },
        { label: 'Percepatan sudut (α = τ / I)', value: formatFixed(s.alpha, 2), unit: 'rad/s²' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Kecepatan sudut (ω = α t)', value: formatFixed(s.omega, 2), unit: 'rad/s' },
        { label: 'Sudut tempuh (θ = ½ α t²)', value: formatFixed(s.angle, 2), unit: 'rad' },
        { label: 'Jumlah putaran (θ / 2π)', value: formatFixed(s.angle / (2 * Math.PI), 2), unit: 'putaran' },
        { label: 'Momentum sudut (L = I ω)', value: formatFixed(s.momentum, 3), unit: 'kg·m²/s' },
        { label: 'Energi kinetik rotasi (Ek = ½ I ω²)', value: formatFixed(s.energy, 3), unit: 'J' },
        { label: 'Kerja torsi (τ θ), sama dengan Ek', value: formatFixed(torque * s.angle, 3), unit: 'J' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeSpin(values);
    rate = playbackRate(calc.duration, MIN_REAL_SECONDS);
    const px = pxRadius();
    rotor.configure(values.shape, px, COLORS[values.shape]);
    rotor.setPosition(CENTER.x, CENTER.y);
    reference.setAttribute('x1', String(CENTER.x));
    reference.setAttribute('y1', String(CENTER.y));
    reference.setAttribute('x2', (CENTER.x + px + 5).toFixed(1));
    reference.setAttribute('y2', String(CENTER.y));
    drawDirection(px);
    graph.setXMax(calc.duration);
    const omegaMax = calc.final.omega;
    const range = niceRange([0, omegaMax], omegaMax * 0.5);
    graph.setYRange(range.lo, range.hi, range.step);
    omegaCurve.setGhost(sample((u) => at(u).omega, calc.duration, 2));
  }

  return {
    update(next: SpinValues) {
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
