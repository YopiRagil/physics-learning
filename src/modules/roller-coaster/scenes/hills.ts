// Dasar level: a car rolls down the first hill and must climb the second. The energy bar shows height energy, motion energy and heat.
import { GRAVITY, pointAt, ride, trackFromHeight, type RideSample, type TrackPoint } from '../../../core/physics/roller-coaster';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, drawCar, drawGround, drawTrack, placed, stage, type Place } from './view';

interface Values {
  first: number;
  second: number;
  friction: number;
}

const MASS = 500;
const PUSH = 1; // m/s, the chain lets the car go with this speed
const LENGTH = 150;
const LIMIT = 40;
const PLACE: Place = { scale: 2.2, x0: LENGTH / 2, side: () => 0 };

const height = (first: number, second: number) => (x: number) => {
  if (x < 40) return (first / 2) * (1 + Math.cos((Math.PI * x) / 40));
  return x < 120 ? (second / 2) * (1 - Math.cos((Math.PI * (x - 40)) / 40)) : 0;
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 222, scale: 1, yaw: 0.1, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kereta roller coaster menuruni bukit pertama lalu mendaki bukit kedua, dengan batang energi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { first: 30, second: 20, friction: 0.02 };
  let track: TrackPoint[] = [];
  let run: RideSample[] = [];
  let time = 0;

  const draw = (): Readout => {
    const last = run[run.length - 1];
    const now = run[Math.min(run.length - 1, Math.round(time / 0.01))];
    const here = pointAt(track, now.s);
    const total = GRAVITY * v.first + PUSH ** 2 / 2;
    const parts = [
      { name: 'ketinggian', value: GRAVITY * here.y, color: COLORS.potential },
      { name: 'gerak', value: Math.max(0, total - GRAVITY * here.y - now.heat), color: COLORS.kinetic },
      { name: 'panas', value: now.heat, color: COLORS.heat },
    ];
    const crossing = run.find((p) => pointAt(track, p.s).x >= 80);
    const fastest = Math.max(...run.map((p) => Math.abs(p.speed)));

    kit.clear();
    drawGround(view, -172, 172);
    drawTrack(view, track, PLACE);
    drawCar(view, placed(PLACE, here, 6, here.angle), here.angle);
    view.label(placed(PLACE, pointAt(track, 0)), 'k-text', `${v.first} m`, { dy: -20, dx: 6 });
    if (v.second > 0) view.label([(80 - PLACE.x0) * PLACE.scale, v.second * PLACE.scale, 0], 'k-text', `${v.second} m`, { dy: -22 });
    view.paint(kit.layer);

    kit.text(12, 18, `Kelajuan ${formatFixed(Math.abs(now.speed), 1)} m/s`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(now.time, 1)} s`, 'k-text', 'end');
    let x = 12;
    for (const part of parts) {
      const width = (376 * part.value) / total;
      kit.rect(x, 28, width, 14, part.color, 'none', 0);
      x += width;
    }
    parts.forEach((part, i) => {
      kit.rect(12 + i * 128, 51, 9, 9, part.color, 'none', 1);
      kit.text(26 + i * 128, 59, `${part.name} ${formatNumber((MASS * part.value) / 1000, 0)} kJ`, 'k-text');
    });
    kit.text(200, 272, crossing ? `Melewati bukit kedua dengan ${formatFixed(crossing.speed, 1)} m/s` : 'Energinya tidak cukup: kereta terjebak di lembah', 'k-strong', 'middle', crossing ? COLORS.kinetic : COLORS.heat);
    kit.text(200, 288, 'Batang atas: pembagian energi. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `m g h + ½ m v² + panas = tetap = <b>${formatFixed((MASS * total) / 1000, 1)} kJ</b>`,
      items: [
        { label: 'Kelajuan terbesar', value: formatFixed(fastest, 2), unit: 'm/s' },
        { label: 'Kelajuan di puncak bukit kedua', value: crossing ? formatFixed(crossing.speed, 2) : 'tidak sampai', unit: crossing ? 'm/s' : '' },
        { label: 'Energi yang menjadi panas di akhir', value: formatFixed((MASS * last.heat) / 1000, 1), unit: 'kJ' },
        { label: crossing ? 'Waktu sampai ujung lintasan' : 'Waktu yang ditampilkan', value: formatFixed(last.time, 1), unit: 's' },
      ],
      note: `Kereta ${MASS} kg dilepas dengan kelajuan ${PUSH} m/s dan dianggap satu titik. Hambatan udara dan gesekan tambahan di lengkungan diabaikan.`,
      done: time >= last.time,
    };
  };

  return {
    update(values) {
      v = values;
      track = trackFromHeight(height(v.first, v.second), 0, LENGTH);
      run = ride(track, PUSH, v.friction, LIMIT);
      time = 0;
      return draw();
    },
    tick(dt) {
      const end = run[run.length - 1].time;
      if (time >= end) time = 0;
      time = Math.min(end, time + dt);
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
