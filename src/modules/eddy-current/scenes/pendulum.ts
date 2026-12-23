// Menengah level: an aluminium plate swings between magnet poles. A full plate stops quickly, a slotted one keeps swinging.
import { PENDULUM, plateDrag, swing, type PlateKey, type SwingSample } from '../../../core/physics/eddy-current';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  plate: PlateKey;
  field: number;
  angle: number;
}

const SPAN = 12; // s
const ROD = 128; // px for PENDULUM.length
const PIVOT = 168;
const PLATE = { width: 36, height: 36, depth: 4 };
const POLE = (PENDULUM.pole / PENDULUM.length) * ROD * 2;
const GRAPH = { x: 262, y: 56, width: 124, height: 86 };
const ENERGY = { x: 262, y: 176, width: 124, height: 50 };
const NAMES: Record<PlateKey, string> = { full: 'pelat utuh', slotted: 'pelat bersisir', plastic: 'pelat plastik' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 222, scale: 1, yaw: 0.45, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Pelat berayun di antara dua kutub magnet, dan grafik simpangan serta energinya terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { plate: 'full', field: 0.2, angle: 40 };
  let run: SwingSample[] = [];
  let time = 0;

  const draw = (): Readout => {
    const index = Math.min(run.length - 1, Math.round(time / 0.01));
    const now = run[index];
    const drag = plateDrag(v.field, v.plate);
    const still = run.length - [...run].reverse().findIndex((p) => p.energy > 0.01);
    const stops = still < run.length ? run[still].time : null;
    const inField = Math.max(0, 1 - Math.abs(PENDULUM.length * now.angle) / PENDULUM.pole);
    const force = drag * inField * Math.abs(now.speed);

    kit.clear();
    view.face([[-92, -8, -46], [92, -8, -46], [92, -8, 46], [-92, -8, 46]], '#1e293b', { bias: -600, stroke: '#475569' });
    // the poles stand behind and in front of the plate
    const poleY = PIVOT - ROD;
    view.box([0, poleY, -24], [POLE, POLE, 30], COLORS.north, { bias: -60 });
    view.box([0, poleY, 24], [POLE, POLE, 30], COLORS.south, { opacity: 0.4, bias: 80 });
    view.label([0, poleY, -40], 'k-strong', 'U', { dx: -26, dy: -24, fill: '#f87171' });
    view.label([0, poleY, 40], 'k-strong', 'S', { dx: 30, dy: 26, fill: '#60a5fa' });
    view.line([[-30, PIVOT, 0], [30, PIVOT, 0]], '#94a3b8', 4);
    const [sin, cos] = [Math.sin(now.angle), Math.cos(now.angle)];
    /** Point fixed to the pendulum: `down` px from the pivot along the rod, `across` px beside it. */
    const on = (across: number, down: number, z = 0): Vec3 => [down * sin + across * cos, PIVOT - down * cos + across * sin, z];
    view.line([[0, PIVOT, 0], on(0, ROD - PLATE.height / 2)], COLORS.rod, 2.4);
    const color = v.plate === 'plastic' ? COLORS.plastic : '#a8b3c2';
    if (v.plate === 'slotted') {
      const wide = PLATE.width / PENDULUM.teeth;
      view.box(on(0, ROD - PLATE.height / 2 + 2), [PLATE.width, 4, PLATE.depth], color, { turn: now.angle });
      for (let i = 0; i < PENDULUM.teeth; i += 1) view.box(on((i - (PENDULUM.teeth - 1) / 2) * wide, ROD + 2), [wide - 2, PLATE.height - 4, PLATE.depth], color, { turn: now.angle });
    } else {
      view.box(on(0, ROD), [PLATE.width, PLATE.height, PLATE.depth], color, { turn: now.angle });
    }
    if (force > 0.002) {
      const strength = Math.min(1, 0.35 + force);
      const loops = v.plate === 'slotted' ? Array.from({ length: PENDULUM.teeth }, (_, i) => ({ c: ((i - 2) * PLATE.width) / 5, r: 2 })) : [{ c: -8, r: 7 }, { c: 8, r: 7 }];
      loops.forEach(({ c, r }, i) => {
        view.line(Array.from({ length: 25 }, (_, k) => on(c + r * Math.cos((k * Math.PI) / 12), ROD + 12 * Math.sin((k * Math.PI) / 12), 3)), i % 2 ? COLORS.eddyBack : COLORS.eddy, 2, { bias: 100, opacity: strength });
      });
      const way = -Math.sign(now.speed);
      const from = on(0, ROD, 4);
      if (force > 0.05) view.arrow(from, [from[0] + way * Math.min(60, 14 + 22 * force), from[1], from[2]], COLORS.force, 4, { bias: 120 });
    }
    view.paint(kit.layer);

    const X = (t: number) => GRAPH.x + (t / SPAN) * GRAPH.width;
    const degrees = 180 / Math.PI;
    const Y = (a: number) => GRAPH.y + (GRAPH.height / 2) * (1 - (a * degrees) / v.angle);
    kit.text(GRAPH.x - 20, GRAPH.y - 10, 'simpangan (°)', 'k-muted');
    kit.line(X(0), Y(0), X(SPAN), Y(0), 'var(--c-stage-muted)', 1);
    kit.line(X(0), GRAPH.y, X(0), GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 1);
    for (const mark of [-v.angle, 0, v.angle]) kit.text(GRAPH.x - 5, Y(mark / degrees) + 3.5, formatNumber(mark, 0), 'k-muted', 'end');
    const shown = run.slice(0, index + 1).filter((_, i) => i % 4 === 0 || i === index);
    kit.path(`M ${shown.map((p) => `${X(p.time).toFixed(1)} ${Y(p.angle).toFixed(1)}`).join(' L ')}`, '#e2e8f0', 1.6);
    kit.circle(X(now.time), Y(now.angle), 3.5, '#ffffff', '#0f172a');
    const E = (e: number) => ENERGY.y + ENERGY.height * (1 - e);
    kit.text(ENERGY.x - 20, ENERGY.y - 10, 'energi gerak dan ketinggian (%)', 'k-muted');
    kit.path(`M ${ENERGY.x} ${ENERGY.y} V ${ENERGY.y + ENERGY.height} H ${ENERGY.x + ENERGY.width}`, 'var(--c-stage-muted)', 1);
    for (const mark of [0, 100]) kit.text(ENERGY.x - 5, E(mark / 100) + 3.5, String(mark), 'k-muted', 'end');
    for (const mark of [6, 12]) kit.text(X(mark), ENERGY.y + ENERGY.height + 13, `${mark} s`, 'k-muted', 'middle');
    kit.path(`M ${shown.map((p) => `${X(p.time).toFixed(1)} ${E(p.energy).toFixed(1)}`).join(' L ')}`, COLORS.heat, 2);

    kit.text(12, 18, `Ayunan ${NAMES[v.plate]}`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(now.time, 1)} s`, 'k-text', 'end');
    kit.text(200, 272, stops === null ? `Masih berayun setelah ${SPAN} s` : `Hampir seluruh energinya habis dalam ${formatFixed(stops, 1)} s`, 'k-strong', 'middle', stops === null ? COLORS.good : COLORS.heat);
    kit.text(200, 288, 'Panah merah: gaya yang melawan gerak. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = b v dengan b sebanding B² / ρ; di tengah medan b = <b>${formatFixed(drag, 2)} kg/s</b>`,
      items: [
        { label: 'Waktu sampai energinya tinggal 1%', value: stops === null ? `lebih dari ${SPAN}` : formatFixed(stops, 2), unit: 's' },
        { label: 'Energi yang tersisa setelah 5 s', value: formatFixed(100 * run[500].energy, 1), unit: '%' },
        { label: `Energi yang tersisa setelah ${SPAN} s`, value: formatFixed(100 * run[run.length - 1].energy, 1), unit: '%' },
      ],
      note: `Contoh: pelat aluminium ${formatNumber(1000 * PENDULUM.thickness, 0)} mm, massa ayunan ${formatNumber(PENDULUM.mass)} kg, batang ${formatNumber(100 * PENDULUM.length, 0)} cm, kutub ${formatNumber(100 * PENDULUM.pole, 0)} × ${formatNumber(100 * PENDULUM.pole, 0)} cm. Gaya redamnya perkiraan; hambatan udara dan gesekan poros diabaikan.`,
      done: time >= SPAN,
    };
  };

  return {
    update(values) {
      v = values;
      run = swing((v.angle * Math.PI) / 180, plateDrag(v.field, v.plate), SPAN);
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= SPAN) time = 0;
      time = Math.min(SPAN, time + dt);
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
