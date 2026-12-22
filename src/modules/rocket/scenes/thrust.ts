// Dasar level: thrust against weight.
import { GRAVITY, thrust } from '../../../core/physics/rocket';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawRocket } from './draw';

export function createScene(host: HTMLElement): Scene<{ flow: number; exhaust: number; mass: number }> {
  const kit = createKit(host, 'Roket dengan panah gaya dorong ke atas dan gaya berat ke bawah');
  let v = { flow: 100, exhaust: 3000, mass: 20 };
  let time = 0;

  const draw = (): Readout => {
    const force = thrust(v.flow, v.exhaust);
    const weight = v.mass * 1000 * GRAVITY;
    const net = force - weight;
    const acceleration = Math.max(0, net) / (v.mass * 1000);
    const scale = 90 / Math.max(force, weight);
    kit.clear();
    for (let i = 0; i < 10; i++) {
      const y = 30 + i * 24 + (net > 0 ? (time * 20 * Math.min(4, acceleration)) % 24 : 0);
      kit.line(40 + (i % 3) * 20, y, 52 + (i % 3) * 20, y, '#475569', 2);
    }
    drawRocket(kit, 200, 140, 18 + force / 40000, time);
    kit.line(245, 130, 245, 130 - force * scale, '#4ade80', 5);
    kit.text(255, 130 - force * scale + 10, `dorong ${formatNumber(force / 1000, 0)} kN`, 'k-text');
    kit.line(245, 150, 245, 150 + weight * scale, '#f87171', 5);
    kit.text(255, 150 + weight * scale, `berat ${formatNumber(weight / 1000, 0)} kN`, 'k-text');
    kit.text(200, 290, net > 0 ? `Terangkat, percepatan ${formatFixed(acceleration, 2)} m/s²` : 'Dorongan belum melebihi berat: roket diam', 'k-strong', 'middle');
    return {
      formulaHtml: `F = ṁ × v<sub>e</sub> = ${v.flow} × ${v.exhaust} = <b>${formatNumber(force / 1000, 0)} kN</b><br>a = (F − m g) / m`,
      items: [
        { label: 'Gaya dorong (F)', value: formatNumber(force / 1000, 0), unit: 'kN' },
        { label: 'Berat (m g)', value: formatNumber(weight / 1000, 1), unit: 'kN' },
        { label: 'Percepatan saat lepas landas', value: formatFixed(acceleration, 2), unit: 'm/s²' },
      ],
      note: 'Gas disemburkan ke bawah, roket didorong ke atas (hukum III Newton).',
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
      draw();
    },
    destroy: kit.destroy,
  };
}
