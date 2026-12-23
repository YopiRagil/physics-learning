// Menengah level: vertical powered flight until the fuel runs out.
import { GRAVITY, ascent, thrust } from '../../../core/physics/rocket';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, floor } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { drawRocket, drawTank } from './draw';

const ROCKET_X = -60;
const TANK_X = 105;
const STAND = 42; // px, middle of the rocket above the ground at rest

export function createScene(host: HTMLElement): Scene<{ dry: number; fuel: number; flow: number; exhaust: number }> {
  const camera: Camera = { cx: 200, cy: 250, scale: 1, yaw: 0.2, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Roket meluncur vertikal dengan tangki bahan bakar yang berkurang', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.9, pitch: [0.1, 0.6] });
  let v = { dry: 5, fuel: 15, flow: 100, exhaust: 3000 };
  let t = 0;
  let clock = 0;

  const draw = (): Readout => {
    const burn = (v.fuel * 1000) / v.flow;
    const lifts = thrust(v.flow, v.exhaust) > (v.dry + v.fuel) * 1000 * GRAVITY;
    const state = (time: number) => ascent(v.dry * 1000, v.fuel * 1000, v.flow, v.exhaust, time);
    const now = state(lifts ? t : 0);
    const top = lifts ? state(burn).height : 1;
    const left = 1 - (lifts ? t / burn : 0);
    kit.clear();
    floor(view, -165, 165, 0, 110, '#3f6212');
    view.cylinder([ROCKET_X, 0, 0], 32, 5, '#64748b', { bias: BEHIND / 2 });
    drawRocket(view, camera, [ROCKET_X, STAND + 150 * (now.height / top), 0], lifts && left > 0 ? 30 : 0, clock);
    drawTank(view, [TANK_X, 6, 0], 20, 150, left);
    view.label([TANK_X, 156, 0], 'k-muted', 'bahan bakar', { dy: -14 });
    view.label([TANK_X, 156 * left, 0], 'k-strong', `${formatFixed(left * 100, 0)}%`, { dx: 28, dy: 4, anchor: 'start' });
    view.paint(kit.layer);
    kit.text(20, 22, lifts ? `t = ${formatFixed(t, 0)} s` : 'Dorongan kurang dari berat: tidak lepas landas', 'k-strong');
    kit.text(200, 292, `tinggi ${formatFixed(now.height / 1000, 1)} km, kecepatan ${formatNumber(now.speed, 0)} m/s`, 'k-text', 'middle');
    return {
      formulaHtml: `v(t) = v<sub>e</sub> ln(m₀/m) − g t = <b>${formatNumber(now.speed, 0)} m/s</b>`,
      items: [
        { label: 'Waktu', value: formatFixed(lifts ? t : 0, 0), unit: 's' },
        { label: 'Massa sekarang', value: formatFixed(now.mass / 1000, 1), unit: 't' },
        { label: 'Kecepatan', value: formatNumber(now.speed, 0), unit: 'm/s' },
        { label: 'Ketinggian', value: formatFixed(now.height / 1000, 1), unit: 'km' },
        { label: 'Lama pembakaran', value: formatFixed(burn, 0), unit: 's' },
      ],
      note: 'Gravitasi dianggap tetap dan tanpa hambatan udara, jadi roket asli berbeda.',
      done: !lifts || t >= burn,
    };
  };

  return {
    update(values) {
      v = values;
      t = (v.fuel * 1000) / v.flow;
      return draw();
    },
    tick(dt) {
      const burn = (v.fuel * 1000) / v.flow;
      if (t >= burn) t = 0;
      t = Math.min(burn, t + (dt * burn) / 8);
      clock += dt;
      return draw();
    },
    reset() {
      t = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
