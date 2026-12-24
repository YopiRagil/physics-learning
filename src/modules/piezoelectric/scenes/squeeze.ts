// Dasar level: squeezing shifts the ions, the faces become charged and a spark can jump; a voltage changes the length instead.
import { AIR_BREAKDOWN, LIGHTER, MATERIALS, sparkVoltage, squeeze, stretch } from '../../../core/physics/piezoelectric';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, press, signed, spark, stage } from './view';

interface Values {
  mode: string;
  force: number; // N
  gap: number; // mm
  voltage: number; // V
}

const PLAY = 4;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const X0 = -52; // middle of the crystal, px

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 160, scale: 1, yaw: 0.32, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kristal di antara dua pelat logam yang ditekan atau diberi tegangan, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mode: 'press', force: 800, gap: 3, voltage: 1000 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const pressing = v.mode === 'press';
    const rod = MATERIALS.pzt;
    const part = played === null ? 1 : Math.min(1, time / 1.6);
    const force = v.force * part;
    const now = squeeze(rod, force, LIGHTER.area, LIGHTER.thickness);
    const need = sparkVoltage(v.gap / 1000);
    const jumped = pressing && now.voltage >= need;
    const volts = played === null ? v.voltage : v.voltage * Math.sin((2 * Math.PI * time) / 2);
    const length = stretch(rod, volts) * 1e6; // µm

    // `push` runs from -1 (longest) to 1 (shortest), drawn far too large
    const push = pressing ? force / 1000 : -volts / 1000;
    const half = 46 - 9 * push;
    const wide = 1 + 0.05 * push;

    kit.clear();
    view.box([X0, -64, 0], [104, 8, 66], '#334155', { bias: -320 });
    const low = -56;
    const top = low + 2 * half;
    view.box([X0, low, 0], [90, 5, 54], COLORS.plate, { bias: -260 });
    view.box([X0, low + half, 0], [84 * wide, 2 * half - 5, 50], COLORS.crystal, { opacity: 0.38, bias: -150 });
    view.box([X0, top, 0], [90, 5, 54], COLORS.plate, { bias: 40 });

    // four simplified cells: three positive and three negative ions on a ring
    for (const cx of [-21, 21]) for (const cy of [-0.25, 0.25]) {
      const mid: Vec3 = [X0 + cx * wide, low + half + cy * (2 * half - 6), 0];
      const r = 18;
      const ion = (k: number): Vec3 => {
        const a = Math.PI / 2 + (k * Math.PI) / 3;
        const tip = k === 0 ? -0.5 * push : k === 3 ? 0.5 * push : 0; // the two tips move in, the rest only spreads
        const side = k === 0 || k === 3 ? 1 : 1 + 0.18 * push;
        return [mid[0] + r * Math.cos(a) * side, mid[1] + r * (Math.sin(a) + tip), 0];
      };
      const ring = Array.from({ length: 7 }, (_, k) => ion(k % 6));
      view.line(ring, '#94a3b8', 1.2, { bias: 60 });
      for (let k = 0; k < 6; k += 1) view.ball(ion(k), 5, k % 2 === 0 ? COLORS.plus : COLORS.minus, { bias: 80 });
    }

    // charge on the faces
    const count = Math.round(Math.abs(push) * 7);
    for (let i = 0; i < count; i += 1) {
      const x = X0 - 38 + (76 * (i + 0.5)) / count;
      view.ball([x, top + 2, 27], 3.4, push > 0 ? COLORS.minus : COLORS.plus, { bias: 120 });
      view.ball([x, low + 1, 27], 3.4, push > 0 ? COLORS.plus : COLORS.minus, { bias: 120 });
    }

    const wireTop = 44;
    if (pressing) {
      const open = v.gap * 5;
      const mouth = -4;
      view.line([[X0 + 45, top, 0], [34, wireTop, 0], [62, wireTop, 0], [62, mouth + open / 2 + 8, 0]], COLORS.wire, 2.4, { bias: 20 });
      view.line([[X0 + 45, low, 0], [62, low, 0], [62, mouth - open / 2 - 8, 0]], COLORS.wire, 2.4, { bias: 20 });
      view.line([[62, mouth + open / 2 + 9, 0], [62, mouth + open / 2, 0]], COLORS.plate, 5, { bias: 30 });
      view.line([[62, mouth - open / 2 - 9, 0], [62, mouth - open / 2, 0]], COLORS.plate, 5, { bias: 30 });
      view.cylinder([88, -64, 0], 6, 40, COLORS.steel, { bias: 25 });
      if (jumped) {
        spark(view, [62, mouth + open / 2, 0], [62, mouth - open / 2, 0], Math.floor(time * 9) + 1);
        const f = 1 + 0.07 * Math.sin(time * 17);
        const flame = (w: number, h: number): Vec3[] => Array.from({ length: 21 }, (_, i) => {
          const s = (i / 20) * 2 * Math.PI;
          return [88 + w * Math.sin(s) * (1 + 0.55 * Math.cos(s)), -24 + (h * f * (1 - Math.cos(s))) / 2, 0];
        });
        view.face(flame(9, 46), '#3b82f6', { opacity: 0.85, bias: 150 });
        view.face(flame(5, 26), '#fde68a', { opacity: 0.9, bias: 151 });
      } else {
        for (let i = 0; i < 4; i += 1) view.ball([88 + 3 * Math.sin(i * 2 + time * 3), -20 + ((i * 11 + time * 20) % 44), 0], 1.8, '#94a3b8', { bias: 40, opacity: 0.6 });
      }
      view.label([62, mouth, 0], 'k-text', `${formatNumber(v.gap, 1)} mm`, { dx: -10, dy: 4, anchor: 'end' });
      view.label([88, -64, 0], 'k-text', 'gas', { dy: 15 });
      view.box([X0, top + 12, 0], [44, 18, 34], COLORS.steel, { bias: 90 });
      press(view, X0, top + 24, 44 * (force / 1000), `${formatNumber(force, 0)} N`);
    } else {
      view.line([[X0 + 45, top, 0], [34, wireTop, 0], [70, wireTop, 0], [70, 14, 0]], COLORS.wire, 2.4, { bias: 20 });
      view.line([[X0 + 45, low, 0], [70, low, 0], [70, -24, 0]], COLORS.wire, 2.4, { bias: 20 });
      view.box([70, -4, 0], [44, 38, 26], '#475569', { bias: 60 });
      view.label([70, -4, 13], 'k-strong', `${signed(volts, 0)} V`, { dy: 4, fill: COLORS.spark });
      view.label([70, 15, 0], 'k-text', 'sumber listrik', { dy: 54 });
      const rest = low + 92;
      view.line([[X0 - 60, rest, 27], [X0 + 60, rest, 27]], '#e2e8f0', 1.2, { dash: '4 3', bias: 250 });
      view.label([X0, rest, 0], 'k-text', 'panjang semula', { dy: top > rest ? -34 : -16 });
    }
    view.paint(kit.layer);

    if (pressing) {
      const { X, Y } = axes(kit, GRAPH, 1000, 16, 'gaya tekan (N)', 'tegangan (kV)');
      const slope = squeeze(rod, 1, LIGHTER.area, LIGHTER.thickness).voltage / 1000;
      kit.line(276, Y(need / 1000), 384, Y(need / 1000), COLORS.spark, 1.2, '4 3');
      kit.path(`M ${X(0)} ${Y(0)} L ${X(1000)} ${Y(1000 * slope)}`, COLORS.good, 2);
      kit.circle(X(force), Y(force * slope), 4.5, '#ffffff', '#0f172a');
      kit.text(326, 240, 'putus-putus: batas percikan', 'k-muted', 'middle');
      const kv = now.voltage / 1000;
      kit.text(12, 18, `Tegangan ${formatNumber(kv, 1)} kV`, 'k-strong');
      kit.text(388, 18, jumped ? 'memercik' : 'belum memercik', 'k-strong', 'end', jumped ? COLORS.good : COLORS.warn);
      kit.text(12, 34, `perlu ${formatNumber(need / 1000, 1)} kV untuk celah ${formatNumber(v.gap, 1)} mm`, 'k-text');
      kit.text(200, 272, force === 0 ? 'Tanpa tekanan, kedua muka kristal tidak bermuatan' : jumped ? 'Percikan melompati celah dan menyalakan gas' : 'Muatan sudah terpisah, tetapi tegangannya belum cukup', 'k-strong', 'middle', jumped ? COLORS.good : COLORS.warn);
      kit.text(200, 288, 'Merah: ion positif, biru: negatif. Perubahan bentuk dilebihkan.', 'k-muted', 'middle');
    } else {
      const mid = GRAPH.y + GRAPH.height / 2;
      const X = (u: number) => GRAPH.x + GRAPH.width * (0.5 + u / 2000);
      const Y = (d: number) => mid - (d / 0.4) * (GRAPH.height / 2);
      kit.line(GRAPH.x, mid, GRAPH.x + GRAPH.width, mid, 'var(--c-stage-muted)', 1);
      kit.line(X(0), GRAPH.y, X(0), GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 1);
      kit.text(256, 54, 'perubahan panjang (µm)', 'k-muted');
      for (const d of [0.4, -0.4]) kit.text(X(0) - 5, Y(d) + (d > 0 ? 8 : 0), signed(d, 1), 'k-muted', 'end');
      kit.text(X(-1000), mid + 14, '−1000', 'k-muted', 'middle');
      kit.text(X(1000), mid + 14, '1000', 'k-muted', 'middle');
      kit.text(330, 224, 'tegangan (V)', 'k-muted', 'middle');
      kit.path(`M ${X(-1000)} ${Y(stretch(rod, -1000) * 1e6)} L ${X(1000)} ${Y(stretch(rod, 1000) * 1e6)}`, COLORS.good, 2);
      kit.circle(X(volts), Y(length), 4.5, '#ffffff', '#0f172a');
      kit.text(12, 18, `Tegangan ${signed(volts, 0)} V`, 'k-strong');
      kit.text(388, 18, `${length > 0.0005 ? '+' : ''}${signed(length, 2)} µm`, 'k-strong', 'end', COLORS.good);
      kit.text(12, 34, played === null ? 'tegangan tetap' : 'tegangan bolak-balik', 'k-text');
      kit.text(200, 272, Math.abs(volts) < 1 ? 'Tanpa tegangan, panjangnya tidak berubah' : length > 0 ? 'Tegangan ini memanjangkan kristal' : 'Tegangan terbalik memendekkan kristal', 'k-strong', 'middle', COLORS.good);
      kit.text(200, 288, 'Merah: ion positif, biru: negatif. Perubahan bentuk dilebihkan.', 'k-muted', 'middle');
    }
    return {
      formulaHtml: pressing
        ? `tegangan saat ditekan = <b>${formatNumber(now.voltage / 1000, 1)} kV</b>, batas percikan = ${formatNumber(AIR_BREAKDOWN / 1e6, 0)} kV/mm × ${formatNumber(v.gap, 1)} mm = <b>${formatNumber(need / 1000, 1)} kV</b>`
        : `perubahan panjang = d × V = 374 × 10<sup>−12</sup> m/V × ${signed(volts, 0)} V = <b>${signed(length, 2)} µm</b>`,
      items: pressing
        ? [
            { label: 'Muatan di tiap muka', value: formatNumber(now.charge * 1e9, 0), unit: 'nC' },
            { label: 'Energi listrik', value: formatNumber(now.energy * 1000, 2), unit: 'mJ' },
          ]
        : [{ label: 'Panjang kristal semula', value: '10', unit: 'mm' }],
      note: 'Kristal contoh: batang keramik PZT bergaris tengah 5 mm dan panjang 10 mm. Susunan ionnya disederhanakan. Tegangan ditulis seolah belum ada percikan; begitu memercik, tegangannya turun.',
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
