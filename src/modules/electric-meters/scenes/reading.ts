// Dasar level: a voltmeter goes beside the lamp, an ammeter goes in line, and the reading depends on the chosen range.
import { DIVISIONS, FUSE, shortCurrent } from '../../../core/physics/electric-meters';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, COLORS, stage } from './view';

interface Values {
  volts: number;
  ohms: number;
  meter: string;
  span: string;
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 196, scale: 1, yaw: 0.3, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Baterai, resistor, dan alat ukur jarum yang dipasang seri atau paralel, serta skala yang dibaca dari dekat', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { volts: 6, ohms: 20, meter: 'volt', span: 'large' };
  let time = 0;

  const draw = (): Readout => {
    const wrong = v.meter === 'wrong';
    const isVolt = v.meter === 'volt';
    const unit = isVolt ? 'V' : 'A';
    const range = isVolt ? (v.span === 'small' ? 5 : 15) : v.span === 'small' ? 0.25 : 1.5;
    const current = v.volts / v.ohms;
    const real = isVolt ? v.volts : wrong ? shortCurrent(v.volts) : current;
    const blown = wrong && real > FUSE;
    const over = !blown && real > range;
    const share = blown ? 0 : Math.min(1.06, real / range);
    const mark = share * DIVISIONS;
    const color = isVolt ? COLORS.volt : COLORS.amp;

    kit.clear();
    view.box([0, -4, 20], [190, 8, 110], '#1e293b', { bias: -400 });
    // battery and resistor
    view.box([-58, 9, 40], [34, 16, 16], COLORS.cell, { bias: 10 });
    view.box([-38, 9, 40], [6, 9, 9], '#e2e8f0', { bias: 11 });
    view.box([42, 8, 40], [40, 12, 12], COLORS.part, { bias: 10 });
    view.label([-58, 9, 48], 'k-text', `${formatNumber(v.volts, 1)} V`, { dy: 24 });
    view.label([42, 8, 48], 'k-text', `${formatNumber(v.ohms, 0)} Ω`, { dy: 22 });
    // meter
    view.box([0, 40, -22], [96, 76, 18], COLORS.case, { bias: -40 });
    const F = -12.5;
    view.face([[-42, 26, F], [42, 26, F], [42, 74, F], [-42, 74, F]], '#f8fafc', { bias: -20 });
    const dial = (part: number, r: number): Vec3 => [-r * Math.cos(Math.PI * (0.17 + 0.66 * part)), 30 + r * Math.sin(Math.PI * (0.17 + 0.66 * part)), F + 0.5];
    view.line(Array.from({ length: 21 }, (_, i) => dial(i / 20, 36)), '#0f172a', 1.6, { bias: -10 });
    view.line([dial(0, 0), dial(share, 34)], COLORS.needle, 2, { bias: -5 });
    view.label([0, 34, F], 'k-strong', unit, { dy: 5, fill: color });
    // wires
    const [L, R]: Vec3[] = [[-24, 8, -12], [24, 8, -12]];
    const outside: Vec3[] = [[62, 4, 40], [84, 4, 40], [84, 4, 66], [-88, 4, 66], [-88, 4, 40], [-75, 4, 40]];
    const inside: Vec3[] = [[-35, 4, 40], [22, 4, 40]];
    const series = v.meter === 'amp';
    const loop: Vec3[] = series ? [...outside, [-35, 4, 40], [-24, 4, 20], L, R, [24, 4, 20], [22, 4, 40], [62, 4, 40]] : [...outside, ...inside, [62, 4, 40]];
    view.line(outside, COLORS.wire, 2.6, { bias: -30 });
    if (series) for (const wire of [[[-35, 4, 40], [-24, 4, 20], L], [R, [24, 4, 20], [22, 4, 40]]] as Vec3[][]) view.line(wire, color, 2.6, { bias: 5 });
    else {
      view.line(inside, COLORS.wire, 2.6, { bias: -30 });
      for (const wire of [[[14, 4, 40], [-24, 4, 14], L], [[70, 4, 40], [40, 4, 10], R]] as Vec3[][]) view.line(wire, blown ? COLORS.warn : color, 2.2, { bias: 5 });
    }
    // the dots move faster for a larger current, but far faster than real electrons
    const flow = 0.03 + 0.3 * Math.min(1.2, current);
    for (let i = 0; i < 22; i += 1) view.ball(along(loop, i / 22 + time * flow), 2.4, COLORS.charge, { bias: 20 });
    if (blown) for (let i = 0; i < 8; i += 1) {
      const a = i * 0.785 + time * 3;
      view.line([[24 + 3 * Math.cos(a), 10 + 3 * Math.sin(a), -8], [24 + (9 + 3 * Math.sin(time * 20 + i)) * Math.cos(a), 10 + 11 * Math.sin(a), -8]], COLORS.warn, 2, { bias: 90 });
    }
    view.paint(kit.layer);

    // the scale from nearby
    const [cx, cy] = [326, 164];
    const spot = (part: number, r: number) => [cx - r * Math.cos(Math.PI * (0.12 + 0.76 * part)), cy - r * Math.sin(Math.PI * (0.12 + 0.76 * part))];
    for (let i = 0; i <= 50; i += 1) {
      const long = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4;
      const [a, b] = [spot(i / 50, 50), spot(i / 50, 50 + long)];
      kit.line(a[0], a[1], b[0], b[1], '#e2e8f0', i % 10 === 0 ? 1.6 : 0.8);
      if (i % 10 === 0) kit.text(spot(i / 50, 68)[0], spot(i / 50, 68)[1] + 4, String(i), 'k-muted', 'middle');
    }
    const tip = spot(share, 54);
    kit.line(cx, cy, tip[0], tip[1], COLORS.needle, 2);
    kit.circle(cx, cy, 4, COLORS.needle);
    kit.text(cx, 186, `batas ukur ${formatNumber(range, 2)} ${unit}`, 'k-text', 'middle');
    kit.text(cx, 202, blown ? 'jarum kembali ke 0' : over ? 'jarum mentok' : `jarum di ${formatNumber(mark, 1)}`, 'k-text', 'middle');

    kit.text(12, 18, blown ? 'Sekring putus' : over ? 'Tidak terbaca' : `Terbaca ${formatNumber(real, 2)} ${unit}`, 'k-strong', 'start', blown || over ? COLORS.warn : color);
    kit.text(388, 18, wrong ? 'amperemeter salah pasang' : isVolt ? 'voltmeter: paralel' : 'amperemeter: seri', 'k-strong', 'end', wrong ? COLORS.warn : '');
    kit.text(12, 34, `arus di resistor ${formatNumber(current, 2)} A`, 'k-text');
    kit.text(200, 272, blown ? `Arus ${formatNumber(real, 1)} A melewati alat: hubungan pendek` : over ? 'Lewat batas ukur: pilih batas yang lebih besar' : share < 0.15 ? 'Jarum hampir tidak bergerak: pilih batas yang lebih kecil' : 'Batas ukur cocok: jarum mudah dibaca', 'k-strong', 'middle', blown || over || share < 0.15 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik kuning: arah arus. Lajunya tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: blown ? `I = V / (r<sub>baterai</sub> + r<sub>alat</sub>) = ${formatNumber(v.volts, 1)} / (0,5 + 0,1) = <b>${formatFixed(real, 1)} A</b>` : over ? `${formatNumber(real, 2)} ${unit} &gt; batas ukur ${formatNumber(range, 2)} ${unit}` : `hasil = (angka jarum / 50) × batas ukur = (${formatNumber(mark, 1)} / 50) × ${formatNumber(range, 2)} = <b>${formatNumber(real, 2)} ${unit}</b>`,
      items: [
        { label: 'Nilai yang diukur', value: formatNumber(real, 2), unit },
        { label: 'Nilai tiap garis kecil', value: formatNumber(range / DIVISIONS, 3), unit },
        { label: 'Arus di resistor', value: formatNumber(current, 2), unit: 'A' },
      ],
      note: 'Bila dipasang benar, alat dianggap ideal: voltmeter tidak dilewati arus dan amperemeter tidak punya hambatan. Untuk salah pasang dipakai contoh hambatan baterai 0,5 Ω, hambatan alat 0,1 Ω, dan sekring 2 A.',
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
