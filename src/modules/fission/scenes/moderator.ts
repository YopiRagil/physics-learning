// Menengah level: a fast neutron loses its energy by hitting nuclei. Light nuclei slow it down in a few hits.
import { collisions, decrement, largestLoss, MODERATORS, type ModeratorKey, neutronSpeed, THERMAL_EV } from '../../../core/physics/fission';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  nucleus: ModeratorKey;
  energy: number; // MeV
}

const PLAY = 9;
const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const [HIGH, LOW] = [7, -2]; // powers of ten, eV

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 148, scale: 1, yaw: 0.4, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Neutron memantul di antara inti atom dan makin lambat, dan grafik energinya terhadap jumlah tumbukan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { nucleus: 'hydrogen', energy: 2 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const nucleus = MODERATORS[v.nucleus];
    const start = v.energy * 1e6;
    const needed = collisions(nucleus.mass, start);
    const hits = played === null ? 0 : needed * (played / PLAY);
    const now = start * Math.exp(-decrement(nucleus.mass) * Math.floor(hits + 1e-9));
    const energy = played !== null && played >= PLAY ? THERMAL_EV : Math.max(THERMAL_EV, now);

    kit.clear();
    const spot = (i: number): Vec3 => [-78 + 156 * ((i * 0.618) % 1), -58 + 116 * ((i * 0.755 + 0.2) % 1), -44 + 88 * ((i * 0.57 + 0.4) % 1)];
    const size = 5 + 3.2 * Math.cbrt(nucleus.mass);
    for (let i = 0; i < 26; i += 1) view.ball(spot(i), size, nucleus.color, { opacity: 0.8 });
    // a flight per hit; with many hits only some of the flights are drawn
    const pace = Math.min(1, 26 / needed);
    const walk = hits * pace;
    const n = Math.floor(walk);
    const f = walk - n;
    const stop = (i: number): Vec3 => {
      const p = spot((i * 7) % 26);
      return [p[0], p[1] + size * 0.8, p[2] + size * 0.8];
    };
    const between = (a: Vec3, b: Vec3): Vec3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    const here = between(stop(n), stop(n + 1));
    const trail = Array.from({ length: Math.min(n, 6) + 1 }, (_, i) => stop(n - Math.min(n, 6) + i));
    trail.push(here);
    view.line(trail, COLORS.neutron, 1.8, { opacity: 0.7, bias: 80 });
    const warm = Math.min(1, Math.max(0, (Math.log10(energy) + 2) / 8.5));
    view.ball(here, 9 + 2 * Math.sin(time * 8) * warm, warm > 0.6 ? '#ef4444' : warm > 0.3 ? '#f97316' : '#38bdf8', { opacity: 0.4, bias: 90 });
    view.ball(here, 5, COLORS.neutron, { bias: 100 });
    view.paint(kit.layer);

    // energy on a logarithmic axis
    const X = (hit: number) => GRAPH.x + (hit / needed) * GRAPH.width;
    const Y = (ev: number) => GRAPH.y + ((HIGH - Math.log10(ev)) / (HIGH - LOW)) * GRAPH.height;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 34, GRAPH.y - 12, 'energi neutron', 'k-muted');
    ([[1e6, '1 MeV'], [1e3, '1 keV'], [1, '1 eV'], [THERMAL_EV, '0,025']] as [number, string][]).forEach(([ev, name]) => kit.text(GRAPH.x - 4, Y(ev) + 3.5, name, 'k-muted', 'end'));
    kit.text(X(0), GRAPH.y + GRAPH.height + 14, '0', 'k-muted', 'middle');
    kit.text(X(needed), GRAPH.y + GRAPH.height + 14, formatFixed(needed, 0), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'jumlah tumbukan', 'k-muted', 'middle');
    kit.line(X(0), Y(start), X(needed), Y(THERMAL_EV), nucleus.color, 2.2);
    kit.circle(X(Math.min(needed, hits)), Y(start * Math.exp(-decrement(nucleus.mass) * hits)), 4.5, '#ffffff', '#0f172a');

    const show = energy >= 1e6 ? `${formatFixed(energy / 1e6, 2)} MeV` : energy >= 1e3 ? `${formatFixed(energy / 1e3, 1)} keV` : energy >= 1 ? `${formatFixed(energy, 1)} eV` : `${formatFixed(energy, 3)} eV`;
    kit.text(12, 18, `Energi ${show}`, 'k-strong', 'start', COLORS.neutron);
    kit.text(388, 18, nucleus.name, 'k-strong', 'end', nucleus.color);
    kit.text(12, 34, `tumbukan ke-${formatNumber(Math.floor(hits + 1e-9), 0)} dari ${formatFixed(needed, 0)}`, 'k-text');
    kit.text(200, 272, nucleus.mass > 100 ? 'Inti berat: neutron memantul hampir tanpa kehilangan energi' : nucleus.mass === 1 ? 'Inti seringan neutron: energinya cepat berpindah' : 'Inti ringan memperlambat neutron dengan baik', 'k-strong', 'middle', nucleus.mass > 100 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: neutron. Bola besar: inti atom.', 'k-muted', 'middle');
    return {
      formulaHtml: `n = ln(E₀ / E) / ξ = ${formatFixed(Math.log(start / THERMAL_EV), 1)} / ${formatFixed(decrement(nucleus.mass), nucleus.mass > 100 ? 4 : 3)} = <b>${formatFixed(needed, 0)} tumbukan</b>`,
      items: [
        { label: 'Energi paling banyak hilang sekali tumbuk', value: formatFixed(100 * largestLoss(nucleus.mass), 0), unit: '%' },
        { label: 'Laju awal', value: formatNumber(Math.round(neutronSpeed(start) / 1000), 0), unit: 'km/s' },
        { label: 'Laju sekarang', value: energy > 100 ? formatNumber(Math.round(neutronSpeed(energy) / 1000), 0) : formatFixed(neutronSpeed(energy) / 1000, 1), unit: 'km/s' },
        { label: 'Laju akhir (0,025 eV)', value: formatFixed(neutronSpeed(THERMAL_EV) / 1000, 1), unit: 'km/s' },
      ],
      note: 'Penurunan energi digambar menurut rata-ratanya; satu neutron sungguhan kehilangan energi secara acak. Inti dianggap diam dan bebas, dan penyerapan neutron tidak dihitung. Air biasa ikut menyerap sebagian neutron, sedangkan air berat hampir tidak.',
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
