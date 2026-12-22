// Menengah level: someone on a swivel chair tilts a spinning wheel. The vertical part of the total angular momentum stays the same,
// so the chair starts to turn.
import { chairRate, ringInertia, rpmToRad } from '../../../core/physics/gyroscope';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, axes, COLORS, rimPoint, stage, wheel } from './spinner';

interface Values {
  spin: number;
  tilt: number;
  inertia: number;
}

const WHEEL = { mass: 2, radius: 0.3 };
const TILT_FROM = 1;
const TILT_TIME = 2;
const RUN = 12;
const REACH = 46;
const HANDS = 20;
const BAR = { x: 352, base: 150, half: 64 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 135, cy: 226, scale: 1, yaw: 0.5, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Orang di kursi putar memegang roda sepeda yang berputar, dan batang momentum sudut arah tegak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { spin: 300, tilt: 180, inertia: 4 };
  let time: number | null = null; // null: the finished picture
  let azimuth = 0;

  const momentum = () => ringInertia(WHEEL.mass, WHEEL.radius) * rpmToRad(v.spin);
  const tiltAt = (t: number | null): number => {
    const part = t === null ? 1 : Math.min(1, Math.max(0, (t - TILT_FROM) / TILT_TIME));
    return ((v.tilt * Math.PI) / 180) * part * part * (3 - 2 * part);
  };

  const draw = (): Readout => {
    const total = momentum();
    const tilt = tiltAt(time);
    const upright = total * Math.cos(tilt);
    const body = total - upright;
    const rate = chairRate(total, tilt, v.inertia);
    const frame = axes(tilt, azimuth);
    const front: Vec3 = [-frame.v[0], 0, -frame.v[2]]; // the wheel is held in front, the axle tilts sideways
    const side = axes(Math.PI / 2, azimuth).axle;
    const centre: Vec3 = [front[0] * REACH, 92, front[2] * REACH];

    kit.clear();
    view.cylinder([0, 0, 0], 26, 4, '#475569');
    view.cylinder([0, 4, 0], 4, 34, '#94a3b8');
    view.cylinder([0, 38, 0], 24, 6, '#7c3aed');
    view.cylinder([0, 44, 0], 14, 62, '#0f766e', { bias: 2 });
    view.ball([0, 121, 0], 13, '#fbbf24');
    view.ball([front[0] * 12, 123, front[2] * 12], 2.5, '#7c2d12', { bias: 3 });
    for (const sign of [-1, 1]) {
      const hip = along([front[0] * 8, 46, front[2] * 8], side, 8 * sign);
      const knee = along(hip, front, 26);
      view.line([hip, knee, [knee[0], 14, knee[2]]], '#1d4ed8', 7);
      const hand = along(centre, frame.axle, HANDS * (Math.cos(tilt) >= 0 ? -sign : sign));
      view.line([along([0, 98, 0], side, 14 * sign), hand], '#0f766e', 6);
      view.ball(hand, 3.5, '#fbbf24', { bias: 4 });
    }
    view.line([along(centre, frame.axle, -HANDS), along(centre, frame.axle, HANDS)], COLORS.axle, 3);
    wheel(view, centre, frame, 34, rpmToRad(v.spin) * (time ?? 0));
    const tip = along(centre, frame.axle, 58);
    view.arrow(centre, tip, COLORS.spin, 4, { bias: 90 });
    view.label(tip, 'k-strong', 'L roda', { dy: frame.axle[1] < 0 ? 13 : -8, fill: COLORS.spin });
    if (rate > 0.01) {
      // turning arrow on the floor
      const turning = Array.from({ length: 13 }, (_, i) => rimPoint([0, 1, 0], axes(0, 0), 44, azimuth + 0.6 + i * 0.16));
      view.line(turning, COLORS.torque, 2.5);
      view.arrow(turning[11], along(turning[12], [turning[12][0] - turning[11][0], 0, turning[12][2] - turning[11][2]], 1), COLORS.torque, 3);
    }
    view.paint(kit.layer);

    const y = (value: number) => BAR.base - (value / total) * (BAR.half / 2);
    const bar = (x: number, value: number, color: string, name: string) => {
      kit.rect(x - 11, Math.min(y(0), y(value)), 22, Math.abs(y(value) - y(0)), color, 'none', 2);
      kit.text(x, value < 0 ? y(value) + 13 : y(value) - 5, formatFixed(value, 1), 'k-text', 'middle');
      kit.text(x, 246, name, 'k-muted', 'middle');
    };
    kit.text(BAR.x - 44, 50, 'L arah tegak', 'k-strong', 'middle');
    kit.text(BAR.x - 44, 63, 'kg·m²/s', 'k-muted', 'middle');
    kit.line(BAR.x - 100, y(0), BAR.x + 28, y(0), 'var(--c-stage-muted)', 1);
    bar(BAR.x - 80, upright, COLORS.spin, 'roda');
    bar(BAR.x - 38, body, COLORS.torque, 'orang');
    bar(BAR.x + 6, total, COLORS.trace, 'jumlah');
    kit.text(12, 18, `Roda ${v.spin} putaran/menit`, 'k-strong');
    kit.text(388, 18, `poros miring ${formatNumber((tilt * 180) / Math.PI, 0)}°`, 'k-text', 'end');
    kit.text(200, 270, rate > 0.005 ? `Kursi berputar ${formatFixed((rate * 60) / (2 * Math.PI), 1)} putaran/menit` : 'Kursi diam', 'k-strong', 'middle', rate > 0.005 ? COLORS.torque : undefined);
    kit.text(200, 287, 'Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `L (1 − cos θ) = I<sub>k</sub> Ω, Ω = <b>${formatFixed(rate, 2)} rad/s</b>`,
      items: [
        { label: 'Momentum sudut roda (L)', value: formatFixed(total, 2), unit: 'kg·m²/s' },
        { label: 'Bagian tegaknya sekarang (L cos θ)', value: formatFixed(upright, 2), unit: 'kg·m²/s' },
        { label: 'Momentum sudut orang dan kursi', value: formatFixed(body, 2), unit: 'kg·m²/s' },
        { label: 'Laju putar kursi (Ω)', value: formatFixed((rate * 60) / (2 * Math.PI), 1), unit: 'putaran/menit' },
      ],
      note: `Contoh: roda ${WHEEL.mass} kg berjari-jari ${WHEEL.radius * 100} cm. Mula-mula poros tegak dan kursi diam. Kursi dianggap tanpa gesekan dan laju putar roda tidak berkurang.`,
      done: time !== null && time >= RUN,
    };
  };

  const restart = () => {
    time = null;
    azimuth = 0;
  };

  return {
    update(values) {
      v = values;
      restart();
      return draw();
    },
    tick(dt) {
      if (time === null || time >= RUN) {
        time = 0;
        azimuth = 0;
      }
      azimuth += chairRate(momentum(), tiltAt(time + dt / 2), v.inertia) * dt;
      time += dt;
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
