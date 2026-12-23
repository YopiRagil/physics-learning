// Menengah level: a shunt beside the coil, or a resistor in front of it, widens the range of one small meter.
import { FULL_COIL, multiplier, shunt } from '../../../core/physics/electric-meters';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, axes, COLORS, niceMax, stage } from './view';

interface Values {
  kind: string;
  times: number;
  coil: number; // ohm
  load: number; // % of the new range
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 176, scale: 1, yaw: 0.25, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Kumparan alat ukur dengan hambatan paralel atau seri, titik arus yang terbagi, dan grafik hambatan tambahan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'amp', times: 10, coil: 50, load: 80 };
  let time = 0;

  const draw = (): Readout => {
    const amp = v.kind === 'amp';
    const extraOf = (times: number) => (amp ? shunt(v.coil, times) : multiplier(v.coil, times));
    const extra = extraOf(v.times);
    const full = amp ? v.times * FULL_COIL : v.times * FULL_COIL * v.coil;
    const now = (v.load / 100) * full;
    const inCoil = (v.load / 100) * FULL_COIL;
    const ohm = (value: number) => (value >= 1000 ? `${formatNumber(value / 1000, 2)} kΩ` : `${formatNumber(value, value < 10 ? 2 : 1)} Ω`);
    const show = (value: number) => `${formatNumber(value * 1000, value < 0.01 ? 2 : 1)} ${amp ? 'mA' : 'mV'}`;
    const big = (value: number) => (!amp && value >= 1 ? `${formatNumber(value, 2)} V` : show(value));

    kit.clear();
    view.box([0, -4, 0], [196, 8, 130], '#1e293b', { bias: -400 });
    // coil meter
    const coilAt: Vec3 = amp ? [0, 0, -30] : [-42, 0, 0];
    const [cx, , cz] = coilAt;
    view.box([cx, 24, cz - 10], [52, 40, 10], COLORS.case, { bias: -20 });
    view.face([[cx - 22, 14, cz - 4.5], [cx + 22, 14, cz - 4.5], [cx + 22, 41, cz - 4.5], [cx - 22, 41, cz - 4.5]], '#f8fafc', { bias: -10 });
    const a = Math.PI * (0.17 + (0.66 * v.load) / 100);
    view.line([[cx, 17, cz - 4], [cx - 21 * Math.cos(a), 17 + 21 * Math.sin(a), cz - 4]], COLORS.needle, 2, { bias: -5 });
    view.label([cx, 44, cz], 'k-text', `kumparan ${formatNumber(v.coil, 0)} Ω`, { dy: -7 });
    const dots = 40;
    if (amp) {
      const upper: Vec3[] = [[-92, 4, 0], [-50, 4, 0], [-50, 4, -30], [50, 4, -30], [50, 4, 0], [92, 4, 0]];
      const lower: Vec3[] = [[-92, 4, 0], [-50, 4, 0], [-50, 4, 36], [50, 4, 36], [50, 4, 0], [92, 4, 0]];
      view.line(upper, COLORS.wire, 1.8, { bias: -30 });
      view.line(lower, COLORS.wire, 4, { bias: -30 });
      view.box([0, 7, 36], [46, 12, 14], COLORS.part, { bias: 0 });
      view.label([0, 7, 42], 'k-text', `shunt ${ohm(extra)}`, { dy: 24 });
      if (v.load > 0) for (let i = 0; i < dots; i += 1) {
        // the coil gets one part in `times`
        const viaCoil = Math.floor((i + 1) / v.times) > Math.floor(i / v.times);
        view.ball(along(viaCoil ? upper : lower, i / dots + time * 0.12), 2.4, viaCoil ? COLORS.needle : COLORS.charge, { bias: 20 });
      }
    } else {
      const wire: Vec3[] = [[-92, 4, 0], [92, 4, 0]];
      view.line(wire, COLORS.wire, 1.8, { bias: -30 });
      view.box([42, 8, 0], [48, 14, 14], COLORS.part, { bias: 0 });
      view.label([42, 8, 7], 'k-text', `seri ${ohm(extra)}`, { dy: 24 });
      // voltage across each part as columns
      const tall = 74 * (v.load / 100);
      for (const [x, part, color] of [[-42, 1 / v.times, COLORS.needle], [42, 1 - 1 / v.times, COLORS.part]] as const) view.box([x, (tall * part) / 2, -44], [18, Math.max(0.5, tall * part), 10], color, { bias: -60 });
      if (v.load > 0) for (let i = 0; i < 12; i += 1) view.ball(along(wire, i / 12 + time * 0.08), 2.4, COLORS.charge, { bias: 20 });
    }
    view.paint(kit.layer);

    const top = niceMax(amp ? extraOf(2) : extraOf(100));
    const { X, Y } = axes(kit, GRAPH, 100, top, 'perbesaran batas (kali)', amp ? 'shunt (Ω)' : 'hambatan seri (Ω)');
    kit.path(`M ${Array.from({ length: 99 }, (_, i) => i + 2).map((n) => `${X(n).toFixed(1)} ${Y(extraOf(n)).toFixed(1)}`).join(' L ')}`, COLORS.part, 2.2);
    kit.circle(X(v.times), Y(extra), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${amp ? 'Shunt' : 'Resistor seri'} ${ohm(extra)}`, 'k-strong', 'start', COLORS.part);
    kit.text(388, 18, `batas ukur baru ${big(full)}`, 'k-strong', 'end');
    kit.text(12, 34, `sedang mengukur ${big(now)}`, 'k-text');
    kit.text(200, 272, amp ? `Hanya 1 dari ${formatNumber(v.times, 0)} bagian arus melewati kumparan` : `Kumparan hanya menanggung 1 dari ${formatNumber(v.times, 0)} bagian tegangan`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, amp ? 'Titik merah lewat kumparan, titik kuning lewat shunt.' : 'Batang: tegangan pada kumparan (merah) dan resistor seri (ungu).', 'k-muted', 'middle');
    return {
      formulaHtml: amp ? `R<sub>sh</sub> = R<sub>g</sub> / (n − 1) = ${formatNumber(v.coil, 0)} / (${formatNumber(v.times, 0)} − 1) = <b>${ohm(extra)}</b>` : `R<sub>s</sub> = (n − 1) R<sub>g</sub> = (${formatNumber(v.times, 0)} − 1) × ${formatNumber(v.coil, 0)} = <b>${ohm(extra)}</b>`,
      items: [
        { label: 'Arus di kumparan', value: formatNumber(inCoil * 1000, 2), unit: 'mA' },
        { label: amp ? 'Arus di shunt' : 'Tegangan di kumparan', value: amp ? formatNumber((now - inCoil) * 1000, 2) : formatNumber(inCoil * v.coil * 1000, 1), unit: amp ? 'mA' : 'mV' },
        { label: 'Hambatan seluruh alat', value: ohm(amp ? v.coil / v.times : v.coil * v.times) },
      ],
      note: 'Kumparan contoh menyimpang penuh pada 1 mA. Amperemeter yang baik berhambatan kecil, voltmeter yang baik berhambatan besar.',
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
