// Menengah level: lift, drag and weight decide the angle of the line and how hard it pulls.
import { coefficients, kiteForces, lineBalance, TAIL } from '../../../core/physics/kite';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, drawKite, drawWind, stage } from './view';

interface Values {
  wind: number; // m/s
  angle: number; // degrees
  area: number; // m^2
  mass: number; // g
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 156, scale: 1, yaw: -0.55, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Layang-layang dari dekat dengan panah gaya angkat, gaya hambat, berat, dan tegangan tali, serta grafik sudut tali', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wind: 5, angle: 15, area: 0.3, mass: 100 };
  let time = 0;

  const draw = (): Readout => {
    const air = v.wind;
    const f = kiteForces(air, v.area, v.mass / 1000, v.angle);
    const line = lineBalance(f);
    const c = coefficients(v.angle);
    const limit = (Math.atan(c.lift / c.drag) * 180) / Math.PI;

    kit.clear();
    const droop = air > 0 ? Math.atan2(TAIL.mass * 9.8, 0.5 * 1.225 * air * air * TAIL.dragArea) : 1.2;
    const knot: Vec3 = [-4, 2 + Math.sin(time * 4) * 0.8, 0];
    const on = drawKite(view, { knot, angle: v.angle, height: 86, at: 0.15, tail: 34, droop, time });
    drawWind(view, time * air * 14, air, -66, 84, knot[1] + 14, knot[0] + 30, v.angle * 0.9);
    const beta = line ? (line.angle * Math.PI) / 180 : 0;
    const scale = 62 / Math.max(f.lift, f.drag, f.weight, line?.tension ?? 0);
    const middle = on(0.35);
    const to = (dx: number, dy: number): Vec3 => [middle[0] + dx, middle[1] + dy, middle[2]];
    view.arrow(middle, to(0, f.lift * scale), COLORS.lift, 5, { bias: 300 });
    view.arrow(middle, to(f.drag * scale, 0), COLORS.drag, 5, { bias: 300 });
    view.arrow(middle, to(0, -f.weight * scale), COLORS.weight, 5, { bias: 310 });
    if (line) {
      const reach = Math.min(88 / Math.cos(beta), 76 / Math.sin(beta));
      const along = (d: number): Vec3 => [knot[0] - d * Math.cos(beta), knot[1] - d * Math.sin(beta), 0];
      view.line([knot, along(reach)], COLORS.line, 1.3, { bias: 100 });
      view.arrow(knot, along(line.tension * scale), COLORS.pull, 5, { bias: 300 });
      view.line([knot, [knot[0] - 60, knot[1], 0]], COLORS.muted, 1.1, { bias: 90, dash: '4 3' });
      view.line(Array.from({ length: 13 }, (_, i): Vec3 => [knot[0] - 34 * Math.cos((beta * i) / 12), knot[1] - 34 * Math.sin((beta * i) / 12), 0]), COLORS.arc, 1.6, { bias: 95 });
      view.label([knot[0] - 48 * Math.cos(beta / 2), knot[1] - 48 * Math.sin(beta / 2), 0], 'k-strong', `${formatNumber(line.angle, 0)}°`, { dy: beta < 0.4 ? -10 : 4, fill: COLORS.arc });
    }
    view.paint(kit.layer);
    [['angkat', COLORS.lift], ['hambat', COLORS.drag], ['berat', COLORS.weight], ['tegangan', COLORS.pull]].forEach(([name, color], i) => {
      kit.rect(12, 45 + i * 13, 8, 8, color);
      kit.text(24, 53 + i * 13, name, 'k-text');
    });

    const { X, Y } = axes(kit, GRAPH, 12, 80, 'angin (m/s)', 'sudut tali (°)');
    const curve = Array.from({ length: 241 }, (_, i) => i / 20).map((speed) => [speed, lineBalance(kiteForces(speed, v.area, v.mass / 1000, v.angle))?.angle ?? 0]);
    kit.line(276, Y(limit), 384, Y(limit), COLORS.muted, 1, '4 3');
    kit.path(`M ${curve.map(([speed, angle]) => `${X(speed).toFixed(1)} ${Y(angle).toFixed(1)}`).join(' L ')}`, COLORS.pull, 2);
    kit.circle(X(v.wind), Y(line?.angle ?? 0), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: batas sudutnya', 'k-muted', 'middle');

    const heavy = (line?.tension ?? 0) / 9.80665;
    kit.text(12, 18, line ? `Tegangan ${formatNumber(line.tension, 1)} N` : 'Tali kendur', 'k-strong');
    kit.text(388, 18, line ? `sudut tali ${formatNumber(line.angle, 1)}°` : 'tidak terbang', 'k-strong', 'end', line ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `angkat ÷ hambat = ${formatNumber(c.lift / c.drag, 2)}`, 'k-text');
    kit.text(200, 272, !line ? 'Gaya angkat kalah dari berat: layang-layang turun' : heavy >= 1 ? `Tarikan talinya setara beban ${formatNumber(heavy, 1)} kg` : 'Tiga gaya diimbangi tepat oleh tarikan tali', 'k-strong', 'middle', line ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Panjang panah sebanding dengan gayanya.', 'k-muted', 'middle');
    return {
      formulaHtml: line
        ? `tan β = (L − W) / D = (${formatNumber(f.lift, 2)} − ${formatNumber(f.weight, 2)}) / ${formatNumber(f.drag, 2)} → β = <b>${formatNumber(line.angle, 1)}°</b>`
        : `L = <b>${formatNumber(f.lift, 2)} N</b> ≤ W = <b>${formatNumber(f.weight, 2)} N</b>`,
      items: [
        { label: 'Gaya angkat L', value: formatNumber(f.lift, 2), unit: 'N' },
        { label: 'Gaya hambat D', value: formatNumber(f.drag, 2), unit: 'N' },
        { label: 'Tegangan tali T', value: formatNumber(line?.tension ?? 0, 2), unit: 'N' },
        { label: 'Tinggi dengan tali 50 m', value: formatNumber(50 * Math.sin(beta), 0), unit: 'm' },
      ],
      note: 'Berat dan hambatan tali tidak dihitung, jadi talinya lurus. Koefisiennya memakai model pelat datar untuk sudut kecil; pada sudut besar angkanya hanya perkiraan.',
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
