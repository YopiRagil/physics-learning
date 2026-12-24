// Menengah level: magnified coating next to a hair; charge decides how many ions become metal.
import { COATINGS, deposit, HAIR, thickness } from '../../../core/physics/electrolysis';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, scatter, stage } from './view';

interface Values {
  metal: string;
  current: number; // A
  minutes: number;
  area: number; // cm²
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 158, scale: 1, yaw: 0.34, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Lapisan logam yang diperbesar di samping sehelai rambut, serta grafik tebal lapisan terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { metal: 'silver', current: 2, minutes: 30, area: 100 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const share = played === null ? 1 : played / PLAY;
    const metal = COATINGS[v.metal];
    const full = deposit(metal, v.current, v.minutes * 60);
    const final = thickness(metal, full.mass, v.area);
    const mass = full.mass * share;
    const layer = final * share;

    kit.clear();
    const px = 62 / Math.max(HAIR, final); // px per µm, same for the layer and the hair
    const base = -44; // top of the object
    view.box([0, base - 8, 0], [176, 16, 70], '#64748b', { bias: -200 });
    const high = Math.max(0.6, layer * px);
    view.box([-26, base + high / 2, 0], [124, high, 70], metal.color, { bias: -60 });
    const r = (HAIR * px) / 2;
    view.prism(Array.from({ length: 22 }, (_, i) => [66 + r * Math.cos((i * Math.PI) / 11), base + r + r * Math.sin((i * Math.PI) / 11)]), 0, 74, COLORS.hair, { bias: 60 });
    // ions come down, electrons come through the object
    const pace = 0.22 + 0.1 * v.current;
    for (let i = 0; i < 12; i += 1) {
      const go = (scatter(i, 1) + (time * pace) / metal.charge) % 1;
      const [x, z] = [-80 + 108 * ((i + 0.5) / 12), -24 + 48 * scatter(i, 3)];
      const y = 68 - (68 - (base + high)) * go;
      if (y > base + high + 4) view.ball([x, y, z], 5, metal.color, { bias: 80 });
      for (let k = 0; k < metal.charge; k += 1) view.ball([-88 + (x + 88) * go, base - 8 + k * 6 - 3, 36], 2.9, COLORS.electron, { bias: 120 });
    }
    const dy = high > 16 ? 4 : -8;
    view.label([-26, base + (high > 16 ? high / 2 : high), 35], 'k-text', `lapisan ${formatNumber(layer, layer < 10 ? 1 : 0)} µm`, { dy });
    view.label([66, base + 2 * r, 0], 'k-text', 'rambut', { dy: -14 });
    view.label([0, base - 16, 35], 'k-text', 'benda di kutub negatif', { dy: 24 });
    view.paint(kit.layer);

    const top = niceMax(Math.max(...Object.values(COATINGS).map((m) => thickness(m, deposit(m, v.current, v.minutes * 60).mass, v.area))));
    const { X, Y } = axes(kit, GRAPH, v.minutes, top, 'waktu (menit)', 'tebal (µm)');
    for (const m of Object.values(COATINGS)) kit.line(X(0), Y(0), X(v.minutes), Y(thickness(m, deposit(m, v.current, v.minutes * 60).mass, v.area)), COLORS.muted, 1);
    kit.line(X(0), Y(0), X(v.minutes), Y(final), metal.color, 2.4);
    kit.circle(X(v.minutes * share), Y(layer), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: logam lain', 'k-muted', 'middle');

    const plus = metal.charge === 1 ? '⁺' : '²⁺';
    kit.text(12, 18, `${metal.name}, ${formatNumber(mass, 2)} g`, 'k-strong');
    kit.text(388, 18, `tebal ${formatNumber(layer, 1)} µm`, 'k-strong', 'end', '#fde047');
    kit.text(12, 34, `${metal.symbol}${plus} + ${metal.charge} e⁻ → ${metal.symbol}`, 'k-text');
    kit.text(200, 272, metal.charge === 1 ? 'Satu elektron cukup untuk mengubah satu ion menjadi atom' : 'Tiap ion perlu dua elektron, jadi atomnya separuh saja', 'k-strong', 'middle', metal.charge === 1 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kuning: elektron. Lapisan dan rambut memakai skala yang sama.', 'k-muted', 'middle');
    return {
      formulaHtml: `m = I t M / (z F) = ${formatNumber(v.current, 1)} × ${formatNumber(v.minutes * 60 * share, 0)} × ${formatNumber(metal.molar, 1)} / (${metal.charge} × 96.485) = <b>${formatNumber(mass, 2)} g</b>`,
      items: [
        { label: 'Muatan yang mengalir', value: formatNumber(v.current * v.minutes * 60 * share, 0), unit: 'C' },
        { label: 'Jumlah atom yang menempel', value: formatNumber(full.moles * share * 1000, 1), unit: 'milimol' },
        { label: 'Rapat arus', value: formatNumber((v.current / v.area) * 1000, 0), unit: 'mA/cm²' },
      ],
      note: `Semua arus dianggap menjadi lapisan yang rata. Pada penyepuhan sungguhan sebagian arus menghasilkan gas, dan tepi benda terlapisi lebih tebal. Rambut contoh setebal ${HAIR} µm.`,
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
