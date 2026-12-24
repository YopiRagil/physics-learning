// Lanjut level: torques about the bridle knot turn the kite until it settles at its trim angle.
import { GRAVITY_CENTRE, kiteForces, pitchTorque, PRESSURE_CENTRE, settle, TAIL, trimAngle } from '../../../core/physics/kite';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, drawKite, drawWind, stage } from './view';

interface Values {
  knot: number; // percent of the height from the nose
  wind: number; // m/s
  tail: number; // m
  start: number; // degrees
}

const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const AREA = 0.3; // m^2
const MASS = 0.1; // kg
const STEP = 0.02; // s
const COUNT = 150; // 3 s of real time

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 138, scale: 1, yaw: -0.5, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Layang-layang berputar pada simpul tali kekang sampai torsinya seimbang, dengan grafik torsi terhadap sudut serang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { knot: 12, wind: 5, tail: 2, start: 25 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const design = { air: v.wind, area: AREA, mass: MASS, knot: v.knot / 100, tail: v.tail };
    const trim = trimAngle(design);
    const list = settle(design, v.start, STEP, COUNT);
    const place = played === null ? 0 : (played / PLAY) * COUNT;
    const low = Math.min(COUNT - 1, Math.floor(place));
    const angle = list[low] + (list[low + 1] - list[low]) * (place - low);
    const torque = pitchTorque(design, angle);
    const f = kiteForces(v.wind, AREA, MASS, angle);

    kit.clear();
    const air = v.wind;
    const droop = air > 0 ? Math.atan2(TAIL.mass * 9.8, 0.5 * 1.225 * air * air * TAIL.dragArea) : 1.2;
    const knot: Vec3 = [-52, 6, 0];
    const on = drawKite(view, { knot, angle, height: 104, at: v.knot / 100, tail: v.tail * 13, droop, time });
    drawWind(view, time * air * 14, air, -78, 74, knot[1] + 6, knot[0] + 50, angle * 0.6);
    const line = Math.atan2(Math.max(0, f.lift - f.weight), Math.max(f.drag, 1e-6));
    const reach = Math.min(42 / Math.cos(line), 74 / Math.max(0.1, Math.sin(line)));
    view.line([knot, [knot[0] - reach * Math.cos(line), knot[1] - reach * Math.sin(line), 0]], COLORS.line, 1.4, { bias: 90 });
    const size = (force: number) => 44 * Math.sqrt(force / Math.max(f.weight, Math.hypot(f.lift, f.drag)));
    const cp = on(PRESSURE_CENTRE);
    const cg = on(GRAVITY_CENTRE);
    const push = Math.hypot(f.lift, f.drag);
    if (push > 0.02) view.arrow(cp, [cp[0] + (size(push) * f.drag) / push, cp[1] + (size(push) * f.lift) / push, 0], COLORS.lift, 5, { bias: 300 });
    view.arrow(cg, [cg[0], cg[1] - size(f.weight), 0], COLORS.weight, 5, { bias: 300 });
    view.ball(cp, 3.6, COLORS.lift, { bias: 320 });
    view.ball(cg, 3.6, COLORS.weight, { bias: 320 });
    view.ball(knot, 4.2, '#ffffff', { bias: 330 });
    view.paint(kit.layer);
    [['simpul (poros)', '#ffffff'], ['dorongan udara', COLORS.lift], ['berat', COLORS.weight]].forEach(([name, color], i) => {
      kit.circle(16, 49 + i * 13, 4, color);
      kit.text(24, 53 + i * 13, name, 'k-text');
    });

    const samples = Array.from({ length: 81 }, (_, i) => i / 2).map((a) => [a, pitchTorque(design, a)]);
    const most = Math.max(0.3, ...samples.map(([, t]) => Math.abs(t)));
    const range = Math.ceil(most * 5) / 5;
    // own axes: the torque goes both ways, so zero is halfway up
    const X = (a: number) => GRAPH.x + (a / 40) * GRAPH.width;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'torsi (N m)', 'k-muted');
    for (const mark of [20, 40]) kit.text(X(mark), GRAPH.y + GRAPH.height + 14, String(mark), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'sudut serang (°)', 'k-muted', 'middle');
    const Y = (t: number) => GRAPH.y + (GRAPH.height / 2) * (1 - t / range);
    for (const mark of [range, 0, -range]) kit.text(271, Y(mark) + 3.5, formatNumber(mark, 1).replace('-', '−'), 'k-muted', 'end');
    kit.line(276, Y(0), 384, Y(0), COLORS.muted, 1, '4 3');
    kit.path(`M ${samples.map(([a, t]) => `${X(a).toFixed(1)} ${Y(t).toFixed(1)}`).join(' L ')}`, COLORS.pull, 2);
    if (trim !== null) kit.circle(X(trim), Y(0), 4, 'none', COLORS.good);
    kit.circle(X(angle), Y(torque), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, trim === null ? 'tidak memotong nol' : 'lingkaran hijau: seimbang', 'k-muted', 'middle');

    const near = trim !== null && Math.abs(angle - trim) < 0.5 && (played === null || played > PLAY * 0.6);
    const status = near ? `Torsinya seimbang: layang-layang bertahan di ${formatNumber(trim, 1)}°`
      : trim === null ? 'Tidak ada titik seimbang: hidungnya terus terangkat'
      : torque > 0 ? 'Torsi mengangkat hidung: sudut serang bertambah' : 'Torsi menurunkan hidung: sudut serang berkurang';
    kit.text(12, 18, `Sudut serang ${formatNumber(angle, 0)}°`, 'k-strong');
    kit.text(388, 18, trim === null ? 'tidak seimbang' : `seimbang di ${formatNumber(trim, 1)}°`, 'k-strong', 'end', trim === null ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `simpul ${formatNumber((v.knot / 100) * 86.6, 0)} cm dari hidung`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', trim === null ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Geraknya diperlambat dua kali; panjang panah diringkas.', 'k-muted', 'middle');
    return {
      formulaHtml: `Σ τ<sub>simpul</sub> = <b>${formatNumber(Math.abs(torque) < 0.0005 ? 0 : torque, 3).replace('-', '−')} N m</b> (positif: hidung naik)`,
      items: [
        { label: 'Sudut seimbang', value: trim === null ? 'tidak ada' : formatNumber(trim, 1), unit: trim === null ? '' : '°' },
        { label: 'Gaya angkat dibanding berat', value: formatNumber(f.lift / f.weight, 1), unit: 'kali' },
      ],
      note: 'Layang-layang 0,3 m² dan 100 g; ekornya 5 g per meter. Bentuk, hambatan ekor, dan redamannya contoh. Hanya gerak mengangguk yang dihitung, sampai 40°.',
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
