// Menengah level: the square of the period grows like the cube of the distance, for every planet.
import { CIRCULAR, periodOf, PLANETS } from '../../../core/physics/kepler';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  planet: string;
  mass: number; // Suns
}

const TURN = 8; // s

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.2, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Delapan planet mengelilingi Matahari, dan grafik periode terhadap jarak pada skala logaritma', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { planet: 'mars', mass: 1 };
  let time = 0;

  const draw = (): Readout => {
    const chosen = PLANETS[v.planet];
    const period = periodOf(chosen.a, v.mass);
    const years = (time / TURN) * period; // the chosen planet needs TURN seconds for one turn
    const speed = CIRCULAR * Math.sqrt(v.mass / chosen.a);

    kit.clear();
    const px = 96 / Math.sqrt(PLANETS.neptune.a);
    view.ball([0, 0, 0], 5 + 1.5 * Math.cbrt(v.mass), v.mass > 1.6 ? '#e0f2fe' : v.mass < 0.6 ? '#fb923c' : COLORS.sun, { bias: 10 });
    Object.entries(PLANETS).forEach(([id, planet], i) => {
      const r = px * Math.sqrt(planet.a);
      const own = id === v.planet;
      view.line(Array.from({ length: 73 }, (_, k): Vec3 => [r * Math.cos((k * Math.PI) / 36), 0, r * Math.sin((k * Math.PI) / 36)]), own ? planet.color : COLORS.muted, own ? 2 : 0.9, { bias: -100 });
      // planets that would flicker around are left as a ring
      if (periodOf(planet.a, v.mass) * TURN < period * 0.8) return;
      const angle = i * 2.1 + (2 * Math.PI * years) / periodOf(planet.a, v.mass);
      const place: Vec3 = [r * Math.cos(angle), 0, -r * Math.sin(angle)];
      view.ball(place, own ? 5.5 : 3.4, planet.color, { bias: own ? 30 : 20 });
      if (own) view.label(place, 'k-strong', planet.name, { dy: -11, fill: planet.color });
    });
    view.paint(kit.layer);

    // both axes in powers of ten
    const X = (a: number) => 280 + ((Math.log10(a) + 0.6) / 2.2) * 104;
    const Y = (t: number) => 196 - ((Math.log10(t) + 1) / 3.6) * 130;
    kit.path('M 280 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    kit.text(258, 54, 'periode (tahun)', 'k-muted');
    for (const t of [0.1, 1, 10, 100]) kit.text(275, Y(t) + 3.5, formatNumber(t, 1), 'k-muted', 'end');
    for (const a of [1, 10]) kit.text(X(a), 210, String(a), 'k-muted', 'middle');
    kit.text(332, 224, 'jarak rata-rata (au)', 'k-muted', 'middle');
    const line = (mass: number) => [X(0.3), Y(periodOf(0.3, mass)), X(35), Y(periodOf(35, mass))] as const;
    if (v.mass !== 1) kit.line(...line(1), COLORS.muted, 1, '3 3');
    kit.line(...line(v.mass), COLORS.sun, 1.8);
    for (const planet of Object.values(PLANETS)) kit.circle(X(planet.a), Y(periodOf(planet.a, v.mass)), 2.6, planet.color);
    kit.circle(X(chosen.a), Y(period), 4.5, '#ffffff', '#0f172a');

    const show = (value: number) => formatNumber(value, value < 10 ? 3 : value < 1000 ? 1 : 0);
    kit.text(12, 18, `Periode ${show(period)} tahun`, 'k-strong', 'start', COLORS.sun);
    kit.text(388, 18, `${chosen.name}, ${formatNumber(chosen.a, 2)} au`, 'k-strong', 'end');
    kit.text(12, 34, `laju ${formatFixed(speed, 1)} km/s`, 'k-text');
    kit.text(200, 256, `T² = ${show(period * period)}, a³ = ${show(chosen.a ** 3)}`, 'k-text', 'middle');
    kit.text(200, 272, v.mass === 1 ? 'Untuk semua planet, T² sama dengan a³' : v.mass > 1 ? 'Bintang lebih berat: semua planet berputar lebih cepat' : 'Bintang lebih ringan: semua planet berputar lebih lambat', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Jarak digambar tidak sesuai skala supaya semua orbit terlihat.', 'k-muted', 'middle');
    return {
      formulaHtml: `T<sup>2</sup> = a<sup>3</sup> / M, jadi T = √(${formatNumber(chosen.a, 3)}<sup>3</sup> / ${formatNumber(v.mass, 1)}) = <b>${show(period)} tahun</b>`,
      items: [
        { label: 'Periode', value: show(period), unit: 'tahun' },
        { label: 'Dalam hari', value: formatNumber(period * 365.25, period < 1 ? 1 : 0), unit: 'hari' },
        { label: 'T² × M / a³', value: formatFixed((period * period * v.mass) / chosen.a ** 3, 2) },
      ],
      note: 'a dalam au, T dalam tahun, dan M dalam massa Matahari. Orbit digambar bundar. Planet yang jauh lebih cepat daripada planet pilihan hanya digambar sebagai lingkaran, tanpa titik.',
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
