// Lanjut level: water leaves rising magma as bubbles; when the foam tears apart, magma turns into ash.
import { BREAK, breakDepth, bubbleDepth, gasShare, MAGMAS, pressureAt } from '../../../core/physics/tectonics';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, niceMax, stage } from './view';

interface Values {
  magma: string;
  water: number; // % of the mass
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 236, scale: 1, yaw: 0.25, pitch: 0.14 };
  const { kit, view, svg } = stage(host, 'Penampang saluran magma dengan gelembung yang membesar saat naik, dan grafik isi gas terhadap kedalaman', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { magma: 'rhyolite', water: 4 };
  let time = 0;

  const draw = (): Readout => {
    const magma = MAGMAS[v.magma];
    const start = bubbleDepth(magma, v.water);
    const tear = breakDepth(magma, v.water);
    const deep = niceMax((start * 1.15) / 1000) * 1000;
    const thin = magma.viscosity < 1000;
    const share = (depth: number) => gasShare(magma, v.water, depth);
    const swell = 1 / (1 - share(0));

    kit.clear();
    const H = 122;
    const at = (depth: number) => H * (1 - depth / deep);
    view.prism([[-95, 0], [-95, H - 8], [-52, H], [-14, H + 26], [-8, H + 26], [-8, 0]], -20, 40, COLORS.rock);
    view.prism([[95, 0], [95, H - 8], [52, H], [14, H + 26], [8, H + 26], [8, 0]], -20, 40, COLORS.rock);
    view.box([0, (H + 22) / 2, -7], [16, H + 22, 14], magma.color, { bias: 50 });
    view.box([0, -6, -20], [120, 12, 40], magma.color, { bias: 0 });
    for (let i = 0; i < 44; i += 1) {
      const part = (i * 0.7549 + time * 0.11) % 1;
      const depth = deep * (1 - part);
      const gas = share(depth);
      const x = 13 * (((i * 0.5698) % 1) - 0.5);
      if (depth < start && (depth > tear || thin)) view.ball([x, at(depth), 2], 0.8 + 3.4 * gas, COLORS.gas, { opacity: 0.9, bias: 60 });
      if (depth <= tear && !thin) view.ball([x, at(depth), 2], 1.7, COLORS.ash, { bias: 60 });
    }
    // what leaves the vent
    for (let i = 0; i < 46; i += 1) {
      const part = (i * 0.8192 + time * (thin ? 0.55 : 0.3)) % 1;
      const wide = ((i * 0.6711) % 1) - 0.5;
      if (thin) view.ball([wide * 70 * part, H + 26 + 92 * part * (1 - part), 14 * wide], 2.2, part < 0.6 ? COLORS.hot : COLORS.magma, { bias: 90 });
      else view.ball([wide * (12 + 74 * part * part), H + 26 + 40 * part, 26 * (((i * 0.5698) % 1) - 0.5) * part], 3 + 5 * part, COLORS.ash, { opacity: 0.85 - 0.45 * part, bias: 90 });
    }
    for (const [depth, name, color] of [[start, 'gelembung pertama', COLORS.gas], [tear, 'busa pecah', COLORS.warn]] as const) {
      view.line([[-9, at(depth), 3], [9, at(depth), 3]], color, 2, { bias: 100 });
      view.label([12, at(depth), 2], 'k-text', name, { dx: 4, dy: 4, anchor: 'start', fill: color });
    }
    view.paint(kit.layer);

    // gas share to the right, depth downwards
    const X = (part: number) => 284 + part * 98;
    const Y = (depth: number) => 72 + (depth / deep) * 130;
    kit.text(284, 54, 'isi gas (% volume)', 'k-muted');
    kit.path('M 284 202 V 72 H 384', 'var(--c-stage-muted)', 1);
    for (const part of [0, 0.5, 1]) kit.text(X(part), 67, String(part * 100), 'k-muted', 'middle');
    for (const depth of [0, deep / 2, deep]) kit.text(279, Y(depth) + 3.5, formatNumber(depth / 1000, 2), 'k-muted', 'end');
    kit.text(334, 218, 'ke bawah: kedalaman (km)', 'k-muted', 'middle');
    kit.line(X(BREAK), 72, X(BREAK), 202, COLORS.warn, 1.2, '4 3');
    kit.path(`M ${Array.from({ length: 121 }, (_, i) => deep * (i / 120) ** 2).map((depth) => `${X(share(depth)).toFixed(1)} ${Y(depth).toFixed(1)}`).join(' L ')}`, COLORS.gas, 2.2);
    const spot = deep * (1 - ((time * 0.11 + 0.35) % 1));
    kit.circle(X(share(spot)), Y(spot), 4.5, '#ffffff', '#0f172a');
    kit.text(334, 234, 'jingga: 75%, busa pecah', 'k-muted', 'middle');

    kit.text(12, 18, `Mengembang ${formatNumber(swell, 0)} kali`, 'k-strong', 'start', COLORS.warn);
    kit.text(388, 18, `gelembung mulai ${formatNumber(start / 1000, 2)} km`, 'k-strong', 'end', COLORS.gas);
    kit.text(12, 34, `${magma.name}, air ${formatNumber(v.water, 1)}%`, 'k-text');
    kit.text(200, 272, thin ? 'Encer: gelembung lolos, lava menyembur seperti air mancur' : 'Kental: gas terperangkap, magma meledak menjadi abu', 'k-strong', 'middle', thin ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'Kurva dihitung bila tidak ada gas yang lolos.', 'k-muted', 'middle');
    return {
      formulaHtml: `gelembung muncul saat n = s √p, jadi p = (n / s)<sup>2</sup> = <b>${formatNumber(pressureAt(magma, start) / 1e6, 1)} MPa</b>, pada kedalaman ${formatNumber(start / 1000, 2)} km`,
      items: [
        { label: 'Busa pecah pada', value: formatNumber(tear, 0), unit: 'm' },
        { label: 'Isi gas di permukaan', value: formatNumber(100 * share(0), 1), unit: '%' },
        { label: 'Suhu magma', value: formatNumber(magma.temperature, 0), unit: '°C' },
      ],
      note: 'Rumus kelarutan air ini berlaku untuk magma kaya silika; untuk basal hanya kasar. Magma basal biasanya berisi air lebih sedikit. Batas pecah 75% adalah patokan, dan karbon dioksida diabaikan. Lebar saluran dilebihkan.',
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
