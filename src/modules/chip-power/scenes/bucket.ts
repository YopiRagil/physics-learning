// Dasar level: one switch that fills and empties a bucket of charge, and a chip next to a hotplate.
import { CHIP_AREA, dynamicPower, HOTPLATE, SWITCH_CAP, tickEnergy } from '../../../core/physics/chip-power';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, heat, niceMax, part, runner, span, stage } from './view';

interface Values { topic: 'bucket' | 'chip'; clock: number; volts: number; busy: number }

const SLOW = 5e9; // one second on screen shows 0.2 ns of the switch

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 214, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Ember muatan yang diisi dan dikosongkan, atau cip di sebelah kompor listrik, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.5, pitch: [0.12, 0.7] });

  const bucket = (v: Values, t: number): Readout => {
    const ticks = Math.max(0, t) * ((v.clock * 1e9) / SLOW);
    const phase = part(ticks);
    const filling = phase < 0.5;
    const p = (filling ? phase : phase - 0.5) * 2;
    const level = filling ? 1 - Math.exp(-5 * p) : Math.exp(-5 * p);
    const flow = Math.exp(-5 * p);
    const tall = 78 * v.volts;
    view.box([0, -3, 0], [214, 6, 76], COLORS.ground, { bias: -900 });
    // supply tank on the left at a fixed level, bucket in the middle, empty drain on the right
    view.box([-78, tall / 2, 0], [42, tall, 42], COLORS.charge, { bias: -40 });
    view.box([-78, 55, 0], [46, 110, 46], COLORS.metal, { opacity: 0.18, bias: 30 });
    if (level > 0.01) view.box([0, (tall * level) / 2, 0], [34, tall * level, 34], COLORS.charge, { bias: -20 });
    view.box([0, 55, 0], [38, 110, 38], COLORS.metal, { opacity: 0.18, bias: 30 });
    view.box([78, 3, 0], [46, 6, 46], COLORS.charge, { bias: -20 });
    for (const [x, open] of [[-37, filling], [39, !filling]] as const) {
      view.box([x, 7, 0], [36, 9, 12], open ? COLORS.on : '#64748b', { bias: 10 });
      if (!open) view.box([x, 11, 0], [5, 22, 16], COLORS.hot, { bias: 40 });
      else if (flow > 0.05 && t >= 0) {
        for (let i = 0; i < 4; i += 1) view.ball([x - 16 + 32 * part(i / 4 + t * 1.6), 7, 7], 3, COLORS.charge, { bias: 90 });
        heat(view, [x, 14, 0], 20, 54, Math.round(9 * flow * v.volts ** 2), t, x + 99);
      }
    }
    view.label([-78, 110, 0], 'k-text', 'catu daya', { dy: -10 });
    view.label([0, 110, 0], 'k-text', 'ember muatan', { dy: -10 });
    view.label([78, 6, 0], 'k-text', 'tanah', { dy: -14 });
    view.paint(kit.layer);

    const energy = tickEnergy(SWITCH_CAP, v.volts) * 1e15;
    const { X, Y } = axes(kit, GRAPH, 1.4, 2, 'tegangan (V)', 'panas tiap detak (fJ)');
    kit.path(curve(span(0, 1.4).map((u) => [X(u), Y(u * u)])), COLORS.heat, 2.2);
    kit.circle(X(v.volts), Y(energy), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, `Detak ${formatNumber(v.clock, 1)} GHz, ${formatNumber(v.volts, 1)} V`, 'k-strong');
    kit.text(388, 18, `${formatNumber(energy, 2)} fJ tiap detak`, 'k-strong', 'end', COLORS.heat);
    kit.text(12, 34, `detak ke-${formatNumber(Math.floor(ticks) + 1, 0)}, diperlambat ${formatNumber(SLOW / 1e9, 0)} miliar kali`, 'k-text');
    kit.text(200, 272, t < 0 ? 'Tekan Mulai: ember diisi lalu dikosongkan tiap detak' : filling ? 'Mengisi: separuh energi menjadi panas di sakelar kiri' : 'Mengosongkan: separuh lagi menjadi panas di sakelar kanan', 'k-strong', 'middle', filling ? COLORS.warn : COLORS.bad);
    kit.text(200, 288, 'Hijau: jalan terbuka. Palang merah: jalan tertutup.', 'k-muted', 'middle');
    const watt = dynamicPower(SWITCH_CAP, v.volts, v.clock * 1e9) * 1e6;
    return {
      formulaHtml: `panas tiap detik = panas tiap detak × banyak detak = ${formatNumber(energy, 2)} fJ × ${formatNumber(v.clock, 1)} miliar = <b>${formatNumber(watt, 2)} µW</b>`,
      items: [
        { label: 'Panas tiap detak', value: formatNumber(energy, 2), unit: 'fJ' },
        { label: 'Detak tiap detik', value: formatNumber(v.clock, 1), unit: 'miliar' },
        { label: 'Panas satu sakelar', value: formatNumber(watt, 2), unit: 'µW' },
      ],
      note: '1 fJ (femtojoule) adalah sepersejuta miliar joule. Ember adalah perumpamaan untuk kapasitansi 1 fF, nilai contoh.',
    };
  };

  const chip = (v: Values, t: number): Readout => {
    const cap = v.busy * 1e6 * SWITCH_CAP;
    const at = (ghz: number) => dynamicPower(cap, v.volts, ghz * 1e9) / CHIP_AREA;
    const flux = at(v.clock);
    const watt = flux * CHIP_AREA;
    const clock = Math.max(0, t);
    view.box([0, -3, 0], [214, 6, 96], COLORS.ground, { bias: -900 });
    view.box([-52, 5, 0], [78, 10, 78], COLORS.board, { bias: -60 });
    const warm = clamp(flux / 120);
    view.box([-52, 14, 0], [56, 8, 56], warm > 0.66 ? '#dc2626' : warm > 0.33 ? '#c2570c' : COLORS.chip, { bias: -30 });
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) {
      const lit = part(clock * v.clock * 0.6 + i * 0.13 + j * 0.29) < 0.5 && (i * 4 + j) * 7 % 16 < (v.busy / 40) * 16;
      const [x, z] = [-52 + (i - 1.5) * 13, (j - 1.5) * 13];
      view.face([[x - 5, 18.3, z - 5], [x + 5, 18.3, z - 5], [x + 5, 18.3, z + 5], [x - 5, 18.3, z + 5]], lit ? COLORS.mark : '#334155', { bias: 20 });
    }
    view.box([54, 10, 0], [56, 20, 56], COLORS.plate, { bias: -30 });
    heat(view, [-52, 20, 0], 52, 118, Math.round(flux / 3), clock, 1);
    heat(view, [54, 22, 0], 52, 118, Math.round(HOTPLATE / 3), clock, 700);
    view.label([-52, 0, 39], 'k-text', '1 cm² cip', { dy: 20 });
    view.label([54, 0, 39], 'k-text', '1 cm² kompor', { dy: 20 });
    view.paint(kit.layer);

    const top = niceMax(Math.max(at(5), 12));
    const { X, Y } = axes(kit, GRAPH, 5, top, 'detak (GHz)', 'panas (W/cm²)');
    kit.path(curve([[X(0), Y(0)], [X(5), Y(at(5))]]), COLORS.heat, 2.2);
    kit.line(X(0), Y(HOTPLATE), X(5), Y(HOTPLATE), COLORS.bad, 1.4, '4 3');
    kit.circle(X(v.clock), Y(flux), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'merah: kompor listrik', 'k-muted', 'middle', COLORS.bad);
    const times = flux / HOTPLATE;
    const more = times > 1;
    kit.text(12, 18, `Cip ${formatNumber(watt, 1)} W`, 'k-strong');
    kit.text(388, 18, `${formatNumber(flux, 1)} W tiap cm²`, 'k-strong', 'end', more ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `${formatNumber(v.clock, 1)} GHz, ${formatNumber(v.volts, 1)} V, ${v.busy} juta sakelar bekerja`, 'k-text');
    kit.text(200, 272, more ? `Tiap cm² cip ${formatNumber(times, 1)} kali kompor: butuh pendingin` : `Tiap cm² cip hanya ${formatNumber(times, 2)} kali kompor`, 'k-strong', 'middle', more ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Banyak bola sebanding dengan panas dari tiap cm².', 'k-muted', 'middle');
    return {
      formulaHtml: `${v.busy} juta × ${formatNumber(tickEnergy(1, v.volts), 2)} fJ × ${formatNumber(v.clock, 1)} miliar detak/s = <b>${formatNumber(watt, 1)} W</b>`,
      items: [
        { label: 'Panas seluruh cip', value: formatNumber(watt, 1), unit: 'W' },
        { label: 'Panas tiap cm² cip', value: formatNumber(flux, 1), unit: 'W/cm²' },
        { label: 'Panas tiap cm² kompor', value: formatNumber(HOTPLATE, 1), unit: 'W/cm²' },
      ],
      note: 'Contoh: cip 1,5 cm² dan kompor 1.500 W bergaris tengah 18 cm. Yang dibandingkan adalah panas tiap cm², bukan suhunya.',
    };
  };

  const run = runner<Values>({ topic: 'bucket', clock: 3, volts: 1, busy: 20 }, () => -1, (v, t) => {
    kit.clear();
    return v.topic === 'bucket' ? bucket(v, t) : chip(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
