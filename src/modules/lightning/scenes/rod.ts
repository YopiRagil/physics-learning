// Lanjut level: the lightning rod leads the charge to ground; energy and average current of the stroke.
import { averageCurrent, strokeEnergy } from '../../../core/physics/lightning';
import { formatNumber, formatSci } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, drawBolt, drawCloud, drawGround } from './draw';

// World px, y up from the ground: the rod on the roof, the cable over the roof edge and down into the ground.
const HOUSE = { width: 100, height: 82, depth: 70 };
const TIP: Vec3 = [0, HOUSE.height + 26, 0];
const CABLE: Vec3[] = [TIP, [0, HOUSE.height + 1, 0], [HOUSE.width / 2 + 4, HOUSE.height + 1, 0], [HOUSE.width / 2 + 4, -14, 0]];

export function createScene(host: HTMLElement): Scene<{ charge: number; voltage: number; duration: number }> {
  const camera: Camera = { cx: 200, cy: 236, scale: 1, yaw: -0.28, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Petir menyambar penangkal di atap gedung dan muatan mengalir lewat kabel ke tanah', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.08, 0.5] });
  let v = { charge: 15, voltage: 100, duration: 200 };
  let time = 0;

  const draw = (): Readout => {
    const energy = strokeEnergy(v.charge, v.voltage * 1e6);
    const current = averageCurrent(v.charge, v.duration / 1e6);
    kit.clear();
    drawGround(view, 300);
    drawCloud(view, camera, [0, 184, 0]);
    drawBolt(view, [0, 142, 0], TIP);
    drawHouse();
    view.line([TIP, CABLE[1]], '#e2e8f0', 5, { bias: 70 });
    view.line(CABLE.slice(0, 3), '#fb923c', 2.5, { bias: 71 });
    view.line(CABLE.slice(2), '#fb923c', 2.5); // hidden behind the building when seen from the other side
    const lengths = CABLE.slice(1).map((p, k) => Math.hypot(p[0] - CABLE[k][0], p[1] - CABLE[k][1]));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    for (let i = 0; i < 4; i++) {
      let d = (time * 90 + (i * total) / 4) % total;
      const k = lengths.findIndex((length) => {
        if (d <= length) return true;
        d -= length;
        return false;
      });
      const [from, to] = [CABLE[k], CABLE[k + 1]];
      const part = d / lengths[k];
      view.ball([from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part, 0], 4, COLORS.bolt, { bias: k === 2 ? 2 : 80 });
    }
    view.label([CABLE[2][0], HOUSE.height * 0.6, 0], 'k-muted', 'kabel ke tanah', { dx: 10, anchor: 'start' });
    view.paint(kit.layer);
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

  function drawHouse(): void {
    const { width, height, depth } = HOUSE;
    view.box([0, height / 2, 0], [width, height, depth], '#64748b');
    const near = depth / 2 + 0.3;
    if (Math.cos(camera.yaw) > 0) {
      for (const x of [-34, 12]) for (const y of [18, 50]) view.face([[x, y, near], [x + 22, y, near], [x + 22, y + 18, near], [x, y + 18, near]], '#1e293b', { bias: 40 });
    }
  }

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
