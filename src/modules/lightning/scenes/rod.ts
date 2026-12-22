// Lanjut level: the lightning rod leads the charge to ground; energy and average current of the stroke.
import { averageCurrent, strokeEnergy } from '../../../core/physics/lightning';
import { formatNumber, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawBolt, drawCloud } from './draw';

export function createScene(host: HTMLElement): Scene<{ charge: number; voltage: number; duration: number }> {
  const kit = createKit(host, 'Petir menyambar penangkal di atap gedung dan muatan mengalir lewat kabel ke tanah');
  let v = { charge: 15, voltage: 100, duration: 200 };
  let time = 0;

  const draw = (): Readout => {
    const energy = strokeEnergy(v.charge, v.voltage * 1e6);
    const current = averageCurrent(v.charge, v.duration / 1e6);
    kit.clear();
    drawCloud(kit, 200, 50);
    drawBolt(kit, 200, 90, 140);
    kit.line(200, 140, 200, 165, '#e2e8f0', 4);
    kit.rect(150, 165, 100, 90, '#334155', '#94a3b8');
    kit.path('M 200 140 L 200 165 L 262 165 L 262 270', '#fb923c', 2.5);
    kit.rect(0, 255, 400, 18, '#3f6212', 'none', 0);
    const path: [number, number][] = [[200, 140], [200, 165], [262, 165], [262, 270]];
    for (let i = 0; i < 4; i++) {
      let d = ((time * 90 + i * 43) % 192);
      for (let k = 0; k < 3; k++) {
        const [x1, y1] = path[k];
        const [x2, y2] = path[k + 1];
        const length = Math.hypot(x2 - x1, y2 - y1);
        if (d <= length) {
          kit.circle(x1 + ((x2 - x1) * d) / length, y1 + ((y2 - y1) * d) / length, 4, '#fde047');
          break;
        }
        d -= length;
      }
    }
    kit.text(300, 200, 'kabel ke tanah', 'k-muted', 'middle');
    kit.text(200, 292, `energi ≈ ${formatSci(energy, 1)} J, arus rata-rata ${formatNumber(current / 1000, 0)} kA`, 'k-strong', 'middle');
    return {
      formulaHtml: `E ≈ ½ Q V = <b>${formatSci(energy, 1)} J</b><br>I = Q / Δt = <b>${formatNumber(current / 1000, 0)} kA</b>`,
      items: [
        { label: 'Perkiraan energi', value: formatSci(energy, 1), unit: 'J' },
        { label: 'Setara', value: formatNumber(energy / 3.6e6, 0), unit: 'kWh' },
        { label: 'Arus rata-rata', value: formatNumber(current / 1000, 0), unit: 'kA' },
      ],
      note: 'Orde besaran saja; petir nyata sangat bervariasi, dan sebagian besar energinya menjadi panas, cahaya, dan bunyi.',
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
