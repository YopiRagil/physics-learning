// Dasar level: a bicycle wheel hung from one end of its axle. Without spin it swings down; with spin the axle turns around instead.
import { GRAVITY, horizontalPrecession, ringInertia, rpmToRad, swingAcceleration } from '../../../core/physics/gyroscope';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, axes, circle, COLORS, stage, wheel } from './spinner';

interface Values {
  spin: number;
  arm: number;
  radius: number;
}

/** kg; it cancels out of the precession rate. */
const MASS = 2;
/** Pixels per centimetre. */
const SCALE = 1.9;
const PIVOT: Vec3 = [0, 0, 0];
const SLOW_MOTION = 0.3;
const HANGING = Math.PI;
/** Azimuth at the start, so the torque arrow is easy to see. */
const START = -0.9;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 122, scale: 1, yaw: 0.45, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Roda sepeda yang digantung dengan tali di satu ujung porosnya, dengan panah momentum sudut, torsi, dan berat', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { spin: 240, arm: 15, radius: 30 };
  let time = 0;
  let tilt = Math.PI / 2;
  let speed = 0;

  const draw = (): Readout => {
    const omega = rpmToRad(v.spin);
    const rate = v.spin > 0 ? horizontalPrecession(MASS, v.radius / 100, v.arm / 100, omega) : 0;
    const azimuth = START + rate * time;
    const frame = axes(tilt, azimuth);
    const arm = v.arm * SCALE;
    const centre = along(PIVOT, frame.axle, arm);
    const torque = MASS * GRAVITY * (v.arm / 100) * Math.sin(tilt);
    kit.clear();
    view.line([[0, 100, 0], PIVOT], '#cbd5e1', 1.6);
    view.box([0, 103, 0], [70, 6, 16], COLORS.wood);
    view.line([PIVOT, along(centre, frame.axle, 14)], COLORS.axle, 4);
    view.ball(PIVOT, 3.5, COLORS.trace, { bias: 2 });
    wheel(view, centre, frame, v.radius * SCALE, omega * time);
    view.arrow(centre, [centre[0], centre[1] - 48, centre[2]], COLORS.weight, 3.5, { bias: 80 });
    view.label([centre[0], centre[1] - 48, centre[2]], 'k-strong', 'berat', { dy: 12, fill: COLORS.weight });
    if (v.spin > 0) {
      const tip = along(centre, frame.axle, 62);
      view.line(circle(PIVOT, arm + 62), COLORS.trace, 1, { dash: '3 4', opacity: 0.6 });
      if (time > 0) view.line(circle(PIVOT, arm + 62, Math.max(START, azimuth - 2 * Math.PI), azimuth), COLORS.trace, 2);
      view.arrow(centre, tip, COLORS.spin, 4, { bias: 90 });
      view.label(tip, 'k-strong', 'L', { dy: -8, fill: COLORS.spin });
      const end = along(tip, frame.v, 38); // the way the axle is going to turn
      view.arrow(tip, end, COLORS.torque, 4, { bias: 90 });
      view.label(end, 'k-strong', 'torsi', { dy: -7, fill: COLORS.torque });
    }
    view.paint(kit.layer);
    const status = v.spin > 0
      ? `Presesi: satu keliling ${formatFixed((2 * Math.PI) / rate, 2)} s`
      : 'Tidak berputar: roda jatuh';
    kit.text(12, 18, v.spin > 0 ? `Roda ${v.spin} putaran/menit` : 'Roda diam', 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(time * (v.spin > 0 ? 1 : SLOW_MOTION), 1)} s`, 'k-text', 'end');
    kit.text(200, 268, status, 'k-strong', 'middle', v.spin > 0 ? COLORS.trace : COLORS.weight);
    kit.text(200, 286, 'Geser gambar untuk memutar. Panjang panah tidak berskala.', 'k-muted', 'middle');
    return {
      formulaHtml: v.spin > 0
        ? `Ω = m g d / (I ω) = g d / (r² ω) = <b>${formatFixed(rate, 3)} rad/s</b>`
        : 'ω = 0, jadi L = 0: torsi berat membuat roda jatuh',
      items: [
        { label: 'Laju putar roda (ω)', value: formatFixed(omega, 2), unit: 'rad/s' },
        { label: 'Momentum sudut roda (L = I ω)', value: formatFixed(ringInertia(MASS, v.radius / 100) * omega, 2), unit: 'kg·m²/s' },
        { label: 'Torsi berat', value: formatFixed(torque, 2), unit: 'N·m' },
        v.spin > 0
          ? { label: 'Laju presesi (Ω)', value: formatFixed(rate, 3), unit: 'rad/s' }
          : { label: 'Sudut poros dari mendatar', value: formatNumber(((tilt - Math.PI / 2) * 180) / Math.PI, 0), unit: '°' },
      ],
      note: v.spin > 0
        ? `Massa contoh ${MASS} kg, semuanya di pelek, poros ringan, tanpa gesekan. Roda dianggap dilepas dengan dorongan awal yang pas, sehingga porosnya tetap mendatar.`
        : 'Gerak jatuh diperlambat. Animasi berhenti saat poros menggantung lurus ke bawah.',
      done: v.spin === 0 && tilt >= HANGING,
    };
  };

  const restart = () => {
    time = 0;
    tilt = Math.PI / 2;
    speed = 0;
  };

  return {
    update(values) {
      v = values;
      restart();
      return draw();
    },
    tick(dt) {
      if (tilt >= HANGING) restart();
      time += dt;
      if (v.spin === 0) {
        const step = (dt * SLOW_MOTION) / 20;
        for (let i = 0; i < 20; i += 1) {
          speed += swingAcceleration(v.radius / 100, v.arm / 100, tilt) * step;
          tilt = Math.min(HANGING, tilt + speed * step);
        }
      }
      return draw();
    },
    reset() {
      restart();
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
