// Lanjut level: a lithium-ion cell empties. Ions move between the layers of two solids; a high current reaches the cutoff early.
import { CUTOFF, discharge, restVoltage } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage, wire } from './view';

interface Values {
  capacity: number; // Ah
  rate: number; // current as a multiple of the capacity per hour
  resistance: number; // milliohm
}

const PLAY = 10;
const IONS = 24;
const GRAPH = { x: 268, y: 66, width: 114, height: 130 };
const [FLOOR, TOP] = [2.5, 4.5]; // V on the graph

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 164, scale: 1, yaw: 0.45, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Ion litium berpindah dari lapisan grafit ke lapisan oksida, dan grafik tegangan saat baterai dikosongkan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { capacity: 3, rate: 1, resistance: 50 };
  let played: number | null = null;
  let time = 0;

  /** Resting place of ion i between the layers; side -1 graphite, +1 oxide. */
  const slot = (i: number, side: number): Vec3 => [side * (38 + 13 * (i % 4)), -30 + 20 * (Math.floor(i / 4) % 3) + 10, i < 12 ? 14 : -14];

  const draw = (): Readout => {
    const current = v.capacity * v.rate;
    const ohm = v.resistance / 1000;
    const run = discharge(v.capacity, current, ohm);
    // without playing: halfway through what can be used
    const share = played === null ? 0.5 : played / PLAY;
    const charge = 1 - (1 - run.left) * share;
    const running = run.left < 1 && share < 1;
    const volts = restVoltage(charge) - current * ohm;

    kit.clear();
    for (let i = 0; i < 4; i += 1) {
      const y = -30 + 20 * i;
      const sheet = (x0: number, x1: number, color: string) =>
        view.face([[x0, y, -26], [x1, y, -26], [x1, y, 26], [x0, y, 26]], color, { opacity: 0.75, stroke: '#0f172a', bias: y * 0.4 });
      sheet(-86, -30, '#64748b');
      sheet(30, 86, '#7c3aed');
    }
    view.face([[0, -36, -28], [0, 36, -28], [0, 36, 28], [0, -36, 28]], '#e2e8f0', { opacity: 0.18, bias: 10 });
    const moved = (1 - charge) * IONS;
    for (let i = 0; i < IONS; i += 1) {
      const p = Math.min(1, Math.max(0, (moved - i) / 2 + (i < 2 ? 0 : 0.5)));
      const f = p * p * (3 - 2 * p);
      const [a, b] = [slot(i, -1), slot(i, 1)];
      view.ball([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 6 * Math.sin(Math.PI * f), a[2] + (b[2] - a[2]) * f], 4, COLORS.ion, { bias: 20 });
    }
    wire(view, [[-58, 30, 0], [-58, 68, 0], [58, 68, 0], [58, 30, 0]], running && played !== null ? time * (0.6 + v.rate) : 0, 10, 40);
    view.label([-58, -30, 26], 'k-text', 'grafit (−)', { dy: 22 });
    view.label([58, -30, 26], 'k-text', 'oksida (+)', { dy: 22, fill: '#c4b5fd' });
    view.paint(kit.layer);

    const box = GRAPH;
    const X = (used: number) => box.x + used * box.width;
    const Y = (volt: number) => box.y + (box.height * (TOP - Math.max(FLOOR, volt))) / (TOP - FLOOR);
    kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
    kit.text(box.x - 20, box.y - 12, 'tegangan (V)', 'k-muted');
    for (const volt of [2.5, 3.5, 4.5]) kit.text(box.x - 5, Y(volt) + 3.5, formatNumber(volt, 1), 'k-muted', 'end');
    for (const used of [0.5, 1]) kit.text(X(used), box.y + box.height + 14, `${used * 100}`, 'k-muted', 'middle');
    kit.text(box.x + box.width / 2, box.y + box.height + 28, 'isi terpakai (%)', 'k-muted', 'middle');
    const curve = (drop: number, to: number) => Array.from({ length: 41 }, (_, i) => (to * i) / 40).map((u) => `${X(u).toFixed(1)} ${Y(restVoltage(1 - u) - drop).toFixed(1)}`).join(' L ');
    kit.path(`M ${curve(0, 1)}`, 'var(--c-stage-muted)', 1.4);
    kit.line(box.x, Y(CUTOFF), box.x + box.width, Y(CUTOFF), COLORS.bad, 1, '4 4');
    kit.text(box.x + 4, Y(CUTOFF) + 13, 'batas berhenti', 'k-muted', 'start', COLORS.bad);
    if (run.left < 1) kit.path(`M ${curve(current * ohm, 1 - run.left)}`, COLORS.curve, 2.2);
    kit.circle(X(1 - charge), Y(volts), 4.5, '#ffffff', '#0f172a');

    const minutes = run.seconds / 60;
    kit.text(12, 18, `Tegangan ${formatFixed(volts, 2)} V`, 'k-strong', 'start', COLORS.curve);
    kit.text(388, 18, `arus ${formatFixed(current, 1)} A`, 'k-strong', 'end', COLORS.electron);
    kit.text(12, 34, `sisa isi ${formatFixed(charge * 100, 0)}%`, 'k-text');
    const status = run.left > 0.1 ? `Berhenti saat masih ada ${formatFixed(run.left * 100, 0)}% isi: arusnya terlalu besar` : `Habis dalam ${minutes >= 90 ? `${formatFixed(minutes / 60, 1)} jam` : `${formatFixed(minutes, 0)} menit`}`;
    kit.text(200, 272, status, 'k-strong', 'middle', run.left > 0.1 ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Jingga: ion litium. Garis abu-abu: tegangan tanpa arus.', 'k-muted', 'middle');
    const sum = run.energy + run.heat;
    return {
      formulaHtml: `V = V<sub>diam</sub> − I R = ${formatFixed(restVoltage(charge), 2)} − ${formatFixed(current, 1)} × ${formatNumber(ohm, 3)} = <b>${formatFixed(volts, 2)} V</b>`,
      items: [
        { label: 'Lama pemakaian', value: formatFixed(minutes, 0), unit: 'menit' },
        { label: 'Energi yang keluar', value: formatFixed(run.energy, 1), unit: 'Wh' },
        { label: 'Energi yang menjadi panas', value: formatFixed(run.heat, 2), unit: 'Wh' },
        { label: 'Bagian yang terpakai', value: sum > 0 ? formatFixed((100 * run.energy) / sum, 0) : '0', unit: '%' },
      ],
      note: `Bentuk kurva tegangan khas sel grafit dan oksida logam, bukan data satu produk. Alat dianggap berhenti pada ${formatNumber(CUTOFF, 1)} V. Hambatan dianggap tetap; ion yang tersendat pada arus besar dan suhu dingin tidak dihitung.`,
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
