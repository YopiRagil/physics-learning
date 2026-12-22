// Menengah level: vertical powered flight until the fuel runs out.
import { GRAVITY, ascent, thrust } from '../../../core/physics/rocket';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawRocket } from './draw';

export function createScene(host: HTMLElement): Scene<{ dry: number; fuel: number; flow: number; exhaust: number }> {
  const kit = createKit(host, 'Roket meluncur vertikal dengan tangki bahan bakar yang berkurang');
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
    kit.line(20, 270, 250, 270, '#a3e635', 3);
    drawRocket(kit, 130, 230 - 175 * (now.height / top), lifts && left > 0 ? 30 : 0, clock);
    kit.rect(300, 60, 30, 180, 'none', '#94a3b8');
    kit.rect(302, 62 + 176 * (1 - left), 26, 176 * left, '#fb923c');
    kit.text(315, 52, 'bahan bakar', 'k-muted', 'middle');
    kit.text(315, 258, `${formatFixed(left * 100, 0)}%`, 'k-strong', 'middle');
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
      draw();
    },
    destroy: kit.destroy,
  };
}
