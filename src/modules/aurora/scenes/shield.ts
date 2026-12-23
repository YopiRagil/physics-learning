// Menengah level: the magnetic field of the Earth stops the solar wind where the two pressures balance.
import { standoff, windPressure } from '../../../core/physics/aurora';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  speed: number; // km/s
  density: number; // protons per cm^3
}

const PX = 4.6; // px per Earth radius
const GEO = 6.6; // Earth radii, geostationary orbit
const FLARE = 0.58; // how fast the boundary opens toward the night side, example shape
const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 146, scale: 1, yaw: 0.25, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Angin Matahari dibelokkan oleh medan magnet Bumi, dan grafik jarak perisai terhadap kelajuan angin', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 400, density: 5 };
  let time = 0;

  const draw = (): Readout => {
    const r0 = standoff(v.speed, v.density);
    /** Distance of the boundary at an angle from the direction of the Sun. */
    const edge = (angle: number) => r0 * (2 / (1 + Math.cos(angle))) ** FLARE;
    const angles = Array.from({ length: 11 }, (_, i) => (i / 10) * 1.95);
    // the Sun is on the left (-x)
    const skin = (angle: number, turn: number, grow = 1): Vec3 => {
      const r = edge(angle) * PX * grow;
      return [-r * Math.cos(angle), r * Math.sin(angle) * Math.cos(turn), r * Math.sin(angle) * Math.sin(turn)];
    };

    kit.clear();
    for (let i = 0; i < angles.length - 1; i += 1) {
      for (let k = 0; k < 14; k += 1) {
        const [t0, t1] = [(2 * Math.PI * k) / 14, (2 * Math.PI * (k + 1)) / 14];
        view.face([skin(angles[i], t0), skin(angles[i + 1], t0), skin(angles[i + 1], t1), skin(angles[i], t1)], COLORS.field, { opacity: 0.07 });
      }
    }
    // dipole lines, drawn out on the night side
    for (const turn of [0, 0.7, -0.7]) {
      for (const night of [false, true]) {
        for (const part of [0.35, 0.6, 0.88]) {
          const reach = r0 * part;
          const foot = Math.acos(Math.sqrt(1 / reach));
          const path = Array.from({ length: 33 }, (_, i): Vec3 => {
            const lat = -foot + (2 * foot * i) / 32;
            const r = reach * Math.cos(lat) ** 2 * PX;
            const out = r * Math.cos(lat) * (night ? 1 + 0.75 * part * Math.cos(lat) ** 4 : 1);
            return [(night ? 1 : -1) * out * Math.cos(turn), r * Math.sin(lat), out * Math.sin(turn)];
          });
          view.line(path, COLORS.field, 1.2, { opacity: 0.75 });
        }
      }
    }
    view.ball([0, 0, 0], 5.5, COLORS.earth, { bias: 6 });
    // solar wind slides along the outside of the boundary
    const count = 14 + Math.round(Math.min(26, 6 * Math.sqrt(v.density)));
    for (let i = 0; i < count; i += 1) {
      const turn = i * 2.39996;
      const from = 16 + 62 * Math.sqrt(((i * 7) % count) / count);
      const x = -112 + ((time * (20 + v.speed / 10) + i * 47) % 224);
      let near = from;
      for (const angle of angles) {
        const p = skin(angle, 0, 1.12);
        if (p[0] <= x) near = Math.max(near, p[1] + from * 0.12);
      }
      if (near < 116) view.ball([x, near * Math.cos(turn), near * Math.sin(turn)], 2.6, COLORS.wind, { bias: 4 });
    }
    view.label([-r0 * PX, 0, 0], 'k-text', `${formatFixed(r0, 1)} R`, { dx: -12, dy: 4, anchor: 'end' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 800, 20, 'laju angin (km/s)', 'jarak perisai (R Bumi)');
    kit.path(`M ${Array.from({ length: 56 }, (_, i) => 250 + i * 10).map((s) => `${X(s).toFixed(1)} ${Y(Math.min(20, standoff(s, v.density))).toFixed(1)}`).join(' L ')}`, COLORS.field, 2.2);
    kit.line(GRAPH.x, Y(GEO), GRAPH.x + GRAPH.width, Y(GEO), COLORS.warn, 1, '4 4');
    kit.text(GRAPH.x + 4, Y(GEO) + 14, 'orbit satelit TV', 'k-muted', 'start', COLORS.warn);
    kit.circle(X(v.speed), Y(r0), 4.5, '#ffffff', '#0f172a');

    const pressure = windPressure(v.speed, v.density) * 1e9;
    kit.text(12, 18, `Perisai ${formatFixed(r0, 1)} jari-jari Bumi`, 'k-strong', 'start', COLORS.field);
    kit.text(388, 18, `angin ${formatNumber(v.speed, 0)} km/s`, 'k-strong', 'end', COLORS.wind);
    const status = r0 < GEO ? 'Badai kuat: satelit TV keluar dari perisai' : r0 < 8.5 ? 'Angin kencang: perisai tertekan mendekat' : 'Keadaan tenang: perisai jauh di depan Bumi';
    kit.text(200, 272, status, 'k-strong', 'middle', r0 < GEO ? COLORS.bad : r0 < 8.5 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Jingga: angin Matahari. Biru: medan magnet. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `r = R (2 B₀² / (μ₀ ρ v²))<sup>1/6</sup> = <b>${formatFixed(r0, 1)} R</b> = ${formatNumber((r0 * 6371) / 1000, 1)} ribu km`,
      items: [
        { label: 'Tekanan angin Matahari', value: formatFixed(pressure, 2), unit: 'nPa' },
        { label: 'Jarak perisai di sisi siang', value: formatFixed(r0, 1), unit: 'jari-jari Bumi' },
        { label: 'Waktu tempuh dari Matahari', value: formatFixed(1.496e8 / v.speed / 86400, 1), unit: 'hari' },
        { label: 'Orbit satelit TV (geostasioner)', value: formatNumber(GEO, 1), unit: 'jari-jari Bumi' },
      ],
      note: 'Medan Bumi dianggap magnet batang (dipol) yang dipadatkan dua kali di batasnya. Bentuk ekor dan garis medannya hanya ilustrasi. Kekuatan aurora juga bergantung pada arah medan magnet yang dibawa angin Matahari, yang tidak ada di sini.',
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
