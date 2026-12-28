// Menengah level: a thin layer between a warm and a cool plate. A small stir dies out below Ra = 1708 and grows into rolls above.
import { CRITICAL, criticalDifference, FLUIDS, type FluidId, heatFlux, nusselt, rayleigh, UNSTEADY } from '../../../core/physics/convection-cells';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { at, clamp, COLORS, curve, frame, hash, onLoop, paintLayer, plates, runner, type Slab, span, stage } from './view';

interface Values { topic: 'heat' | 'onset'; fluid: FluidId; depth: number; difference: number }

const CELLS = 4;
const SLAB: Slab = { x: 0, y: 44, width: 196, height: 49, depth: 86 };
const FIRST = 0.3; // size of the stir at the start

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 206, scale: 1, yaw: 0.35, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Lapisan tipis fluida di antara pelat hangat dan pelat sejuk dengan gulungan konveksi, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.6, pitch: [0.12, 0.6] });

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const fluid = FLUIDS[v.fluid];
    const depth = v.depth / 1000;
    const ra = rayleigh(fluid, v.difference, depth);
    const ratio = ra / CRITICAL;
    const rolls = ratio > 1;
    const wild = ra > UNSTEADY;
    // strength of the flow in the picture: decays or grows from the same stir, then levels off
    const full = rolls ? 0.45 + 0.55 * Math.sqrt(1 - 1 / ratio) : 0;
    const strength = rolls ? full / (1 + (full / FIRST - 1) * Math.exp(-t * 1.1)) : FIRST * Math.exp(-t * 0.9);
    let turns = 0; // drawn turns: sum of the strength over time
    for (let i = 0; i < 60; i += 1) {
      const u = ((i + 0.5) / 60) * t;
      turns += ((rolls ? full / (1 + (full / FIRST - 1) * Math.exp(-u * 1.1)) : FIRST * Math.exp(-u * 0.9)) * t) / 60;
    }
    turns *= 0.22;
    // unsteady flow: the plumes sway (illustration only)
    const sway = (u: number) => (wild ? 0.22 * Math.sin(3.1 * t + 5 * u) * strength + 0.12 * Math.sin(5.3 * t + 11 * u) * strength : 0);
    const field = (u: number, w: number) => clamp(1 - w + 0.8 * strength * Math.cos(Math.PI * (CELLS * u + sway(u) * Math.sin(Math.PI * w))) * Math.sin(Math.PI * w));

    plates(view, SLAB, '#c2410c', '#0369a1');
    paintLayer(view, camera, SLAB, field, 32, 8);
    const front = SLAB.depth / 2 + 1;
    for (let cell = 0; cell < CELLS; cell += 1) {
      for (let i = 0; i < 8; i += 1) {
        const [x, w] = onLoop(i % 4, hash(i * 7 + cell) + turns);
        const across = cell % 2 === 0 ? x : 1 - x; // neighbours turn the other way
        view.ball(at(SLAB, clamp((cell + across + sway(cell / CELLS) * 0.4) / CELLS, 0.01, 0.99), w, front), 2.2, '#f8fafc', { bias: 60 });
      }
    }
    view.label([SLAB.width / 2, SLAB.y + SLAB.height, 0], 'k-text', 'sejuk', { dy: -14, fill: COLORS.cold });
    view.label([SLAB.width / 2, SLAB.y, 0], 'k-text', 'hangat', { dy: 26, fill: COLORS.hot });
    if (rolls) {
      const [a, b] = [at(SLAB, 1 / CELLS, 0, front), at(SLAB, 2 / CELLS, 0, front)];
      const y = SLAB.y - 20;
      view.line([[a[0], y, front], [b[0], y, front]], COLORS.mark, 1.8, { bias: 300 });
      for (const p of [a, b]) view.line([[p[0], y - 4, front], [p[0], y + 4, front]], COLORS.mark, 1.8, { bias: 300 });
      view.label([(a[0] + b[0]) / 2, y, front], 'k-text', `satu gulungan ≈ ${v.depth} mm`, { dy: 15, fill: COLORS.mark });
    }
    view.paint(kit.layer);

    const nu = nusselt(ra);
    const need = criticalDifference(fluid, depth);
    if (v.topic === 'heat') {
      const { X, Y } = frame(kit, [0, 7], [0, 10], [[1, '10'], [3, '10³'], [5, '10⁵'], [7, '10⁷']], [[1, '1'], [5, '5'], [10, '10']], 'bilangan Rayleigh', 'kalor / konduksi (Nu)');
      kit.line(X(Math.log10(CRITICAL)), Y(0), X(Math.log10(CRITICAL)), Y(10), COLORS.mark, 1.2, '4 3');
      kit.path(curve(span(0, 7, 90).filter((p) => nusselt(10 ** p) <= 10).map((p) => [X(p), Y(nusselt(10 ** p))])), COLORS.good, 2.2);
      kit.circle(X(clamp(Math.log10(ra), 0, 7)), Y(nu), 4, '#ffffff', '#0f172a');
      kit.text(332, 240, 'kuning: Ra = 1.708', 'k-muted', 'middle', COLORS.mark);
    } else {
      const { X, Y } = frame(kit, [0, 20], [0, 20], [[10, '10'], [20, '20']], [[10, '10'], [20, '20']], 'tebal (mm)', 'beda suhu (°C)');
      const first = Math.cbrt(criticalDifference(fluid, 0.001) / 20); // mm where the curve enters the graph
      kit.path(curve(span(first, 20, 60).map((d) => [X(d), Y(criticalDifference(fluid, d / 1000))])), COLORS.mark, 2.2);
      kit.circle(X(v.depth), Y(v.difference), 4.5, rolls ? COLORS.good : COLORS.calm, '#0f172a');
      kit.text(332, 240, 'kuning: beda suhu ambang', 'k-muted', 'middle', COLORS.mark);
      kit.text(332, 254, 'di atasnya: bergulung', 'k-muted', 'middle', COLORS.good);
    }
    const big = formatNumber(ra, ra < 100 ? 1 : 0);
    const needText = need >= 0.095 ? formatNumber(need, need < 10 ? 2 : 1) : formatNumber(need, 3);
    kit.text(12, 18, `Ra = ${big}`, 'k-strong');
    kit.text(388, 18, v.topic === 'heat' ? `kalor ${formatNumber(nu, 1)} kali` : `ambang ${needText} °C`, 'k-strong', 'end', v.topic === 'heat' ? COLORS.good : COLORS.mark);
    kit.text(12, 34, `${fluid.name.toLowerCase()}, tebal ${v.depth} mm, beda suhu ${v.difference} °C`, 'k-text');
    kit.text(200, 272, wild ? 'Jauh di atas ambang: alirannya mulai tidak teratur' : rolls ? 'Di atas 1.708: gangguan kecil tumbuh menjadi gulungan' : 'Di bawah 1.708: gangguan padam, kalor hanya merambat', 'k-strong', 'middle', wild ? COLORS.warn : rolls ? COLORS.good : COLORS.calm);
    kit.text(200, 288, 'Lapisan diperbesar. Laju putaran hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: v.topic === 'heat' ? `Ra = g α ΔT d³ / (ν κ) = <b>${big}</b>` : `ΔT<sub>ambang</sub> = 1.708 ν κ / (g α d³) = <b>${needText} °C</b>`,
      items: [
        { label: 'Dibanding ambang (Ra / 1.708)', value: formatNumber(ratio, ratio < 0.1 ? 4 : 2), unit: 'kali' },
        { label: 'Kalor dibanding konduksi saja (Nu, perkiraan)', value: formatNumber(nu, 1), unit: 'kali' },
        { label: 'Kalor lewat tiap meter persegi (perkiraan)', value: formatNumber(heatFlux(fluid, v.difference, depth), 0), unit: 'W/m²' },
      ],
      note: 'Sifat fluida pada 25 °C; minyaknya contoh minyak silikon. Rumus Nu disusun untuk lapisan udara, jadi untuk air dan minyak hanya perkiraan kasar.',
    };
  };

  const run = runner<Values>({ topic: 'heat', fluid: 'water', depth: 5, difference: 2 }, () => 6, draw, orbit.reset, kit.destroy);
  return run.scene;
}
