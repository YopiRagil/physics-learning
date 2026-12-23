// Dasar level: two metals in salt solutions make a battery. One dissolves, the other grows, electrons take the wire.
import { cellVoltage, loaded, METALS, plated, type MetalKey } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, lamp, stage, wire } from './view';

interface Values {
  minus: 'magnesium' | 'zinc' | 'iron';
  plus: 'copper' | 'silver';
  load: number; // ohm
}

const INTERNAL = 0.5; // ohm, example
const SCALE = { x: 330, y: 62, height: 150 }; // potential ladder, -3 V to 1 V

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 186, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Dua logam di dalam larutan garam, dihubungkan kabel ke lampu, dan tangga potensial kedua logam', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { minus: 'zinc', plus: 'copper', load: 5 };
  let time = 0;

  const draw = (): Readout => {
    const minus = METALS[v.minus];
    const plus = METALS[v.plus];
    const emf = cellVoltage(v.minus as MetalKey, v.plus as MetalKey);
    const now = loaded(emf, INTERNAL, v.load);
    const pace = 0.4 + 1.6 * Math.min(1, now.current / 1.5);
    const shift = time * pace;

    kit.clear();
    // tank in two halves with a porous wall between them
    view.box([-42, 0, 0], [84, 60, 60], '#475569', { opacity: 0.35, bias: -120 });
    view.box([42, 0, 0], [84, 60, 60], v.plus === 'copper' ? '#2563eb' : '#64748b', { opacity: 0.35, bias: -120 });
    view.box([0, 0, 0], [4, 60, 60], '#e2e8f0', { opacity: 0.45, bias: -20 });
    // the electrode that dissolves gets thinner while it plays, the other one thicker
    const worn = 4 * (1 - Math.exp(-time * pace * 0.04));
    view.box([-52, 14, 0], [12 - worn, 76, 34], minus.color, { bias: 20 });
    view.box([52, 14, 0], [10 + worn, 76, 34], plus.color, { bias: 20 });
    wire(view, [[-52, 52, 0], [-52, 88, 0], [0, 88, 0], [52, 88, 0], [52, 52, 0]], shift, 9, 40);
    lamp(view, [0, 88, 0], now.power * 6, 90);
    for (let i = 0; i < 4; i += 1) {
      const p = (shift * 0.35 + i / 4) % 1;
      const y = -18 + 12 * i;
      const z = 24 - 14 * (i % 3);
      view.ball([-44 + 34 * p, y, z], 4.5, minus.color, { opacity: Math.min(1, 3 * (1 - p)), bias: 60 });
      view.ball([10 + 34 * p, y + 5, z], 4.5, plus.color, { opacity: Math.min(1, 4 * p), bias: 60 });
    }
    view.label([-52, 52, 0], 'k-strong', `− ${minus.symbol}`, { dx: -20, dy: 8 });
    view.label([52, 52, 0], 'k-strong', `+ ${plus.symbol}`, { dx: 24, dy: 8, fill: COLORS.plus });
    view.paint(kit.layer);

    const Y = (volt: number) => SCALE.y + (SCALE.height * (1 - volt)) / 4;
    kit.text(SCALE.x - 40, SCALE.y - 12, 'potensial (V)', 'k-muted');
    kit.path(`M ${SCALE.x} ${SCALE.y} V ${SCALE.y + SCALE.height}`, 'var(--c-stage-muted)', 1);
    for (const volt of [1, 0, -1, -2, -3]) {
      kit.line(SCALE.x - 3, Y(volt), SCALE.x + 3, Y(volt), 'var(--c-stage-muted)', 1);
      kit.text(SCALE.x - 8, Y(volt) + 3.5, String(volt).replace('-', '−'), 'k-muted', 'end');
    }
    kit.line(SCALE.x, Y(plus.potential), SCALE.x, Y(minus.potential), COLORS.curve, 5);
    kit.circle(SCALE.x, Y(plus.potential), 5, plus.color, '#0f172a');
    kit.circle(SCALE.x, Y(minus.potential), 5, minus.color, '#0f172a');
    kit.text(SCALE.x + 10, Y(plus.potential) + 4, plus.symbol, 'k-text');
    kit.text(SCALE.x + 10, Y(minus.potential) + 4, minus.symbol, 'k-text');

    kit.text(12, 18, `${minus.name} dan ${plus.name.toLowerCase()}: ${formatFixed(emf, 2)} V`, 'k-strong', 'start', COLORS.curve);
    kit.text(388, 18, `arus ${formatFixed(now.current, 2)} A`, 'k-strong', 'end', COLORS.electron);
    kit.text(200, 272, `${minus.name} larut, ${plus.name.toLowerCase()} mengendap`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru: elektron di kabel. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `ε = E°(+) − E°(−) = ${formatFixed(plus.potential, 2)} − (${formatFixed(minus.potential, 2)}) = <b>${formatFixed(emf, 2)} V</b>`,
      items: [
        { label: 'Arus', value: formatFixed(now.current, 2), unit: 'A' },
        { label: 'Tegangan pada lampu', value: formatFixed(now.voltage, 2), unit: 'V' },
        { label: `${minus.name} yang larut tiap jam`, value: formatFixed(plated(v.minus as MetalKey, now.current, 3600), 2), unit: 'g' },
        { label: `${plus.name} yang mengendap tiap jam`, value: formatFixed(plated(v.plus as MetalKey, now.current, 3600), 2), unit: 'g' },
      ],
      note: `Potensial baku pada 25 °C dan larutan 1 mol/L. Hambatan dalam contoh ${formatNumber(INTERNAL, 1)} Ω. Magnesium dan besi sungguhan memberi tegangan lebih rendah karena permukaannya berkarat atau bereaksi langsung dengan air.`,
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
