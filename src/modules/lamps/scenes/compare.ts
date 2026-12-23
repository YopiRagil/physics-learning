// Dasar level: four lamps give the same light, but most of the energy of a bulb leaves as heat.
import { LAMPS } from '../../../core/physics/lamps';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  lamp: string;
  lumens: number;
  hours: number; // per day
  tariff: number; // Rp per kWh
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Lampu gantung di atas meja, dan grafik biaya listrik empat jenis lampu selama setahun', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { lamp: 'led', lumens: 800, hours: 6, tariff: 1500 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const lamp = LAMPS[v.lamp];
    const months = (played === null ? 1 : played / PLAY) * 12;
    const watts = (kind = lamp) => v.lumens / kind.efficacy;
    const cost = (month: number, kind = lamp) => (watts(kind) * v.hours * (365 / 12) * month * v.tariff) / 1000;
    const spent = cost(months);

    kit.clear();
    const at = 52; // height of the lamp
    view.box([0, -72, 0], [150, 5, 84], '#78350f', { bias: -400 });
    for (const x of [-66, 66]) view.box([x, -86, 30], [5, 24, 5], '#57340f', { bias: -300 });
    view.box([-22, -65, 12], [34, 5, 24], '#b45309', { bias: -200 });
    view.box([30, -66, -6], [28, 3, 34], '#e2e8f0', { bias: -200 });
    // cone of light, brighter with more lumens
    const wide = 58;
    const rim = Array.from({ length: 25 }, (_, i): Vec3 => [wide * Math.cos((i * Math.PI) / 12), -69, 0.66 * wide * Math.sin((i * Math.PI) / 12)]);
    view.face(rim, COLORS.light, { opacity: 0.12 + v.lumens / 5000, bias: -150 });
    for (let i = 0; i < 24; i += 1) view.face([[0, at - 12, 0], rim[i], rim[i + 1]], COLORS.light, { opacity: 0.02 + v.lumens / 45000, bias: -100 });
    view.line([[0, 96, 0], [0, at + 24, 0]], COLORS.base, 2.5, { bias: 0 });
    view.cylinder([0, at + 12, 0], 8, 13, COLORS.metal, { bias: 20 });
    const glow = 1 + 0.02 * Math.sin(time * 8);
    if (v.lamp === 'cfl') {
      view.cylinder([0, at + 4, 0], 11, 9, '#f8fafc', { bias: 30 });
      view.line(Array.from({ length: 73 }, (_, i): Vec3 => [10 * Math.cos(i * 0.35), at + 3 - i * 0.36, 10 * Math.sin(i * 0.35)]), '#fefce8', 5, { bias: 50 });
    } else if (v.lamp === 'led') {
      view.cylinder([0, at - 2, 0], 13, 15, '#cbd5e1', { bias: 30 });
      for (let i = 0; i < 8; i += 1) view.line([[13.4 * Math.cos((i * Math.PI) / 4 + 0.2), at - 1, 13.4 * Math.sin((i * Math.PI) / 4 + 0.2)], [13.4 * Math.cos((i * Math.PI) / 4 + 0.2), at + 12, 13.4 * Math.sin((i * Math.PI) / 4 + 0.2)]], COLORS.base, 1.4, { bias: 40 });
      view.ball([0, at - 7, 0], 14 * glow, '#fefce8', { bias: 50 });
    } else {
      view.line(Array.from({ length: 25 }, (_, i): Vec3 => [-7 + (14 * i) / 24, at - 6 + 2 * Math.sin(i * 1.6), 0]), '#fff7ed', 2.4, { bias: 40 });
      view.ball([0, at - 6, 0], (v.lamp === 'halogen' ? 13 : 18) * glow, COLORS.light, { opacity: 0.55, bias: 60 });
    }
    view.ball([0, at - 7, 0], 26 * glow, COLORS.light, { opacity: 0.12, bias: 70 });
    // heat, drawn in proportion to the electric power
    const long = Math.min(38, watts() * 0.55);
    if (long > 3) for (const [x, z] of [[-1, 0], [1, 0], [-0.75, 1], [0.75, 1]]) view.arrow([22 * x, at + 2, 10 * z], [(22 + long) * x, at + 8 + long * 0.35, 10 * z], COLORS.heat, 2 + long / 16, { bias: 90 });
    view.paint(kit.layer);

    const top = niceMax(cost(12, LAMPS.bulb) / 1000);
    const { X, Y } = axes(kit, GRAPH, 12, top, 'bulan', 'biaya (ribu rupiah)');
    for (const [id, kind] of Object.entries(LAMPS)) kit.line(X(0), Y(0), X(12), Y(cost(12, kind) / 1000), id === v.lamp ? COLORS.light : COLORS.muted, id === v.lamp ? 2.6 : 1.2);
    kit.circle(X(months), Y(spent / 1000), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: lampu lain', 'k-muted', 'middle');

    kit.text(12, 18, `${lamp.name}: ${formatNumber(watts(), watts() < 10 ? 1 : 0)} W`, 'k-strong', 'start', COLORS.light);
    kit.text(388, 18, `Rp${formatNumber(spent, 0)}`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(months, 0)} bulan, ${formatNumber(v.lumens, 0)} lumen`, 'k-text');
    kit.text(200, 272, { bulb: 'Hampir semua energinya menjadi panas, bukan cahaya', halogen: 'Sedikit lebih baik, tetapi tetap lampu yang dipanaskan', cfl: 'Gas raksa memancar, lapisan putih membuatnya terlihat', led: 'Cahaya langsung dari semikonduktor, panasnya sedikit' }[v.lamp] ?? '', 'k-strong', 'middle', v.lamp === 'bulb' || v.lamp === 'halogen' ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Panah merah: makin panjang, makin banyak panas.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = lumen / efikasi = ${formatNumber(v.lumens, 0)} lm / ${formatNumber(lamp.efficacy, 0)} lm/W = <b>${formatNumber(watts(), 1)} W</b>`,
      items: [
        { label: 'Energi setahun', value: formatNumber((watts() * v.hours * 365) / 1000, 1), unit: 'kWh' },
        { label: 'Hemat dibanding lampu pijar', value: `Rp${formatNumber(cost(12, LAMPS.bulb) - cost(12), 0)}`, unit: 'per tahun' },
        { label: 'Umur lampu', value: formatNumber(lamp.life / (v.hours * 365), 1), unit: 'tahun' },
      ],
      note: 'Efikasi dan umur adalah nilai khas; bacalah angka di kemasan lampumu. Tarif listrik adalah contoh yang bisa diubah. Harga beli lampu tidak dihitung.',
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
