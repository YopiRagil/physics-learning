// Dasar level: an induction stove heats the pan itself, so less energy is lost than above a flame.
import { boilTime, ROOM, STOVES } from '../../../core/physics/induction-cooker';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage, warmth } from './view';

interface Values {
  stove: string;
  power: number; // W
  litres: number;
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 206, scale: 1, yaw: 0.3, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Panci air di atas tiga jenis kompor, dan grafik suhu air terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { stove: 'induction', power: 1200, litres: 1.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const stove = STOVES[v.stove];
    const whole = boilTime(stove, v.power, v.litres);
    const slow = boilTime(STOVES.gas, v.power, v.litres);
    const seconds = (played === null ? 0.6 : played / PLAY) * whole;
    const celsius = (s: number, kind = stove) => ROOM + (100 - ROOM) * Math.min(1, s / boilTime(kind, v.power, v.litres));
    const now = celsius(seconds);

    kit.clear();
    view.box([0, -8, 0], [170, 16, 110], v.stove === 'gas' ? '#475569' : COLORS.glass, { bias: -500 });
    const ring = (r: number, y: number) => Array.from({ length: 41 }, (_, i): Vec3 => [r * Math.cos((i * Math.PI) / 20), y, r * Math.sin((i * Math.PI) / 20)]);
    if (v.stove === 'induction') {
      for (const r of [14, 21, 28, 35, 42]) view.line(ring(r, 0.5), COLORS.copper, 2, { opacity: 0.75, bias: -300 });
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + 0.3;
        const up = 13 * Math.sin(time * 7);
        view.arrow([48 * Math.cos(a), 5 - up / 2, 48 * Math.sin(a)], [48 * Math.cos(a), 5 + up / 2 + Math.sign(up || 1) * 3, 48 * Math.sin(a)], COLORS.field, 2.4, { bias: -50 });
      }
    } else if (v.stove === 'coil') for (const r of [12, 20, 28, 36, 44]) view.line(ring(r, 1.5), COLORS.hot, 4, { bias: -300 });
    else for (let i = 0; i < 16; i += 1) {
      const a = (i * Math.PI) / 8;
      const up = 11 + 3 * Math.sin(time * 10 + i * 2);
      view.face([[38 * Math.cos(a) - 4, 0, 38 * Math.sin(a)], [38 * Math.cos(a) + 4, 0, 38 * Math.sin(a)], [42 * Math.cos(a), up, 42 * Math.sin(a)]], COLORS.gas, { opacity: 0.85, bias: -100 });
    }
    const base = v.stove === 'gas' ? 13 : 3;
    view.cylinder([0, base, 0], 41, 4, v.stove === 'induction' ? COLORS.hot : COLORS.steel, { bias: 0 });
    view.cylinder([0, base + 4, 0], 39, 14 + 13 * v.litres, warmth((now - 25) / 75), { bias: 30 });
    view.cylinder([0, base + 2, 0], 42, 62, COLORS.steel, { opacity: 0.28, bias: 90 });
    view.box([56, base + 54, 0], [26, 6, 9], '#334155', { bias: 100 });
    if (now > 70) for (let i = 0; i < 10; i += 1) {
      const part = (i * 0.618 + time * 0.5) % 1;
      view.ball([50 * (((i * 0.7549) % 1) - 0.5), base + 62 + 26 * part, 0], 2 + 4 * part, '#e2e8f0', { opacity: ((now - 70) / 30) * 0.5 * (1 - part), bias: 120 });
    }
    // heat that warms the kitchen instead of the water
    const wasted = v.power * (1 - stove.share);
    const long = wasted / 45;
    for (const side of [-1, 1]) view.arrow([side * 54, base + 8, 20], [side * (56 + long), base + 14 + long / 2, 20], COLORS.warn, 3, { bias: 130 });
    view.paint(kit.layer);

    const last = niceMax(slow / 60);
    const { X, Y } = axes(kit, GRAPH, last, 120, 'waktu (menit)', 'suhu air (°C)');
    for (const [id, kind] of Object.entries(STOVES)) kit.path(`M ${X(0)} ${Y(ROOM)} L ${X(boilTime(kind, v.power, v.litres) / 60)} ${Y(100)} L ${X(last)} ${Y(100)}`, id === v.stove ? COLORS.hot : COLORS.muted, id === v.stove ? 2.4 : 1.2);
    kit.circle(X(seconds / 60), Y(now), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: kompor lain', 'k-muted', 'middle');

    kit.text(12, 18, `Air ${formatNumber(now, 0)} °C`, 'k-strong', 'start', COLORS.hot);
    kit.text(388, 18, `mendidih dalam ${formatNumber(whole / 60, 1)} menit`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `${stove.name}, ${formatNumber(seconds / 60, 1)} menit`, 'k-text');
    kit.text(200, 272, { induction: 'Medan magnet memanaskan dasar panci secara langsung', coil: 'Kawat panas menghantarkan kalor ke dasar panci', gas: 'Banyak gas panas lewat di samping panci' }[v.stove] ?? '', 'k-strong', 'middle', v.stove === 'gas' ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Panah jingga: kalor yang terbuang ke dapur.', 'k-muted', 'middle');
    return {
      formulaHtml: `t = m c ΔT / (η P) = ${formatNumber(v.litres, 1)} × 4.186 × 72 / (${formatNumber(stove.share, 2)} × ${formatNumber(v.power, 0)}) = <b>${formatNumber(whole, 0)} detik</b>`,
      items: [
        { label: 'Energi yang dipakai', value: formatNumber((v.power * whole) / 3.6e6, 3), unit: 'kWh' },
        { label: 'Terbuang ke dapur', value: formatNumber(wasted, 0), unit: 'W' },
        { label: 'Efisiensi', value: formatNumber(100 * stove.share, 0), unit: '%' },
      ],
      note: 'Efisiensi adalah nilai khas dari pengujian (induksi 74%, listrik 70%, gas 40%) dan berubah menurut ukuran panci. Semua kompor diberi daya masuk yang sama. Rugi di pembangkit listrik tidak dihitung.',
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
