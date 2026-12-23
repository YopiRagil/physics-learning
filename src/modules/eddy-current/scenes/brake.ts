// Lanjut level: magnets under a car straddle a metal fin along the track. The drag peaks at a critical speed and vanishes at rest.
import { BRAKE, brakeDistance, brakeForce, brakeSpeed, brakeTime, criticalSpeed, METALS, peakForce, type MetalKey } from '../../../core/physics/eddy-current';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  metal: MetalKey;
  speed: number;
  thickness: number; // mm
  field: number;
}

const FINAL = 0.5; // m/s, the picture ends here because the drag never quite stops the car
const GRAPH = { x: 262, y: 62, width: 122, height: 140 };
const HALF = 104; // px, half of the drawn track
const SLEEPER = 26; // px between sleepers

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 178, scale: 1, yaw: 0.5, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Kereta dengan magnet di kiri dan kanan sirip logam, dan grafik gaya rem terhadap kelajuan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { metal: 'aluminium', speed: 30, thickness: 5, field: 0.4 };
  let time = 0;

  const draw = (): Readout => {
    const metal = METALS[v.metal];
    const critical = criticalSpeed(metal.resistivity, v.thickness / 1000);
    const peak = peakForce(v.field);
    const total = brakeTime(v.speed, FINAL, critical, peak);
    const pace = Math.max(1, Math.ceil(total / 12));
    const now = Math.min(total, time);
    const speed = now > 0 ? brakeSpeed(v.speed, now, critical, peak) : v.speed;
    const gone = now > 0 ? brakeDistance(v.speed, speed, critical, peak) : 0;
    const force = brakeForce(speed, critical, peak);
    const start = brakeForce(v.speed, critical, peak);

    kit.clear();
    view.face([[-HALF, -4, -40], [HALF, -4, -40], [HALF, -4, 40], [-HALF, -4, 40]], '#1f2937', { bias: -600 });
    const shift = (gone * 20) % SLEEPER; // 20 px per metre
    for (let x = -HALF + SLEEPER - shift; x < HALF; x += SLEEPER) view.box([x, -2, 0], [7, 4, 64], '#64748b', { bias: -300 });
    for (const z of [-24, 24]) view.box([0, 3, z], [2 * HALF, 5, 4], '#94a3b8', { bias: z < 0 ? -200 : 40 });
    // the fin stands between the magnets; its drawn thickness follows the slider
    view.box([0, 14, 0], [2 * HALF, 24, 1 + v.thickness / 3], metal.color, { bias: -20 });
    for (const x of [-24, 24]) {
      view.box([x, 17, -11], [30, 16, 9], COLORS.north, { bias: -40 });
      view.box([x, 17, 11], [30, 16, 9], COLORS.south, { bias: 60 });
    }
    view.box([0, 36, 0], [92, 14, 46], '#facc15', { bias: 100 });
    view.box([-10, 51, 0], [52, 16, 38], '#cbd5e1', { bias: 110 });
    for (const x of [-34, 34]) view.wheel([x, 14, 27], 9, 4, '#475569', { turn: -gone * 2, bias: 130 });
    const length = 12 + (58 * force) / peak;
    view.arrow([-46, 38, 0], [-46 - length, 38, 0], COLORS.force, 5, { bias: 160 });
    view.paint(kit.layer);

    const xMax = niceMax(Math.max(v.speed, 1.5 * critical));
    const { X, Y } = axes(kit, GRAPH, xMax, niceMax(peak / 1000), 'kelajuan (m/s)', 'gaya rem (kN)');
    const curve = Array.from({ length: 121 }, (_, i) => (xMax * i) / 120).map((u) => `${X(u).toFixed(1)} ${Y(brakeForce(u, critical, peak) / 1000).toFixed(1)}`);
    kit.path(`M ${curve.join(' L ')}`, metal.color, 2);
    kit.line(X(critical), Y(peak / 1000), X(critical), GRAPH.y + GRAPH.height, '#94a3b8', 1, '3 3');
    kit.circle(X(speed), Y(force / 1000), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${formatFixed(speed, 1)} m/s`, 'k-strong');
    kit.text(12, 34, `sudah ${formatFixed(gone, 1)} m`, 'k-text');
    kit.text(12, 52, `gaya rem ${formatFixed(force / 1000, 1)} kN`, 'k-strong', 'start', COLORS.force);
    kit.text(388, 18, `t = ${formatFixed(now, 1)} s${pace > 1 ? ` (dipercepat ${pace}×)` : ''}`, 'k-text', 'end');
    const status = speed > 1.1 * critical ? 'Di atas kelajuan kritis: makin pelan, rem makin kuat' : speed > 0.9 * critical ? 'Kelajuan kritis: rem paling kuat' : 'Di bawah kelajuan kritis: makin pelan, rem makin lemah';
    kit.text(200, 272, status, 'k-strong', 'middle', speed > 1.1 * critical ? COLORS.eddy : speed > 0.9 * critical ? COLORS.good : COLORS.heat);
    kit.text(200, 288, 'Garis putus-putus: kelajuan kritis. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = 2 F<sub>maks</sub> / (v/v<sub>k</sub> + v<sub>k</sub>/v), v<sub>k</sub> = 2 ρ / (μ₀ d) = <b>${formatFixed(critical, 2)} m/s</b>`,
      items: [
        { label: 'Gaya rem terbesar', value: formatFixed(peak / 1000, 2), unit: 'kN' },
        { label: 'Gaya rem saat mulai', value: formatFixed(start / 1000, 2), unit: 'kN' },
        { label: `Waktu sampai ${formatNumber(FINAL, 1)} m/s`, value: formatFixed(total, 2), unit: 's' },
        { label: `Jarak sampai ${formatNumber(FINAL, 1)} m/s`, value: formatFixed(brakeDistance(v.speed, FINAL, critical, peak), 1), unit: 'm' },
        { label: 'Panas di sirip', value: formatFixed((0.5 * BRAKE.mass * (v.speed ** 2 - FINAL ** 2)) / 1000, 0), unit: 'kJ' },
      ],
      note: `Model ideal: kereta ${formatNumber(BRAKE.mass, 0)} kg, luas kutub ${formatNumber(BRAKE.area, 1)} m², sirip lebih lebar daripada kutub, tidak memanas. Rem sungguhan lebih lemah. Tebal sirip di gambar tidak berskala.`,
      done: time >= total,
    };
  };

  const end = () => brakeTime(v.speed, FINAL, criticalSpeed(METALS[v.metal].resistivity, v.thickness / 1000), peakForce(v.field));
  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      const total = end();
      if (time >= total) time = 0;
      time = Math.min(total, time + dt * Math.max(1, Math.ceil(total / 12)));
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
