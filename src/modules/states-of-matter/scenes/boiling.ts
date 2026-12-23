// Lanjut level: boiling point against pressure, with bubbles rising in a pot.
import { boilingPoint } from '../../../core/physics/states';
import { formatFixed } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { spot, vessel } from './view';

const X = (p: number): number => 200 + ((p - 30) / 170) * 180;
const Y = (t: number): number => 230 - ((t - 60) / 70) * 190;
const POT = { radius: 52, height: 126, water: 108 };

export function createScene(host: HTMLElement): Scene<{ pressure: number }> {
  const camera: Camera = { cx: 85, cy: 236, scale: 1, yaw: 0, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Panci air mendidih dan grafik titik didih terhadap tekanan', camera);
  let pressure = 100;
  let time = 0;

  const draw = (): Readout => {
    const boil = boilingPoint(pressure);
    let d = '';
    for (let p = 30; p <= 200; p += 5) d += `${p === 30 ? 'M' : 'L'} ${X(p).toFixed(1)} ${Y(boilingPoint(p)).toFixed(1)} `;
    kit.clear();
    const base: Vec3 = [0, 0, 0];
    vessel(view, camera, base, POT.radius, POT.height);
    view.cylinder(base, POT.radius - 1, POT.water, '#38bdf8', { opacity: 0.45, bias: -400 });
    for (let i = 0; i < 12; i++) {
      const f = (time * (0.4 + (i % 3) * 0.15) + i * 0.137) % 1;
      const { x, z } = spot(i, POT.radius - 12);
      view.ball([x, 5 + f * (POT.water - 12), z], 3 + f * 4, '#e0f2fe', { opacity: 0.6 });
    }
    view.label([0, POT.height, 0], 'k-strong', `${formatFixed(boil, 1)} °C`, { dy: -22 });
    view.paint(kit.layer);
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

  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.1, 0.6] });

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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
