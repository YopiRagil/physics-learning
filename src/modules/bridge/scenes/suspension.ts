// Menengah level: the main cable of a suspension bridge. A flat cable has to pull much harder than a deep one.
import { cable, STEEL_STRESS } from '../../../core/physics/bridge';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  span: number; // m
  sag: number; // percent of the span
  load: number; // kN per metre on one cable
}

const PLAY = 9;
const HALF = 74; // px, half of the main span
const [FLAT, DEEP] = [5, 20]; // percent
const GRAPH = { x: 278, y: 66, width: 106, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 186, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Jembatan gantung dengan kabel berbentuk parabola, dan grafik tarikan kabel terhadap lendutannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { span: 1280, sag: 11, load: 150 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const percent = played === null ? v.sag : FLAT + (DEEP - FLAT) * (played / PLAY);
    const sag = (v.span * percent) / 100;
    const now = cable(v.span, sag, v.load * 1000);
    const drop = (2 * HALF * percent) / 100;
    const top = drop + 9;

    kit.clear();
    view.face([[-100, -26, -36], [100, -26, -36], [100, -26, 36], [-100, -26, 36]], '#0c4a6e', { bias: -400 });
    view.box([0, 0, 0], [200, 4, 34], COLORS.road, { bias: -40 });
    const shape = (x: number) => 9 + drop * (x / HALF) ** 2;
    for (const z of [-17, 17]) {
      const front = z > 0 ? 60 : -60;
      view.line(Array.from({ length: 41 }, (_, i): Vec3 => [-HALF + (2 * HALF * i) / 40, shape(-HALF + (2 * HALF * i) / 40), z]), '#f97316', 3, { bias: front });
      for (const side of [-1, 1]) view.line([[side * HALF, top, z], [side * 100, 2, z]], '#f97316', 3, { bias: front });
      for (let i = -9; i <= 9; i += 1) if (Math.abs(i) < 10) view.line([[i * 7.4, shape(i * 7.4), z], [i * 7.4, 2, z]], '#cbd5e1', 0.9, { bias: front, opacity: 0.8 });
      for (const side of [-1, 1]) view.box([side * HALF, (top - 26) / 2, z], [6, top + 26, 6], '#dc2626', { bias: front + 5 });
    }
    for (let i = 0; i < 7; i += 1) {
      const lane = i % 2 === 0 ? 1 : -1;
      const x = lane * (((time * 22 + i * 33) % 200) - 100);
      view.box([x, 5, lane * 7], [9, 5, 6], ['#facc15', '#38bdf8', '#e2e8f0'][i % 3], { bias: 10 });
    }
    const pull = 18 + 26 * Math.min(1, now.tower / 6e8);
    view.arrow([HALF, top, 17], [HALF - pull * Math.cos(now.angle), top - pull * Math.sin(now.angle), 17], COLORS.pull, 5, { bias: 200 });
    view.paint(kit.layer);

    const mega = (p: number) => cable(v.span, (v.span * p) / 100, v.load * 1000).tower / 1e6;
    const { X, Y } = axes(kit, GRAPH, DEEP, niceMax(mega(FLAT)), 'lendutan (% bentang)', 'tarikan kabel (MN)');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => FLAT + (i * (DEEP - FLAT)) / 60).map((p) => `${X(p).toFixed(1)} ${Y(mega(p)).toFixed(1)}`).join(' L ')}`, COLORS.pull, 2.2);
    kit.circle(X(percent), Y(now.tower / 1e6), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Tarikan kabel ${formatFixed(now.tower / 1e6, 0)} MN`, 'k-strong', 'start', COLORS.pull);
    kit.text(388, 18, `bentang ${formatNumber(v.span, 0)} m`, 'k-strong', 'end');
    kit.text(12, 34, `lendutan ${formatFixed(sag, 0)} m`, 'k-text');
    kit.text(200, 272, percent < 8 ? 'Kabel hampir lurus: tarikannya sangat besar' : percent > 14 ? 'Kabel dalam: tarikan kecil, tetapi menara harus tinggi' : 'Pilihan yang lazim: sekitar sepersepuluh bentang', 'k-strong', 'middle', percent < 8 ? COLORS.bad : percent > 14 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Panah biru: tarikan kabel pada menara. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `H = w L² / (8 d) = ${formatNumber(v.load, 0)} × ${formatNumber(v.span, 0)}² / (8 × ${formatFixed(sag, 0)}) = <b>${formatFixed(now.level / 1e6, 0)} MN</b>`,
      items: [
        { label: 'Tarikan di titik terendah', value: formatFixed(now.level / 1e6, 0), unit: 'MN' },
        { label: 'Tarikan di puncak menara', value: formatFixed(now.tower / 1e6, 0), unit: 'MN' },
        { label: 'Garis tengah kabel yang dibutuhkan', value: formatFixed(2 * Math.sqrt(now.tower / STEEL_STRESS / Math.PI), 2), unit: 'm' },
        { label: 'Panjang kabel di antara menara', value: formatNumber(now.length, 0), unit: 'm' },
      ],
      note: `Beban dianggap merata di sepanjang jalan, sehingga kabel berbentuk parabola. Garis tengah dihitung untuk baja padat dengan tegangan kerja contoh ${formatNumber(STEEL_STRESS / 1e6, 0)} MPa. Lebar jalan dan tinggi menara di bawah jalan tidak berskala.`,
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
