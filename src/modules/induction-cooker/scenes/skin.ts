// Menengah level: the alternating field pushes the current into a thin skin; a thin skin means more resistance and more heat.
import { currentNeeded, METALS, panShare, skinDepth, surfaceResistance } from '../../../core/physics/induction-cooker';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  metal: string;
  frequency: number; // kHz
  thickness: number; // mm
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 204, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Potongan dasar panci di atas kumparan dengan arus pusar yang menipis ke dalam, dan grafik kuat arus terhadap kedalaman', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { metal: 'steel', frequency: 24, thickness: 3 };
  let time = 0;

  const draw = (): Readout => {
    const metal = METALS[v.metal];
    const [f, thick] = [v.frequency * 1000, v.thickness / 1000];
    const skin = skinDepth(metal, f) * 1000; // mm
    const share = panShare(metal, f, thick);
    const need = currentNeeded(metal, f, thick);
    const beat = Math.sin(time * 5);
    const good = share > 0.8;

    kit.clear();
    view.box([0, -24, 0], [170, 5, 90], COLORS.glass, { bias: -500 });
    for (const r of [16, 25, 34, 43]) view.line(Array.from({ length: 41 }, (_, i): Vec3 => [1.7 * r * Math.cos((i * Math.PI) / 20), -20, r * Math.sin((i * Math.PI) / 20)]), COLORS.copper, 4, { bias: -300 });
    view.box([0, -9, 0], [170, 4, 90], '#334155', { opacity: 0.6, bias: -200 });
    // the pan bottom, magnified: layers glow by their share of the current
    const px = 17; // per mm
    const n = 14;
    const high = v.thickness * px;
    for (let i = 0; i < n; i += 1) {
      // thinner layers near the bottom, where the current is
      const [low, top] = [(i / n) ** 2 * v.thickness, ((i + 1) / n) ** 2 * v.thickness];
      const glow = Math.exp(-(low + top) / 2 / skin);
      const mix = (from: number, to: number) => Math.round(from + (to - from) * glow).toString(16).padStart(2, '0');
      view.box([0, -4 + ((low + top) / 2) * px, 0], [160, (top - low) * px, 84], `#${mix(0x47, 0xff)}${mix(0x55, 0x9a)}${mix(0x69, 0x1f)}`, { bias: i * 4 });
    }
    let last = -9;
    for (const depth of [0.25 * skin, skin, 2 * skin]) {
      const y = depth * px;
      if (depth > v.thickness * 0.95 || y - last < 7) continue;
      last = y;
      const strength = Math.exp(-depth / skin);
      for (const x of [-55, -18, 18, 55]) view.arrow([x - 15 * strength * beat, -4 + Math.max(2, y), 44], [x + 15 * strength * beat, -4 + Math.max(2, y), 44], COLORS.current, 1 + 2.4 * strength, { bias: 200 });
    }
    for (const x of [-74, 74]) view.arrow([x, -18, 46], [x, -14 + 16 * beat, 46], COLORS.field, 2.6, { bias: 210 });
    view.label([-80, -4 + high, 42], 'k-text', `dasar panci ${formatNumber(v.thickness, 1)} mm`, { dy: -14, anchor: 'start' });
    view.label([0, -24, 45], 'k-text', 'kumparan', { dy: 22, fill: COLORS.copper });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, v.thickness, 100, 'dari bawah (mm)', 'kuat arus (%)');
    kit.path(`M ${Array.from({ length: 81 }, (_, i) => (i * v.thickness) / 80).map((d) => `${X(d).toFixed(1)} ${Y(100 * Math.exp(-d / skin)).toFixed(1)}`).join(' L ')}`, COLORS.warn, 2.2);
    if (skin < v.thickness) {
      kit.line(X(skin), Y(0), X(skin), Y(36.8), COLORS.good, 1.2, '4 3');
      kit.circle(X(skin), Y(36.8), 4, '#ffffff', '#0f172a');
    }
    kit.text(326, 240, 'hijau: kedalaman kulit', 'k-muted', 'middle');

    kit.text(12, 18, `${metal.name}: ${formatNumber(100 * share, 0)}% panas di panci`, 'k-strong', 'start', good ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `kulit ${formatNumber(skin, 2)} mm`, 'k-strong', 'end');
    kit.text(12, 34, `sisanya memanaskan kumparan`, 'k-text');
    kit.text(200, 272, need > 4 ? 'Hambatan terlalu kecil: kompor biasa menolak panci ini' : need > 1.5 ? 'Bisa panas, tetapi butuh arus kumparan lebih besar' : v.metal === 'steel' ? 'Kulit tipis dan bermagnet: panci cepat panas' : 'Dasarnya tipis: hambatannya cukup besar untuk panas', 'k-strong', 'middle', need > 4 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Arus kumparan: ${formatNumber(need, 1)} kali arus untuk baja karbon.`, 'k-muted', 'middle');
    return {
      formulaHtml: `δ = √[ρ / (π f μ<sub>0</sub> μ<sub>r</sub>)] = <b>${formatNumber(skin, 2)} mm</b>`,
      items: [
        { label: 'Hambatan permukaan', value: formatNumber(surfaceResistance(metal, f, thick) * 1000, 2), unit: 'mΩ' },
        { label: 'Hambat jenis', value: formatNumber(metal.resistivity * 1e8, 2), unit: '× 10⁻⁸ Ωm' },
        { label: 'Permeabilitas relatif', value: formatNumber(metal.permeability, 0) },
      ],
      note: 'Kumparan tembaga dianggap kehilangan panas sebanyak pelat tembaga tebal. Arus di pelat dianggap meluruh secara eksponensial. Permeabilitas baja sebenarnya berubah menurut kuat medan dan menghilang di atas suhu Curie (sekitar 770 °C untuk besi).',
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
