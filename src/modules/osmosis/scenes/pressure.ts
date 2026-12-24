// Menengah level: the column that balances the osmotic pressure, and salt water squeezed through a membrane.
import { brinePressure, columnHeight, osmoticPressure, PARTICLES, type Solute } from '../../../core/physics/osmosis';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, fraction, niceMax, scattered, stage, wander } from './view';

interface Values {
  topic: 'column' | 'squeeze';
  solute: Solute;
  amount: number; // mmol/L
  celsius: number;
  salinity: number; // g/L
  pressure: number; // bar
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const PLAY = 9; // s
const settle = (time: number) => (1 - Math.exp(-time / 2)) / (1 - Math.exp(-PLAY / 2));
const FLOOR = -84;
const TALL = 118; // drawn height of the full scale
const EVEN = 0.1; // bar, taken as balance
const show = (x: number) => formatNumber(x, x < 10 ? 2 : 1);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kolom larutan yang naik karena osmosis, atau air laut yang ditekan melewati membran', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.1, 0.5] });
  let v: Values = { topic: 'column', solute: 'sugar', amount: 10, celsius: 25, salinity: 35, pressure: 55 };
  let played: number | null = null;

  const column = (time: number): Readout => {
    const kelvin = v.celsius + 273.15;
    const i = PARTICLES[v.solute];
    const pressure = osmoticPressure(i, v.amount, kelvin);
    const end = columnHeight(pressure);
    const now = end * settle(time);
    const full = niceMax(end);
    const unit = TALL / full; // drawn units per metre
    const foot = FLOOR + 42;
    const color = v.solute === 'sugar' ? COLORS.sugar : COLORS.salt;
    // beaker with fresh water, bag with the solution, tube on top
    view.cylinder([-30, FLOOR, 0], 38, 34, '#1d4ed8', { bias: -120, opacity: 0.45 });
    view.cylinder([-30, FLOOR + 5, 0], 17, 24, COLORS.membrane, { bias: 0, opacity: 0.55 });
    for (let k = 0; k < 7; k += 1) {
      const [a, b, c] = wander(k, time);
      view.ball([-30 + (a - 0.5) * 22, FLOOR + 9 + b * 15, (c - 0.5) * 20], 3, color, { bias: 60 });
    }
    view.cylinder([-30, FLOOR + 29, 0], 4.5, foot - FLOOR - 29 + TALL, COLORS.glass, { bias: 20, opacity: 0.3 });
    view.cylinder([-30, FLOOR + 29, 0], 3.6, foot - FLOOR - 29 + now * unit, COLORS.water, { bias: 40 });
    if (played !== null && time < PLAY) {
      for (let k = 0; k < 10; k += 1) {
        if (k / 10 > Math.exp(-time / 3)) continue;
        const u = fraction(time * 0.7 + k / 10);
        const angle = 2 * Math.PI * scattered(k)[0];
        const r = 34 - 22 * u;
        view.ball([-30 + r * Math.cos(angle), FLOOR + 8 + 18 * scattered(k)[1], r * Math.sin(angle)], 2.6, '#e0f2fe', { bias: 90 });
      }
    }
    // height scale
    view.line([[-6, foot, 0], [-6, foot + TALL, 0]], COLORS.glass, 1.2, { bias: 10 });
    for (const part of [0, 0.5, 1]) {
      view.line([[-9, foot + part * TALL, 0], [-3, foot + part * TALL, 0]], COLORS.glass, 1.2, { bias: 10 });
      view.label([-6, foot + part * TALL, 0], 'k-muted', `${formatNumber(part * full, 2)} m`, { dx: 7, dy: 4, anchor: 'start' });
    }
    // something familiar at the same scale
    const at = 62;
    const [thing, size] = full < 2 ? ['botol 25 cm', 0.25] : full <= 10 ? ['orang 1,7 m', 1.7] : ['rumah 7 m', 7];
    const s = size * unit;
    view.box([at, foot - 2, 0], [50, 4, 40], '#4d7c0f', { bias: -100 });
    if (full < 2) {
      view.cylinder([at, foot, 0], s * 0.14, s * 0.75, '#16a34a', { bias: 0 });
      view.cylinder([at, foot + s * 0.75, 0], s * 0.05, s * 0.25, '#16a34a', { bias: 10 });
    } else if (full <= 10) {
      view.cylinder([at, foot, 0], s * 0.1, s * 0.48, '#1e40af', { bias: 0 });
      view.cylinder([at, foot + s * 0.48, 0], s * 0.13, s * 0.34, '#dc2626', { bias: 10 });
      view.ball([at, foot + s * 0.91, 0], s * 0.09, '#fcd34d', { bias: 20 });
    } else {
      view.box([at, foot + s * 0.35, 0], [s * 0.9, s * 0.7, 26], '#e2e8f0', { bias: 0 });
      view.prism([[at - s * 0.55, foot + s * 0.7], [at + s * 0.55, foot + s * 0.7], [at, foot + s]], 0, 30, '#b91c1c', { bias: 10 });
    }
    view.label([at, foot, 20], 'k-text', thing, { dy: 20 });
    view.label([-30, FLOOR, 38], 'k-text', 'air murni di luar kantong', { dy: 12 });
    view.paint(kit.layer);

    const heightAt = (c: number, kind: Solute) => columnHeight(osmoticPressure(PARTICLES[kind], c, kelvin));
    const right = niceMax(v.amount);
    const { X, Y } = axes(kit, GRAPH, right, niceMax(heightAt(right, 'salt')), 'kepekatan (mmol/L)', 'tinggi akhir (m)');
    kit.line(X(0), Y(0), X(right), Y(heightAt(right, 'sugar')), COLORS.sugar, v.solute === 'sugar' ? 2.4 : 1.2);
    kit.line(X(0), Y(0), X(right), Y(heightAt(right, 'salt')), COLORS.salt, v.solute === 'salt' ? 2.4 : 1.2);
    kit.circle(X(v.amount), Y(end), 4, '#ffffff', '#0f172a');
    kit.text(326, 254, 'kuning: gula, jingga: garam', 'k-muted', 'middle');

    kit.text(12, 18, `Tekanan osmotik ${show(pressure / 1000)} kPa`, 'k-strong');
    kit.text(388, 18, `naik ${show(now)} m`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, `${v.solute === 'sugar' ? 'gula pasir' : 'garam dapur'} ${v.amount} mmol/L, ${v.celsius} °C`, 'k-text');
    kit.text(200, 272, time < PLAY ? 'Air masuk ke kantong, larutannya naik di pipa' : 'Seimbang: tekanan kolom sama dengan tekanan osmotik', 'k-strong', 'middle', time < PLAY ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Ungu: membran. Tinggi pipa dan benda pembanding satu skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `Π = i c R T = ${i} × ${v.amount} × 8,314 × ${formatNumber(kelvin, 2)} = <b>${show(pressure / 1000)} kPa</b>`,
      items: [
        { label: 'Partikel terlarut i c', value: i * v.amount, unit: 'mol/m³' },
        { label: 'Tekanan osmotik', value: show(pressure / 1000), unit: 'kPa' },
        { label: 'Tinggi akhir', value: show(end), unit: 'm' },
      ],
      note: 'Pipanya dianggap sangat sempit, jadi air yang masuk tidak mengencerkan larutan. Massa jenis larutan dianggap sama dengan air, 997 kg/m³.',
      done: played !== null && played >= PLAY,
    };
  };

  const squeeze = (time: number): Readout => {
    const own = brinePressure(v.salinity, v.celsius + 273.15);
    const push = v.pressure - own;
    const way = Math.abs(push) < EVEN ? 0 : Math.sign(push);
    const shift = way * Math.min(18, 5 + Math.abs(push) * 0.35) * (time / PLAY);
    const low = -50;
    const [high, deep] = [62, 50];
    const wallX = 14;
    const pistonX = -72 + shift;
    const levelRight = 34 + shift;
    view.box([-6, low - 3, 0], [196, 5, deep + 8], COLORS.steel, { bias: -300 });
    // salt water between the piston and the membrane
    view.box([(pistonX + wallX) / 2, low + high / 2, 0], [wallX - pistonX, high, deep], '#0e7490', { bias: -100, opacity: 0.45 });
    view.box([pistonX - 4, low + high / 2, 0], [8, high, deep], COLORS.glass, { bias: 30 });
    view.box([pistonX - 17, low + high / 2, 0], [18, 8, 8], COLORS.steel, { bias: 20 });
    if (v.pressure > 0) view.arrow([pistonX - 10 - 0.55 * v.pressure, low + high + 14, 0], [pistonX - 4, low + high + 14, 0], COLORS.press, 4, { bias: 200 });
    for (let k = 0; k < 7; k += 1) view.box([wallX, low + 5 + k * 9.5, 0], [3, 6, deep], COLORS.membrane, { bias: 10, opacity: 0.85 });
    view.box([(wallX + 88) / 2 + 1, low + levelRight / 2, 0], [88 - wallX - 2, levelRight, deep], '#1d4ed8', { bias: -100, opacity: 0.45 });
    const ions = Math.round(v.salinity * 0.6);
    for (let k = 0; k < ions; k += 1) {
      const [a, b, c] = wander(k, time);
      view.ball([pistonX + 8 + a * (wallX - pistonX - 16), low + 6 + b * (high - 12), (c - 0.5) * (deep - 12)], 3, COLORS.salt, { bias: 60 });
    }
    for (let k = 0; k < 12; k += 1) {
      const [a, b, c] = wander(k + 80, time);
      view.ball([wallX + 8 + a * (88 - wallX - 14), low + 4 + b * (levelRight - 8), (c - 0.5) * (deep - 12)], 2.4, COLORS.water, { bias: 40 });
    }
    // net flow, plus a little exchange both ways
    const crossing = way === 0 ? 0 : Math.min(12, 3 + Math.round(Math.abs(push) / 4));
    for (let k = 0; k < crossing + 4; k += 1) {
      const u = fraction(time * 0.5 + k * 0.381);
      const direction = k < crossing ? way : k % 2 === 0 ? 1 : -1;
      const [, b, c] = scattered(k + 300);
      view.ball([wallX + direction * (u - 0.5) * 50, low + 9.7 + 9.5 * Math.floor(b * 3), (c - 0.5) * 34], 3, '#e0f2fe', { bias: 100 });
    }
    view.label([pistonX - 4, low + high + 14, 0], 'k-text', `${v.pressure} bar`, { dx: 6, dy: 4, anchor: 'start', fill: COLORS.press });
    view.label([-34, low, deep / 2], 'k-text', 'air garam', { dy: 24, fill: COLORS.salt });
    view.label([wallX + 38, low, deep / 2], 'k-text', 'air tawar', { dy: 24, fill: COLORS.water });
    view.label([wallX, low + high, -deep / 2], 'k-text', 'membran', { dx: 14, dy: -8, fill: COLORS.membrane });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 60, 80, 'garam (g/L)', 'tekanan (bar)');
    kit.line(X(0), Y(0), X(60), Y(brinePressure(60, v.celsius + 273.15)), COLORS.salt, 2.2);
    kit.circle(X(v.salinity), Y(v.pressure), 4, way > 0 ? COLORS.good : way < 0 ? COLORS.press : '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: tekanan osmotik', 'k-text', 'middle', COLORS.salt);
    kit.text(326, 254, 'titik: tekanan pompa', 'k-muted', 'middle');

    kit.text(12, 18, `Tekanan osmotik ${formatNumber(own, 1)} bar`, 'k-strong');
    kit.text(388, 18, `pompa ${v.pressure} bar`, 'k-strong', 'end', COLORS.press);
    kit.text(12, 34, `garam ${v.salinity} g/L, ${v.celsius} °C`, 'k-text');
    const status = way > 0 ? 'Pompa menang: air tawar diperas dari air garam' : way < 0 ? 'Pompa kalah: air tawar masuk ke air garam' : 'Seimbang: tidak ada aliran bersih';
    kit.text(200, 272, status, 'k-strong', 'middle', way > 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jingga: ion garam. Putih: air yang menyeberang.', 'k-muted', 'middle');
    return {
      formulaHtml: `P − Π = ${v.pressure} − ${formatNumber(own, 1)} = <b>${formatNumber(push, 1)} bar</b>`,
      items: [
        { label: 'Tekanan osmotik', value: formatNumber(own, 1), unit: 'bar' },
        { label: 'Tekanan pompa', value: v.pressure, unit: 'bar' },
        { label: 'Kelebihan tekanan', value: formatNumber(push, 1), unit: 'bar' },
      ],
      note: 'Air garam di sini hanya berisi NaCl dan dihitung dengan rumus ideal. Air laut asli sekitar 27 bar. Air tawar dianggap bertekanan udara luar.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'column' ? column(played ?? PLAY) : squeeze(played ?? PLAY / 2);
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
