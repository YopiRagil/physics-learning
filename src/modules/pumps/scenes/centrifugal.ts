// Lanjut level: the pump curve and the pipe curve cross at the flow that really happens.
import { duty, pumpHead, systemHead } from '../../../core/physics/pumps';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  rpm: number;
  height: number; // m
  opening: number; // % of the valve
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 236, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Pompa sentrifugal mendorong air ke tangki di atas, dan perpotongan kurva pompa dengan kurva pipa', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { rpm: 2900, height: 10, opening: 100 };
  let time = 0;

  const draw = (): Readout => {
    const open = v.opening / 100;
    const now = duty(v.rpm, v.height, open);
    const runs = now.flow > 0;

    kit.clear();
    view.box([0, -5, 0], [180, 6, 70], '#1e293b', { bias: -400 });
    const top = 62 + v.height * 3.4;
    const c: Vec3 = [-46, 28, 0];
    // volute and turning blades, seen from the front
    const ring = (r: (a: number) => number, z: number) => Array.from({ length: 49 }, (_, i): Vec3 => { const a = (i * Math.PI) / 24; return [c[0] + r(a) * Math.cos(a), c[1] + r(a) * Math.sin(a), z]; });
    const shell = (a: number) => 21 + (4 * a) / (2 * Math.PI);
    view.face(ring(shell, -9), '#14532d', { bias: 0 });
    view.face(ring(() => 18, -6), COLORS.water, { bias: 20 });
    const turn = -time * (v.rpm / 2900) * 5;
    for (let i = 0; i < 6; i += 1) {
      const blade = Array.from({ length: 8 }, (_, k): Vec3 => { const a = turn + (i * Math.PI) / 3 + k * 0.13; const r = 5 + k * 1.7; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), -2]; });
      view.line(blade, '#f8fafc', 3, { bias: 60 });
    }
    view.ball([c[0], c[1], 0], 4, COLORS.steel, { bias: 80 });
    view.line(ring(shell, 6), COLORS.pump, 4, { bias: 90 });
    const pipe: Vec3[] = [[c[0] + 23, c[1], 0], [10, c[1], 0], [10, top, 0], [34, top, 0]];
    view.line(pipe, COLORS.steel, 9, { bias: 100 });
    view.line(pipe, runs ? COLORS.water : '#334155', 5.5, { bias: 110 });
    view.box([-8, c[1], 0], [8, 14, 12], COLORS.warn, { bias: 120 });
    view.line([[-8 - 7 * Math.sin((open * Math.PI) / 2), c[1] + 13, 6], [-8 + 7 * Math.sin((open * Math.PI) / 2), c[1] + 13, 6]], '#f8fafc', 3, { bias: 130 });
    const lengths = pipe.slice(1).map((p, i) => Math.hypot(p[0] - pipe[i][0], p[1] - pipe[i][1]));
    const total = lengths.reduce((sum, size) => sum + size, 0);
    if (runs) for (let i = 0; i < 12; i += 1) {
      let left = ((i / 12 + time * 0.12 * now.flow) % 1) * total;
      let k = 0;
      while (k < lengths.length - 1 && left > lengths[k]) { left -= lengths[k]; k += 1; }
      const q = left / lengths[k];
      view.ball([pipe[k][0] + q * (pipe[k + 1][0] - pipe[k][0]), pipe[k][1] + q * (pipe[k + 1][1] - pipe[k][1]), 2], 2, '#f0f9ff', { bias: 140 });
    }
    for (const x of [36, 80]) view.box([x, (top - 44) / 2, 0], [4, top - 44, 4], COLORS.steel, { bias: -40 });
    view.box([58, top - 26, 0], [52, 34, 36], '#1d4ed8', { opacity: 0.85, bias: 40 });
    if (runs) view.line([[34, top, 0], [40, top - 9, 0]], COLORS.water, 5, { bias: 90 });
    view.label([10, (top + c[1]) / 2, 0], 'k-text', `${formatNumber(v.height, 0)} m`, { dx: -9, anchor: 'end' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 3, niceMax(33), 'debit (liter/detik)', 'tinggi tekan (m)');
    const flows = Array.from({ length: 61 }, (_, i) => i / 20);
    const draw2 = (head: (q: number) => number, color: string) => kit.path(`M ${flows.map((q) => [q, head(q)]).filter(([, h]) => h >= 0 && h <= niceMax(33)).map(([q, h]) => `${X(q).toFixed(1)} ${Y(h).toFixed(1)}`).join(' L ')}`, color, 2.2);
    draw2((q) => pumpHead(q, v.rpm), COLORS.good);
    draw2((q) => systemHead(q, v.height, open), COLORS.warn);
    if (runs) kit.circle(X(now.flow), Y(now.head), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: pompa, jingga: pipa', 'k-muted', 'middle');

    kit.text(12, 18, `Debit ${formatNumber(now.flow * 60, 0)} liter/menit`, 'k-strong', 'start', COLORS.water);
    kit.text(388, 18, `daya poros ${formatNumber(now.power, 0)} W`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, runs ? `tinggi tekan ${formatNumber(now.head, 1)} m` : `pompa hanya sanggup ${formatNumber(pumpHead(0, v.rpm), 1)} m`, 'k-text');
    kit.text(200, 272, !runs ? 'Pompa berputar, tetapi airnya tidak sampai ke atas' : open < 0.5 ? 'Katup menahan aliran: banyak energi hilang di katup' : now.useful / now.power < 0.25 ? 'Banyak energi hilang karena gesekan di pipa' : 'Pompa bekerja di titik potong kedua kurva', 'k-strong', 'middle', !runs || open < 0.5 || now.useful / now.power < 0.25 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Baling-baling digambar jauh lebih lambat dari aslinya.', 'k-muted', 'middle');
    return {
      formulaHtml: runs ? `P = ρ g Q H / η = 1.000 × 9,81 × ${formatNumber(now.flow / 1000, 5)} × ${formatNumber(now.head, 1)} / ${formatNumber(now.efficiency, 2)} = <b>${formatNumber(now.power, 0)} W</b>` : `H<sub>maks</sub> = 32 × (n / 2.900)<sup>2</sup> = <b>${formatNumber(pumpHead(0, v.rpm), 1)} m</b>`,
      items: [
        { label: 'Efisiensi pompa', value: formatNumber(100 * now.efficiency, 0), unit: '%' },
        { label: 'Daya yang mengangkat air', value: formatNumber(now.useful, 0), unit: 'W' },
        { label: 'Energi per 1.000 liter', value: runs ? formatNumber(now.power / (now.flow * 3.6), 0) : '–', unit: runs ? 'Wh' : undefined },
      ],
      note: 'Kurva pompa, kurva efisiensi, dan hambatan pipanya adalah nilai contoh untuk pompa rumah. Perubahan putaran mengikuti hukum afinitas. Rugi motor listrik tidak dihitung.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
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
