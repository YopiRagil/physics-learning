// Lanjut level: boiling point against pressure, with bubbles rising in a pot.
import { boilingPoint } from '../../../core/physics/states';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const X = (p: number): number => 200 + ((p - 30) / 170) * 180;
const Y = (t: number): number => 230 - ((t - 60) / 70) * 190;

export function createScene(host: HTMLElement): Scene<{ pressure: number }> {
  const kit = createKit(host, 'Panci air mendidih dan grafik titik didih terhadap tekanan');
  let pressure = 100;
  let time = 0;

  const draw = (): Readout => {
    const boil = boilingPoint(pressure);
    let d = '';
    for (let p = 30; p <= 200; p += 5) d += `${p === 30 ? 'M' : 'L'} ${X(p).toFixed(1)} ${Y(boilingPoint(p)).toFixed(1)} `;
    kit.clear();
    kit.rect(30, 110, 110, 120, 'rgba(56,189,248,0.35)', '#cbd5e1');
    for (let i = 0; i < 10; i++) {
      const f = (time * (0.4 + (i % 3) * 0.15) + i * 0.137) % 1;
      kit.circle(42 + ((i * 37) % 88), 222 - f * 105, 3 + f * 4, 'none', '#e0f2fe');
    }
    kit.rect(20, 236, 130, 8, '#f97316');
    kit.text(85, 100, `${formatFixed(boil, 1)} °C`, 'k-strong', 'middle');
    kit.line(200, 230, 380, 230, 'var(--c-stage-muted)', 1);
    kit.line(200, 40, 200, 230, 'var(--c-stage-muted)', 1);
    for (const t of [60, 100, 120]) kit.text(195, Y(t) + 4, `${t}`, 'k-muted', 'end');
    for (const p of [30, 101, 200]) kit.text(X(p), 245, `${p}`, 'k-muted', 'middle');
    kit.text(290, 262, 'Tekanan (kPa)', 'k-muted', 'middle');
    kit.text(200, 28, 'Titik didih (°C)', 'k-muted', 'middle');
    kit.path(d, '#f87171', 2.5);
    kit.circle(X(pressure), Y(boil), 6, '#facc15');
    kit.text(200, 288, 'Tekanan lebih rendah, air mendidih pada suhu lebih rendah.', 'k-text', 'middle');
    return {
      formulaHtml: `ln(p/p₀) = −(L M / R)(1/T − 1/T₀), maka titik didih = <b>${formatFixed(boil, 1)} °C</b>`,
      items: [
        { label: 'Tekanan (p)', value: pressure, unit: 'kPa' },
        { label: 'Titik didih', value: formatFixed(boil, 1), unit: '°C' },
      ],
      note: 'p₀ = 101,325 kPa pada 100 °C. Kalor uap dianggap tetap, jadi nilai jauh dari 100 °C adalah perkiraan.',
    };
  };

  return {
    update(values) {
      pressure = values.pressure;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
