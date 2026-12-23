// Lanjut level: the air in a tyre carries the load. The softer the tyre, the larger its patch on the road.
import { GRAVITY, type GroundKey, GROUNDS, patch } from '../../../core/physics/pressure';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  ground: GroundKey;
  mass: number; // kg
  tyres: number;
  air: number; // kPa
}

const MOST = 900; // kPa
const BIG = 0.12; // m2, more than a tyre can offer
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.45, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Roda menggelinding di atas tanah dengan bidang sentuhnya, serta grafik luas sentuh terhadap tekanan ban', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { ground: 'soil', mass: 1500, tyres: 4, air: 220 };
  let time = 0;

  const draw = (): Readout => {
    const ground = GROUNDS[v.ground];
    const area = patch(v.mass, v.tyres, v.air * 1000);
    const flat = area > BIG;
    const press = flat ? (v.mass * GRAVITY) / v.tyres / BIG / 1000 : v.air; // kPa under the tyre
    const holds = ground.holds / 1000;
    const sinks = press > holds;
    const sink = sinks ? Math.min(20, 5 + 9 * Math.log2(press / holds)) : 0;

    kit.clear();
    const road = -52;
    view.box([0, road - 12, 0], [200, 24, 84], ground.color, { bias: -300 });
    const r = 46;
    const squash = Math.min(9, 60 * Math.min(area, BIG));
    const y = road + r - squash - sink;
    const turn = time * 1.2;
    if (sinks) view.face([[-100, road + 0.4, -13], [0, road + 0.4, -13], [0, road + 0.4, 13], [-100, road + 0.4, 13]], '#1c1410', { bias: -200, opacity: 0.8 });
    view.wheel([0, y, 0], r, 24, '#334155', { turn: -turn, bias: 0 });
    view.wheel([0, y, 0], r * 0.55, 26, '#cbd5e1', { turn: -turn, bias: 2 });
    view.face([[-100, road - 24, 42.5], [100, road - 24, 42.5], [100, road, 42.5], [-100, road, 42.5]], ground.color, { opacity: 0.6, bias: 100 });
    for (let i = 0; i < 8; i += 1) {
      const x = 100 - ((time * 1.2 * r + i * 25) % 200);
      view.ball([x, road + 1.5, i % 2 === 0 ? 34 : -34], 2.6, '#e2e8f0', { bias: -10, opacity: 0.7 });
    }
    const load = 18 + 26 * Math.min(1, v.mass / v.tyres / 4000);
    view.arrow([0, y + 6 + load, 14], [0, y + 6, 14], COLORS.force, 6, { bias: 200 });
    // patch seen from below, true shape kept simple
    const side = Math.sqrt(Math.min(area, BIG)) * 110;
    view.face([[-side / 2, road - 0.5 - sink, 16 - side / 2], [side / 2, road - 0.5 - sink, 16 - side / 2], [side / 2, road - 0.5 - sink, 16 + side / 2], [-side / 2, road - 0.5 - sink, 16 + side / 2]], COLORS.press, { opacity: 0.9, bias: 150 });
    view.paint(kit.layer);

    const cm2 = (air: number) => patch(v.mass, v.tyres, air * 1000) * 1e4;
    const most = niceMax(Math.min(2000, cm2(100) * 1.02));
    const { X, Y } = axes(kit, GRAPH, MOST, most, 'tekanan ban (kPa)', 'luas sentuh (cm²)');
    kit.path(`M ${Array.from({ length: 81 }, (_, i) => i / 80).map((q) => 50 + q * (MOST - 50)).filter((p) => cm2(p) <= most).map((p) => `${X(p).toFixed(1)} ${Y(cm2(p)).toFixed(1)}`).join(' L ')}`, COLORS.press, 2.2);
    kit.circle(X(v.air), Y(Math.min(most, area * 1e4)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Luas sentuh ${formatNumber(area * 1e4, 0)} cm² tiap ban`, 'k-strong', 'start', COLORS.press);
    kit.text(388, 18, ground.name, 'k-strong', 'end', '#e9c08a');
    kit.text(12, 34, `beban tiap ban ${formatNumber(v.mass / v.tyres, 0)} kg`, 'k-text');
    kit.text(200, 272, flat ? 'Ban terlalu kempis untuk beban ini' : sinks ? 'Tanahnya tidak kuat: ban terbenam' : 'Tanahnya kuat menahan ban', 'k-strong', 'middle', flat || sinks ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Biru: bidang sentuh. Kuning: beban pada ban.', 'k-muted', 'middle');
    return {
      formulaHtml: `A = m g / (n p) = ${formatNumber(v.mass, 0)} × 9,81 / (${formatNumber(v.tyres, 0)} × ${formatNumber(v.air, 0)}.000) = <b>${formatNumber(area * 1e4, 0)} cm²</b>`,
      items: [
        { label: 'Tekanan pada tanah', value: formatFixed(press, 0), unit: 'kPa' },
        { label: 'Tanah ini tahan sampai', value: formatNumber(holds, 0), unit: 'kPa' },
        { label: 'Luas sentuh semua ban', value: formatNumber(area * v.tyres * 1e4, 0), unit: 'cm²' },
      ],
      note: 'Dinding ban dianggap lentur, sehingga tekanan pada jalan kira-kira sama dengan tekanan udara di dalam ban. Kekuatan tanah adalah contoh, dan satu ban dianggap paling banyak menyediakan 1.200 cm².',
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
