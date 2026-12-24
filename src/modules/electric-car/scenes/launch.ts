// Lanjut level: full-power run to 100 km/h; the push is limited by grip, then torque, then power.
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { accelerate, baseSpeed, CAR, type Drive, push, resistance, revSpeed } from '../../../core/physics/electric-car';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  torque: number; // N m
  power: number; // kW
  gear: number;
  road: string;
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const GRIP: Record<string, number> = { dry: 0.9, wet: 0.5, snow: 0.2 };
const GAP = 32; // px between two shafts
const TYRE = 40; // px

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 134, scale: 1, yaw: 0.34, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Motor listrik memutar roda lewat dua pasang roda gigi, dan grafik gaya dorong terhadap laju', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { torque: 250, power: 150, gear: 9, road: 'dry' };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const drive: Drive = { torque: v.torque, power: v.power * 1000, gear: v.gear, grip: GRIP[v.road] ?? 0.9 };
    const list = accelerate(drive, 100 / 3.6);
    const end = list[list.length - 1];
    const now = played === null ? end : list[Math.round((time / PLAY) * (list.length - 1))];
    const act = push(drive, now.v);
    const kmh = now.v * 3.6;
    const base = baseSpeed(drive);

    kit.clear();
    // the turning is slowed down, but the ratio between motor and wheel is the true one
    const turn = -(now.x / end.x) * 14;
    const root = Math.sqrt(v.gear);
    const small = GAP / (1 + root); // pinion radius; two equal steps give the whole ratio
    const big = GAP - small;
    const [motor, middle, axle]: Vec3[] = [[-38, 0, 0], [-6, 0, 0], [26, 0, 0]];
    const gearWheel = (c: Vec3, r: number, z: number, color: string, angle: number, bias: number) => {
      view.wheel([c[0], c[1], z], r, 8, color, { turn: angle, bias });
      const teeth = Math.max(8, Math.round(r * 1.1));
      for (let i = 0; i < teeth; i += 1) {
        const a = angle + (2 * Math.PI * i) / teeth;
        view.line([[c[0] + (r - 1) * Math.cos(a), c[1] + (r - 1) * Math.sin(a), z + 4], [c[0] + (r + 1.8) * Math.cos(a), c[1] + (r + 1.8) * Math.sin(a), z + 4]], shade(color, 1.1), 2, { bias: bias + 6 });
      }
    };
    const slide = (x: number) => ((((x + turn * TYRE) % 200) + 200) % 200) - 100;
    view.box([0, -TYRE - 5, -10], [196, 10, 84], v.road === 'snow' ? '#cbd5e1' : v.road === 'wet' ? '#1e3a5f' : COLORS.road, { bias: -600 });
    for (let i = 0; i < 5; i += 1) {
      const x = slide(i * 40);
      if (Math.abs(x) < 90) view.line([[x - 7, -TYRE + 0.4, 24], [x + 7, -TYRE + 0.4, 24]], v.road === 'snow' ? '#475569' : '#e2e8f0', 2, { bias: -400 });
    }
    view.wheel([axle[0], 0, -26], TYRE, 24, '#334155', { turn, bias: -200 });
    view.line(Array.from({ length: 37 }, (_, i): Vec3 => [axle[0] + 27 * Math.cos((i * Math.PI) / 18), 27 * Math.sin((i * Math.PI) / 18), -13.5]), '#cbd5e1', 2.5, { bias: -180 });
    view.wheel([motor[0], 0, -26], 19, 40, COLORS.motor, { turn: turn * v.gear, bias: -100 });
    view.box([-80, -20, -26], [26, 40, 44], COLORS.battery, { bias: -150 });
    view.line([[-80, 0, -10], [-80, 27, -10], [-42, 27, -10], [-42, 18, -10]], '#475569', 4, { bias: -60 });
    const output = act.force * now.v;
    for (let i = 0; i < 7; i += 1) {
      if (output < 500) break;
      const u = ((i / 7 + time * 0.7) % 1) * 74;
      const p: Vec3 = u < 27 ? [-80, u, -8] : u < 65 ? [-80 + (u - 27), 27, -8] : [-42, 27 - (u - 65), -8];
      view.ball(p, 1.6 + 2.6 * Math.sqrt(output / 300000), COLORS.drive, { bias: 40 });
    }
    view.line([[motor[0], 0, -6], [motor[0], 0, 8]], '#e2e8f0', 5, { bias: 0 });
    view.line([[axle[0], 0, -14], [axle[0], 0, 22]], '#e2e8f0', 5, { bias: 0 });
    gearWheel(middle, big, 8, '#94a3b8', -turn * root, 40);
    gearWheel(motor, small, 8, '#fdba74', turn * v.gear, 50);
    gearWheel(axle, big, 20, '#94a3b8', turn, 80);
    gearWheel(middle, small, 20, '#e2e8f0', -turn * root, 90);
    view.arrow([axle[0], -TYRE + 2, 12], [axle[0] + 6 + act.force / 125, -TYRE + 2, 12], act.limit === 'grip' ? COLORS.warn : COLORS.good, 6, { bias: 300 });
    view.label([motor[0], 0, -6], 'k-text', 'motor', { dx: -2, dy: -40, anchor: 'middle', fill: '#fdba74' });
    view.label([-80, -20, -4], 'k-text', 'baterai', { dy: 36, anchor: 'middle', fill: '#86efac' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 200, 8, 'laju (km/jam)', 'gaya (kN)');
    const speeds = Array.from({ length: 201 }, (_, i) => i);
    const curve = (pick: (s: number) => number) => `M ${speeds.map((s) => `${X(s).toFixed(1)} ${Y(pick(s / 3.6) / 1000).toFixed(1)}`).join(' L ')}`;
    const grip = drive.grip * CAR.drivenShare * CAR.mass * STANDARD_GRAVITY;
    kit.line(276, Y(grip / 1000), 384, Y(grip / 1000), COLORS.warn, 1, '4 3');
    kit.path(curve((s) => resistance(CAR.mass, s, 0).total), COLORS.air, 1.6);
    kit.path(curve((s) => push(drive, s).force), COLORS.good, 2.2);
    kit.circle(X(kmh), Y(act.force / 1000), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'dorongan roda', 'k-muted', 'middle', COLORS.good);
    kit.text(326, 252, 'hambatan di jalan datar', 'k-muted', 'middle', COLORS.air);

    kit.text(12, 18, `${formatNumber(kmh, 0)} km/jam`, 'k-strong');
    kit.text(388, 18, `${formatFixed(now.t, 1)} s`, 'k-strong', 'end');
    kit.text(12, 34, `dorongan ${formatNumber(act.force / 1000, 1)} kN, daya ${formatNumber(output / 1000, 0)} kW`, 'k-text');
    kit.text(200, 272, act.limit === 'grip' ? 'Batas ban: motor dikurangi agar roda tidak selip' : act.limit === 'torque' ? 'Batas torsi: gaya tetap, daya naik bersama laju' : 'Batas daya: makin cepat, dorongannya makin kecil', 'k-strong', 'middle', act.limit === 'grip' ? COLORS.warn : act.limit === 'torque' ? COLORS.good : COLORS.drive);
    kit.text(200, 288, 'Putaran diperlambat; putus-putus: batas cengkeraman ban.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = τ i / r ${base < revSpeed(v.gear) ? `sampai v = P r / (τ i) = <b>${formatNumber(base * 3.6, 0)} km/jam</b>, lalu F = P / v` : '= <b>tetap sampai batas putaran motor</b>'}`,
      items: [
        { label: 'Waktu 0–100 km/jam', value: formatFixed(end.t, 1), unit: 's' },
        { label: 'Dorongan motor saat mulai', value: formatNumber(push(drive, 0).motor / 1000, 1), unit: 'kN' },
        { label: 'Batas cengkeraman ban', value: formatNumber(grip / 1000, 1), unit: 'kN' },
        { label: 'Laju saat putaran motor mencapai batas', value: formatNumber(revSpeed(v.gear) * 3.6, 0), unit: 'km/jam' },
      ],
      note: 'Mobil contoh 1.600 kg dengan jari-jari roda 0,33 m, 55% berat di poros penggerak, dan putaran motor paling besar 16.000 per menit. Rugi roda gigi diabaikan.',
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
