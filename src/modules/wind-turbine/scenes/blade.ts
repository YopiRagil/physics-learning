// Lanjut level: every part of a blade feels a different wind, so a good blade is twisted.
import { powerShare, section } from '../../../core/physics/wind-turbine';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  wind: number; // m/s
  ratio: number; // tip speed / wind speed
  station: number; // percent of the length
}

const PLAY = 9;
const LENGTH = 170; // px
const FOOT = -80;
const DEG = 180 / Math.PI;
const GRAPH = { x: 274, y: 66, width: 110, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 152, scale: 1, yaw: 0.35, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Bilah turbin yang terpuntir dengan panah angin yang dirasakannya, dan grafik sudut angin di sepanjang bilah', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wind: 9, ratio: 8, station: 50 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const s = played === null ? v.station / 100 : 0.15 + 0.85 * (played / PLAY);
    const now = section(v.wind, v.ratio, s);

    kit.clear();
    // blade along y; it moves toward -x, the wind blows toward -z
    const chord = (q: number) => 34 * (1 - 0.68 * q);
    const edge = (q: number, side: number): Vec3 => {
      const a = section(v.wind, v.ratio, Math.max(0.12, q)).angle;
      return [side * chord(q) * Math.cos(a), FOOT + LENGTH * q, side * chord(q) * Math.sin(a)];
    };
    for (let i = 0; i < 22; i += 1) {
      const [q0, q1] = [0.1 + (i * 0.9) / 22, 0.1 + ((i + 1) * 0.9) / 22];
      const lit = Math.abs((q0 + q1) / 2 - s) < 0.03;
      view.face([edge(q0, -0.35), edge(q0, 0.65), edge(q1, 0.65), edge(q1, -0.35)], lit ? COLORS.power : i % 2 === 0 ? '#cbd5e1' : '#b6c2d1', { stroke: '#64748b' });
    }
    view.cylinder([0, FOOT - 12, 0], 6, 26, '#94a3b8', { bias: -5 });
    const y = FOOT + LENGTH * s;
    const unit = 84 / Math.max(now.felt, 1);
    const from: Vec3 = [-unit * now.around, y, unit * now.axial];
    const corner: Vec3 = [-unit * now.around, y, 0];
    view.arrow(from, corner, COLORS.wind, 4.5, { bias: 100 });
    view.arrow(corner, [0, y, 0], COLORS.warn, 4.5, { bias: 100 });
    view.arrow(from, [0, y, 0], COLORS.good, 4.5, { bias: 110 });
    for (let i = 0; i < 9; i += 1) {
      const t = (time * 0.7 + i / 9) % 1;
      view.ball([from[0] * (1 - t) * 1.25 + 12 * t, y + 6 - (i % 3) * 6, from[2] * (1 - t) * 1.25 - 5 * t], 2, '#e0f2fe', { bias: 60, opacity: 0.8 });
    }
    view.paint(kit.layer);

    const degrees = (q: number) => section(v.wind, v.ratio, q).angle * DEG;
    const { X, Y } = axes(kit, GRAPH, 100, niceMax(degrees(0.15)), 'letak pada bilah (%)', 'sudut angin (°)');
    kit.path(`M ${Array.from({ length: 86 }, (_, i) => 15 + i).map((p) => `${X(p).toFixed(1)} ${Y(degrees(p / 100)).toFixed(1)}`).join(' L ')}`, COLORS.good, 2.2);
    kit.circle(X(100 * s), Y(now.angle * DEG), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Sudut angin ${formatFixed(now.angle * DEG, 1)}°`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `di ${formatFixed(100 * s, 0)}% panjang bilah`, 'k-strong', 'end', COLORS.power);
    kit.text(12, 34, `terasa ${formatFixed(now.felt, 0)} m/s`, 'k-text');
    kit.text(200, 272, s < 0.4 ? 'Dekat pangkal: angin datang miring, bilah dipuntir kuat' : 'Dekat ujung: angin hampir dari depan, bilah hampir rata', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru: angin. Jingga: gerak bilah. Hijau: yang dirasakan bilah.', 'k-muted', 'middle');
    return {
      formulaHtml: `tan φ = (2/3 v) / (λ v r/R) = ${formatFixed(now.axial, 1)} / ${formatFixed(now.around, 1)} → <b>φ = ${formatFixed(now.angle * DEG, 1)}°</b>`,
      items: [
        { label: 'Laju bagian bilah ini', value: formatFixed(now.around, 1), unit: 'm/s' },
        { label: 'Laju udara yang dirasakan', value: formatFixed(now.felt, 1), unit: 'm/s' },
        { label: 'Laju ujung bilah', value: `${formatFixed(v.ratio * v.wind, 0)} m/s; ${formatFixed(v.ratio * v.wind * 3.6, 0)}`, unit: 'km/jam' },
        { label: 'Gaya angkat dibanding ujung bilah, untuk lebar sama', value: formatFixed(100 * (now.felt / section(v.wind, v.ratio, 1).felt) ** 2, 0), unit: '%' },
      ],
      note: `Udara dianggap sudah melambat menjadi 2/3 laju angin di turbin, sesuai keadaan terbaik menurut Betz (daya ${formatFixed(100 * powerShare(1 / 3), 0)}%). Putaran udara di belakang bilah diabaikan. Sudut pasang bilah sungguhan beberapa derajat lebih kecil daripada sudut angin.`,
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
