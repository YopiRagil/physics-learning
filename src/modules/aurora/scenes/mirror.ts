// Lanjut level: a charged particle spirals along a field line and is turned back where the field gets strong, or reaches the air.
import { electronSpeed, fieldRatio, footLatitude, journey, lossCone, mirrorLatitude } from '../../../core/physics/aurora';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  shell: number; // Earth radii
  pitch: number; // degrees at the equator
  energy: number; // keV
}

const QUARTER = 1.6; // s on screen from the equator to the turning point
const GRAPH = { x: 274, y: 66, width: 110, height: 130 };
const DEG = 180 / Math.PI;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 62, cy: 146, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Elektron berpilin mengikuti garis medan magnet Bumi dan memantul di dekat kutub, dan grafik kuat medannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { shell: 6, pitch: 30, energy: 10 };
  let time = 0;

  const draw = (): Readout => {
    const pitch = v.pitch / DEG;
    const cone = lossCone(v.shell);
    const foot = footLatitude(v.shell);
    const lost = pitch < cone;
    const trip = journey(v.shell, pitch, v.energy, 200);
    const px = Math.min(50, 134 / v.shell);
    const surface = Math.acos(Math.sqrt(1 / v.shell));
    const spot = (lat: number, turn = 0, out = 0): Vec3 => {
      const r = v.shell * Math.cos(lat) ** 2 * px + out;
      return [r * Math.cos(lat) * Math.cos(turn), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(turn)];
    };

    kit.clear();
    for (const turn of [-0.9, -0.45, 0, 0.45, 0.9]) {
      view.line(Array.from({ length: 41 }, (_, i) => spot(-surface + (surface * i) / 20, turn)), COLORS.field, turn === 0 ? 1.6 : 1, { opacity: turn === 0 ? 0.9 : 0.35 });
    }
    view.ball([0, 0, 0], px, COLORS.earth, { bias: -30 });
    for (const side of [1, -1]) {
      const ring = Array.from({ length: 33 }, (_, i) => spot(side * foot, (2 * Math.PI * i) / 32));
      view.line(ring, COLORS.green, 2, { opacity: 0.8, bias: 20 });
    }
    // where the particle is: a steady back and forth, or one way into the air
    const latAt = (clock: number): number => {
      if (lost) return trip.latitudeAt((clock % (QUARTER * 1.5)) / QUARTER);
      const phase = (((clock / QUARTER) % 4) + 4) % 4;
      return phase < 1 ? trip.latitudeAt(phase) : phase < 2 ? trip.latitudeAt(2 - phase) : phase < 3 ? -trip.latitudeAt(phase - 2) : -trip.latitudeAt(4 - phase);
    };
    const place = (clock: number): Vec3 => {
      const lat = latAt(clock);
      // the circles shrink where the field is strong
      const size = 2 + (6 * Math.sin(pitch)) / Math.sqrt(fieldRatio(lat)) ** 0.7;
      const a = clock * 22;
      const base = spot(lat, 0, size * Math.cos(a));
      return [base[0], base[1], base[2] + size * Math.sin(a)];
    };
    const since = lost ? Math.min(1.4, time % (QUARTER * 1.5)) : 1.4;
    view.line(Array.from({ length: 121 }, (_, i) => place(time - since + (since * i) / 120)), COLORS.electron, 1.4, { bias: 60 });
    view.ball(place(time), 4.5, COLORS.electron, { bias: 80 });
    if (lost && time % (QUARTER * 1.5) > QUARTER) view.ball(spot(foot), 13, COLORS.green, { opacity: 0.6, bias: 70 });
    view.paint(kit.layer);

    // field strength along the line, on a logarithmic scale
    const box = GRAPH;
    const most = Math.log10(fieldRatio(foot));
    const [xTop, yTop] = [Math.ceil((foot * DEG) / 10) * 10, Math.ceil(most)];
    const X = (deg: number) => box.x + (deg / xTop) * box.width;
    const Y = (ratio: number) => box.y + box.height * (1 - Math.min(1, Math.log10(ratio) / yTop));
    kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
    kit.text(box.x - 26, box.y - 12, 'kuat medan (khatulistiwa = 1)', 'k-muted');
    for (let p = 0; p <= yTop; p += 1) kit.text(box.x - 5, Y(10 ** p) + 3.5, String(10 ** p), 'k-muted', 'end');
    for (const deg of [0, xTop / 2, xTop]) kit.text(X(deg), box.y + box.height + 14, String(deg), 'k-muted', 'middle');
    kit.text(box.x + box.width / 2, box.y + box.height + 28, 'lintang magnet (°)', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => (foot * i) / 60).map((lat) => `${X(lat * DEG).toFixed(1)} ${Y(fieldRatio(lat)).toFixed(1)}`).join(' L ')}`, COLORS.field, 2.2);
    kit.line(box.x, Y(1 / Math.sin(pitch) ** 2), box.x + box.width, Y(1 / Math.sin(pitch) ** 2), lost ? COLORS.bad : COLORS.good, 1, '4 4');
    const lat = Math.abs(latAt(time));
    kit.circle(X(lat * DEG), Y(fieldRatio(lat)), 4.5, '#ffffff', '#0f172a');

    const turnAt = mirrorLatitude(pitch) * DEG;
    kit.text(12, 18, lost ? 'Sampai ke udara' : `Berbalik di lintang ${formatFixed(turnAt, 1)}°`, 'k-strong', 'start', lost ? COLORS.green : COLORS.electron);
    kit.text(388, 18, `elektron ${formatNumber(v.energy, 0)} keV`, 'k-strong', 'end');
    kit.text(200, 272, lost ? 'Di dalam kerucut hilang: menabrak udara dan membuat aurora' : 'Terperangkap: memantul di antara utara dan selatan', 'k-strong', 'middle', lost ? COLORS.good : COLORS.electron);
    kit.text(200, 288, 'Hijau: cincin aurora. Pilinan diperbesar. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `sin² α<sub>hilang</sub> = B<sub>khatulistiwa</sub> / B<sub>udara</sub> = 1 / ${formatNumber(fieldRatio(foot), 0)} → <b>α<sub>hilang</sub> = ${formatFixed(cone * DEG, 1)}°</b>`,
      items: [
        { label: 'Ujung garis medan di lintang', value: formatFixed(foot * DEG, 1), unit: '°' },
        { label: 'Lintang tempat berbalik', value: lost ? 'tidak berbalik' : formatFixed(turnAt, 1), unit: lost ? '' : '°' },
        lost ? { label: 'Waktu dari khatulistiwa ke udara', value: formatFixed(trip.time, 2), unit: 's' } : { label: 'Waktu bolak-balik utuh', value: formatFixed(4 * trip.time, 2), unit: 's' },
        { label: 'Kelajuan elektron', value: formatNumber(electronSpeed(v.energy) / 1e6, 0), unit: 'juta m/s' },
      ],
      note: 'Medan dipol murni, tanpa medan listrik. Cahaya dianggap muncul di ketinggian 100 km. Di atas sekitar 3–4 jari-jari Bumi, garis medan sungguhan makin berbeda dari dipol. Banyak elektron aurora terang justru dipercepat medan listrik di atas kutub.',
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
