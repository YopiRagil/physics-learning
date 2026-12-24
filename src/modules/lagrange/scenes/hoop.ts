// Menengah level: a bead on a spinning hoop, described by one angle; above a critical spin the bottom is no longer stable.
import { beadAcceleration, beadMotion, beadPeriod, criticalSpin, restAngle } from '../../../core/physics/lagrange';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { circle, COLORS, frame, GRAPH, plate, signed, stage } from './view';

interface Values {
  spin: number; // turns per minute
  radius: number; // cm
  start: number; // degrees
  drag: number; // 1/s
}

const PLAY = 16; // s on the screen
const SLOW = 2;
const STEP = 0.01; // s
const DEG = Math.PI / 180;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.45, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Manik pada cincin tegak yang berputar, dan grafik sudut diam manik terhadap putaran cincin', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { spin: 90, radius: 20, start: 10, drag: 1 };
  let played: number | null = null;
  let known = '';
  let motion: number[][] = [];

  const draw = (): Readout => {
    const t = (played ?? 0) / SLOW;
    const spin = (v.spin * 2 * Math.PI) / 60;
    const R = v.radius / 100;
    const key = `${v.spin} ${v.radius} ${v.start} ${v.drag}`;
    if (key !== known) { known = key; motion = beadMotion(v.start * DEG, spin, R, v.drag, PLAY / SLOW, STEP); }
    const place = Math.min(motion.length - 1, t / STEP);
    const i = Math.min(motion.length - 2, Math.floor(place));
    const mix = (k: number) => motion[i][k] + (motion[i + 1][k] - motion[i][k]) * (place - i);
    const [angle, rate] = [mix(0), mix(1)];
    const critical = criticalSpin(R);
    const rest = restAngle(spin, R);
    const fast = spin > critical;

    kit.clear();
    const r = 46 + (v.radius - 10) * 0.8;
    const turn = spin * t;
    const on = (a: number, size = r, out = 0): Vec3 => [size * Math.sin(a) * Math.cos(turn) - out * Math.sin(turn), -size * Math.cos(a), size * Math.sin(a) * Math.sin(turn) + out * Math.cos(turn)];
    // motor, shaft and hoop
    view.face(plate([0, -96, 0], 46), COLORS.floor, { bias: -900 });
    view.cylinder([0, -95, 0], 15, 14, '#475569', { bias: -300 });
    view.line([[0, -82, 0], [0, -r, 0]], COLORS.metal, 4, { bias: -100 });
    view.line([[0, r, 0], [0, r + 12, 0]], COLORS.metal, 4, { bias: -100 });
    view.line([[0, -r, 0], [0, r, 0]], COLORS.muted, 1, { dash: '4 4', bias: -90 });
    for (let k = 0; k < 48; k += 1) view.line([on((k * Math.PI) / 24), on(((k + 1) * Math.PI) / 24)], COLORS.metal, 3.6);
    // where the bead can rest, on both sides, and the circle it then goes round
    if (fast) view.line(circle(-r * Math.cos(rest), r * Math.sin(rest)), COLORS.good, 1.2, { dash: '4 4', bias: -60, opacity: 0.8 });
    for (const side of fast ? [-1, 1] : [1]) view.ball(on(side * rest, r + 9), 3, COLORS.good, { bias: 20 });
    // the one coordinate: the angle from the bottom
    view.line([[0, 0, 0], on(angle)], COLORS.bead, 1.4, { bias: 30 });
    view.line(Array.from({ length: 17 }, (_, k) => on((angle * k) / 16, 20)), COLORS.path, 2, { bias: 40 });
    view.ball(on(angle), 7.5, COLORS.bead, { bias: 60 });
    view.label(on(angle / 2, 20), 'k-strong', 'θ', { dx: 0, dy: 14, fill: COLORS.path });
    if (v.spin > 0) view.arrow([13, r + 14, 6], [-9, r + 14, 11], COLORS.spin, 2.4, { bias: 90 });
    view.paint(kit.layer);

    const { X, Y, curve } = frame(kit, [0, 150], [0, 180], [[75, '75'], [150, '150']], [[90, '90'], [180, '180']], 'putaran per menit', 'sudut θ (°)');
    const limit = (critical * 60) / (2 * Math.PI);
    const list = Array.from({ length: 101 }, (_, k) => k * 1.5).filter((n) => n > limit);
    kit.path(curve([[0, 0], [Math.min(150, limit), 0], ...list.map((n) => [n, restAngle((n * 2 * Math.PI) / 60, R) / DEG] as const)]), COLORS.good, 2.4);
    if (limit < 150) kit.line(X(limit), Y(0), X(150), Y(0), COLORS.warn, 2.4, '4 3');
    kit.circle(X(v.spin), Y(Math.min(180, Math.abs(angle) / DEG)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: stabil, jingga: tidak', 'k-muted', 'middle');

    const status = !fast ? 'Putaran belum cukup: dasar cincin tempat yang stabil'
      : v.start === 0 ? 'Tepat di dasar: seimbang, tetapi senggolan kecil merusaknya'
        : `Dasar tidak stabil: tempat diamnya pindah ke ${formatNumber(rest / DEG, 1)}°`;
    kit.text(12, 18, `θ = ${signed(angle / DEG, 0)}°`, 'k-strong', 'start', COLORS.path);
    kit.text(388, 18, `batas ${formatNumber(limit, 1)} putaran/menit`, 'k-strong', 'end', fast ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `cincin ${formatNumber(v.spin, 0)} putaran/menit, jari-jari ${formatNumber(v.radius, 0)} cm`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', fast ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik hijau: tempat diam yang stabil. Gerak diperlambat 2 kali.', 'k-muted', 'middle');
    const period = beadPeriod(spin, R);
    return {
      formulaHtml: `θ″ = sin θ (ω² cos θ − g/R)${v.drag > 0 ? ' − c θ′' : ''} = <b>${signed(beadAcceleration(angle, rate, spin, R, v.drag), 1)} rad/s²</b>`,
      items: [
        { label: 'Laju sudut cincin ω', value: formatNumber(spin, 2), unit: 'rad/s' },
        { label: 'Batas √(g/R)', value: formatNumber(critical, 2), unit: 'rad/s' },
        { label: 'Sudut diam yang stabil', value: formatNumber(rest / DEG, 1), unit: '°' },
        { label: 'Periode getaran kecil', value: formatNumber(period, 2), unit: 's' },
      ],
      note: 'Motor menjaga putaran cincin tetap. Gesekan dianggap sebanding dengan laju manik di cincin. Periodenya untuk getaran kecil tanpa gesekan di sekitar tempat diam. Cincin tidak digambar sesuai skala.',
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
