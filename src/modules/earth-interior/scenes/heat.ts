// Lanjut level: rock gets hotter with depth, heat flows up, and water in a well can bring that heat to the surface.
import { GROUND, heatFlow, ROCKS, rockTemperature, wellPower } from '../../../core/physics/earth-interior';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  gradient: number; // K/km
  depth: number; // km
  flow: number; // kg/s
  rock: string;
}

const KM = 48; // px per km
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 96, scale: 1, yaw: 0.45, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Potongan tanah yang makin panas ke bawah dengan sumur air dingin dan sumur air panas, serta grafik suhu terhadap kedalaman', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gradient: 30, depth: 2, flow: 20, rock: 'granite' };
  let time = 0;

  const draw = (): Readout => {
    const rock = ROCKS[v.rock];
    const hot = rockTemperature(v.gradient, v.depth);
    const upward = heatFlow(rock.conductivity, v.gradient);
    const power = wellPower(v.flow, hot);

    kit.clear();
    const slices = 15;
    const high = 3 * KM;
    for (let i = slices - 1; i >= 0; i -= 1) {
      const share = Math.min(1, (rockTemperature(v.gradient, ((i + 0.5) * 3) / slices) - GROUND) / 180);
      const hex = (value: number) => Math.round(value).toString(16).padStart(2, '0');
      view.box([0, -((i + 0.5) * high) / slices, 0], [150, high / slices, 60], `#${hex(92 + 150 * share)}${hex(78 + 20 * share)}${hex(66 - 30 * share)}`, { bias: -200 + (slices - i) * 0.5 });
    }
    view.box([0, 1.5, 0], [150, 3, 60], '#3f6212', { bias: -150 });
    const bottom = -v.depth * KM;
    const [left, right, front] = [-38, 34, 31];
    view.line([[left, 3, front], [left, bottom, front]], COLORS.cold, 4, { bias: 40 });
    view.line([[left, bottom, front], [right, bottom, front]], '#fde68a', 4, { bias: 40, dash: '3 5' });
    view.line([[right, bottom, front], [right, 3, front]], COLORS.heat, 4, { bias: 40 });
    const way = [v.depth * KM, right - left, v.depth * KM];
    const total = way[0] + way[1] + way[2];
    for (let i = 0; i < 16; i += 1) {
      let s = (time * (10 + v.flow * 0.8) + (i * total) / 16) % total;
      let p: Vec3 = [right, bottom, front];
      let color = '#fed7aa';
      if (s < way[0]) [p, color] = [[left, -s, front], '#e0f2fe'];
      else if ((s -= way[0]) < way[1]) p = [left + s, bottom, front];
      else p = [right, bottom + (s - way[1]), front];
      view.ball(p, 2.4, color, { bias: 60 });
    }
    // power house and steam
    view.box([right + 8, 13, 0], [34, 20, 30], '#94a3b8', { bias: 20 });
    view.cylinder([right + 16, 23, 0], 5, 12, '#cbd5e1', { bias: 30 });
    for (let i = 0; i < 4; i += 1) {
      const part = (time * 0.4 + i / 4) % 1;
      view.ball([right + 16 + part * 8, 36 + part * 22, 0], 4 + part * 5, '#e2e8f0', { opacity: 0.7 * (1 - part), bias: 60 });
    }
    // heat flowing up
    for (const x of [-62, -10, 62]) {
      const lift = (time * 8) % 16;
      view.arrow([x, -high + 14 + lift, front], [x, -high + 32 + lift, front], COLORS.line, 3, { bias: 45 });
    }
    view.label([right, bottom, front], 'k-strong', `${formatFixed(hot, 0)} °C`, { dx: 8, dy: 4, anchor: 'start' });
    view.label([left, bottom / 2, front], 'k-text', `${formatNumber(v.depth, 1)} km`, { dx: -8, anchor: 'end' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 3, 220, 'kedalaman (km)', 'suhu (°C)');
    kit.line(X(0), Y(GROUND), X(3), Y(rockTemperature(v.gradient, 3)), COLORS.heat, 2.2);
    kit.circle(X(v.depth), Y(hot), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Panas dari sumur ${formatFixed(power / 1e6, 1)} MW`, 'k-strong', 'start', COLORS.heat);
    kit.text(388, 18, `aliran panas ${formatFixed(upward, 0)} mW/m²`, 'k-strong', 'end', COLORS.line);
    kit.text(12, 34, `air ${formatNumber(v.flow, 0)} kg tiap detik`, 'k-text');
    kit.text(200, 272, hot > 150 ? 'Cukup panas untuk memutar turbin dengan uap' : hot > 80 ? 'Cocok untuk pemanas, atau turbin suhu rendah' : 'Hangat: cocok untuk kolam atau pengering', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Panah kuning: panas merambat pelan dari bawah.', 'k-muted', 'middle');
    return {
      formulaHtml: `q = k × ΔT / Δz = ${formatNumber(rock.conductivity, 1)} × ${formatNumber(v.gradient, 0)} = <b>${formatFixed(upward, 0)} mW/m²</b>, P = m c ΔT / t = ${formatFixed(power / 1e6, 1)} MW`,
      items: [
        { label: 'Suhu batuan di dasar sumur', value: formatFixed(hot, 0), unit: '°C' },
        { label: 'Aliran panas alami', value: formatFixed(upward, 0), unit: 'mW/m²' },
        { label: 'Setara aliran alami dari luas', value: formatFixed(power / (upward / 1000) / 1e6, 0), unit: 'km²' },
      ],
      note: 'Air dianggap sampai di atas sepanas batuannya dan dihitung sampai dingin kembali ke 25 °C. Kalor jenis air dianggap tetap 4.186 J/(kg·°C). Batas pemanfaatan suhu adalah contoh.',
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
