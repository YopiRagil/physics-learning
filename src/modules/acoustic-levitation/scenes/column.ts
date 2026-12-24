// Dasar level: foam beads hover at the quiet places of a standing sound wave between an emitter and a reflector.
import { holdRatio, leastLevel, levelOf, MATERIALS, nodes, peakPressure, tuning, wavelength } from '../../../core/physics/acoustic-levitation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, flatRing, stage } from './view';

interface Values {
  frequency: number; // kHz
  gap: number; // mm
  level: number; // dB at the best gap
}

const PX = 3.4; // px per mm
const BEAD = 0.75; // mm, radius
const R = 46; // px
const DRAWN = 4; // px, bead as drawn
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 214, scale: 1, yaw: 0.3, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Butir styrofoam melayang di antara pemancar bunyi dan pemantul, dan grafik kuat bunyi terhadap ketinggian', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { frequency: 40, gap: 30, level: 150 };
  let time: number | null = null;

  const draw = (): Readout => {
    const hz = v.frequency * 1e3;
    const part = tuning(hz, v.gap / 1e3);
    const level = levelOf(peakPressure(v.level) * part);
    const ratio = holdRatio(MATERIALS.foam, hz, peakPressure(level));
    const held = ratio >= 1;
    const half = wavelength(hz) * 500; // mm
    const quiet = nodes(hz, v.gap / 1e3).map((y) => y * 1e3).filter((y) => y > BEAD + 0.3);
    const count = v.gap / half;
    const fits = part > 0.6;

    kit.clear();
    // emitter below, reflector above on a stand
    view.cylinder([0, -22, 0], 30, 12, '#475569', { bias: -300 });
    view.cylinder([0, -10, 0], R + 2, 10, COLORS.metal, { bias: -290 });
    const top = v.gap * PX;
    view.line([[-64, -22, -10], [-64, top + 5, -10], [0, top + 5, 0]], '#475569', 5, { bias: -400 });
    view.cylinder([0, top, 0], R + 2, 7, COLORS.plate, { bias: 700, opacity: 0.8 });
    // air layers: orange squeezed, blue thinned, strongest at the pressure antinodes
    const swing = time === null ? 1 : Math.cos(time * 5);
    const layers = Math.max(10, Math.round(count * 6));
    for (let i = 0; i <= layers; i += 1) {
      const y = (v.gap * i) / layers;
      const wave = Math.cos((Math.PI * (v.gap - y)) / half) * swing * (0.3 + 0.7 * part);
      view.face(flatRing(0, y * PX, 0, R).slice(0, -1), wave > 0 ? COLORS.high : COLORS.low, { opacity: 0.03 + 0.3 * Math.abs(wave), bias: -200 });
    }
    for (const y of quiet) view.line(flatRing(0, y * PX, 0, R), COLORS.node, 1, { dash: '3 3', bias: -100, opacity: 0.8 });
    // beads: held just under the quiet layers, or fallen onto the emitter
    quiet.forEach((y, i) => {
      const drop = time === null ? 1e3 : 40 * Math.max(0, time - 0.3) ** 2;
      if (held) view.ball([0, (y - (half / 2 / Math.PI) * Math.asin(1 / ratio)) * PX + (time === null ? 0 : 0.7 * Math.sin(time * 4 + i)), 0], DRAWN, COLORS.bead, { bias: 300 + i });
      else {
        const x = (i - (quiet.length - 1) / 2) * 7.5;
        const height = Math.max(DRAWN, y * PX - drop);
        view.ball([height > DRAWN ? x * Math.min(1, drop / (y * PX)) : x, height, 8], DRAWN, COLORS.bead, { bias: 300 + i });
      }
    });
    view.label([R + 2, -8, 0], 'k-text', 'pemancar', { dx: 6, dy: 4, anchor: 'start' });
    view.label([R + 2, top + 3, 0], 'k-text', 'pemantul', { dx: 6, dy: 4, anchor: 'start' });
    view.paint(kit.layer);

    // own axes: height goes up, as in the picture
    const X = (p: number) => GRAPH.x + p * GRAPH.width;
    const Y = (mm: number) => GRAPH.y + GRAPH.height * (1 - mm / 40);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'tinggi (mm)', 'k-muted');
    for (const mark of [20, 40]) kit.text(271, Y(mark) + 3.5, String(mark), 'k-muted', 'end');
    kit.text(330, 212, 'kuat ayunan tekanan', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 161 }, (_, i) => (v.gap * i) / 160).map((y) => `${X(0.94 * part * Math.abs(Math.cos((Math.PI * (v.gap - y)) / half))).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L ')}`, COLORS.high, 1.8);
    kit.line(276, Y(v.gap), 384, Y(v.gap), COLORS.plate, 2);
    for (const y of quiet) kit.circle(X(0), Y(y), 3, COLORS.node, '#0f172a');
    kit.text(326, 240, 'hijau: simpul tekanan', 'k-muted', 'middle');

    kit.text(12, 18, `Bunyi ${formatNumber(level, 0)} dB`, 'k-strong');
    kit.text(388, 18, held ? `${quiet.length} butir melayang` : 'butir jatuh', 'k-strong', 'end', held ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `jarak antarbutir ${formatNumber(half, 1)} mm`, 'k-text');
    const status = held ? (fits ? 'Jaraknya pas: gelombang pantul memperkuat bunyi' : 'Jaraknya kurang pas, tetapi bunyinya masih cukup kuat') : fits ? 'Jaraknya pas, tetapi bunyinya terlalu lemah' : 'Jaraknya tidak pas: gelombang pantul kurang menolong';
    kit.text(200, 272, status, 'k-strong', 'middle', held ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jingga: udara termampat. Biru: udara merenggang.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak antarbutir = λ / 2 = v / (2 f) = 343 / (2 × ${formatNumber(hz, 0)}) = <b>${formatNumber(half, 2)} mm</b>`,
      items: [
        { label: 'Panjang gelombang', value: formatNumber(half * 2, 2), unit: 'mm' },
        { label: 'Setengah gelombang yang muat', value: formatNumber(count, 2), unit: '' },
        { label: 'Bunyi paling lemah yang cukup', value: formatNumber(leastLevel(MATERIALS.foam, hz), 1), unit: 'dB' },
      ],
      note: 'Udara 20 °C, butir styrofoam berdiameter 1,5 mm (digambar lebih besar). Getaran bunyi diperlambat sangat jauh. Seberapa cepat bunyi melemah saat jaraknya tidak pas adalah nilai contoh.',
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
