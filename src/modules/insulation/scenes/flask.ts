// Dasar level: the same hot drink in four vessels; the vacuum flask blocks conduction, convection and radiation.
import { cooled, hoursTo, lossOf, VESSELS } from '../../../core/physics/insulation';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage, warmth } from './view';

interface Values {
  vessel: string;
  start: number; // C
  room: number; // C
  litres: number;
}

const PLAY = 10;
const DAY = 12; // h
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 220, scale: 1, yaw: 0.3, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Penampang wadah minuman panas dengan kalor yang keluar, dan grafik suhu terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { vessel: 'vacuum', start: 95, room: 28, litres: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const vessel = VESSELS[v.vessel];
    const hours = played === null ? 6 : (played / PLAY) * DAY;
    const temperature = cooled(v.start, v.room, vessel, v.litres, hours);
    const power = lossOf(vessel, v.litres) * (temperature - v.room);

    kit.clear();
    const size = Math.cbrt(v.litres);
    const [R, H] = [25 * size, 92 * size];
    const mug = v.vessel === 'mug';
    const tall = mug ? H * 0.72 : H;
    const wide = mug ? R * 1.15 : R;
    view.box([0, -4, 0], [180, 6, 90], '#1e293b', { bias: -400 });
    view.cylinder([0, 5, 0], wide, tall, warmth((temperature - 20) / 80), { bias: 0 });
    if (v.vessel === 'vacuum') {
      view.cylinder([0, 3, 0], wide + 2.5, tall + 4, COLORS.metal, { opacity: 0.3, bias: 20 });
      view.cylinder([0, 0, 0], wide + 11, tall + 9, COLORS.metal, { opacity: 0.3, bias: 40 });
      view.label([wide + 7, tall * 0.62, 0], 'k-text', 'ruang hampa', { dx: 12, anchor: 'start' });
    }
    if (v.vessel === 'foam') {
      view.cylinder([0, 0, 0], wide + 11, tall + 9, COLORS.foam, { opacity: 0.45, bias: 40 });
      view.label([wide + 7, tall * 0.62, 0], 'k-text', 'busa', { dx: 12, anchor: 'start' });
    }
    if (v.vessel === 'bottle') view.cylinder([0, 3, 0], wide + 2.5, tall + 4, COLORS.glass, { opacity: 0.35, bias: 20 });
    if (mug) {
      view.cylinder([0, 2, 0], wide + 3, tall + 7, '#f8fafc', { opacity: 0.35, bias: 20 });
      view.line(Array.from({ length: 13 }, (_, i): Vec3 => [-wide - 3 - 13 * Math.sin((i * Math.PI) / 12), tall * (0.25 + (0.5 * i) / 12), 0]), '#f8fafc', 5, { bias: 30 });
      const steam = Math.max(0, (temperature - v.room) / 70);
      for (const x of [-12, 0, 12]) view.line(Array.from({ length: 13 }, (_, i): Vec3 => [x + 4 * Math.sin(i * 0.9 + hours * 9 + x), tall + 12 + i * 3.4 * steam, 0]), '#e2e8f0', 2, { opacity: 0.6 * Math.min(1, steam + 0.1), bias: 60 });
    } else view.cylinder([0, tall + 9, 0], wide * 0.72, 13, v.vessel === 'bottle' ? COLORS.cold : COLORS.steel, { bias: 50 });
    // heat that leaves: longer arrows for more watts
    const long = Math.min(44, 3.6 * Math.sqrt(power));
    const edge = wide + (v.vessel === 'vacuum' || v.vessel === 'foam' ? 14 : 6);
    if (long > 3) {
      if (v.vessel !== 'vacuum') for (const y of [0.25, 0.8]) for (const side of [-1, 1]) view.arrow([side * edge, tall * y, 8], [side * (edge + long), tall * y, 8], COLORS.heat, 3, { bias: 90 });
      if (!mug) view.arrow([0, tall + 26, 0], [0, tall + 26 + (v.vessel === 'vacuum' ? 8 + 2 * long : Math.min(30, long * 1.3)), 0], COLORS.heat, 3, { bias: 90 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, DAY, 100, 'waktu (jam)', 'suhu (°C)');
    for (const [id, other] of Object.entries(VESSELS)) kit.path(`M ${Array.from({ length: 49 }, (_, i) => (i * DAY) / 48).map((h) => `${X(h).toFixed(1)} ${Y(cooled(v.start, v.room, other, v.litres, h)).toFixed(1)}`).join(' L ')}`, id === v.vessel ? COLORS.hot : COLORS.muted, id === v.vessel ? 2.4 : 1.1);
    kit.line(X(0), Y(v.room), X(DAY), Y(v.room), COLORS.cold, 1, '3 3');
    kit.circle(X(hours), Y(temperature), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: wadah lain', 'k-muted', 'middle');

    kit.text(12, 18, `Suhu ${formatFixed(temperature, 0)} °C`, 'k-strong', 'start', COLORS.hot);
    kit.text(388, 18, `kalor keluar ${formatNumber(power, power < 10 ? 1 : 0)} W`, 'k-strong', 'end', COLORS.heat);
    kit.text(12, 34, `${vessel.name}, ${formatFixed(hours, 1)} jam`, 'k-text');
    kit.text(200, 272, { mug: 'Penguapan dan udara membawa kalor pergi dengan cepat', bottle: 'Tutup menahan uap, tetapi dindingnya tipis', foam: 'Udara yang terjebak dalam busa sulit menghantarkan kalor', vacuum: 'Ruang hampa dan lapisan perak: kalor keluar lewat tutup' }[v.vessel] ?? '', 'k-strong', 'middle', mug ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis biru putus-putus: suhu ruangan.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = K (T − T<sub>ruang</sub>) = ${formatNumber(lossOf(vessel, v.litres), 3)} × (${formatFixed(temperature, 1)} − ${formatNumber(v.room, 0)}) = <b>${formatNumber(power, 1)} W</b>`,
      items: [
        { label: 'Masih di atas 60 °C selama', value: v.start > 60 ? formatNumber(hoursTo(v.start, v.room, vessel, v.litres, 60), 1) : '0', unit: 'jam' },
        { label: 'Suhu setelah 12 jam', value: formatFixed(cooled(v.start, v.room, vessel, v.litres, 12), 0), unit: '°C' },
        { label: 'Kebocoran kalor K', value: formatNumber(lossOf(vessel, v.litres), 3), unit: 'W/°C' },
      ],
      note: 'Kebocoran kalor tiap wadah adalah nilai contoh. Kalor yang diserap wadahnya sendiri diabaikan, dan penguapan di cangkir dianggap sebanding dengan selisih suhu.',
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
