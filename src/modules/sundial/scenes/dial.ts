// Menengah level: equatorial sundial. The disc is parallel to the equator, so the shadow turns 15 degrees every hour.
import { altitudeOf, hourAngle, sunVector } from '../../../core/physics/sundial';
import { dateOfDay, solarDeclination } from '../../../core/physics/solar-system';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clockText, COLORS, ground, stage, toWorld } from './view';

interface Values {
  latitude: number; // degrees, negative = south
  hour: number; // solar time
  day: number;
}

const PLAY = 10;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 172, scale: 1, yaw: 0.5, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Jam matahari berpiringan miring dengan jarum sejajar sumbu Bumi, dan grafik sudut bayangan terhadap jam', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { latitude: -6, hour: 9, day: 355 };
  let played: number | null = null;

  const draw = (): Readout => {
    const hour = played === null ? v.hour : 6 + (12 * played) / PLAY;
    const [f, h] = [(v.latitude * Math.PI) / 180, (hourAngle(hour) * Math.PI) / 180];
    const declination = solarDeclination(v.day);
    const sun = sunVector(v.latitude, declination, hour);
    const altitude = altitudeOf(sun);
    const grazing = Math.abs(declination) < 0.6;
    const north = declination > 0;
    const up = altitude > 0.5;

    kit.clear();
    ground(view, 82);
    const centre: Vec3 = [0, 56, 0];
    const pole: Vec3 = [0, Math.sin(f), -Math.cos(f)]; // to the celestial north pole
    const top: Vec3 = [0, Math.cos(f), Math.sin(f)]; // where the equator crosses the meridian
    /** Point on the disc at an hour-line angle (0 = noon line, positive = afternoon), lifted along the pole. */
    const on = (angle: number, r: number, lift = 0): Vec3 => [centre[0] + Math.sin(angle) * r + pole[0] * lift, centre[1] - Math.cos(angle) * r * top[1] + pole[1] * lift, centre[2] - Math.cos(angle) * r * top[2] + pole[2] * lift];
    view.face(Array.from({ length: 48 }, (_, i) => on((i * Math.PI) / 24, 46)), COLORS.dial, { bias: 0, stroke: '#0f172a', opacity: 0.92 });
    for (let t = 6; t <= 18; t += 1) {
      const angle = ((t - 12) * Math.PI) / 12;
      view.line([on(angle, 30), on(angle, 45)], '#334155', t % 3 === 0 ? 2 : 1, { bias: 60 });
      if (t % 3 === 0) view.label(on(angle, 54), 'k-text', String(t), { dy: 4, fill: t === 12 ? COLORS.good : undefined });
    }
    if (up) {
      const seen = on(0, 0, north ? 1 : -1);
      const facing = view.at(seen).depth > view.at(centre).depth;
      if (!grazing) view.line([on(h, 0), on(h, 45)], COLORS.shadow, 4, { bias: 62, dash: facing ? undefined : '3 4', opacity: facing ? 1 : 0.6 });
      const p = toWorld(sun, 116);
      view.ball([p[0], p[1] + 20, p[2]], 8, COLORS.sun, { bias: 60 });
    }
    for (const lift of [-44, 44]) view.line([on(0, 0, 0), on(0, 0, lift)], COLORS.stick, 4, { bias: view.at(on(0, 0, lift)).depth > view.at(centre).depth ? 65 : -65 });
    view.line([[0, 0, 0], [0, 56 - 46 * Math.abs(top[1]), centre[2] - 46 * Math.sign(top[1]) * top[2]]], COLORS.muted, 5, { bias: -30 });
    view.paint(kit.layer);

    const X = (t: number) => 280 + ((t - 6) / 12) * 104;
    const Y = (angle: number) => 131 - (angle / 90) * 65;
    kit.path('M 280 66 V 196 M 280 131 H 384', 'var(--c-stage-muted)', 1);
    kit.text(258, 54, 'sudut bayangan (°)', 'k-muted');
    for (const a of [-90, 0, 90]) kit.text(275, Y(a) + 3.5, String(a).replace('-', '−'), 'k-muted', 'end');
    for (const t of [6, 12, 18]) kit.text(X(t), 210, String(t), 'k-muted', 'middle');
    kit.text(332, 224, 'jam matahari', 'k-muted', 'middle');
    // the same gnomon over a level plate: tan(angle) = sin(latitude) tan(hour angle)
    const flat = Array.from({ length: 97 }, (_, i) => 6 + i / 8).map((t) => {
      const a = (hourAngle(t) * Math.PI) / 180;
      return `${X(t).toFixed(1)} ${Y((Math.atan2(Math.sin(Math.abs(f)) * Math.sin(a), Math.cos(a)) * 180) / Math.PI).toFixed(1)}`;
    });
    kit.path(`M ${flat.join(' L ')}`, COLORS.stick, 1.6);
    kit.line(X(6), Y(-90), X(18), Y(90), COLORS.line, 2.2);
    kit.circle(X(hour), Y(hourAngle(hour)), 4.5, '#ffffff', '#0f172a');

    const { day, month } = dateOfDay(v.day);
    kit.text(12, 18, `Pukul ${clockText(hour)}`, 'k-strong', 'start', COLORS.sun);
    kit.text(388, 18, `${day} ${month}`, 'k-strong', 'end');
    kit.text(12, 34, `jarum miring ${formatNumber(Math.abs(v.latitude), 0)}° ke ${v.latitude >= 0 ? 'utara' : 'selatan'}`, 'k-text', 'start', COLORS.stick);
    kit.text(200, 256, 'biru: piringan ini, jingga: pelat mendatar', 'k-muted', 'middle');
    kit.text(200, 272, !up ? 'Matahari di bawah ufuk' : grazing ? 'Sinar menyusur piringan: bayangannya sulit terbaca' : `Matahari menyinari sisi ${north ? 'utara' : 'selatan'} piringan`, 'k-strong', 'middle', up && !grazing ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Bayangan putus-putus berada di sisi belakang.', 'k-muted', 'middle');
    return {
      formulaHtml: `sudut bayangan = 15° × (jam − 12) = 15° × (${formatNumber(hour, 2)} − 12) = <b>${formatFixed(hourAngle(hour), 1)}°</b>`,
      items: [
        { label: 'Sudut bayangan dari garis 12', value: formatFixed(hourAngle(hour), 1), unit: '°' },
        { label: 'Kemiringan jarum', value: formatNumber(Math.abs(v.latitude), 0), unit: '°' },
        { label: 'Deklinasi Matahari', value: formatFixed(declination, 1), unit: '°' },
      ],
      note: 'Piringan sejajar khatulistiwa Bumi dan jarumnya sejajar sumbu Bumi. Matahari digambar dekat supaya terlihat; arahnya sesuai hitungan.',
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
