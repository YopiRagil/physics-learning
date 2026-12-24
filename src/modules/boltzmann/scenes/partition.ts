// Lanjut level: the weights e^(-E/kT) as blocks that stack up to Z, and energy, heat capacity or entropy against temperature.
import { peak, thermal, weight, type System } from '../../../core/physics/boltzmann';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, LEVEL_COLORS, niceMax, stage } from './view';

type Quantity = 'heat' | 'energy' | 'entropy';
interface Values {
  system: System;
  quantity: Quantity;
  x: number; // kT in units of the level step
  states: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const HOT = 3;
const COLD = 0.02;
const PLAY = 8; // s
const SHOWN = 8; // ladder steps drawn one by one
const UNIT = 30; // px for weight 1
const NAMES: Record<Quantity, string> = { heat: 'kapasitas kalor (k)', energy: 'energi (ε)', entropy: 'entropi (k)' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 146, scale: 1, yaw: 0.4, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Balok bobot setiap keadaan dan menara jumlahnya, dengan grafik kapasitas kalor, energi, atau entropi terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.15, 0.55] });
  let v: Values = { system: 'two', quantity: 'heat', x: 0.4, states: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const part = played === null ? 1 : played / PLAY;
    const x = COLD + (v.x - COLD) * part;
    const two = v.system === 'two';
    const g = two ? v.states : 1;
    const now = thermal(v.system, x, g);
    // one entry per state: its energy in steps
    const states = two ? [0, ...new Array<number>(g).fill(1)] : Array.from({ length: SHOWN }, (_, n) => n);

    kit.clear();
    const floor = -60;
    view.box([0, floor - 4, 0], [214, 6, 60], COLORS.slab, { bias: -400 });
    const gap = two ? 24 : 17;
    let stacked = floor;
    const tower = 82;
    const tint = (n: number, i: number) => LEVEL_COLORS[two ? (n === 0 ? 0 : 4 + i) : n];
    states.forEach((n, i) => {
      const w = weight(n, x);
      const left = -96 + i * gap;
      const tall = Math.max(0.6, UNIT * w);
      view.box([left, floor + tall / 2, 0], [gap - 6, tall, 22], tint(n, i), { bias: i });
      if (!two || i < 2) view.label([left, floor, 30], 'k-muted', two ? (n === 0 ? '0' : 'ε') : String(n), { dy: 14 });
      if (UNIT * w > 0.3) {
        view.box([tower, stacked + (UNIT * w) / 2, 0], [24, UNIT * w, 24], tint(n, i), { bias: 60 + i * 3 });
        stacked += UNIT * w;
      }
    });
    const rest = now.z * UNIT - (stacked - floor);
    if (!two && rest > 0.5) view.box([tower, stacked + rest / 2, 0], [24, rest, 24], '#94a3b8', { bias: 60 + SHOWN * 3 });
    view.label([tower, floor + now.z * UNIT, 0], 'k-strong', `Z = ${formatFixed(now.z, 2)}`, { dy: -14 });
    view.label([tower, floor, 30], 'k-text', 'jumlahnya', { dy: 16 });
    view.paint(kit.layer);

    const value = (at: number) => thermal(v.system, at, g)[v.quantity];
    const points = Array.from({ length: 101 }, (_, i) => COLD + ((HOT - COLD) * i) / 100);
    const limit = v.quantity === 'heat' ? (two ? null : 1) : v.quantity === 'energy' ? (two ? g / (1 + g) : null) : two ? Math.log(1 + g) : null;
    const { X, Y } = axes(kit, GRAPH, HOT, niceMax(Math.max(...points.map(value), limit ?? 0)), 'suhu kT/ε', NAMES[v.quantity]);
    kit.path(`M ${points.map((p) => `${X(p).toFixed(1)} ${Y(value(p)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    if (limit !== null) {
      kit.line(X(0), Y(limit), X(HOT), Y(limit), COLORS.packet, 1.2, '4 3');
      kit.text(326, 240, 'kuning: batas suhu tinggi', 'k-muted', 'middle', COLORS.packet);
    }
    kit.circle(X(x), Y(value(x)), 4, '#ffffff', '#0f172a');

    kit.text(12, 18, `kT = ${formatFixed(x, 2)} ε`, 'k-strong');
    const shown = v.quantity === 'heat' ? `C = ${formatFixed(now.heat, 3)} k` : v.quantity === 'energy' ? `⟨E⟩ = ${formatFixed(now.energy, 3)} ε` : `S = ${formatFixed(now.entropy, 3)} k`;
    kit.text(388, 18, shown, 'k-strong', 'end', COLORS.curve);
    kit.text(12, 34, two ? `dua tingkat, ${g} keadaan di atas` : 'tangga berjarak sama', 'k-text');
    const best = peak(g);
    const status = now.heat < 0.02 && x < 0.3 ? 'Terlalu dingin: hampir semua di keadaan terendah'
      : two ? (Math.abs(x - best) < 0.04 ? 'Kapasitas kalor berada di sekitar puncaknya'
        : x < best ? 'Tingkat atas mulai terisi, kapasitas kalornya naik' : 'Isi tingkat atas makin sulit bertambah, C turun')
      : now.heat < 0.9 ? 'Anak tangga mulai terisi, kapasitas kalornya naik' : 'Tangganya terasa rapat, kapasitas kalor mendekati k';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, two ? 'Tinggi balok: bobot e^(−E/kT). Tulisan di bawahnya: energi.' : 'Angka: energi dalam ε. Abu-abu: semua anak tangga di atas 7.', 'k-muted', 'middle');
    return {
      formulaHtml: two
        ? `Z = 1 + ${g} e<sup>−ε/kT</sup> = <b>${formatFixed(now.z, 3)}</b>`
        : `Z = 1 / (1 − e<sup>−ε/kT</sup>) = <b>${formatFixed(now.z, 3)}</b>`,
      items: [
        { label: 'Energi rata-rata ⟨E⟩', value: formatFixed(now.energy, 3), unit: 'ε' },
        { label: 'Kapasitas kalor C', value: formatFixed(now.heat, 3), unit: 'k' },
        { label: 'Entropi S', value: formatFixed(now.entropy, 3), unit: 'k' },
        { label: 'Peluang di keadaan terendah', value: formatNumber(100 / now.z, 1), unit: '%' },
      ],
      note: 'Semua besaran untuk satu partikel. Energi dihitung dari keadaan terendah, dan ε adalah jarak antartingkat.',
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
