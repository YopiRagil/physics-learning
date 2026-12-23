// Menengah level: an alternating field drives the material around its hysteresis loop; the area inside becomes heat.
import { loop, loopEnergy, MATERIALS } from '../../../core/physics/ferromagnet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { coil, COLORS, domainBar, niceMax, stage } from './view';

interface Values {
  material: 'silicon' | 'alnico' | 'neodymium';
  peak: number; // times the coercivity
  frequency: number; // Hz
}

const STEPS = 240;
const LAP = 5; // s on screen for one cycle
const GRAPH = { x: 250, y: 62, width: 136, height: 146 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 138, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Domain magnet berbalik bolak-balik di dalam kumparan, dan grafik lingkar histeresis', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { material: 'silicon', peak: 3, frequency: 50 };
  let time = 0;

  const draw = (): Readout => {
    const material = MATERIALS[v.material];
    const peak = v.peak * material.coercivity;
    const points = loop(v.material, peak, STEPS);
    const now = points[Math.round(((time / LAP) % 1) * STEPS)];
    const energy = loopEnergy(v.material, peak);
    const heat = (energy * v.frequency) / material.density;
    const rest = Math.abs(points[0].m) * material.full;
    const unit = material.coercivity < 1000 ? { div: 1, name: 'A/m' } : { div: 1000, name: 'kA/m' };

    kit.clear();
    coil(view, now.h / peak);
    domainBar(view, now.m, '#94a3b8');
    const push = 30 * (now.h / peak);
    if (Math.abs(push) > 4) view.arrow([-push, 56, 0], [push, 56, 0], COLORS.coil, 5, { bias: 200 });
    view.label([0, 56, 0], 'k-text', 'medan kumparan', { dy: -10, fill: COLORS.coil });
    view.paint(kit.layer);

    const span = niceMax((4 * material.coercivity) / unit.div);
    const mid = { x: GRAPH.x + GRAPH.width / 2, y: GRAPH.y + GRAPH.height / 2 };
    const X = (h: number) => mid.x + (h / unit.div / span) * (GRAPH.width / 2);
    const Y = (m: number) => mid.y - ((m * material.full) / 2.2) * (GRAPH.height / 2);
    kit.line(GRAPH.x, mid.y, GRAPH.x + GRAPH.width, mid.y, 'var(--c-stage-muted)', 1);
    kit.line(mid.x, GRAPH.y, mid.x, GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 1);
    kit.text(mid.x, GRAPH.y - 8, 'kemagnetan J (T)', 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width, GRAPH.y + GRAPH.height + 14, `medan, tepi ${formatNumber(span, 0)} ${unit.name}`, 'k-muted', 'end');
    kit.path(`M ${points.map((p) => `${X(p.h).toFixed(1)} ${Y(p.m).toFixed(1)}`).join(' L ')} Z`, COLORS.curve, 2.2, 'rgba(250,204,21,0.16)');
    kit.circle(X(now.h), Y(now.m), 4.5, '#ffffff', '#0f172a');

    const rise = heat >= 1000 ? `${formatNumber(heat / 1000, 1)} kW/kg` : `${formatNumber(heat, heat < 10 ? 2 : 0)} W/kg`;
    kit.text(12, 18, `${material.name}: ${rise}`, 'k-strong', 'start', COLORS.curve);
    kit.text(388, 18, `${formatNumber(v.frequency, 0)} Hz`, 'k-strong', 'end', COLORS.coil);
    kit.text(12, 34, 'menjadi panas', 'k-text');
    const soft = v.material === 'silicon';
    kit.text(200, 272, soft ? 'Lingkar kurus: cocok untuk inti transformator' : 'Lingkar gemuk: cocok untuk magnet tetap', 'k-strong', 'middle', soft ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Luas kuning: energi yang hilang tiap putaran. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = luas lingkar × f / ρ = ${formatNumber(energy, energy < 1000 ? 1 : 0)} × ${formatNumber(v.frequency, 0)} / ${formatNumber(material.density, 0)} = <b>${rise}</b>`,
      items: [
        { label: 'Koersivitas', value: formatNumber(material.coercivity / unit.div, 0), unit: unit.name },
        { label: 'Medan terbesar', value: formatNumber(peak / unit.div, 0), unit: unit.name },
        { label: 'Kemagnetan saat medan nol', value: formatFixed(rest, 2), unit: 'T' },
        { label: 'Energi hilang tiap putaran', value: formatNumber(energy, energy < 1000 ? 1 : 0), unit: 'J/m³' },
      ],
      note: 'Koersivitas di dalam rentang tabel sumber; kemagnetan jenuh dan bentuk lingkar adalah contoh. Grafik memakai kemagnetan J, bukan medan total B. Arus pusar, yang juga memanaskan inti, tidak dihitung. Magnet tetap tidak dipakai dengan arus bolak-balik; angkanya hanya untuk perbandingan.',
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
