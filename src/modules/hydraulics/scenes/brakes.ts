// Menengah level: the pedal pushes oil to the pads; gas in the line steals the travel of the pedal.
import { brakes, CAR } from '../../../core/physics/hydraulics';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  pedal: number; // N
  piston: number; // cm
  gas: number; // cm^3
}

const PLAY = 10;
const START = 60 / 3.6; // m/s
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 186, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Pedal rem mendorong minyak lewat pipa ke kampas yang menjepit cakram, dan grafik laju mobil terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { pedal: 200, piston: 5, gas: 0 };
  let played: number | null = null;

  const draw = (): Readout => {
    const b = brakes(v.pedal, v.piston, v.gas);
    const t = played ?? 0;
    const pressed = played === null ? 1 : Math.min(1, t / 0.4);
    const speedAt = (s: number) => Math.max(0, START - b.slowing * Math.max(0, s - 0.4));
    const speed = played === null ? START : speedAt(t);
    const stop = (START * START) / (2 * b.slowing);
    // angle turned: distance over the wheel radius, drawn eight times slower
    const s = Math.min(Math.max(0, t - 0.4), START / b.slowing);
    const gone = START * Math.min(t, 0.4) + START * s - (b.slowing * s * s) / 2;
    const turn = b.locked && t > 0.4 ? (START * 0.4) / CAR.wheel / 8 : gone / CAR.wheel / 8;

    kit.clear();
    view.box([0, -36, 0], [196, 6, 70], '#1e293b', { bias: -400 });
    // pedal: the drawing shows the real travel, 1 cm is 3 px
    const travel = b.travel * pressed * 300;
    const foot: Vec3 = [-92 + travel, 4, 0];
    view.line([[-74, 84, 0], foot], COLORS.steel, 5, { bias: 20 });
    view.ball([-74, 84, 0], 4, COLORS.dark, { bias: 30 });
    view.box(foot, [6, 16, 18], COLORS.dark, { bias: 25 });
    view.arrow([foot[0] - 26, 4, 0], [foot[0] - 5, 4, 0], COLORS.force, 4, { bias: 60 });
    // master cylinder
    const push = travel / CAR.lever;
    view.line([[-74 + push * 0.9, 62, 0], [-46 + push, 62, 0]], COLORS.steel, 4, { bias: 10 });
    view.box([-32, 62, 0], [36, 18, 18], COLORS.steel, { opacity: 0.3, bias: 20 });
    view.box([(-46 + push - 14) / 2, 62, 0], [32 - push, 12, 12], COLORS.oil, { bias: 5 });
    // line to the caliper
    const pipe: Vec3[] = [[-14, 62, 0], [6, 62, 0], [6, 84, 0], [56, 84, 0], [56, 52, 0]];
    view.line(pipe, COLORS.oil, 5, { bias: 15 });
    const shrink = v.gas > 0 ? Math.cbrt(101325 / (101325 + b.pressure * pressed)) : 0;
    if (v.gas > 0) for (let i = 0; i < 4; i += 1) view.ball([14 + i * 11, 84, 3], 1.2 + 1.7 * Math.cbrt(v.gas) * shrink, COLORS.gas, { bias: 60 });
    // disc and pads
    const R = 40;
    const cx = 56;
    const rim = (r: number, z: number) => Array.from({ length: 41 }, (_, i): Vec3 => [cx + r * Math.cos((i * Math.PI) / 20), 14 + r * Math.sin((i * Math.PI) / 20), z]);
    view.face(rim(R, -3), '#64748b', { bias: -30 });
    view.face(rim(R, 0), COLORS.metal, { bias: -20 });
    view.face(rim(12, 1), COLORS.dark, { bias: -15 });
    for (let i = 0; i < 5; i += 1) {
      const a = -turn + (i * 2 * Math.PI) / 5;
      view.ball([cx + 25 * Math.cos(a), 14 + 25 * Math.sin(a), 2], 3.4, '#0f172a', { bias: -10 });
    }
    const pad = v.piston * 2.6;
    const gap = 5 * (1 - pressed);
    const grip = b.press * pressed > 300;
    view.box([cx, 43, 7 + gap], [pad * 1.6, pad, 6], grip ? COLORS.hot : '#a16207', { bias: 20 });
    view.box([cx, 46, 15 + gap], [pad * 1.3, pad, 9], COLORS.steel, { opacity: 0.75, bias: 24 });
    view.label([cx, 14 - R, 0], 'k-text', 'cakram roda', { dy: 16 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, PLAY, 60, 'waktu (s)', 'laju (km/jam)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => (i * PLAY) / 100).map((s2) => `${X(s2).toFixed(1)} ${Y(3.6 * speedAt(s2)).toFixed(1)}`).join(' L ')}`, COLORS.load, 2.2);
    kit.circle(X(t), Y(3.6 * speed), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Perlambatan ${formatFixed(b.slowing, 1)} m/s²`, 'k-strong', 'start', b.floor ? COLORS.warn : COLORS.load);
    kit.text(388, 18, `berhenti setelah ${formatFixed(stop, 0)} m`, 'k-strong', 'end');
    kit.text(12, 34, `laju ${formatFixed(3.6 * speed, 0)} km/jam, pedal turun ${formatFixed(b.travel * 100, 1)} cm`, 'k-text');
    kit.text(200, 272, b.floor ? 'Pedal mentok ke lantai: gas di pipa hanya termampat' : b.locked ? 'Roda mengunci: ban sudah mencapai batas gesekan jalan' : v.gas > 0 ? 'Pedal terasa empuk karena ada gas di pipa' : 'Semua gerak pedal diteruskan minyak ke kampas', 'k-strong', 'middle', b.floor || b.locked || v.gas > 0 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putaran cakram digambar 8 kali lebih lambat.', 'k-muted', 'middle');
    return {
      formulaHtml: b.floor ? `p dibatasi gas yang termampat: <b>${formatFixed(b.pressure / 1e6, 2)} MPa</b>` : `p = 4 × F<sub>pedal</sub> / A<sub>utama</sub> = 4 × ${formatNumber(v.pedal, 0)} / (3,14 cm²) = <b>${formatFixed(b.pressure / 1e6, 2)} MPa</b>`,
      items: [
        { label: 'Gaya tiap kampas', value: formatNumber(b.press, 0), unit: 'N' },
        { label: 'Tekanan minyak', value: formatFixed(b.pressure / 1e6, 2), unit: 'MPa' },
        { label: 'Pedal turun', value: formatFixed(b.travel * 100, 1), unit: 'dari 12 cm' },
      ],
      note: 'Contoh mobil 1.200 kg dengan empat rem cakram yang sama, dari 60 km/jam, tanpa penguat rem dan tanpa ABS. Jarak berhenti dihitung sejak kampas menjepit. Bila roda mengunci, gesekan ban dianggap tetap 0,8. Mobil sungguhan memakai penguat rem.',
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
