// Dasar level: a motor gear drives the gear on the wheel axle of a toy car. Teeth, wheels and road all move at the computed ratio.
import { gearPair, TOY } from '../../../core/physics/drivetrain';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, gear, niceMax, pitchRadius, stage, TURN, type Frame } from './view';

interface Values { motor: number; wheel: number; road: 'flat' | 'hill' | 'steep' }

const GRADE = { flat: 0, hill: 0.1, steep: 0.25 };
const ROAD = { flat: 'jalan datar', hill: 'tanjakan 10%', steep: 'tanjakan 25%' };
const SLOW = 10;
const PX = 220; // px per metre for car and road
const MODULE = 2.1;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.32, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Dua roda gigi yang saling bertaut dan mobil mainan di jalan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.1, 0.5] });
  let v: Values = { motor: 12, wheel: 36, road: 'steep' };
  let time = 0;

  const draw = (): Readout => {
    kit.clear();
    const now = gearPair(v.motor, v.wheel, GRADE[v.road]);
    const a = now.moves ? (time / SLOW) * TOY.turns * TURN : 0;
    const b = a / now.ratio; // angle of the wheel gear
    // gears: pitch circles touch; at the contact a tooth of one meets a gap of the other
    const [r1, r2] = [pitchRadius(v.motor, MODULE), pitchRadius(v.wheel, MODULE)];
    const high = 48;
    const left = -(r1 + r2) + r1; // both gears together are centred on x = 0
    const frame = (x: number): Frame => ({ at: [x, high, -5], u: [1, 0, 0], w: [0, 1, 0], n: [0, 0, 1] });
    gear(view, frame(left), v.motor, MODULE, 10, COLORS.drive, -a, { bias: 100 });
    gear(view, frame(left + r1 + r2), v.wheel, MODULE, 10, COLORS.wheel, Math.PI + Math.PI / v.wheel + b, { bias: 100 });
    for (const x of [left, left + r1 + r2]) view.ball([x, high, 6], 3, '#e2e8f0', { bias: 120 });

    // road through (0, base) with the true slope; the car stays in the middle and the marks pass by
    const base = -74;
    const slope = Math.atan(GRADE[v.road]);
    const [c, s] = [Math.cos(slope), Math.sin(slope)];
    const on = (along: number, up: number, z: number): Vec3 => [along * c - up * s, base + along * s + up * c, z];
    const strip = (from: number, to: number, z0: number, z1: number, up: number, color: string, bias: number) => view.face([on(from, up, z0), on(to, up, z0), on(to, up, z1), on(from, up, z1)], color, { bias });
    strip(-104, 104, -24, 24, 0, '#334155', -500);
    view.face([on(-104, 0, 24), on(104, 0, 24), on(104, -7, 24), on(-104, -7, 24)], '#1e293b', { bias: -500 });
    const moved = b * TOY.wheel * PX;
    for (let k = -3; k <= 3; k += 1) {
      const x = ((((k * 40 - moved) % 240) + 360) % 240) - 120;
      if (Math.abs(x) < 95) strip(x - 8, x + 8, 17, 20, 0.2, '#e2e8f0', -400);
    }
    // car: body as tilted boxes, wheels as discs with a spoke that rolls without slipping
    const rim = TOY.wheel * PX;
    const mid = (along: number, up: number, z: number) => on(along, up, z);
    view.box(mid(0, rim + 8, 0), [68, 12, 24], '#ef4444', { turn: slope, bias: 10 });
    view.box(mid(-4, rim + 19, 0), [34, 10, 20], '#cbd5e1', { turn: slope, bias: 12 });
    for (const along of [-21, 21]) view.wheel(mid(along, rim, 14), rim, 5, '#64748b', { turn: slope - b, bias: 40 });
    view.paint(kit.layer);
    kit.text(view.at([left, high, 6]).x, 52, 'gigi motor', 'k-text', 'middle', COLORS.drive);
    kit.text(Math.max(view.at([left, high, 6]).x + 62, view.at([left + r1 + r2, high, 6]).x), v.motor + v.wheel < 40 ? 66 : 52, 'gigi roda', 'k-text', 'middle', COLORS.wheel);

    // bars: force at the road
    const top = niceMax(1.12 * Math.max(now.available, now.needed));
    const { Y } = axes(kit, GRAPH, 1, top, '', 'gaya di roda (N)', false);
    const bars: [number, number, string, string][] = [[292, now.available, COLORS.good, 'paling besar'], [346, now.needed, COLORS.drive, 'yang perlu']];
    for (const [x, force, color, name] of bars) {
      kit.rect(x, Y(force), 28, Y(0) - Y(force), color);
      kit.text(x + 14, Y(force) - 5, formatNumber(force, 1), 'k-text', 'middle', color);
      kit.text(x + 14 + (x < 300 ? -4 : 6), 211, name, 'k-muted', 'middle');
    }
    const speed = formatNumber(now.speed, 2);
    const ratio = formatNumber(now.ratio, 2);
    kit.text(12, 18, `${v.motor} gigi memutar ${v.wheel} gigi`, 'k-strong');
    kit.text(388, 18, now.moves ? `${speed} m/s` : 'tidak bergerak', 'k-strong', 'end', now.moves ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${ROAD[v.road]}, dorongan motor ${ratio} kali`, 'k-text');
    const words = !now.moves ? 'Dorongannya kurang: mobil tidak sanggup jalan'
      : now.ratio > 1 ? 'Roda berputar lebih pelan, tetapi lebih kuat'
        : now.ratio < 1 ? 'Roda berputar lebih cepat, tetapi lebih lemah' : 'Giginya sama banyak: cepat dan kuatnya tetap';
    kit.text(200, 272, words, 'k-strong', 'middle', now.moves ? COLORS.good : COLORS.warn);
    kit.text(200, 288, now.moves ? 'Diperlambat 10 kali. Garis kuning: tanda di satu gigi.' : 'Mobil ditahan rem. Garis kuning: tanda di satu gigi.', 'k-muted', 'middle');
    return {
      formulaHtml: `putaran roda = 5 × ${v.motor} / ${v.wheel} = <b>${formatNumber(TOY.turns / now.ratio, 2)} putaran tiap detik</b>${now.moves ? '' : ' (kalau bisa jalan)'}`,
      items: [
        { label: 'Gaya paling besar di roda', value: formatNumber(now.available, 1), unit: 'N' },
        { label: 'Gaya yang diperlukan jalan ini', value: formatNumber(now.needed, 1), unit: 'N' },
        { label: 'Daya yang dipakai', value: formatNumber(now.power, 2), unit: 'W' },
      ],
      note: 'Mobil mainan contoh: 2 kg, jari-jari roda 5 cm. Motornya berputar 5 kali tiap detik selama bebannya tidak lebih dari 0,1 N·m. Gesekan antargigi diabaikan.',
    };
  };

  return {
    update(values) { v = values; time = 0; return draw(); },
    tick(dt) { time += dt; return draw(); },
    reset() { time = 0; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
