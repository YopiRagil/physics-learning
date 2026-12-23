// Menengah level: the straight gas tail and the curved dust tail, from the paths of the grains.
import { dustTail, grain, lightShare, parabola, speedOf } from '../../../core/physics/comet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  near: number; // au
  day: number; // days from perihelion
  size: number; // micrometres
}

const PLAY = 12;
const DAYS = 45; // age of the oldest dust drawn

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 144, scale: 1, yaw: 0.2, pitch: 1 };
  const { kit, view, svg } = stage(host, 'Komet melewati Matahari dengan ekor gas lurus dan ekor debu melengkung, serta grafik sudut di antara kedua ekor', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { near: 0.6, day: 20, size: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const day = played === null ? v.day : -60 + (120 * played) / PLAY;
    const comet = parabola(v.near, day);
    const r = Math.hypot(comet.x, comet.y);
    /** Angle, degrees, between the gas tail and dust of this size that left 15 days before. */
    const angleOn = (d: number) => {
      const [head, dust] = [parabola(v.near, d), grain(parabola(v.near, d - 15), lightShare(v.size), 15)];
      const [x, y] = [dust.x - head.x, dust.y - head.y];
      return (Math.abs(Math.atan2(head.x * y - head.y * x, head.x * x + head.y * y)) * 180) / Math.PI;
    };
    const angle = angleOn(day);

    kit.clear();
    const end = parabola(v.near, 60);
    const AU = Math.min(92, 110 / Math.hypot(end.x, end.y)); // px per au, so that the whole pass fits
    const at = (x: number, y: number): Vec3 => [x * AU, 0, -y * AU];
    view.line(Array.from({ length: 61 }, (_, i) => at(Math.cos((i * Math.PI) / 30), Math.sin((i * Math.PI) / 30))), COLORS.earth, 1.2, { bias: -100 });
    view.line(Array.from({ length: 61 }, (_, i) => parabola(v.near, -75 + i * 2.5)).map((p) => at(p.x, p.y)), COLORS.orbit, 1.2, { dash: '4 3', bias: -90 });
    view.ball(at(0, 0), 8, COLORS.sun, { bias: 10 });
    const head = at(comet.x, comet.y);
    // dust: fans between the paths of three grain sizes
    const fans = [1, 1.5, 2.4].map((factor) => dustTail(v.near, day, lightShare(v.size * factor), DAYS, 20).map((p) => at(p.x, p.y)));
    for (let i = 0; i < 2; i += 1) view.face([...fans[i], ...[...fans[i + 1]].reverse()], COLORS.dust, { opacity: i === 0 ? 0.35 : 0.6, bias: 5 + i });
    view.line(fans[0], COLORS.dust, 1.4, { bias: 8 });
    // gas: straight away from the Sun, shorter where the Sun is weak
    const long = Math.min(0.6, 0.32 / r) * AU;
    const [dx, dz] = [comet.x / r, -comet.y / r];
    view.face([[head[0] - dz * 1.5, 0, head[2] + dx * 1.5], [head[0] + dx * long - dz * 4, 0, head[2] + dz * long + dx * 4], [head[0] + dx * long + dz * 4, 0, head[2] + dz * long - dx * 4], [head[0] + dz * 1.5, 0, head[2] - dx * 1.5]], COLORS.ion, { opacity: 0.75, bias: 12 });
    view.arrow(at(comet.x, comet.y), [head[0] + (comet.vx / Math.hypot(comet.vx, comet.vy)) * 26, 0, head[2] - (comet.vy / Math.hypot(comet.vx, comet.vy)) * 26], '#ffffff', 2.6, { bias: 15 });
    view.ball(head, 4.5, COLORS.ice, { bias: 20 });
    view.paint(kit.layer);

    const X = (d: number) => 280 + ((d + 60) / 120) * 104;
    const Y = (degrees: number) => 196 - (degrees / 60) * 130;
    kit.path('M 280 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    kit.text(258, 54, 'sudut kedua ekor (°)', 'k-muted');
    for (const d of [30, 60]) kit.text(275, Y(d) + 3.5, String(d), 'k-muted', 'end');
    for (const d of [-60, 0, 60]) kit.text(X(d), 210, String(d).replace('-', '−'), 'k-muted', 'middle');
    kit.text(332, 224, 'hari dari titik terdekat', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => -60 + i * 3).map((d) => `${X(d).toFixed(1)} ${Y(Math.min(60, angleOn(d))).toFixed(1)}`).join(' L ')}`, COLORS.dust, 2.2);
    kit.circle(X(day), Y(Math.min(60, angle)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Sudut kedua ekor ${formatFixed(angle, 0)}°`, 'k-strong', 'start', COLORS.dust);
    kit.text(388, 18, `hari ${day < 0 ? '−' : '+'}${formatFixed(Math.abs(day), 0)}`, 'k-strong', 'end');
    kit.text(12, 34, `${formatFixed(r, 2)} au, ${formatFixed(speedOf(comet), 0)} km/s`, 'k-text');
    kit.text(200, 272, day > 3 ? 'Menjauh dari Matahari: ekornya condong ke depan' : day < -3 ? 'Mendekat ke Matahari: ekornya condong ke belakang' : 'Titik terdekat: komet paling cepat, ekor berputar cepat', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru: ekor gas. Kuning: ekor debu. Panah putih: arah gerak.', 'k-muted', 'middle');
    return {
      formulaHtml: `β = gaya cahaya / gravitasi ≈ 0,57 / (ρ s) = 0,57 / (1 × ${formatNumber(v.size / 2, 2)}) = <b>${formatNumber(lightShare(v.size), 2)}</b>`,
      items: [
        { label: 'Jarak ke Matahari', value: formatFixed(r, 2), unit: 'au' },
        { label: 'Laju komet', value: formatFixed(speedOf(comet), 1), unit: 'km/s' },
        { label: 'Gravitasi yang terasa oleh debu', value: formatFixed(100 * (1 - lightShare(v.size)), 0), unit: '%' },
      ],
      note: 'Orbit di dekat Matahari dianggap parabola. Tiap butir lepas tanpa dorongan, lalu hanya merasakan gravitasi dan tekanan cahaya. Ekor debu berisi butiran yang lepas dalam 45 hari terakhir. Panjang ekor gas adalah contoh.',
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
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
