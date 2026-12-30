// Menengah level: how much of each metal holds the same charge, and how eagerly it gives electrons away.
import { ANODES, gramCharge, type AnodeKey } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import { film, GRAPH, texts } from './film';
import { axes, COLORS } from './view';

interface Values { metal: AnodeKey; capacity: number } // Ah

const KEYS = Object.keys(ANODES) as AnodeKey[];
const PLAY = 8;
const VERDICT: Record<AnodeKey, [string, 'good' | 'warn']> = {
  lithium: ['Paling ringan dan tegangannya tertinggi, tetapi reaktif', 'good'],
  sodium: ['Murah dan melimpah, tetapi lebih berat dan ionnya besar', 'good'],
  magnesium: ['Dua elektron tiap atom, tetapi ionnya sulit bergerak', 'warn'],
  aluminium: ['Tiga elektron tiap atom, tetapi tertutup lapisan oksida', 'warn'],
  zinc: ['Aman dengan air dan murah: dipakai di baterai alkalin', 'good'],
  lead: ['Sangat berat, tetapi murah dan tahan arus besar: aki', 'warn'],
};

export const createScene = (host: HTMLElement) =>
  film<Values>(host, 'Enam kubus logam yang menyimpan muatan sama, dan grafik kemudahan melepas elektron terhadap muatan tiap gram', { cx: 122, cy: 176, scale: 1, yaw: 0.3, pitch: 0.35 }, { metal: 'lithium', capacity: 4 }, PLAY, 2, (stage, v, time) => {
    const { kit, view } = stage;
    const chosen = ANODES[v.metal];
    const grams = (key: AnodeKey) => v.capacity / gramCharge(key);
    const side = (key: AnodeKey) => Math.cbrt(grams(key) / ANODES[key].density); // cm
    const scale = 21;
    const gap = 6;
    const total = KEYS.reduce((sum, key) => sum + side(key) * scale + gap, -gap);
    view.box([0, -4, 0], [total + 16, 6, 52], '#334155', { bias: -100 });
    let x = -total / 2;
    for (const key of KEYS) {
      const size = side(key) * scale;
      const picked = key === v.metal;
      const middle = x + size / 2;
      view.box([middle, size / 2, 0], [size, size, size], ANODES[key].color, { opacity: picked ? 1 : 0.45, bias: picked ? 10 : 0 });
      view.label([middle, 0, 26], picked ? 'k-strong' : 'k-muted', ANODES[key].symbol, { dy: 18, ...(picked ? { fill: COLORS.curve } : {}) });
      if (picked) {
        // one atom at a time turns into an ion and lets go of its electrons
        const p = (time * 0.6) % 1;
        const out = Math.max(0, p - 0.25) / 0.75;
        const y = size + 26;
        view.ball([middle, y, 0], 11 - 2.5 * Math.min(1, out * 3), out > 0 ? COLORS.ion : chosen.color, { bias: 60 });
        for (let e = 0; e < chosen.electrons; e += 1) {
          const angle = Math.PI / 2 + (e - (chosen.electrons - 1) / 2) * 1.1;
          const r = 13 + 30 * out;
          view.ball([middle + r * Math.cos(angle), y + r * Math.sin(angle), 0], 3.4, COLORS.electron, { opacity: 1 - 0.6 * out, bias: 70 });
        }
      }
      x += size + gap;
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 4, 4, 'muatan tiap gram (Ah)', 'daya lepas (V)');
    for (const key of KEYS) {
      const [px, py] = [X(gramCharge(key)), Y(-ANODES[key].potential)];
      const picked = key === v.metal;
      kit.circle(px, py, picked ? 5 : 3.4, picked ? COLORS.curve : ANODES[key].color, '#0f172a');
      kit.text(px, py - 8, ANODES[key].symbol, picked ? 'k-strong' : 'k-muted', 'middle');
    }
    kit.text(388, 240, 'kanan atas: paling ideal', 'k-muted', 'end', COLORS.good);

    const [status, tone] = VERDICT[v.metal];
    texts(stage, `${chosen.name}: ${formatNumber(Number(grams(v.metal).toPrecision(3)), 2)} gram`, `${chosen.electrons} elektron tiap atom`, `menyimpan ${formatNumber(v.capacity, 1)} Ah, E° = ${formatFixed(chosen.potential, 2).replace('-', '−')} V`, status, 'Ukuran keenam kubus sebanding. Atomnya tidak.', tone);
    return {
      formulaHtml: `massa = Q M / (n F) = ${formatNumber(v.capacity * 3600, 0)} × ${formatNumber(chosen.molar, 1)} / (${chosen.electrons} × 96.485) = <b>${formatNumber(Number(grams(v.metal).toPrecision(3)), 2)} g</b>`,
      items: [
        { label: 'Muatan tiap gram', value: formatFixed(gramCharge(v.metal), 2), unit: 'Ah/g' },
        { label: 'Potensial baku', value: formatFixed(chosen.potential, 2).replace('-', '−'), unit: 'V' },
        { label: 'Isi kubus', value: formatFixed(side(v.metal) ** 3, 2), unit: 'cm³' },
        { label: 'Dibanding litium', value: formatFixed(grams(v.metal) / grams('lithium'), 1), unit: 'kali massa' },
      ],
      note: 'Daya lepas = −E°, diukur terhadap elektrode hidrogen baku dalam air. Hanya logam kutub negatif yang dihitung; baterai utuh juga berisi kutub positif, elektrolit, dan wadah, jadi jauh lebih berat.',
    };
  });
