// Dasar level: a hot-air balloon on the ground. It rises when the pushed-aside air weighs more than the hot air and the load.
import { AIR_CONSTANT, airAbove, hotAirLift, kelvin, sphereRadius, takeOff, type RiseSample } from '../../../core/physics/balloon';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, hotAirBalloon, niceMax, ruler, stage } from './view';

interface Values {
  inside: number; // degrees C
  volume: number;
  mass: number;
}

const GROUND = 15; // degrees C
const SPAN = 60; // s
const PACE = 6;
const TALL = 104; // px of the height scale

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 222, scale: 1, yaw: 0.35, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Balon udara panas dengan panah gaya apung dan berat, dan batang perbandingan massa udara', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { inside: 90, volume: 2800, mass: 600 };
  let run: RiseSample[] = [];
  let time = 0;

  const draw = (): Readout => {
    const now = run[Math.min(run.length - 1, Math.round(time / 0.05))];
    const last = run[run.length - 1];
    const outside = airAbove(0, kelvin(GROUND));
    const pushed = v.volume * outside.density;
    const lift = hotAirLift(v.volume, outside, kelvin(v.inside));
    const hot = pushed - lift;
    const rises = lift > v.mass;
    const top = niceMax(Math.max(20, last.height));
    const y = (now.height / top) * TALL;
    const radius = 15 + 18 * ((v.volume - 1000) / 3000);

    kit.clear();
    view.face([[-84, 0, -50], [84, 0, -50], [84, 0, 50], [-84, 0, 50]], COLORS.ground, { bias: -600 });
    ruler(view, -72, TALL, top, 'm', (value) => formatNumber(value, 0));
    hotAirBalloon(view, [10, y, 0], radius, time > 0 && time < SPAN);
    // both arrows use the same scale: the pushed-aside air is the longest one possible
    const scale = 62 / (4000 * 1.225);
    const side = 10 + radius + 12;
    view.arrow([side, y + 40, 0], [side, y + 40 + pushed * scale, 0], COLORS.lift, 4, { bias: 60 });
    view.arrow([side, y + 40, 0], [side, y + 40 - (hot + v.mass) * scale, 0], COLORS.load, 4, { bias: 60 });
    view.paint(kit.layer);

    const bar = { x: 246, width: 140 };
    const px = bar.width / Math.max(pushed, hot + v.mass);
    kit.text(bar.x, 66, `udara yang digeser ${formatNumber(pushed, 0)} kg`, 'k-text');
    kit.rect(bar.x, 72, pushed * px, 14, COLORS.lift, 'none', 0);
    kit.text(bar.x, 112, `udara panas ${formatNumber(hot, 0)} kg`, 'k-text');
    kit.rect(bar.x, 118, hot * px, 14, COLORS.hot, 'none', 0);
    kit.rect(bar.x + hot * px, 118, v.mass * px, 14, COLORS.load, 'none', 0);
    kit.text(bar.x, 146, `+ beban ${formatNumber(v.mass, 0)} kg`, 'k-text');
    kit.line(bar.x + pushed * px, 66, bar.x + pushed * px, 136, '#ffffff', 1, '3 3');
    kit.text(bar.x, 176, `di dalam ${formatFixed(hot / v.volume, 3)} kg/m³`, 'k-text', 'start', COLORS.hot);
    kit.text(bar.x, 192, `di luar ${formatFixed(outside.density, 3)} kg/m³`, 'k-text', 'start', COLORS.air);

    kit.text(12, 18, `Tinggi ${formatFixed(now.height, 1)} m, naik ${formatFixed(now.speed, 1)} m/s`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(now.time, 0)} s (dipercepat ${PACE}×)`, 'k-text', 'end');
    kit.text(200, 272, rises ? `Terbang: masih bisa membawa ${formatNumber(lift - v.mass, 0)} kg lagi` : `Tetap di tanah: kelebihan ${formatNumber(v.mass - lift, 0)} kg`, 'k-strong', 'middle', rises ? COLORS.lift : COLORS.load);
    kit.text(200, 288, 'Hijau: gaya apung. Merah: berat seluruhnya. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `daya angkat = V (ρ<sub>luar</sub> − ρ<sub>dalam</sub>) = ${formatNumber(v.volume, 0)} × (${formatFixed(outside.density, 3)} − ${formatFixed(hot / v.volume, 3)}) = <b>${formatNumber(lift, 0)} kg</b>`,
      items: [
        { label: 'Daya angkat', value: formatNumber(lift, 0), unit: 'kg' },
        { label: 'Suhu dalam paling rendah untuk terbang', value: neededTemperature() > 120 ? 'di atas 120' : formatFixed(neededTemperature(), 0), unit: '°C' },
        { label: `Tinggi setelah ${SPAN} s`, value: formatFixed(last.height, 0), unit: 'm' },
        { label: 'Garis tengah balon bila bulat', value: formatFixed(2 * sphereRadius(v.volume), 1), unit: 'm' },
      ],
      note: `Udara luar ${GROUND} °C di permukaan laut, tanpa angin. Beban adalah selubung, keranjang, pembakar, dan penumpang. Balon dianggap bulat dengan koefisien hambat 0,47, dan di gambar tidak berskala dengan tingginya.`,
      done: time >= SPAN,
    };
  };

  /** Inside temperature (degrees C) at which lift and load are equal; no such temperature when the load outweighs all air. */
  const neededTemperature = () => {
    const outside = airAbove(0, kelvin(GROUND));
    const density = outside.density - v.mass / v.volume;
    return density > 0 ? outside.pressure / (AIR_CONSTANT * density) - 273.15 : Infinity;
  };

  return {
    update(values) {
      v = values;
      run = takeOff(v.volume, kelvin(v.inside), v.mass, kelvin(GROUND), SPAN);
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= SPAN) time = 0;
      time = Math.min(SPAN, time + dt * PACE);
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
