// Dasar level: a magnet turned by hand between two coils, with up to four lamps.
import { CRANK, handGenerator, LAMP_RESISTANCE } from '../../../core/physics/generator';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { coil, COLORS, curve, flow, magnet, mix, plot, sig, stage } from './view';

interface Values {
  rpm: number;
  lamps: number;
}

const SLOW = 10;
const SPAN = 1; // s of real time on the graph
const PLAY = SPAN * SLOW;
const FIRST = 0.9; // rad, angle of the north end before the start
const BRIGHT = 3; // W, lamp at full power
const AXIS = 26; // height of the shaft
const RAIL = -62;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Magnet yang diputar di antara dua kumparan menyalakan lampu', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { rpm: 300, lamps: 1 };
  let time = 0;

  const draw = (): Readout => {
    kit.clear();
    const machine = handGenerator(v.rpm, v.lamps);
    const turn = FIRST + (machine.omega * time) / SLOW;
    const wave = Math.sin(turn); // flux through the coils goes as cos(turn), so the voltage goes as +sin(turn)
    const share = machine.current / 1.7; // largest peak current with these sliders is 1.7 A

    // turning wheel with the crank, behind the magnet
    view.wheel([0, AXIS, -30], 34, 6, '#a16207', { turn, bias: -60 });
    view.line([[0, AXIS, -30], [0, AXIS, 0]], COLORS.steel, 5, { bias: -30 });
    const grip: Vec3 = [27 * Math.cos(turn + 1.6), AXIS + 27 * Math.sin(turn + 1.6), -26];
    view.line([grip, [grip[0], grip[1], -6]], COLORS.steel, 6, { bias: -8 });
    view.ball([grip[0], grip[1], -4], 5, '#e2e8f0', { bias: -6 });
    magnet(view, [0, AXIS, 0], 58, 15, turn);
    for (const side of [-1, 1]) {
      const inner = side * 37;
      const outer = side * 77;
      view.box([side * 58, AXIS, 0], [44, 12, 12], '#64748b', { bias: -6 });
      coil(view, Math.min(inner, outer), AXIS, 40, 15, 6);
      const push = 26 * share * wave;
      if (Math.abs(push) > 2) view.arrow([side * 58 - push, AXIS + 27, 0], [side * 58 + push, AXIS + 27, 0], COLORS.induced, 3.4, { bias: 60 });
    }
    // points move from the left coil over the top to the right coil, down and back through the lamps while the current is positive
    const shift = v.lamps > 0 ? 9 * share * (Math.cos(FIRST) - Math.cos(turn)) * 3 : 0;
    flow(view, [[-37, AXIS + 15, 0], [-37, AXIS + 46, -8], [37, AXIS + 46, -8], [37, AXIS + 15, 0]], shift);
    flow(view, [[77, AXIS + 15, 0], [92, AXIS + 15, 0], [92, RAIL, -14], [-70, RAIL, -14]], shift);
    flow(view, [[92, RAIL, 14], [-92, RAIL, 14], [-92, AXIS + 15, 0], [-77, AXIS + 15, 0]], shift);

    view.box([0, RAIL - 8, 0], [214, 6, 50], COLORS.base, { bias: -300 });
    const glow = Math.min(1, machine.lampPower / BRIGHT) ** 0.5;
    for (let k = 0; k < 4; k += 1) {
      const x = -54 + 36 * k;
      const on = k < v.lamps;
      const at: Vec3 = [x, RAIL + 17, 0];
      view.cylinder([x, RAIL - 4, 0], 5, 10, '#64748b', { bias: 5 });
      if (on) {
        view.line([[x, RAIL, 14], [x, RAIL + 2, 0], [x, RAIL, -14]], COLORS.wire, 1.6, { bias: 4 });
        const light = glow * Math.abs(wave);
        if (light > 0.05) view.ball(at, 9 + 7 * light, '#fef08a', { opacity: Number((0.35 * light).toFixed(2)), bias: 10 });
        view.ball(at, 9, mix('#334155', COLORS.lamp, light), { bias: 14 });
      } else view.ball(at, 9, '#1e293b', { bias: 14, opacity: 0.45 });
    }
    view.label([-58, AXIS - 15, 0], 'k-text', 'kumparan', { dy: 16, fill: COLORS.warn });
    view.label([58, AXIS - 15, 0], 'k-text', 'kumparan', { dy: 16, fill: COLORS.warn });
    view.paint(kit.layer);

    const { X, Y } = plot(kit, SPAN, -10, 10, 0, { x: 'waktu (detik)', y: v.lamps > 0 ? 'tegangan lampu (V)' : 'tegangan ujung (V)', xMarks: [0.5, 1], yMarks: [-10, 0, 10] });
    kit.path(curve(SPAN, 300, X, Y, (s) => machine.lampVoltage * Math.sin(FIRST + machine.omega * s)), COLORS.good, 1.5);
    kit.circle(X(time / SLOW), Y(machine.lampVoltage * wave), 4, '#ffffff', '#0f172a');
    if (v.lamps > 0) kit.text(330, 240, 'biru: medan dari arus', 'k-text', 'middle', COLORS.induced);

    const status = v.lamps === 0 ? 'Ada tegangan, tetapi tanpa lampu tidak ada arus'
      : machine.lampPower >= 1.5 ? 'Lampu terang, dan engkol lebih berat diputar'
        : machine.lampPower >= 0.5 ? 'Lampu menyala sedang' : 'Lampu redup: putarannya masih terlalu pelan';
    kit.text(12, 18, `${v.rpm} putaran tiap menit`, 'k-strong');
    kit.text(388, 18, v.lamps > 0 ? `dorong engkol ${sig(machine.force)} N` : 'engkol ringan', 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, v.lamps > 0 ? `${v.lamps} lampu, masing-masing ${sig(machine.lampPower)} W` : 'lampu dilepas', 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', v.lamps > 0 && machine.lampPower >= 0.5 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Diperlambat ${SLOW} kali. Merah: kutub utara. Titik kuning: arah arus.`, 'k-muted', 'middle');
    return {
      formulaHtml: `daya dari tangan = daya listrik = <b>${sig(machine.totalPower)} W</b>`,
      items: [
        { label: 'Tegangan efektif tanpa beban', value: sig(machine.emf / Math.SQRT2), unit: 'V' },
        { label: 'Arus efektif', value: sig(machine.current / Math.SQRT2), unit: 'A' },
        { label: 'Panas di kumparan', value: sig(machine.totalPower - v.lamps * machine.lampPower), unit: 'W' },
      ],
      note: `Mesin contoh. Tiap lampu ${LAMP_RESISTANCE} Ω (6 V, 3 W) dan hambatannya dianggap tetap. Panjang engkol ${100 * CRANK} cm, gaya yang tertulis adalah rata-rata, dan gesekan tidak dihitung.`,
      done: time >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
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

