// Menengah level: the force fixes the charge; the size of the block and whatever is connected fix the voltage.
import { MATERIALS, sparkVoltage, squeeze } from '../../../core/physics/piezoelectric';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, press, spark, stage } from './view';

interface Values {
  material: string;
  force: number; // N
  side: number; // mm
  thickness: number; // mm
  cable: number; // pF
}

const PLAY = 4;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const GAP = 3; // mm
const X0 = -58;

/** Volts as text with a sensible unit. */
const volt = (value: number) => (value >= 1000 ? `${formatNumber(value / 1000, 1)} kV` : `${formatNumber(value, value < 100 ? 1 : 0)} V`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 160, scale: 1, yaw: 0.36, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Balok piezoelektrik yang ditekan, tersambung ke celah percikan dan kapasitansi kabel, serta grafik tegangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { material: 'quartz', force: 2000, side: 10, thickness: 10, cable: 0 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const m = MATERIALS[v.material];
    const force = v.force * (played === null ? 1 : Math.min(1, time / 2));
    const area = (v.side / 1000) ** 2;
    const find = (cable: number, material = m, f = force) => squeeze(material, f, area, v.thickness / 1000, cable * 1e-12);
    const now = find(v.cable);
    const need = sparkVoltage(GAP / 1000);
    const jumped = now.voltage >= need;

    kit.clear();
    const w = 16 + v.side * 3.2;
    const h = 8 + v.thickness * 4.4;
    const low = -60;
    const top = low + h + 5;
    const tint = v.material === 'quartz' ? '#a5f3fc' : '#d6b98c';
    view.box([X0, low - 8, 0], [102, 8, 92], '#334155', { bias: -300 });
    view.box([X0, low, 0], [w + 6, 4, w + 6], COLORS.plate, { bias: -200 });
    view.box([X0, low + 2 + h / 2, 0], [w, h, w], tint, { opacity: v.material === 'quartz' ? 0.55 : 1, bias: -100 });
    view.box([X0, top, 0], [w + 6, 4, w + 6], COLORS.plate, { bias: 0 });
    // charge: how much is separated (log scale), then shared between the block and the cable
    const total = force > 0 ? Math.round(3 + 4 * Math.max(0, Math.log10(now.charge * 1e9))) : 0;
    const inCable = v.cable > 0 ? Math.min(total, Math.round((total * v.cable) / (v.cable + now.own * 1e12))) : 0;
    const edge = w / 2 + 3;
    for (let i = 0; i < total - inCable; i += 1) {
      const x = X0 - w / 2 + (w * (i + 0.5)) / (total - inCable);
      view.ball([x, top + 1, edge], 3.2, COLORS.minus, { bias: 120 });
      view.ball([x, low + 1, edge], 3.2, COLORS.plus, { bias: 120 });
    }

    const high = 50;
    view.line([[X0 + edge, top, 0], [2, high, 0], [84, high, 0], [84, 14, 0]], COLORS.wire, 2.2, { bias: 10 });
    view.line([[X0 + edge, low, 0], [84, low, 0], [84, -24, 0]], COLORS.wire, 2.2, { bias: 10 });
    view.line([[84, 15, 0], [84, 3, 0]], COLORS.plate, 5, { bias: 20 });
    view.line([[84, -24, 0], [84, -12, 0]], COLORS.plate, 5, { bias: 20 });
    if (jumped) spark(view, [84, 3, 0], [84, -12, 0], Math.floor(time * 9) + 1);
    view.label([84, high, 0], 'k-text', 'celah 3 mm', { dy: -7 });
    if (v.cable > 0) {
      const size = 14 + v.cable * 0.09;
      view.line([[34, high, 0], [34, -4, 0]], COLORS.wire, 2.2, { bias: 10 });
      view.line([[34, low, 0], [34, -18, 0]], COLORS.wire, 2.2, { bias: 10 });
      view.box([34, -18, 0], [size, 3, size], COLORS.plate, { bias: 20 });
      view.box([34, -5, 0], [size, 3, size], COLORS.plate, { bias: 40 });
      for (let i = 0; i < inCable; i += 1) {
        const x = 34 - size / 2 + (size * (i + 0.5)) / inCable;
        view.ball([x, -4, size / 2], 2.6, COLORS.minus, { bias: 130 });
        view.ball([x, -18, size / 2], 2.6, COLORS.plus, { bias: 130 });
      }
      view.label([34, low, 0], 'k-text', 'kabel', { dy: 15 });
    }
    press(view, X0, top + 4, force / 45, `${formatNumber(force, 0)} N`, -1);
    view.label([X0, low + 2 + h / 2, w / 2], 'k-strong', m.name, { dy: 4 });
    view.paint(kit.layer);

    const list = Object.values(MATERIALS);
    const peak = Math.max(...list.map((x) => find(0, x, v.force).voltage)) / 1000;
    const { X, Y } = axes(kit, GRAPH, 200, niceMax(Math.max(0.1, peak)), 'kapasitansi kabel (pF)', 'tegangan (kV)');
    list.forEach((x, k) => {
      const pts = Array.from({ length: 201 }, (_, i) => `${X(i).toFixed(1)} ${Y(find(i, x).voltage / 1000).toFixed(1)}`);
      kit.path(`M ${pts.join(' L ')}`, k === 0 ? '#67e8f9' : '#eab676', 2);
    });
    kit.circle(X(v.cable), Y(now.voltage / 1000), 4.5, '#ffffff', '#0f172a');
    kit.text(280, 240, 'kuarsa', 'k-text', 'start', '#67e8f9');
    kit.text(384, 240, 'PZT', 'k-text', 'end', '#eab676');

    const lost = v.cable > 0 && now.voltage < 0.1 * find(0).voltage;
    kit.text(12, 18, `Tegangan ${volt(now.voltage)}`, 'k-strong');
    kit.text(388, 18, jumped ? 'cukup untuk memercik' : 'belum memercik', 'k-strong', 'end', jumped ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `muatan ${formatNumber(now.charge * 1e9, 1)} nC`, 'k-text');
    kit.text(200, 272, force === 0 ? 'Belum ada gaya, belum ada muatan' : lost ? 'Hampir semua muatan pindah ke kabel, tegangannya jatuh' : jumped ? 'Tegangannya lebih dari 9 kV: percikan bisa melompat' : 'Tegangannya di bawah 9 kV: celah 3 mm belum tertembus', 'k-strong', 'middle', jumped ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Butir muatan hanya gambaran, jumlahnya tidak sebanding.', 'k-muted', 'middle');
    return {
      formulaHtml: `Q = d F = <b>${formatNumber(now.charge * 1e9, 1)} nC</b>, V = Q / (C + C<sub>kabel</sub>) = <b>${volt(now.voltage)}</b>`,
      items: [
        { label: 'Kapasitansi balok C', value: formatNumber(now.own * 1e12, 1), unit: 'pF' },
        { label: 'Energi listrik', value: formatNumber(now.energy * 1000, 3), unit: 'mJ' },
        { label: 'Tekanan pada balok', value: formatNumber(force / area / 1e6, 1), unit: 'MPa' },
      ],
      note: 'Muatan dianggap tidak bocor, jadi berlaku untuk tekanan yang cepat. Gaya tegak lurus muka yang tepat, dan sifat PZT dianggap tetap walaupun ditekan kuat.',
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
