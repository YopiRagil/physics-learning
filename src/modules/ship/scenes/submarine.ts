// Menengah level: a submarine lets water into its tanks to dive and blows it out to rise.
import { dive, evenBallast, netForce, SUB, type WaterKey, waterPressure, WATERS } from '../../../core/physics/ship';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  water: WaterKey;
  ballast: number; // percent
}

const PLAY = 9;
const SECONDS = 90;
const PX = 1.36; // per m of depth
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 72, scale: 1, yaw: 0.4, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Kapal selam dengan tangki pemberat di dalam laut, serta grafik kedalaman terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { water: 'sea', ballast: 80 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const water = WATERS[v.water];
    const share = v.ballast / 100;
    const depths = dive(share, water.density, SECONDS);
    const seconds = played === null ? 0 : (SECONDS * played) / PLAY;
    const spot = Math.min(depths.length - 1, seconds * 2);
    const i0 = Math.floor(spot);
    const depth = depths[i0] + ((depths[i0 + 1] ?? depths[i0]) - depths[i0]) * (spot - i0);
    const force = netForce(share, water.density) / 1000; // kN, down positive

    kit.clear();
    const bed = -SUB.floor * PX - 14;
    view.box([0, bed - 5, 0], [196, 10, 80], '#8b7355', { bias: -600 });
    view.box([0, bed / 2, 0], [196, -bed, 80], water.color, { opacity: 0.4, bias: -500 });
    view.line(Array.from({ length: 50 }, (_, i): Vec3 => [-98 + i * 4, 1.4 * Math.sin(i * 0.7 + time * 3), 40]), '#e0f2fe', 1.6, { bias: 300 });
    const y = -depth * PX;
    // hull: rings along x
    const [half, r, around] = [46, 13, 12];
    const ring = (q: number) => r * Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 3));
    const point = (q: number, a: number): Vec3 => [q * half, y + ring(q) * Math.sin(a), ring(q) * Math.cos(a)];
    for (let j = 0; j < 12; j += 1) for (let k = 0; k < around; k += 1) {
      const [q0, q1] = [-1 + j / 6, -1 + (j + 1) / 6];
      const [a0, a1] = [(2 * Math.PI * k) / around, (2 * Math.PI * (k + 1)) / around];
      const tone = Math.round(95 + 45 * Math.sin((a0 + a1) / 2));
      view.face([point(q0, a0), point(q1, a0), point(q1, a1), point(q0, a1)], `rgb(${tone},${tone + 12},${tone + 30})`, { bias: 2 * Math.cos((a0 + a1) / 2) });
    }
    view.box([4, y + r + 5, 0], [16, 12, 8], COLORS.sub, { bias: 12 });
    view.line([[8, y + r + 10, 0], [8, y + r + 20, 0]], '#94a3b8', 2, { bias: 13 });
    // ballast tank window on the near side
    const tank = (level: number): Vec3[] => [[-22, y - 6, 14], [22, y - 6, 14], [22, y - 6 + 12 * level, 14], [-22, y - 6 + 12 * level, 14]];
    view.face(tank(1), '#e2e8f0', { bias: 60 });
    if (share > 0) view.face(tank(share), '#0284c7', { bias: 61 });
    const blade = time * 9;
    for (let i = 0; i < 2; i += 1) view.line([[-half - 3, y + 8 * Math.cos(blade + (i * Math.PI) / 2), 8 * Math.sin(blade + (i * Math.PI) / 2)], [-half - 3, y - 8 * Math.cos(blade + (i * Math.PI) / 2), -8 * Math.sin(blade + (i * Math.PI) / 2)]], '#f59e0b', 2.4, { bias: 5 });
    const arrow = Math.min(30, 9 + Math.abs(force) * 0.05);
    if (Math.abs(force) > 0.5) view.arrow([66, y, 0], [66, y - Math.sign(force) * arrow, 0], force > 0 ? COLORS.weight : COLORS.lift, 6, { bias: 200 });
    for (let i = 0; i < 8; i += 1) view.ball([-86 + ((i * 0.618) % 1) * 172, bed + ((time * 12 + i * 41) % -bed), 30], 1.4, '#e0f2fe', { bias: 100, opacity: 0.6 });
    view.paint(kit.layer);

    const X = (s: number) => GRAPH.x + (GRAPH.width * s) / SECONDS;
    const Y = (d: number) => GRAPH.y + (GRAPH.height * d) / SUB.floor;
    kit.path(`M ${GRAPH.x} ${GRAPH.y + GRAPH.height} V ${GRAPH.y} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const d of [0, 50, 100]) kit.text(GRAPH.x - 4, Y(d) + 3.5, String(d), 'k-muted', 'end');
    for (const s of [30, 60, 90]) kit.text(X(s), GRAPH.y + GRAPH.height + 14, String(s), 'k-muted', s === 90 ? 'end' : 'middle');
    kit.text(GRAPH.x - 26, GRAPH.y - 14, 'kedalaman (m)', 'k-muted');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'waktu (s)', 'k-muted', 'middle');
    kit.path(`M ${depths.map((d, i) => `${X(i / 2).toFixed(1)} ${Y(d).toFixed(1)}`).join(' L ')}`, '#38bdf8', 2.2);
    kit.circle(X(seconds), Y(depth), 4.5, '#ffffff', '#0f172a');

    const even = Math.abs(force) < 12;
    kit.text(12, 18, `Kedalaman ${formatFixed(depth, 0)} m`, 'k-strong', 'start', '#38bdf8');
    kit.text(388, 18, `tangki terisi ${formatNumber(v.ballast, 0)}%`, 'k-strong', 'end');
    kit.text(12, 34, `${formatFixed(seconds, 0)} detik`, 'k-text');
    kit.text(200, 272, depth <= 0.01 ? 'Kapal selam sampai di permukaan' : depth >= SUB.floor - 0.01 ? 'Kapal selam sampai di dasar' : even ? 'Hampir melayang: berat dan gaya apung seimbang' : force > 0 ? 'Lebih berat dari gaya apung: menyelam' : 'Lebih ringan dari gaya apung: naik', 'k-strong', 'middle', even ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru di badan kapal: air di tangki pemberat.', 'k-muted', 'middle');
    return {
      formulaHtml: `ΣF = (m − ρ V) g = (${formatFixed((SUB.empty + SUB.tank * share) / 1000, 0)} − ${formatNumber((water.density * SUB.volume) / 1000, 0)}) ton × 9,81 = <b>${formatFixed(force, 0)} kN</b>`,
      items: [
        { label: force >= 0 ? 'Gaya ke bawah' : 'Gaya ke atas', value: formatFixed(Math.abs(force), 0), unit: 'kN' },
        { label: 'Isi tangki supaya melayang', value: formatFixed(100 * evenBallast(water.density), 1), unit: '%' },
        { label: 'Tekanan air di luar kapal', value: formatFixed(waterPressure(depth, water.density) / 1000, 0), unit: 'kPa' },
      ],
      note: 'Kapal selam contoh: volume 1.000 m³, massa kosong 940 ton, tangki 120 ton. Badan kapal dianggap tidak termampatkan, dan gerak dimulai dari diam pada kedalaman 50 m.',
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
