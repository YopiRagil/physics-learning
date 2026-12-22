// Menengah level: electric power from a solar panel, a wind turbine or a water turbine, computed from its sliders.
import { hydroPower, solarPower, windPower } from '../../../core/physics/energy-sources';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

/** Assumed example average use of one house, W. */
const HOUSE_POWER = 450;

export interface PowerValues {
  source: string;
  area: number;
  irradiance: number;
  speed: number;
  radius: number;
  flow: number;
  head: number;
}

export function createScene(host: HTMLElement): Scene<PowerValues> {
  const kit = createKit(host, 'Daya listrik yang dihasilkan sumber terpilih dan perkiraan jumlah rumah yang bisa dipasok');
  let readout: Readout;
  return {
    update(v: PowerValues) {
      let power: number;
      let formula: string;
      let title: string;
      if (v.source === 'solar') {
        power = solarPower(v.irradiance, v.area);
        title = `Panel surya ${v.area} m², cahaya ${v.irradiance} W/m²`;
        formula = `P = η × G × A = 0,2 × ${v.irradiance} × ${v.area}`;
      } else if (v.source === 'wind') {
        power = windPower(v.speed, v.radius);
        title = `Turbin angin, jari-jari ${v.radius} m, angin ${formatNumber(v.speed, 1)} m/s`;
        formula = `P = ½ρπr²v³ × Cp = ½ × 1,225 × π × ${v.radius}² × ${formatNumber(v.speed, 1)}³ × 0,4`;
      } else {
        power = hydroPower(v.flow, v.head);
        title = `Turbin air, debit ${v.flow} m³/s, tinggi ${v.head} m`;
        formula = `P = η ρ g Q h = 0,9 × 1000 × 9,81 × ${v.flow} × ${v.head}`;
      }
      const kw = power / 1000;
      const houses = Math.floor(power / HOUSE_POWER);
      const shown = kw >= 1000 ? `${formatNumber(kw / 1000, 2)} MW` : `${formatNumber(kw, 1)} kW`;

      kit.clear();
      kit.text(8, 18, title, 'k-strong');
      if (v.source === 'solar') {
        kit.circle(70, 70, 24, '#facc15');
        kit.rect(150, 130, 190, 70, '#1d4ed8', '#93c5fd');
        for (let i = 1; i < 5; i++) kit.line(150 + i * 38, 130, 150 + i * 38, 200, '#93c5fd', 1);
        kit.line(92, 88, 160, 126, '#facc15', 3, '6 4');
      } else if (v.source === 'wind') {
        const blade = 20 + v.radius;
        kit.line(200, 120, 200, 235, '#cbd5e1', 6);
        for (const angle of [-90, 30, 150]) {
          const a = (angle * Math.PI) / 180;
          kit.line(200, 120, 200 + blade * Math.cos(a), 120 + blade * Math.sin(a), '#e2e8f0', 5);
        }
        for (const y of [90, 130, 170]) kit.line(20, y, 20 + v.speed * 6, y, '#38bdf8', 2);
      } else {
        const top = 220 - v.head;
        kit.rect(20, top, 110, 30, '#38bdf8');
        kit.line(130, top + 20, 260, 220, '#38bdf8', 2 + v.flow / 6);
        kit.circle(275, 222, 22, '#334155', '#cbd5e1');
        kit.line(40, top + 32, 40, 222, '#94a3b8', 1, '3 3');
        kit.text(46, 215, `h = ${v.head} m`, 'k-muted');
      }
      kit.text(200, 262, `Daya: ${shown}`, 'k-strong', 'middle');
      kit.text(200, 282, `Setara sekitar ${formatNumber(houses, 0)} rumah (contoh: 450 W per rumah)`, 'k-muted', 'middle');
      readout = {
        formulaHtml: `${formula} = <b>${shown}</b>`,
        items: [
          { label: 'Daya keluaran (P)', value: formatFixed(kw, 1), unit: 'kW' },
          { label: 'Perkiraan jumlah rumah', value: formatNumber(houses, 0) },
        ],
        note:
          'Daya pada kondisi ini, bukan rata-rata setahun. Turbin angin asli punya kecepatan mulai dan batas daya maksimum. Slider sumber lain diabaikan.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
