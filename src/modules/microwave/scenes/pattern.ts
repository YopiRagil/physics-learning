// Menengah level: waves that bounce between the walls make hot and cold places; a turning plate spreads the heat along circles.
import { BANDS, type BandKey, HEAT_CAPACITY, heatMap, type HeatMap, PLATE, wavelength } from '../../../core/physics/microwave';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, heatColor, oven, stage } from './view';

interface Values {
  plate: 'still' | 'turning';
  band: BandKey;
  seconds: number;
}

const POWER = 800; // W
const FOOD = 0.5; // kg
const START = 5; // C
const R = 62; // px, radius of the plate
const GRAPH = { x: 274, y: 66, width: 110, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.35, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Piring makanan di oven dengan bagian panas dan dingin, dan grafik suhu terhadap jarak dari tengah piring', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { plate: 'still', band: 'home', seconds: 40 };
  let time = 0;
  let key = '';
  let map: HeatMap = { share: [], most: 1, least: 1 };

  const draw = (): Readout => {
    const { frequency, name } = BANDS[v.band];
    const turning = v.plate === 'turning';
    if (key !== `${v.band}${v.plate}`) {
      map = heatMap(frequency, turning);
      key = `${v.band}${v.plate}`;
    }
    const mean = (POWER * v.seconds) / (FOOD * HEAT_CAPACITY);
    const at = (share: number) => START + mean * share;
    const lambda = wavelength(frequency);

    kit.clear();
    oven(view, [82, 30, 74]);
    const turn = turning ? time * 0.9 : 0;
    const rings = map.share.length;
    map.share.forEach((ring, i) => ring.forEach((share, k) => {
      const [r0, r1] = [(i / rings) * R, ((i + 1) / rings) * R];
      const [a0, a1] = [k, k + 1].map((q) => (2 * Math.PI * q) / ring.length);
      const spot = (r: number, a: number): Vec3 => [r * Math.cos(a), -16, r * Math.sin(a)];
      view.face([spot(r0, a0), spot(r1, a0), spot(r1, a1), spot(r0, a1)], heatColor((at(share) - START) / 80));
    }));
    view.line(Array.from({ length: 41 }, (_, i): Vec3 => [(R + 2) * Math.cos((Math.PI * i) / 20), -16, (R + 2) * Math.sin((Math.PI * i) / 20)]), '#e2e8f0', 2, { bias: 4 });
    view.ball([(R + 2) * Math.cos(turn), -14, (R + 2) * Math.sin(turn)], 4.5, '#ffffff', { bias: 90 });
    // standing wave above the plate: fixed knots, the bellies swing
    const beat = Math.cos(time * 5);
    const step = (Math.PI * PLATE) / (lambda / 2) / R; // rad per px
    for (const sign of [1, -1]) view.line(Array.from({ length: 61 }, (_, i): Vec3 => {
      const x = -82 + (i * 164) / 60;
      return [x, 16 + sign * 11 * beat * Math.cos(step * (x - (0.012 * R) / PLATE)), -74];
    }), COLORS.wave, 2.2, { bias: -200, opacity: sign > 0 ? 1 : 0.35 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 14, 100, 'jarak dari tengah (cm)', 'suhu (°C)');
    const edge = (pick: (...all: number[]) => number) => map.share.map((ring, i) => `${X(((i + 0.5) / rings) * PLATE * 100).toFixed(1)} ${Y(Math.min(100, at(pick(...ring)))).toFixed(1)}`).join(' L ');
    kit.path(`M ${edge(Math.max)}`, COLORS.hot, 2.2);
    kit.path(`M ${edge(Math.min)}`, COLORS.cold, 2.2);
    kit.text(X(14), Y(100) - 4, 'terpanas', 'k-muted', 'end', COLORS.hot);
    kit.text(X(14), Y(0) - 5, 'terdingin', 'k-muted', 'end', COLORS.cold);

    kit.text(12, 18, `Terpanas ${formatFixed(at(map.most), 0)} °C, terdingin ${formatFixed(at(map.least), 0)} °C`, 'k-strong', 'start', COLORS.warn);
    kit.text(388, 18, name, 'k-strong', 'end', COLORS.wave);
    const even = map.most < 1.5;
    kit.text(200, 272, even ? 'Piring berputar: panas tersebar jauh lebih rata' : turning ? 'Berputar pun belum cukup: polanya terlalu lebar' : 'Piring diam: ada bagian panas dan bagian dingin', 'k-strong', 'middle', even ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah: panas. Biru: dingin. Kuning: gelombang berdiri.', 'k-muted', 'middle');
    return {
      formulaHtml: `λ = c / f = 299.792.458 / ${formatNumber(frequency / 1e6, 0)} juta = <b>${formatFixed(lambda * 100, 1)} cm</b>; jarak titik panas λ/2 = <b>${formatFixed(lambda * 50, 1)} cm</b>`,
      items: [
        { label: 'Suhu rata-rata', value: formatFixed(START + mean, 0), unit: '°C' },
        { label: 'Suhu terpanas', value: formatFixed(at(map.most), 0), unit: '°C' },
        { label: 'Suhu terdingin', value: formatFixed(at(map.least), 0), unit: '°C' },
        { label: 'Pemanasan terbesar dibanding rata-rata', value: formatFixed(map.most, 1), unit: 'kali' },
      ],
      note: 'Contoh: 0,5 kg makanan yang sifatnya seperti air, mulai 5 °C, menyerap 800 W. Pola gelombangnya disederhanakan menjadi dua arah saja, dan kalor dianggap belum sempat merambat. Pola di oven sungguhan lebih rumit.',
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
