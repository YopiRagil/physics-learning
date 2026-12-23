// Lanjut level: forces on the leaves give the opening angle, and the charge slowly leaks into the air.
import { leafAngle } from '../../../core/physics/electroscope';
import { COULOMB_CONSTANT } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, sign, stage } from './view';

interface Values {
  charge: number; // nC on each leaf
  length: number; // cm
  mass: number; // mg
  air: string;
}

const PLAY = 10;
const LEAK = 20; // minutes shown
const LIFE: Record<string, number> = { dry: 30, humid: 3 }; // minutes until the charge falls to 37%, examples
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 96, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Dua daun elektroskop dengan panah gaya tolak dan berat, serta grafik sudut terhadap muatan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { charge: 1, length: 4, mass: 10, air: 'dry' };
  let played: number | null = null;

  const draw = (): Readout => {
    const minutes = played === null ? 0 : (LEAK * played) / PLAY;
    const charge = v.charge * Math.exp(-minutes / LIFE[v.air]);
    const angleOf = (nC: number) => leafAngle(nC * 1e-9, v.length / 100, v.mass * 1e-6);
    const angle = angleOf(charge);
    const degrees = (angle * 180) / Math.PI;
    const gap = 2 * (v.length / 100) * Math.sin(angle);
    const push = (COULOMB_CONSTANT * (charge * 1e-9) ** 2) / gap ** 2;
    const weight = v.mass * 1e-6 * 9.81;

    kit.clear();
    view.box([0, 12, 0], [14, 24, 14], COLORS.metal, { bias: -20 });
    const l = 24 + v.length * 7;
    const unit = 50 / weight; // the weight arrow is always 50 px long, the push is on the same scale
    for (const side of [-1, 1]) {
      const [dx, dy] = [side * Math.sin(angle) * l, -Math.cos(angle) * l];
      const at = (part: number, z: number): Vec3 => [side + dx * part, dy * part, z];
      view.face([at(0, -9), at(1, -9), at(1, 9), at(0, 9)], COLORS.gold, { bias: 0, stroke: '#a16207' });
      view.line([at(0, 9), at(1, 9)], '#a16207', 1.6, { bias: 1 });
      const tip = at(1, 10);
      const reach = Math.min(push * unit, 60);
      view.arrow(tip, [tip[0] + side * reach, tip[1], tip[2]], COLORS.force, 3.5, { bias: 60 });
      view.arrow(tip, [tip[0], tip[1] - 50, tip[2]], COLORS.weight, 3.5, { bias: 60 });
      if (charge > 0.05) sign(view, at(0.78, 10), -1, 70);
    }
    view.line([[0, 0, 0], [0, -l - 12, 0]], COLORS.muted, 1, { dash: '3 4', bias: -30 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 3, 90, 'muatan tiap daun (nC)', 'sudut daun (°)');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 20).map((q) => `${X(q).toFixed(1)} ${Y((angleOf(q) * 180) / Math.PI).toFixed(1)}`).join(' L ')}`, COLORS.gold, 2.2);
    kit.circle(X(charge), Y(degrees), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Tiap daun miring ${formatFixed(degrees, 1)}°`, 'k-strong', 'start', COLORS.gold);
    kit.text(388, 18, `setelah ${formatFixed(minutes, 0)} menit`, 'k-strong', 'end');
    kit.text(12, 34, `muatan tiap daun ${formatFixed(charge, 2)} nC`, 'k-text');
    kit.text(200, 272, played === null ? (degrees > 45 ? 'Daun membuka lebar: pertambahannya makin kecil' : 'Gaya tolak dan berat seimbang pada sudut ini') : v.air === 'dry' ? 'Udara kering: muatan bocor perlahan' : 'Udara lembap: muatan cepat bocor', 'k-strong', 'middle', played !== null && v.air === 'humid' ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Merah muda: gaya tolak. Hijau: berat daun.', 'k-muted', 'middle');
    return {
      formulaHtml: `tan θ = F / (m g) = ${formatNumber(push * 1e6, 1)} / ${formatNumber(weight * 1e6, 1)} = ${formatNumber(push / weight, 3)}, jadi <b>θ = ${formatFixed(degrees, 1)}°</b>`,
      items: [
        { label: 'Jarak kedua ujung daun', value: formatFixed(gap * 100, 2), unit: 'cm' },
        { label: 'Gaya tolak', value: formatNumber(push * 1e6, 1), unit: 'μN' },
        { label: 'Berat tiap daun', value: formatNumber(weight * 1e6, 1), unit: 'μN' },
        { label: 'Muatan tersisa', value: formatFixed((100 * charge) / v.charge, 0), unit: '%' },
      ],
      note: 'Muatan dan massa tiap daun dianggap terkumpul di ujungnya, jadi sudutnya taksiran. Lama kebocoran muatan (30 menit di udara kering, 3 menit di udara lembap) adalah contoh.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
