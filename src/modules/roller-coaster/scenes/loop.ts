// Menengah level: a car without locking wheels on a circular loop. Below a start height of 5/2 R it leaves the rails.
import { extendTrack, GRAVITY, leavingAngle, minimumStart, pointAt, ride, trackFromHeight, type RideSample, type TrackPoint } from '../../../core/physics/roller-coaster';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, drawCar, drawGround, drawTrack, placed, stage, type Place } from './view';

interface Values {
  start: number;
  radius: number;
  mass: number;
}

const RAMP = 50; // m, horizontal length of the ramp
const EXIT = 32; // m of flat track after the loop
const SIDE = 15; // px, how far the loop moves aside

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 228, scale: 1, yaw: 0.22, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kereta menuruni lintasan lalu melewati loop lingkaran, dengan panah berat dan gaya rel', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { start: 25, radius: 8, mass: 500 };
  let track: TrackPoint[] = [];
  let run: RideSample[] = [];
  let leave: { time: number; x: number; y: number; vx: number; vy: number; angle: number; s: number } | null = null;
  let landing = 0; // s of free flight after leaving
  let loopStart = 0;
  let place: Place = { scale: 1, x0: 0, side: () => 0 };
  let time = 0;

  const endTime = () => (leave ? leave.time + landing : run[run.length - 1].time);

  const prepare = () => {
    const ramp = trackFromHeight((x) => v.start * (1 - x / RAMP) ** 2, 0, RAMP, 400);
    loopStart = ramp[ramp.length - 1].s;
    ramp[ramp.length - 1].angle = 0;
    const loopLength = 2 * Math.PI * v.radius;
    track = extendTrack(extendTrack(ramp, loopLength, () => 1 / v.radius, 400), EXIT, () => 0, 40);
    run = ride(track, 0, 0, 30);
    const scale = Math.min(4, 165 / Math.max(v.start, 2 * v.radius));
    place = { scale, x0: (RAMP + EXIT) / 2, side: (s) => SIDE * (1 - 2 * Math.min(1, Math.max(0, (s - loopStart) / loopLength))) };
    const angle = leavingAngle(v.start, v.radius);
    leave = null;
    if (angle === null) return;
    const s = loopStart + angle * v.radius;
    const sample = run.find((p) => p.s >= s) ?? run[run.length - 1];
    const speed = Math.sqrt(2 * GRAVITY * (v.start - v.radius * (1 - Math.cos(angle))));
    const spot = pointAt(track, s);
    leave = { time: sample.time, x: spot.x, y: spot.y, vx: speed * Math.cos(angle), vy: speed * Math.sin(angle), angle, s };
    // free flight until the car meets the loop again or the ground
    for (landing = 0.02; landing < 10; landing += 0.01) {
      const p = flightAt(landing);
      if (p.y <= 0 || Math.hypot(p.x - RAMP, p.y - v.radius) > v.radius) break;
    }
  };

  const flightAt = (t: number) => ({ x: leave!.x + leave!.vx * t, y: Math.max(0, leave!.y + leave!.vy * t - 0.5 * GRAVITY * t * t) });

  const draw = (): Readout => {
    const flying = leave !== null && time > leave.time;
    const now = run[Math.min(run.length - 1, Math.round(time / 0.01))];
    const spot = flying ? { ...pointAt(track, leave!.s), ...flightAt(time - leave!.time) } : pointAt(track, now.s);
    const speed2 = Math.max(0, 2 * GRAVITY * (v.start - spot.y));
    const inLoop = !flying && now.s >= loopStart && now.s <= loopStart + 2 * Math.PI * v.radius;
    const press = flying ? 0 : (inLoop ? speed2 / v.radius : speed2 * spot.curvature) / GRAVITY + Math.cos(spot.angle);
    const safe = v.start >= minimumStart(v.radius);
    const top = 2 * v.start - 5 * v.radius; // N / mg at the top times R

    kit.clear();
    drawGround(view, -178, 178);
    drawTrack(view, track, place, { every: 8 });
    if (flying) {
      const until = time - leave!.time;
      view.line(Array.from({ length: 21 }, (_, i) => placed(place, { ...flightAt((until * i) / 20), s: leave!.s })), '#facc15', 1.4, { dash: '3 3', bias: 20 });
    }
    const angle = spot.angle;
    const at = drawCar(view, placed(place, spot, 6, angle), angle);
    view.arrow(at, [at[0], at[1] - 26, at[2]], COLORS.weight, 3.5, { bias: 60 });
    const length = Math.min(70, 26 * press);
    if (press > 0.05) view.arrow(at, [at[0] - length * Math.sin(angle), at[1] + length * Math.cos(angle), at[2]] as Vec3, COLORS.normal, 3.5, { bias: 61 });
    view.paint(kit.layer);

    kit.text(12, 18, `Kelajuan ${formatFixed(Math.sqrt(speed2), 1)} m/s, tinggi ${formatFixed(spot.y, 1)} m`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(Math.min(time, endTime()), 1)} s`, 'k-text', 'end');
    kit.text(388, 36, `gaya rel ${formatFixed(press, 1)}× berat`, 'k-strong', 'end', COLORS.normal);
    kit.text(388, 52, `berat ${formatNumber(v.mass * GRAVITY, 0)} N`, 'k-text', 'end', COLORS.weight);
    const status = safe
      ? `Aman: di puncak rel masih menekan ${formatFixed(top / v.radius, 2)}× berat`
      : leave
        ? `Lepas dari rel pada ${formatFixed(leave.y, 1)} m; perlu mulai dari ${formatFixed(minimumStart(v.radius), 1)} m`
        : 'Tidak sampai setengah loop: kereta kembali turun';
    kit.text(200, 272, status, 'k-strong', 'middle', safe ? COLORS.normal : COLORS.heat);
    kit.text(200, 288, 'Panah hijau: gaya rel (dibatasi 2,7×). Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `N<sub>puncak</sub> = m g (2 h / R − 5); aman bila h ≥ 5/2 R = <b>${formatFixed(minimumStart(v.radius), 1)} m</b>`,
      items: [
        { label: 'Kelajuan di dasar loop', value: formatFixed(Math.sqrt(2 * GRAVITY * v.start), 2), unit: 'm/s' },
        { label: 'Gaya rel di dasar loop', value: formatFixed((v.mass * GRAVITY * (1 + (2 * v.start) / v.radius)) / 1000, 1), unit: 'kN' },
        { label: 'Kelajuan di puncak loop', value: safe ? formatFixed(Math.sqrt(2 * GRAVITY * (v.start - 2 * v.radius)), 2) : 'tidak sampai', unit: safe ? 'm/s' : '' },
        { label: 'Gaya rel di puncak loop', value: safe ? formatFixed((v.mass * GRAVITY * top) / v.radius / 1000, 1) : 'tidak sampai', unit: safe ? 'kN' : '' },
      ],
      note: 'Tanpa gesekan, kereta dianggap satu titik di atas rel dan tidak dikunci. Roller coaster sungguhan punya roda pengunci di bawah rel, sehingga kereta tidak bisa jatuh.',
      done: time >= endTime(),
    };
  };

  return {
    update(values) {
      v = values;
      prepare();
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= endTime()) time = 0;
      time = Math.min(endTime(), time + dt);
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
