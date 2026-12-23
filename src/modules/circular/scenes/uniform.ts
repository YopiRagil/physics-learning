// Dasar level: a ball on a string moves in a circle at constant speed on a smooth table, drawn in 3D. The speed
// arrow is tangent to the circle, the acceleration arrow and the string tension point to the centre: the tension is the
// centripetal force, F = m v^2 / r. The angle comes from theta = (2 pi / T) t (core/physics/circular.ts), not from integration.
import { formatFixed } from '../../../core/format';
import { angleAt, uniformCircle } from '../../../core/physics/circular';
import { arc, around, BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, REAL_SECONDS, clamp, formatForce, mountSvg, rateNote } from './view';

export const REVOLUTIONS = 3;

// Slider extremes (keep in sync with the manifest): used only to scale the arrow lengths.
const R_MAX = 3;
const T_MIN = 1;
const V_MAX = (2 * Math.PI * R_MAX) / T_MIN; // 18.85 m/s
const A_MAX = ((2 * Math.PI) / T_MIN) ** 2 * R_MAX; // 118.4 m/s^2

// Drawing geometry: the world origin is the middle of the table top.
const TABLE_RADIUS = 150;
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
  const { root, svg } = mountSvg(host, 'Benda pada tali berputar beraturan di atas meja, dengan panah kecepatan dan panah percepatan ke pusat');
  const timeLabel = svgEl('text', { class: 'ci-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'ci-muted', x: 10, y: 18 }, 'Benda pada tali di meja licin'),
    svgEl('text', { class: 'ci-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Tali menarik benda ke pusat: gaya tali = gaya sentripetal'),
    timeLabel,
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 152, scale: 1, yaw: 0, pitch: 0.8 }, (view) => {
    const angle = angleAt(values.period, Math.min(t, calc.duration));
    const radiusPx = pxRadius(values.radius);
    const ballPx = ballRadius(values.mass);
    const center: Vec3 = [0, ballPx, 0];
    const at = around(center, radiusPx, angle, 'level');
    /** Point at a distance along the tangent (counter-clockwise) and toward the centre, seen from the ball. */
    const from = (ahead: number, inward: number): Vec3 => [
      at[0] - ahead * Math.sin(angle) - inward * Math.cos(angle),
      at[1],
      at[2] - ahead * Math.cos(angle) + inward * Math.sin(angle),
    ];
    view.cylinder([0, -10, 0], TABLE_RADIUS, 10, '#475569', { bias: BEHIND });
    view.line(arc([0, 0, 0], radiusPx, 0, 2 * Math.PI, 'level'), '#cbd5e1', 1.2, { dash: '3 3', bias: BEHIND / 2 });
    view.cylinder([0, 0, 0], 4, ballPx + 4, '#94a3b8');
    view.line([center, at], '#e2e8f0', 2);
    view.ball(at, ballPx, '#f97316');
    // Velocity: along the tangent; the length grows with sqrt(v) so slow motion is still visible.
    const lengthV = 10 + 32 * Math.sqrt(calc.speed / V_MAX);
    view.arrow(from(ballPx, 0), from(ballPx + lengthV, 0), COLORS.velocity, 5, { bias: 200 });
    view.label(from(ballPx + lengthV + 10, 0), 'ci-strong', 'v', { dy: 4 });
    // Acceleration and tension: toward the centre, kept short enough not to reach the peg.
    const lengthA = clamp(10 + 36 * Math.sqrt(calc.acceleration / A_MAX), 4, radiusPx - ballPx - 8);
    view.arrow(from(0, ballPx), from(0, ballPx + lengthA), COLORS.centripetal, 5, { bias: 200 });
    // The label sits beside the arrow because the string lies along the same line.
    view.label(from(-18, ballPx + lengthA), 'ci-strong', 'a, F', { dy: 4 });
  }, 'ci-halo', { pitch: [0.3, 1.45] });

  let values: UniformValues;
  let calc: ReturnType<typeof computeUniform>;
  let rate = 1;
  let t = 0;
  let done = false;

  function layout() {
    calc = computeUniform(values);
    rate = Math.max(1, calc.duration / REAL_SECONDS);
  }

  function draw() {
    picture.redraw();
    timeLabel.textContent = `t = ${formatFixed(Math.min(t, calc.duration), 2)} s`;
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
      picture.resetView();
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
