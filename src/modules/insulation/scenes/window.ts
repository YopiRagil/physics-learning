// Menengah level: a still layer of gas insulates, but only while it is thin enough not to stir; radiation crosses it anyway.
import { FILLINGS, glazing, SINGLE } from '../../../core/physics/insulation';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  filling: string;
  coating: string;
  gap: number; // mm
  outside: number; // C
}

const INSIDE = 24; // C
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 188, scale: 1, yaw: 0.5, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Jendela kaca ganda dengan celah di antaranya dan kalor yang masuk dari luar, serta grafik nilai U terhadap lebar celah', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { filling: 'air', coating: 'plain', gap: 12, outside: 34 };
  let time = 0;

  const draw = (): Readout => {
    const filling = FILLINGS[v.filling];
    const emissivity = v.coating === 'low' ? 0.1 : 0.84;
    const now = glazing(filling, v.gap, INSIDE, v.outside, emissivity);
    const single = SINGLE * (v.outside - INSIDE);
    const gasShare = now.gas / (now.gas + now.radiation);

    kit.clear();
    view.box([0, -8, 0], [180, 6, 90], '#1e293b', { bias: -400 });
    const half = v.gap * 0.85 + 2;
    const pane = (x: number, bias: number) => view.box([x, 48, 0], [3.4, 100, 76], COLORS.glass, { opacity: 0.42, bias });
    pane(-half, -40);
    pane(half, 40);
    if (v.coating === 'low') view.box([half - 2.6, 48, 0], [0.8, 98, 74], COLORS.coat, { opacity: 0.4, bias: 30 });
    for (const x of [-half, half]) for (const y of [-3, 99]) view.box([x, y, 0], [6, 5, 80], COLORS.steel, { bias: x > 0 ? 45 : -35 });
    // gas between the panes: at rest, or turning when the gap is wide
    if (v.filling !== 'vacuum') for (let i = 0; i < 26; i += 1) {
      const z = 60 * (((i * 0.5698) % 1) - 0.5);
      const room = Math.max(0.5, half - 5);
      const moving = now.stir > 1;
      const a = i * 2.4 + (moving ? time * 1.6 : 0);
      const [x, y] = moving ? [room * 0.8 * Math.cos(a), 48 + 40 * Math.sin(a)] : [room * 1.6 * (((i * 0.7549) % 1) - 0.5) + 0.6 * Math.sin(6 * time + i), 8 + 80 * ((i * 0.6711) % 1)];
      view.ball([x, y, z], 2, moving ? COLORS.warn : '#e2e8f0', { bias: 0 });
    }
    // heat from the hot side on the right to the cool room on the left
    const wide = 1.6 + now.flow / 14;
    const beat = (time * 0.5) % 1;
    for (const y of [28, 68]) {
      view.arrow([94 - 6 * beat, y, 14], [half + 8, y, 14], COLORS.hot, 5, { bias: 80 });
      view.arrow([-half - 8, y, 14], [-half - 16 - Math.min(34, now.flow * 0.7) - 4 * beat, y, 14], COLORS.heat, wide, { bias: 80 });
    }
    view.label([-66, 100, 0], 'k-text', `ruang ${INSIDE} °C`, { fill: COLORS.cold });
    view.label([66, 100, 0], 'k-text', `luar ${formatNumber(v.outside, 0)} °C`, { fill: COLORS.hot });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 30, 6, 'celah (mm)', 'nilai U (W/m²°C)');
    const curve = (e: number) => `M ${Array.from({ length: 57 }, (_, i) => 2 + i / 2).map((gap) => `${X(gap).toFixed(1)} ${Y(glazing(filling, gap, INSIDE, v.outside, e).u).toFixed(1)}`).join(' L ')}`;
    kit.path(curve(emissivity === 0.1 ? 0.84 : 0.1), COLORS.muted, 1.2);
    kit.path(curve(emissivity), COLORS.heat, 2.2);
    kit.line(X(0), Y(SINGLE), X(30), Y(SINGLE), COLORS.glass, 1.2, '4 3');
    kit.circle(X(v.gap), Y(now.u), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: kaca tunggal', 'k-muted', 'middle');

    kit.text(12, 18, `Kalor masuk ${formatNumber(now.flow, 0)} W/m²`, 'k-strong', 'start', COLORS.heat);
    kit.text(388, 18, `kaca tunggal ${formatNumber(single, 0)} W/m²`, 'k-strong', 'end', COLORS.glass);
    kit.text(12, 34, `U = ${formatFixed(now.u, 2)} W/m²°C`, 'k-text');
    kit.text(200, 256, `Lewat celah: gas ${formatFixed(100 * gasShare, 0)}%, radiasi ${formatFixed(100 * (1 - gasShare), 0)}%`, 'k-text', 'middle');
    kit.text(200, 272, v.filling === 'vacuum' ? (v.coating === 'low' ? 'Hampa dan lapisan pemantul: cara kerja termos' : 'Celah hampa hanya menghentikan gas, radiasi tetap lewat') : now.stir > 1 ? 'Celah terlalu lebar: gasnya berputar membawa kalor' : 'Gas di celah diam: makin lebar, makin baik', 'k-strong', 'middle', now.stir > 1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Celah digambar lebih lebar daripada aslinya.', 'k-muted', 'middle');
    return {
      formulaHtml: `q = U ΔT = ${formatFixed(now.u, 2)} × ${formatNumber(v.outside - INSIDE, 0)} = <b>${formatNumber(now.flow, 1)} W/m²</b>`,
      items: [
        { label: 'Jendela 2 m²', value: formatNumber(2 * now.flow, 0), unit: 'W' },
        { label: 'Lewat gas', value: formatFixed(now.gas, 2), unit: 'W/m²°C' },
        { label: 'Lewat radiasi', value: formatFixed(now.radiation, 2), unit: 'W/m²°C' },
        { label: 'Dibanding kaca tunggal', value: formatFixed((100 * now.u) / SINGLE, 0), unit: '%' },
      ],
      note: 'Hanya kalor karena beda suhu; sinar matahari yang langsung tembus kaca tidak dihitung. Hambatan kacanya sendiri diabaikan. Rumus gas yang berputar adalah pendekatan untuk celah tegak yang tinggi.',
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
