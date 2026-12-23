// Lanjut level: the same rain on forest, village or city. Hard ground sends the water to the river at once.
import { type LandKey, LANDS, runoff } from '../../../core/physics/weather';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, niceMax, axes, stage } from './view';

interface Values {
  land: LandKey;
  rain: number; // mm/h
  lasting: number; // h
}

const PLAY = 10;
const AREA = 10e6; // m2
const HOURS = 12;
const FLOOD = 60; // m3/s that the river can carry, example
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 176, scale: 1, yaw: 0.45, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Lereng dengan hutan, desa, atau kota yang diguyur hujan dan sungai di bawahnya, serta grafik debit sungai', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { land: 'city', rain: 40, lasting: 2 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const land = LANDS[v.land];
    const flow = (hour: number) => runoff(v.land, v.rain, AREA, v.lasting * 3600, hour * 3600);
    const hour = played === null ? v.lasting : (HOURS * played) / PLAY;
    const now = flow(hour);
    const peak = flow(v.lasting);
    const raining = hour < v.lasting || (played === null && v.rain > 0);

    kit.clear();
    // slope from the back left down to the river on the right
    const ground = (x: number) => 46 - (x + 100) * 0.3;
    view.face([[-100, 46, -44], [40, 4, -44], [40, 4, 44], [-100, 46, 44]], land.color, { bias: -300 });
    view.face([[-100, 46, 44], [40, 4, 44], [40, -22, 44], [-100, -22, 44]], '#78350f', { bias: -280 });
    view.box([70, -17, 0], [60, 10, 88], '#57534e', { bias: -290 });
    view.box([97, -8, 0], [10, 28, 88], '#78716c', { bias: 40 });
    const level = Math.min(24, 3 + 14 * (now / FLOOD));
    const over = now > FLOOD;
    view.box([66, -12 + level / 2, 0], [52, level, 87], over ? '#b45309' : COLORS.sea, { bias: -100, opacity: 0.9 });
    for (let i = 0; i < 5; i += 1) view.line([[48 + i * 9, -12 + level + 0.5, -40 + ((time * (12 + now * 0.4) + i * 31) % 70)], [48 + i * 9, -12 + level + 0.5, -30 + ((time * (12 + now * 0.4) + i * 31) % 70)]], '#e0f2fe', 1.6, { bias: 20 });
    for (let i = 0; i < 12; i += 1) {
      const [x, z] = [-88 + (i % 4) * 32 + (Math.floor(i / 4) % 2) * 10, -30 + Math.floor(i / 4) * 30];
      const y = ground(x);
      const tree = v.land === 'forest' || (v.land === 'village' && i % 3 !== 0);
      if (tree) {
        view.line([[x, y, z], [x, y + 9, z]], '#78350f', 3, { bias: 30 });
        view.ball([x, y + 15, z], 9, '#16a34a', { bias: 32 });
      } else {
        const tall = v.land === 'city' ? 16 + ((i * 7) % 5) * 5 : 9;
        view.box([x, y + tall / 2 - 3, z], [16, tall + 6, 15], v.land === 'city' ? '#94a3b8' : '#f59e0b', { bias: 30 });
      }
    }
    if (raining) for (let i = 0; i < 12 + v.rain * 0.5; i += 1) {
      const q = (time * 1.4 + i * 0.618) % 1;
      const x = -98 + ((i * 0.755) % 1) * 150;
      const top = 112;
      const y = top - q * (top - Math.max(0, ground(x)));
      view.line([[x, y, -20 + ((i * 0.37) % 1) * 50], [x - 1.5, y - 8, -20 + ((i * 0.37) % 1) * 50]], COLORS.rain, 1.4, { bias: 150, opacity: 0.8 });
    }
    // water running down the slope
    const drops = Math.round(Math.min(22, now * 0.25));
    for (let i = 0; i < drops; i += 1) {
      const x = -96 + ((time * (v.land === 'city' ? 60 : 22) + i * 53) % 134);
      view.ball([x, ground(x) + 1, 38 - ((i * 0.618) % 1) * 76], 2, '#e0f2fe', { bias: 25 });
    }
    view.paint(kit.layer);

    const most = niceMax(Math.max(FLOOD * 1.2, peak * 1.05));
    const { X, Y } = axes(kit, GRAPH, HOURS, most, 'jam sejak hujan mulai', 'debit sungai (m³/s)');
    kit.line(X(0), Y(FLOOD), X(HOURS), Y(FLOOD), COLORS.bad, 1.2, '4 4');
    kit.text(X(HOURS), Y(FLOOD) - 5, 'batas sungai', 'k-muted', 'end', COLORS.bad);
    kit.path(`M ${Array.from({ length: 121 }, (_, i) => i / 120).map((q) => HOURS * q).map((h) => `${X(h).toFixed(1)} ${Y(flow(h)).toFixed(1)}`).join(' L ')}`, COLORS.rain, 2.2);
    kit.circle(X(hour), Y(now), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Debit sungai ${formatFixed(now, 0)} m³/s`, 'k-strong', 'start', over ? COLORS.bad : COLORS.rain);
    kit.text(388, 18, land.name, 'k-strong', 'end');
    kit.text(12, 34, `jam ke-${formatFixed(hour, 1)}, hujan ${raining ? `${formatNumber(v.rain, 0)} mm/jam` : 'sudah berhenti'}`, 'k-text');
    kit.text(200, 272, over ? 'Banjir: air melebihi yang bisa ditampung sungai' : peak > FLOOD ? 'Sungai masih menampung airnya saat ini' : 'Sungai mampu menampung seluruh airnya', 'k-strong', 'middle', over ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Daerah yang diguyur hujan seluas 10 km².', 'k-muted', 'middle');
    return {
      formulaHtml: `debit paling besar yang mungkin = C i A = ${formatNumber(land.share, 2)} × ${formatNumber(v.rain, 0)} mm/jam × 10 km² = <b>${formatFixed((land.share * (v.rain / 1000) * AREA) / 3600, 0)} m³/s</b>`,
      items: [
        { label: 'Puncak debit', value: formatFixed(peak, 0), unit: 'm³/s' },
        { label: 'Bagian hujan yang mengalir', value: formatFixed(100 * land.share, 0), unit: '%' },
        { label: 'Air yang masuk sungai', value: formatFixed((land.share * v.rain * v.lasting * AREA) / 1e9, 2), unit: 'juta m³' },
        { label: 'Hujan seluruhnya', value: formatNumber(v.rain * v.lasting, 0), unit: 'mm' },
      ],
      note: 'Bagian air yang mengalir (C), lama air tertahan, dan batas sungai 60 m³/s adalah contoh, bukan data daerah tertentu.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
