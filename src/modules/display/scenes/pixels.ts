// Dasar level: red, green and blue dots melt into one colour when the eye is far enough away.
import { pixels } from '../../../core/physics/display';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, scatter, stage } from './view';

interface Values {
  diagonal: number; // inch
  format: string;
  distance: number; // m
  color: string;
}

const FORMATS: Record<string, [number, number]> = { hd: [1280, 720], fhd: [1920, 1080], uhd: [3840, 2160] };
const MIXES: Record<string, [number, number, number]> = { white: [1, 1, 1], yellow: [1, 1, 0], magenta: [1, 0, 1], orange: [1, 0.5, 0] };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 140, cy: 150, scale: 1, yaw: 0.55, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Orang melihat layar dari jarak tertentu, dan kaca pembesar yang menunjukkan titik merah, hijau, dan biru di layar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { diagonal: 24, format: 'fhd', distance: 0.6, color: 'white' };
  let time = 0;

  const draw = (): Readout => {
    const [wide, high] = FORMATS[v.format];
    const now = pixels(v.diagonal, wide, high, v.distance);
    const [r, g, b] = MIXES[v.color];
    const mixed = `rgb(${r * 255},${g * 255},${b * 255})`;
    const hidden = now.angle < 1;

    kit.clear();
    const M = Math.min(80, 135 / (v.distance + 0.3), 100 / (v.diagonal * 0.0221)); // px per metre
    const mark = M > 45 ? 0.2 : 1; // m
    const left = -84;
    const inch = 0.0254 * M;
    const w = v.diagonal * inch * 0.872;
    const h = v.diagonal * inch * 0.49;
    const floor = -Math.max(42, h / 2 + 6);
    view.face([[-96, floor, -44], [78, floor, -44], [78, floor, 44], [-96, floor, 44]], '#1e293b', { bias: -400 });
    for (let i = 0; left + i * mark * M < 76; i += 1) view.line([[left + i * mark * M, floor, 44], [left + i * mark * M, floor, 36]], COLORS.metal, 1, { bias: -300 });
    view.label([-10, floor, 46], 'k-muted', `tanda setiap ${formatNumber(mark, 1)} m`, { dy: 14 });
    view.box([left - 6, (floor - h / 2) / 2, 0], [6, Math.max(1, -floor - h / 2), 10], COLORS.wood, { bias: -200 });
    view.box([left - 2, 0, 0], [3, h + 3, w + 3], COLORS.frame, { bias: -100 });
    view.face([[left, h / 2, -w / 2], [left, h / 2, w / 2], [left, -h / 2, w / 2], [left, -h / 2, -w / 2]], mixed, { bias: -50 });
    const eye = left + v.distance * M;
    view.cylinder([eye + 7, floor, 0], 7, -floor - 9, '#0ea5e9', { bias: 60 });
    view.ball([eye + 7, 0, 0], 9, '#fcd9b6', { bias: 80 });
    view.ball([eye, 1, 2], 1.8, '#0f172a', { bias: 120 });
    for (const [y, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) view.line([[left, (y * h) / 2, (z * w) / 2], [eye, 0, 0]], COLORS.sun, 0.8, { opacity: 0.45, bias: 40 });
    for (let i = 0; i < 12; i += 1) {
      const part = (i / 12 + time * 0.5) % 1;
      const kind = i % 3;
      if (![r, g, b][kind]) continue;
      view.ball([left + (eye - left) * part, h * (scatter(i, 1) - 0.5) * (1 - part), w * (scatter(i, 2) - 0.5) * (1 - part)], 2, [COLORS.red, COLORS.green, COLORS.blue][kind], { bias: 100 });
    }
    view.paint(kit.layer);

    // magnified dots, blended as far as the eye cannot separate them
    const [x0, y0, cell] = [270, 74, 28];
    kit.text(327, 64, 'layar diperbesar', 'k-muted', 'middle');
    kit.rect(x0 - 3, y0 - 3, 4 * cell + 6, 4 * cell + 6, '#020617', '#475569');
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) [r, g, b].forEach((on, k) => kit.rect(x0 + i * cell + 2 + k * 8.4, y0 + j * cell + 2, 7, cell - 4, on > 0.9 ? [COLORS.red, COLORS.green, COLORS.blue][k] : on ? '#15803d' : '#1e293b', 'none', 1.5));
    kit.text(327, 208, 'yang terlihat mata', 'k-muted', 'middle');
    kit.rect(x0 - 3, 214, 4 * cell + 6, 26, '#020617', '#475569');
    if (hidden) kit.rect(x0, 217, 4 * cell, 20, mixed, 'none', 1);
    else for (let i = 0; i < 12; i += 1) kit.rect(x0 + (i * cell * 4) / 12, 217, (cell * 4) / 12 - 1.2, 20, mixed, 'none', 0);

    kit.text(12, 18, `${formatNumber(v.diagonal, 0)} inci, ${wide} × ${high}`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.ppi, 0)} piksel per inci`, 'k-strong', 'end');
    kit.text(12, 34, `dilihat dari ${formatNumber(v.distance, 1)} m`, 'k-text');
    kit.text(200, 272, hidden ? 'Pikselnya terlalu kecil untuk dibedakan: gambarnya mulus' : 'Mata normal masih bisa melihat kotak-kotak pikselnya', 'k-strong', 'middle', hidden ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tidak ada titik putih: yang ada hanya merah, hijau, dan biru.', 'k-muted', 'middle');
    return {
      formulaHtml: `sudut piksel = ukuran / jarak = ${formatNumber(now.size * 1000, 3)} mm / ${formatNumber(v.distance * 1000, 0)} mm → <b>${formatNumber(now.angle, 2)} menit busur</b>`,
      items: [
        { label: 'Ukuran satu piksel', value: formatNumber(now.size * 1000, 3), unit: 'mm' },
        { label: 'Mulai tampak mulus dari', value: formatNumber(now.blend, 2), unit: 'm' },
        { label: 'Banyak piksel', value: formatNumber((wide * high) / 1e6, 1), unit: 'juta' },
      ],
      note: 'Batas 1 menit busur (1/60 derajat) berlaku untuk mata normal; mata yang sangat tajam bisa melihat lebih halus. Susunan titik merah, hijau, dan biru berbeda pada tiap layar.',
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
