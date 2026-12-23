// Lanjut level: a spinning ring pushes its people inward, which feels like gravity, but dropped balls give it away.
import { drop, floorGravity, spinOf } from '../../../core/physics/apparent-weight';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  radius: number; // m
  rpm: number;
  walk: number; // m/s along the spin
}

const HAND = 1.5; // m
/** Ball in the turning room after the ring has turned `s` rad. */
const placeAt = (radius: number, s: number) => ({ along: radius * (Math.atan(s) - s), height: radius - (radius - HAND) * Math.hypot(1, s) });

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Stasiun luar angkasa berbentuk cincin yang berputar dengan orang di lantainya, dan lintasan bola yang dijatuhkan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { radius: 56, rpm: 4, walk: 0 };
  let time = 0;

  const draw = (): Readout => {
    const g = floorGravity(v.radius, v.rpm, v.walk) / 9.81;
    const still = floorGravity(v.radius, v.rpm) / 9.81;
    const spin = spinOf(v.rpm);
    const fall = drop(v.radius, v.rpm, HAND);
    const turn = spin * time;

    kit.clear();
    const R = 80;
    const rim = (r: number, angle: number, z: number): Vec3 => [r * Math.sin(angle), -r * Math.cos(angle), z];
    const n = 36;
    for (let i = 0; i < n; i += 1) {
      const [a, b] = [turn + (i * 2 * Math.PI) / n, turn + ((i + 1) * 2 * Math.PI) / n];
      view.face([rim(R, a, -14), rim(R, b, -14), rim(R, b, 14), rim(R, a, 14)], i % 6 === 0 ? COLORS.cabin : i % 2 ? '#475569' : '#64748b', { bias: 0 });
    }
    for (let i = 0; i < 4; i += 1) view.line([rim(9, turn + (i * Math.PI) / 2, 0), rim(R - 1, turn + (i * Math.PI) / 2, 0)], COLORS.metal, 4, { bias: -20 });
    view.ball([0, 0, 0], 11, COLORS.metal, { bias: 0 });
    const people = [turn + Math.PI / 4 + (v.walk / v.radius) * time, turn + (3 * Math.PI) / 4, turn + (5 * Math.PI) / 4];
    people.forEach((angle, i) => {
      const own = i === 0;
      view.line([rim(R - 1, angle, 0), rim(R - 11, angle, 0)], '#64748b', 4, { bias: 30 });
      view.line([rim(R - 11, angle, 0), rim(R - 21, angle, 0)], own ? COLORS.person : COLORS.metal, 7, { bias: 32 });
      view.ball(rim(R - 26, angle, 0), 4.6, '#d6a77a', { bias: 34 });
      if (own) view.arrow(rim(R - 40, angle, 6), rim(R - 40 + Math.min(34, 8 + 18 * g), angle, 6), COLORS.weight, 3, { bias: 60 });
    });
    view.paint(kit.layer);

    // the ball as seen by someone standing in the ring
    const X = (along: number) => 370 + (along / 0.7) * 84;
    const Y = (height: number) => 196 - (height / 1.7) * 120;
    kit.text(256, 54, 'bola jatuh, dilihat di stasiun', 'k-muted');
    kit.line(276, Y(0), 388, Y(0), COLORS.metal, 2);
    kit.line(X(0), Y(0), X(0), Y(HAND), COLORS.muted, 1, '3 3');
    for (const along of [-0.6, -0.3, 0]) kit.text(X(along), 210, formatNumber(100 * along, 0).replace('-', '−'), 'k-muted', 'middle');
    kit.text(332, 224, 'geser di lantai (cm)', 'k-muted', 'middle');
    kit.path(`M ${fall.steps.map((step) => `${X(step.along).toFixed(1)} ${Y(step.height).toFixed(1)}`).join(' L ')}`, COLORS.ball, 1.8);
    const beat = time === 0 ? 0.6 * fall.time : Math.min(fall.time, time % (fall.time + 1));
    const ball = placeAt(v.radius, spin * beat);
    kit.circle(X(ball.along), Y(ball.height), 5, COLORS.ball, '#0f172a');
    kit.text(332, 240, 'arah putaran ke kanan', 'k-muted', 'middle');

    kit.text(12, 18, `Terasa ${formatFixed(g, 2)} g`, 'k-strong', 'start', COLORS.weight);
    kit.text(388, 18, `satu putaran ${formatNumber(60 / v.rpm, 1)} s`, 'k-strong', 'end');
    kit.text(12, 34, v.walk === 0 ? 'orang jingga berdiri diam' : `berjalan ${formatNumber(Math.abs(v.walk), 1)} m/s ${v.walk > 0 ? 'searah' : 'melawan'} putaran`, 'k-text');
    kit.text(200, 272, g > 1.5 ? 'Terlalu berat untuk ditinggali: pelankan putarannya' : v.rpm <= 2 ? 'Putaran pelan: efek Coriolis hampir tidak terasa' : v.radius < 30 ? 'Cincin kecil: kepala dan kaki merasakan berat berbeda' : 'Lantai mendorong ke pusat, terasa seperti gravitasi', 'k-strong', 'middle', g > 1.5 || (v.radius < 30 && v.rpm > 2) ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putaran sesuai waktu sebenarnya. Orang diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `g<sub>semu</sub> = (ω r + u)<sup>2</sup> / r = (${formatFixed(spin * v.radius, 1)} ${v.walk < 0 ? '−' : '+'} ${formatNumber(Math.abs(v.walk), 1)})<sup>2</sup> / ${formatNumber(v.radius, 0)} = <b>${formatFixed(g * 9.81, 2)} m/s²</b>`,
      items: [
        { label: 'Saat berdiri diam', value: formatFixed(still, 2), unit: 'g' },
        { label: 'Laju lantai', value: formatFixed(spin * v.radius, 1), unit: 'm/s' },
        { label: 'Lebih ringan di kepala', value: formatNumber((100 * 1.7) / v.radius, 1), unit: '%' },
        { label: 'Bola meleset', value: formatNumber(-100 * fall.miss, 0), unit: 'cm' },
      ],
      note: 'Bola dilepas dari 1,5 m di atas lantai. Kepala dianggap 1,7 m di atas lantai. Hambatan udara diabaikan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
