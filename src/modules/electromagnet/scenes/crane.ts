// Lanjut level: a lifting magnet; a thin air gap or layer of paint takes most of its force, and iron saturates.
import { LIFT, lifting, SATURATION } from '../../../core/physics/electromagnet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  current: number; // A
  gap: number; // mm
  load: number; // kg
}

const PLAY = 10;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 226, scale: 1, yaw: 0.35, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Derek magnet turun, menempel pada besi tua, dan mengangkatnya bila gayanya cukup, serta grafik gaya terhadap celah', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { current: 10, gap: 2, load: 800 };
  let played: number | null = null;

  const draw = (): Readout => {
    const magnet = lifting(v.current, v.gap / 1000);
    const holds = magnet.mass >= v.load;
    const t = played ?? 3.2;
    const smooth = (from: number, to: number) => {
      const s = Math.max(0, Math.min(1, (t - from) / (to - from)));
      return s * s * (3 - 2 * s);
    };
    const on = t >= 2.6 && t < 8.6;
    const lift = 58 * (1 - smooth(0.3, 2.3)) + 58 * smooth(3.6, 5.4);
    const side = 62 * smooth(5.8, 7.8);
    const fall = t > 8.6 ? Math.min(58, 160 * (t - 8.6) ** 2) : 0;
    const carried = holds && t >= 3.6;

    kit.clear();
    view.box([0, -5, 0], [198, 8, 84], '#1e293b', { bias: -400 });
    const size = 28 + 1.8 * Math.cbrt(v.load);
    const tall = size * 0.7;
    const x = -34 + side;
    const loadY = carried ? Math.max(0, lift - fall) : 0;
    const loadX = carried ? x : -34;
    view.box([loadX, tall / 2 + loadY, 0], [size * 1.35, tall, size], '#0369a1', { bias: 0 });
    view.label([loadX, tall / 2 + loadY, size / 2], 'k-strong', `${formatNumber(v.load, 0)} kg`, { dy: 4 });
    // the gap is drawn 3 px per mm
    const space = 1 + v.gap * 1.6;
    const base = tall + lift + space;
    view.box([loadX, tall + loadY + space / 2, 0], [size * 1.2, Math.max(0.6, space - 0.6), size * 0.9], '#a16207', { opacity: 0.45, bias: 5 });
    for (const dx of [-17, 17]) view.box([x + dx, base + 9, 0], [11, 18, 26], COLORS.iron, { bias: 10 });
    view.box([x, base + 9, 0], [22, 14, 28], on ? COLORS.copper : '#9a5518', { bias: 12 });
    view.box([x, base + 22, 0], [46, 9, 26], COLORS.iron, { bias: 14 });
    // field loop through poles, load and yoke
    if (on) for (const r of [0, 4]) {
      const loop: Vec3[] = [[x - 17 - r, base + 22, 14], [x - 17 - r, base - space - 4 - r, 14], [x + 17 + r, base - space - 4 - r, 14], [x + 17 + r, base + 22, 14], [x - 17 - r, base + 22, 14]];
      view.line(loop, COLORS.field, 1 + 1.6 * (magnet.field / SATURATION), { dash: '5 4', bias: 80 });
    }
    view.line([[x, base + 26, 0], [x, 168, 0]], '#e2e8f0', 2, { bias: 20 });
    view.box([0, 170, 0], [190, 6, 8], COLORS.brass, { bias: -20 });
    view.box([x, 170, 0], [18, 10, 14], COLORS.dark, { bias: 20 });
    if (on && !carried && t > 3.6) view.label([x, base, 0], 'k-text', 'terlepas', { dy: 22, fill: COLORS.warn });
    view.paint(kit.layer);

    const best = lifting(v.current, 0.0001).mass;
    const top = niceMax(Math.max(best, v.load));
    const { X, Y } = axes(kit, GRAPH, 10, top, 'celah (mm)', 'daya angkat (kg)');
    kit.path(`M ${Array.from({ length: 100 }, (_, i) => 0.1 + i / 10).map((mm) => `${X(mm).toFixed(1)} ${Y(lifting(v.current, mm / 1000).mass).toFixed(1)}`).join(' L ')}`, COLORS.field, 2.2);
    kit.line(X(0), Y(v.load), X(10), Y(v.load), COLORS.warn, 1.2, '4 3');
    kit.circle(X(v.gap), Y(magnet.mass), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: massa beban', 'k-muted', 'middle');

    kit.text(12, 18, `Sanggup mengangkat ${formatNumber(magnet.mass, 0)} kg`, 'k-strong', 'start', holds ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `medan ${formatFixed(magnet.field, 2)} T`, 'k-strong', 'end', COLORS.field);
    kit.text(12, 34, on ? 'arus menyala' : 'arus mati', 'k-text');
    kit.text(200, 272, !holds ? 'Beban terlalu berat untuk celah dan arus ini' : t > 8.6 ? 'Arus dimatikan: beban langsung lepas' : magnet.saturated ? 'Inti sudah jenuh: menambah arus tidak menambah gaya' : 'Gaya magnet cukup untuk mengangkat beban', 'k-strong', 'middle', holds ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Lapisan cokelat: celah berupa cat, karat, atau udara.', 'k-muted', 'middle');
    return {
      formulaHtml: `B = μ<sub>0</sub> N I / (2g + L / μ<sub>r</sub>)${magnet.saturated ? ', dibatasi 1,6 T' : ''}; F = B<sup>2</sup> A / μ<sub>0</sub> = <b>${formatNumber(magnet.force / 1000, 1)} kN</b>`,
      items: [
        { label: 'Gaya magnet', value: formatNumber(magnet.force / 1000, 1), unit: 'kN' },
        { label: 'Berat beban', value: formatNumber((v.load * 9.81) / 1000, 1), unit: 'kN' },
        { label: 'Bagian lilitan-ampere untuk celah', value: formatFixed((100 * 2 * v.gap) / (2 * v.gap + (1000 * LIFT.path) / LIFT.permeability), 0), unit: '%' },
      ],
      note: 'Magnet contoh: 500 lilitan, dua kutub masing-masing 100 cm², jalur besi 50 cm dengan μr 2.000, jenuh pada 1,6 T. Medan yang menyebar di tepi celah diabaikan. Alat sungguhan memakai cadangan gaya yang besar.',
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
