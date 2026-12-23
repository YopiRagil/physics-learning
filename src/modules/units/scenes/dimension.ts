// Lanjut level: a guess for the period of a pendulum. Only the guess whose units come out in seconds keeps step with the real one.
import { dimension, EARTH_G, guessedPeriod, isTime, MOON_G, period } from '../../../core/physics/units';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  a: string;
  b: string;
  length: number; // m
  place: string;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 88, scale: 1, yaw: 0.45, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Bandul sebenarnya dan bandul menurut rumus tebakan berayun berdampingan, dan grafik periode terhadap panjang tali', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { a: '1', b: '0', length: 2, place: 'earth' };
  let time = 0;

  const draw = (): Readout => {
    const [a, b] = [Number(v.a), Number(v.b)];
    const g = v.place === 'moon' ? MOON_G : EARTH_G;
    const real = period(v.length, g);
    const guess = guessedPeriod(v.length, g, a, b);
    const units = dimension(a, b);
    const right = isTime(a, b);

    kit.clear();
    view.box([0, 4, 0], [92, 7, 60], '#94a3b8', { bias: 60 });
    for (const x of [-46, 46]) view.line([[x, 4, -30], [x, -158, -30]], '#64748b', 4, { bias: -100 });
    const hang = (z: number, T: number, color: string) => {
      const swing = 0.24 * Math.cos((2 * Math.PI * time) / T);
      const l = v.length * 68;
      const bob: Vec3 = [l * Math.sin(swing), -l * Math.cos(swing), z];
      view.line([[0, 0, z], bob], '#e2e8f0', 1.4, { bias: z });
      view.ball(bob, 9, color, { bias: z + 5 });
    };
    hang(-20, real, COLORS.real);
    hang(20, guess, COLORS.guess);
    view.paint(kit.layer);

    const lengths = Array.from({ length: 41 }, (_, i) => 0.05 + (i * 1.95) / 40);
    const yMax = niceMax(Math.max(period(2, g), Math.min(guess * 1.05, 24)));
    const { X, Y } = axes(kit, GRAPH, 2, yMax, 'panjang tali (m)', 'periode (s)');
    const curve = (T: (l: number) => number) => {
      const points = lengths.filter((l) => T(l) <= yMax).map((l) => `${X(l).toFixed(1)} ${Y(T(l)).toFixed(1)}`);
      return points.length > 1 ? `M ${points.join(' L ')}` : 'M 0 0';
    };
    kit.path(curve((l) => period(l, g)), COLORS.real, right ? 5 : 2.2);
    kit.path(curve((l) => guessedPeriod(l, g, a, b)), COLORS.guess, 2);
    kit.circle(X(v.length), Y(real), 4, COLORS.real, '#0f172a');
    if (guess <= yMax) kit.circle(X(v.length), Y(guess), 4, COLORS.guess, '#0f172a');

    const text = (x: number) => formatNumber(x, 2).replace('-', '−');
    const unitHtml = (name: string, x: number) => (x === 0 ? '' : ` ${name}<sup>${text(x)}</sup>`);
    const plain = [['m', units.length], ['s', units.time]].filter(([, x]) => x !== 0).map(([name, x]) => (x === 1 ? name : `${name} pangkat ${text(Number(x))}`)).join(' · ') || 'tanpa satuan';
    kit.text(12, 18, `Sebenarnya ${formatFixed(real, 2)} s`, 'k-strong', 'start', COLORS.real);
    kit.text(388, 18, `Tebakan ${formatFixed(guess, 2)} s`, 'k-strong', 'end', COLORS.guess);
    kit.text(12, 34, v.place === 'moon' ? 'di Bulan, g = 1,62 m/s²' : 'di Bumi, g = 9,81 m/s²', 'k-text');
    kit.text(200, 256, `Satuan ruas kanan: ${plain}`, 'k-strong', 'middle', right ? COLORS.good : COLORS.warn);
    kit.text(200, 272, right ? 'Satuannya sekon: rumus ini bisa benar' : 'Satuannya bukan sekon: rumus ini pasti salah', 'k-strong', 'middle', right ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Hijau: bandul sebenarnya. Merah muda: menurut tebakan.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = C l<sup>${text(a)}</sup> g<sup>${text(b)}</sup>, satuan ruas kanan:${unitHtml('m', units.length)}${unitHtml('s', units.time)}${units.length === 0 && units.time === 0 ? ' <b>tanpa satuan</b>' : ''}`,
      items: [
        { label: 'Periode sebenarnya', value: formatFixed(real, 2), unit: 's' },
        { label: 'Periode menurut tebakan', value: formatFixed(guess, 2), unit: 's' },
        { label: 'Satuan ruas kanan', value: plain },
      ],
      note: 'Tetapan C dipilih supaya tebakan cocok untuk tali 1 m di Bumi. Ayunannya kecil, dan gesekan udara diabaikan.',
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
