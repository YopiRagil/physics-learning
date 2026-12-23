// Menengah level: the same wind pattern in air. A tornado drops the pressure in its middle and pushes on everything around it.
import { AIR_DENSITY, dropPerDensity, efClass, swirl } from '../../../core/physics/vortex';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  top: number; // km/h
  core: number; // m
  distance: number; // m
}

const GRAPH = { x: 272, y: 66, width: 112, height: 130 };
const HEIGHT = 142; // px

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 206, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Corong tornado yang berputar di dekat rumah, dan grafik laju angin terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { top: 250, core: 50, distance: 150 };
  let time = 0;

  const draw = (): Readout => {
    const top = v.top / 3.6;
    const wind = swirl(v.distance, v.core, top);
    const deepest = AIR_DENSITY * dropPerDensity(0, v.core, top);
    const push = 0.5 * AIR_DENSITY * wind ** 2;
    const span = Math.max(v.distance * 1.15, v.core * 2.6); // m shown from the middle to the edge
    const px = 80 / span;
    const spin = time * (1.2 + v.top / 130);

    kit.clear();
    for (let i = -3; i <= 3; i += 1) {
      view.line([[i * 26, 0, -78], [i * 26, 0, 78]], '#334155', 1, { bias: -300 });
      view.line([[-78, 0, i * 26], [78, 0, i * 26]], '#334155', 1, { bias: -300 });
    }
    // funnel: narrow at the ground, wide in the cloud
    const foot = Math.max(3.5, v.core * px * 0.8);
    const radius = (y: number) => foot + (Math.min(74, foot * 1.6 + 30) - foot) * (y / HEIGHT) ** 2.2;
    const lean = (y: number) => 7 * Math.sin(y / 45 + time * 0.8) * (y / HEIGHT);
    const wall = (level: number, a: number): Vec3 => {
      const y = (level / 12) * HEIGHT;
      return [lean(y) + radius(y) * Math.cos(a), y, radius(y) * Math.sin(a)];
    };
    for (let level = 0; level < 12; level += 1) {
      for (let k = 0; k < 18; k += 1) {
        const [a0, a1] = [(2 * Math.PI * k) / 18, (2 * Math.PI * (k + 1)) / 18];
        // stripes wind around the funnel and turn with it
        const shadeOf = 110 + 50 * Math.sin(2 * (a0 + spin) + level * 0.7);
        view.face([wall(level, a0), wall(level, a1), wall(level + 1, a1), wall(level + 1, a0)], `rgb(${shadeOf.toFixed(0)},${(shadeOf + 8).toFixed(0)},${(shadeOf + 20).toFixed(0)})`, { opacity: 0.5 });
      }
    }
    for (let i = 0; i < 16; i += 1) {
      const r = foot * (1.1 + 0.09 * i);
      const a = -spin * (foot / r) ** 2 * 1.4 + i * 2.4;
      view.ball([r * Math.cos(a), 4 + ((i * 11) % 34), r * Math.sin(a)], 2.2, '#a16207', { bias: 3 });
    }
    const house: Vec3 = [v.distance * px, 6, 0];
    view.box(house, [13, 12, 13], '#fb923c', { bias: 8 });
    view.prism([[house[0] - 9, 12], [house[0] + 9, 12], [house[0], 21]], 0, 15, '#b91c1c', { bias: 9 });
    const long = 12 + 40 * (wind / top);
    view.arrow([house[0], 10, -12], [house[0], 10, -12 - long], COLORS.wind, 4.5, { bias: 40 });
    view.paint(kit.layer);

    const yMax = niceMax(v.top);
    const { X, Y } = axes(kit, GRAPH, niceMax(span), yMax, 'jarak dari tengah (m)', 'laju angin (km/jam)');
    const far = niceMax(span);
    kit.path(`M ${[0, ...Array.from({ length: 80 }, (_, i) => v.core + ((far - v.core) * i) / 79)].map((r) => `${X(r).toFixed(1)} ${Y(swirl(r, v.core, v.top)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    kit.circle(X(v.distance), Y(wind * 3.6), 4.5, '#fb923c', '#0f172a');

    const level = efClass(v.top);
    kit.text(12, 18, level === null ? 'Di bawah skala EF' : `Tornado EF${level}`, 'k-strong', 'start', level !== null && level >= 3 ? COLORS.bad : COLORS.warn);
    kit.text(388, 18, `di rumah ${formatFixed(wind * 3.6, 0)} km/jam`, 'k-strong', 'end', '#fb923c');
    kit.text(12, 34, `tekanan di tengah turun ${formatFixed(deepest / 100, 0)} hPa`, 'k-text');
    const inside = v.distance <= v.core;
    kit.text(200, 272, inside ? 'Rumah berada di dalam inti tornado' : `Tiap m² dinding didorong ${formatNumber(push, 0)} N`, 'k-strong', 'middle', inside ? COLORS.bad : wind * 3.6 > 105 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: angin di rumah. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δp = ρ v² = ${formatNumber(AIR_DENSITY, 2)} × ${formatFixed(top, 1)}² = <b>${formatFixed(deepest / 100, 0)} hPa</b>`,
      items: [
        { label: 'Angin di rumah', value: formatFixed(wind * 3.6, 0), unit: 'km/jam' },
        { label: 'Tekanan dorong angin di rumah', value: formatNumber(push, 0), unit: 'N/m²' },
        { label: 'Tekanan turun di rumah', value: formatFixed((AIR_DENSITY * dropPerDensity(v.distance, v.core, top)) / 100, 1), unit: 'hPa' },
        { label: 'Setara naik gunung setinggi', value: formatNumber(deepest / (AIR_DENSITY * 9.81), 0), unit: 'm' },
      ],
      note: 'Model pusaran Rankine yang diam di tempat, dengan kerapatan udara tetap. Tornado sungguhan juga bergerak maju, punya aliran naik yang kuat, dan bisa memuat beberapa pusaran kecil. Kelas EF sebenarnya ditentukan dari kerusakan.',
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
