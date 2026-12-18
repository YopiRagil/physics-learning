// Dasar level: a ball on a string moves in a circle at constant speed on a smooth table (seen from above). The speed
// arrow is tangent to the circle, the acceleration arrow and the string tension point to the centre: the tension is the
// centripetal force, F = m v^2 / r. The angle comes from theta = (2 pi / T) t (core/physics/circular.ts), not from integration.
import { formatFixed } from '../../../core/format';
import { angleAt, uniformCircle } from '../../../core/physics/circular';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, REAL_SECONDS, clamp, createArrow, formatForce, mountSvg, onCircle, placeLabel, rateNote, tangent } from './view';

export const REVOLUTIONS = 3;

// Slider extremes (keep in sync with the manifest): used only to scale the arrow lengths.
const R_MAX = 3;
const T_MIN = 1;
const V_MAX = (2 * Math.PI * R_MAX) / T_MIN; // 18.85 m/s
const A_MAX = ((2 * Math.PI) / T_MIN) ** 2 * R_MAX; // 118.4 m/s^2

// Drawing geometry (viewBox 0 0 400 300).
const CX = 200;
const CY = 156;
const pxRadius = (r: number): number => 25 + 25 * r; // 0.5 m -> 37.5 px, 3 m -> 100 px
const ballRadius = (m: number): number => 6 + 4 * m; // 0.1 kg -> 6.4 px, 2 kg -> 14 px

export interface UniformValues {
  radius: number;
  period: number;
  mass: number;
}

/** Pure physics for this scene: omega, f, v, a, the tension F = m a and the length of the run. */
export function computeUniform({ radius, period, mass }: UniformValues) {
  const circle = uniformCircle(radius, period);
  return { ...circle, force: mass * circle.acceleration, duration: REVOLUTIONS * period };
}

export function createScene(host: HTMLElement): Scene<UniformValues> {
  const { root, svg } = mountSvg(host, 'Benda pada tali berputar beraturan, dilihat dari atas, dengan panah kecepatan dan panah percepatan ke pusat');
  const orbit = svgEl('circle', { class: 'ci-guide', cx: CX, cy: CY });
  const string = svgEl('line', { stroke: '#e2e8f0', 'stroke-width': 2, x1: CX, y1: CY });
  const peg = svgEl('circle', { cx: CX, cy: CY, r: 4, fill: '#94a3b8' });
  const ball = svgEl('circle', { class: 'ci-ball' });
  svg.append(orbit, string, peg, ball);
  const velocity = createArrow(svg, COLORS.velocity, 5);
  const centripetal = createArrow(svg, COLORS.centripetal, 5);
  const velocityLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const centripetalLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const timeLabel = svgEl('text', { class: 'ci-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(velocityLabel, centripetalLabel);
  svg.append(
    svgEl('text', { class: 'ci-muted', x: 10, y: 18 }, 'Benda pada tali, dilihat dari atas'),
    svgEl('text', { class: 'ci-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Tali menarik benda ke pusat: gaya tali = gaya sentripetal'),
    timeLabel,
  );

  let values: UniformValues;
  let calc: ReturnType<typeof computeUniform>;
  let rate = 1;
  let t = 0;
  let done = false;

  function layout() {
    calc = computeUniform(values);
    rate = Math.max(1, calc.duration / REAL_SECONDS);
    const radiusPx = pxRadius(values.radius);
    orbit.setAttribute('r', radiusPx.toFixed(1));
    ball.setAttribute('r', ballRadius(values.mass).toFixed(1));
  }

  function draw() {
    const time = Math.min(t, calc.duration);
    const angle = angleAt(values.period, time);
    const radiusPx = pxRadius(values.radius);
    const ballPx = ballRadius(values.mass);
    const pos = onCircle(CX, CY, radiusPx, angle);
    ball.setAttribute('cx', pos.x.toFixed(1));
    ball.setAttribute('cy', pos.y.toFixed(1));
    string.setAttribute('x2', pos.x.toFixed(1));
    string.setAttribute('y2', pos.y.toFixed(1));
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;

    // Velocity arrow: tangent to the circle, starting at the edge of the ball; length grows with sqrt(v) so slow motion is still visible.
    const tan = tangent(angle);
    const lengthV = 10 + 32 * Math.sqrt(calc.speed / V_MAX);
    const startV = { x: pos.x + tan.x * ballPx, y: pos.y + tan.y * ballPx };
    const tipV = { x: startV.x + tan.x * lengthV, y: startV.y + tan.y * lengthV };
    velocity.set(startV.x, startV.y, tipV.x, tipV.y);
    placeLabel(velocityLabel, 'v', tipV.x + tan.x * 10, tipV.y + tan.y * 10 + 4);

    // Acceleration / tension arrow: from the ball edge toward the centre, kept short enough not to reach the centre peg.
    const inward = { x: -Math.cos(angle), y: Math.sin(angle) };
    const lengthA = clamp(10 + 36 * Math.sqrt(calc.acceleration / A_MAX), 4, radiusPx - ballPx - 8);
    const startA = { x: pos.x + inward.x * ballPx, y: pos.y + inward.y * ballPx };
    const tipA = { x: startA.x + inward.x * lengthA, y: startA.y + inward.y * lengthA };
    centripetal.set(startA.x, startA.y, tipA.x, tipA.y);
    // The label sits beside the arrow (perpendicular offset) because the string lies along the same line.
    placeLabel(centripetalLabel, 'a, F', tipA.x + inward.x * 4 + inward.y * 16, tipA.y + inward.y * 4 - inward.x * 16 + 4);
  }

  function readout(): Readout {
    const time = Math.min(t, calc.duration);
    done = t >= calc.duration;
    const { radius, period, mass } = values;
    let note =
      'Kecepatan v selalu menyinggung lingkaran, sedangkan percepatan a dan gaya tali F selalu menuju pusat. Besar kecepatan tetap, tetapi arahnya terus berubah, jadi percepatannya tidak nol. Gaya sentripetal bukan gaya tambahan: di sini ia adalah gaya tali itu sendiri. Panjang panah hanya menunjukkan besar relatifnya.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk memutar benda. ${note}`;
    else if (done) note = `Selesai setelah ${REVOLUTIONS} putaran. ${note}`;
    return {
      formulaHtml:
        'ω = 2π / T, v = ω r, a = v² / r, F = m a<br>' +
        `ω = 2π / ${formatFixed(period, 1)} = <b>${formatFixed(calc.omega, 3)}</b> rad/s, v = ${formatFixed(calc.omega, 3)} × ${formatFixed(radius, 1)} = <b>${formatFixed(calc.speed, 3)}</b> m/s<br>` +
        `a = ${formatFixed(calc.speed, 3)}² / ${formatFixed(radius, 1)} = <b>${formatFixed(calc.acceleration, 2)}</b> m/s², F = ${formatFixed(mass, 1)} × ${formatFixed(calc.acceleration, 2)} = <b>${formatForce(calc.force)}</b> N`,
      items: [
        { label: 'Massa (m)', value: formatFixed(mass, 1), unit: 'kg' },
        { label: 'Jari-jari (r)', value: formatFixed(radius, 1), unit: 'm' },
        { label: 'Periode (T)', value: formatFixed(period, 1), unit: 's' },
        { label: 'Frekuensi (f)', value: formatFixed(calc.frequency, 3), unit: 'Hz' },
        { label: 'Kecepatan sudut (ω)', value: formatFixed(calc.omega, 3), unit: 'rad/s' },
        { label: 'Kecepatan (v)', value: formatFixed(calc.speed, 3), unit: 'm/s' },
        { label: 'Percepatan ke pusat (a)', value: formatFixed(calc.acceleration, 2), unit: 'm/s²' },
        { label: 'Gaya tali = gaya sentripetal (F)', value: formatForce(calc.force), unit: 'N' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Putaran', value: formatFixed(time / period, 2), unit: 'kali' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: UniformValues): Readout {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      if (!done) {
        t += dt * rate;
        draw();
      }
      return readout();
    },
    reset(): void {
      t = 0;
      done = false;
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
