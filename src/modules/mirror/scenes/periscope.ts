// Lanjut level: two mirrors at 45 degrees carry the view over a wall. A long, narrow tube shows little.
import { rayTurn, viewAngle } from '../../../core/physics/mirror';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { person } from '../../../core/figures3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  tall: number; // m
  width: number; // cm
  tilt: number; // degrees
}

const FAR = 20; // m, the thing that is looked at
const DEG = Math.PI / 180;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 190, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Periskop dengan dua cermin miring yang melihat melewati tembok, serta grafik sudut pandang terhadap panjang tabung', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { tall: 1, width: 10, tilt: 0 };
  let time = 0;

  const draw = (): Readout => {
    const angle = viewAngle(v.width / 100, v.tall);
    const turn = rayTurn(v.tilt * DEG);
    const seen = 2 * FAR * Math.tan(angle / 2);

    kit.clear();
    view.face([[-104, -36, -36], [104, -36, -36], [104, -36, 36], [-104, -36, 36]], '#14532d', { bias: -400 });
    const x = -30;
    const low = 14;
    const high = low + 26 + v.tall * 22;
    const w = 7 + v.width * 0.35;
    view.box([24, (high - 16 - 36) / 2, 0], [10, high - 16 + 36, 64], '#92400e', { bias: -20 });
    person(view, [x - w - 26, -36, 0], 54, '#ef4444', 1);
    view.box([x, (low + high) / 2, 0], [2 * w, high - low + 2 * w, 2 * w], '#64748b', { opacity: 0.4, bias: 10 });
    const plate = (y: number, a: number) => {
      const [c, s] = [w * 1.25 * Math.cos(a), w * 1.25 * Math.sin(a)];
      view.face([[x - c, y - s, -w * 0.9], [x + c, y + s, -w * 0.9], [x + c, y + s, w * 0.9], [x - c, y - s, w * 0.9]], COLORS.glass, { opacity: 0.85, bias: 40, stroke: '#e0f2fe' });
    };
    plate(high, 45 * DEG + v.tilt * DEG);
    plate(low, 45 * DEG);
    const reach = 100 - x;
    const start: Vec3 = [100, high + reach * Math.tan(turn), 0];
    const way: Vec3[] = [start, [x, high, 0], [x, low, 0], [x - w - 21, low, 0]];
    view.line(way, COLORS.ray, 2, { bias: 100 });
    const lengths = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 6; i += 1) {
      let left = ((time * 0.35 + i / 6) % 1) * total;
      let k = 0;
      while (k < 2 && left > lengths[k]) left -= lengths[k++];
      const f = left / lengths[k];
      view.ball([way[k][0] + (way[k + 1][0] - way[k][0]) * f, way[k][1] + (way[k + 1][1] - way[k][1]) * f, 0], 3, COLORS.ray, { bias: 110 });
    }
    view.ball([92, Math.min(150, high), 0], 8, '#f472b6', { bias: 20 });
    view.line([[92, -36, 0], [92, Math.min(150, high), 0]], '#94a3b8', 2, { bias: 15 });
    view.paint(kit.layer);

    const wide = (h: number) => viewAngle(v.width / 100, h) / DEG;
    const { X, Y } = axes(kit, GRAPH, 3, niceMax(wide(0.4)), 'panjang tabung (m)', 'sudut pandang (°)');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 60).map((q) => 0.4 + q * 2.6).map((h) => `${X(h).toFixed(1)} ${Y(wide(h)).toFixed(1)}`).join(' L ')}`, COLORS.ray, 2.2);
    kit.circle(X(v.tall), Y(angle / DEG), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Sudut pandang ${formatFixed(angle / DEG, 1)}°`, 'k-strong', 'start', COLORS.ray);
    kit.text(388, 18, `tabung ${formatNumber(v.tall, 1)} m`, 'k-strong', 'end', COLORS.glass);
    kit.text(12, 34, `terlihat selebar ${formatFixed(seen, 1)} m pada jarak ${FAR} m`, 'k-text');
    kit.text(200, 272, v.tilt === 0 ? 'Kedua cermin sejajar: arah pandang tetap lurus' : `Cermin atas miring ${formatNumber(Math.abs(v.tilt), 0)}°: pandangan ${v.tilt > 0 ? 'naik' : 'turun'} ${formatNumber(2 * Math.abs(v.tilt), 0)}°`, 'k-strong', 'middle', v.tilt === 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kuning: jalan cahaya. Merah muda: yang ingin dilihat.', 'k-muted', 'middle');
    return {
      formulaHtml: `sudut pandang = 2 arctan(w / (h + w)) = 2 arctan(${formatNumber(v.width / 100, 2)} / ${formatFixed(v.tall + v.width / 100, 2)}) = <b>${formatFixed(angle / DEG, 1)}°</b>`,
      items: [
        { label: 'Sudut pandang', value: formatFixed(angle / DEG, 1), unit: '°' },
        { label: `Lebar yang terlihat pada ${FAR} m`, value: formatFixed(seen, 1), unit: 'm' },
        { label: 'Cahaya berbelok karena cermin miring', value: formatNumber(2 * v.tilt, 0), unit: '°' },
        { label: 'Pandangan bergeser pada jarak itu', value: formatFixed(FAR * Math.tan(turn), 1), unit: 'm' },
      ],
      note: 'Mata dianggap satu titik tepat di lubang bawah, dan yang membatasi pandangan adalah lubang atas selebar tabung. Periskop kapal selam memakai lensa supaya pandangannya tetap lebar.',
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
