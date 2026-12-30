// Lanjut level: solids that hold lithium ions. The pair sets the voltage and the energy per kilogram; the shape sets how ions travel.
import { HOSTS, hostPair, type HostKey } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Vec3, View3d } from '../../../core/view3d';
import { film, GRAPH, texts } from './film';
import { COLORS, wire } from './view';

interface Values { anode: 'graphite' | 'titanate' | 'metal'; cathode: 'cobalt' | 'phosphate' }

const PLAY = 10;
const IONS = 12;
const smooth = (p: number) => { const q = Math.min(1, Math.max(0, p)); return q * q * (3 - 2 * q); };
/** Rest place of ion i in the solid on this side. */
const place = (i: number, side: number): Vec3 => [side * (40 + 18 * (i % 3)), -20 + 20 * (Math.floor(i / 3) % 2) + (i >= 6 ? 20 : 0) * (Math.floor(i / 3) % 2) + (i >= 6 && Math.floor(i / 3) % 2 === 0 ? 20 : 0), i >= 6 ? 13 : -13];

function solid(view: View3d, key: HostKey, side: number, grown: number): void {
  const [x0, x1] = side < 0 ? [-88, -30] : [30, 88];
  if (key === 'graphite' || key === 'cobalt') {
    for (let i = 0; i < 4; i += 1) {
      const y = -30 + 20 * i;
      view.face([[x0, y, -26], [x1, y, -26], [x1, y, 26], [x0, y, 26]], key === 'graphite' ? '#64748b' : '#7c3aed', { opacity: 0.75, stroke: '#0f172a', bias: y * 0.4 });
    }
  } else if (key === 'phosphate') {
    // straight tunnels between walls: ions travel along one direction only
    for (const y of [-30, -10, 10, 30]) for (const z of [-24, 0, 24]) view.line([[x0, y, z], [x1, y, z]], '#a3785a', 5, { bias: -5 });
    for (const x of [x0, x1]) view.line([[x, -30, -24], [x, 30, -24], [x, 30, 24], [x, -30, 24], [x, -30, -24]], '#a3785a', 2, { bias: -5 });
  } else if (key === 'titanate') {
    // an open frame in three directions that keeps its size
    for (const x of [x0, (x0 + x1) / 2, x1]) for (const y of [-30, 0, 30]) view.line([[x, y, -26], [x, y, 26]], '#38bdf8', 2, { opacity: 0.7 });
    for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [-26, 26]) view.line([[x, -30, z], [x, 30, z]], '#38bdf8', 2, { opacity: 0.7 });
    for (const y of [-30, 0, 30]) for (const z of [-26, 26]) view.line([[x0, y, z], [x1, y, z]], '#38bdf8', 2, { opacity: 0.7 });
  } else {
    view.box([-72, 0, 0], [32, 64, 52], '#cbd5e1', { bias: -30 });
    // needles that grow a little further with each charge
    for (const [y, z, long] of [[-20, 12, 0.7], [2, -8, 1], [18, 10, 0.55], [-6, 16, 0.4]]) view.line([[-56, y, z], [-56 + 48 * long * grown, y + 5 * grown, z]], '#f1f5f9', 3, { bias: 40 });
  }
}

export const createScene = (host: HTMLElement) =>
  film<Values>(host, 'Ion litium berpindah di antara dua bahan padat dengan susunan atom berbeda, dan tangga potensial keduanya', { cx: 118, cy: 164, scale: 1, yaw: 0.45, pitch: 0.35 }, { anode: 'graphite', cathode: 'cobalt' }, PLAY, 2.5, (stage, v, time) => {
    const { kit, view } = stage;
    const [minus, plus] = [HOSTS[v.anode], HOSTS[v.cathode]];
    const pair = hostPair(v.anode, v.cathode);
    const filling = time < PLAY / 2; // charge first, then use
    const share = filling ? time / (PLAY / 2) : 2 - time / (PLAY / 2);

    solid(view, v.anode, -1, 0.35 + 0.65 * (filling ? share : 1));
    solid(view, v.cathode, 1, 0);
    view.face([[0, -36, -28], [0, 36, -28], [0, 36, 28], [0, -36, 28]], '#e2e8f0', { opacity: 0.18, bias: 10 });
    for (let i = 0; i < IONS; i += 1) {
      const f = smooth((share * (IONS + 2) - i) / 3);
      const [a, b] = [place(i, 1), place(i, -1)];
      view.ball([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2]], 4.5, COLORS.ion, { bias: 25 });
    }
    wire(view, [[-58, 34, 0], [-58, 66, 0], [58, 66, 0], [58, 34, 0]], -share * 12, 10, 40);
    view.label([-58, -32, 26], 'k-text', `${minus.name} (−)`, { dy: 22 });
    view.label([58, -32, 26], 'k-text', `${plus.name} (+)`, { dy: 22, fill: '#c4b5fd' });
    view.paint(kit.layer);

    const Y = (volt: number) => GRAPH.y + GRAPH.height * (1 - volt / 4.5);
    const x = GRAPH.x + 20;
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'potensial (V)', 'k-muted');
    kit.path(`M ${x} ${GRAPH.y} V ${Y(0)}`, 'var(--c-stage-muted)', 1);
    for (const volt of [0, 1, 2, 3, 4]) {
      kit.line(x - 3, Y(volt), x + 3, Y(volt), 'var(--c-stage-muted)', 1);
      kit.text(x - 8, Y(volt) + 3.5, String(volt), 'k-muted', 'end');
    }
    kit.line(x, Y(plus.potential), x, Y(minus.potential), COLORS.curve, 5);
    kit.circle(x, Y(plus.potential), 5, '#c4b5fd', '#0f172a');
    kit.circle(x, Y(minus.potential), 5, '#94a3b8', '#0f172a');
    kit.text(x + 10, Y(plus.potential) + 4, plus.name, 'k-text');
    kit.text(x + 10, Y(minus.potential) + 4, minus.name, 'k-text');
    kit.text(x + 10, Y((plus.potential + minus.potential) / 2) + 4, `selisih ${formatFixed(pair.voltage, 2)} V`, 'k-text', 'start', COLORS.curve);
    kit.text(388, 226, '0 V: logam litium', 'k-muted', 'end');

    const status = v.anode === 'metal' ? 'Energinya terbesar, tetapi jarum litium bisa menembus' : v.anode === 'titanate' ? 'Awet dan cepat diisi, tetapi energinya kecil' : v.cathode === 'phosphate' ? 'Lebih awet dan stabil: banyak dipakai mobil listrik' : 'Tegangan tinggi dan padat: banyak dipakai ponsel';
    texts(stage, `Tegangan ${formatFixed(pair.voltage, 2)} V`, `${formatFixed(pair.energy, 0)} Wh/kg bahan`, filling ? 'sedang diisi: ion menuju kutub negatif' : 'sedang dipakai: ion menuju kutub positif', status, 'Susunan atom disederhanakan. Jingga: ion litium.', v.anode === 'metal' ? 'bad' : 'good');
    return {
      formulaHtml: `V = E(+) − E(−) = ${formatFixed(plus.potential, 2)} − ${formatFixed(minus.potential, 2)} = <b>${formatFixed(pair.voltage, 2)} V</b>`,
      items: [
        { label: `Muatan tiap gram, ${minus.name}`, value: formatNumber(minus.charge, 0), unit: 'mAh/g' },
        { label: `Muatan tiap gram, ${plus.name}`, value: formatNumber(plus.charge, 0), unit: 'mAh/g' },
        { label: 'Energi tiap kg kedua bahan', value: formatFixed(pair.energy, 0), unit: 'Wh/kg' },
      ],
      note: 'Hanya bahan penyimpan ion yang dihitung. Dengan elektrolit, lembar logam, dan wadah, energi tiap kilogram baterai jauh lebih kecil. Potensial adalah nilai rata-rata terhadap logam litium.',
    };
  });
