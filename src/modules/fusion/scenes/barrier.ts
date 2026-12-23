// Dasar level: two nuclei repel each other. Usually they bounce; now and then they tunnel through the barrier and fuse.
import { closest, COULOMB, MILLION_KELVIN, REACTIONS, tunnelling, type ReactionKey } from '../../../core/physics/fusion';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, nucleus, stage } from './view';

interface Values {
  reaction: ReactionKey;
  energy: number; // keV
}

const BOUNCE = 5; // s: one bounce
const MEET = 7.4; // s: the second try reaches the turning point
const FUSE = 8;
const PLAY = 11;
const FAR = 5; // start distance in units of the turning point
const GRAPH = { x: 262, y: 66, width: 122, height: 128 };
const NUCLEI: Record<ReactionKey, [[number, number], [number, number]]> = { dt: [[1, 1], [1, 2]], dd: [[1, 1], [1, 1]], pb: [[1, 0], [5, 6]] };
const PARTS: Record<string, [number, number]> = { He: [2, 2], n: [0, 1], T: [1, 2], p: [1, 0] };

/** Time to move from the turning point to s turning points away (own units), for a repulsion that falls as 1/r. */
const travel = (s: number) => Math.sqrt(s * (s - 1)) + Math.log(Math.sqrt(s) + Math.sqrt(s - 1));
function distanceAt(time: number): number {
  let low = 1;
  let high = FAR + 1;
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (travel(mid) < time) low = mid;
    else high = mid;
  }
  return low;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 146, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Dua inti atom saling mendekat, memantul, lalu sesekali menyatu, dan grafik dinding tolakan listriknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { reaction: 'dt', energy: 20 };
  let time = 0;

  const draw = (): Readout => {
    const reaction = REACTIONS[v.reaction];
    const near = closest(reaction, v.energy);
    const chance = tunnelling(reaction, v.energy);
    const full = travel(FAR);
    const pace = full / (BOUNCE / 2);
    // distance in turning points: in and out, then in again and through
    const s = time <= BOUNCE ? distanceAt(Math.abs(time - BOUNCE / 2) * pace) : time < MEET ? distanceAt(((MEET - time) / (MEET - BOUNCE)) * full) : Math.max(0, 1 - (time - MEET) / (FUSE - MEET));
    const fused = time >= FUSE;
    const [first, second] = NUCLEI[v.reaction];

    kit.clear();
    view.line([[-100, 0, 0], [100, 0, 0]], '#475569', 1, { dash: '3 5', bias: -50 });
    if (!fused) {
      const half = 9 + 17 * s;
      nucleus(view, [-half, 0, 0], ...first, 2);
      nucleus(view, [half, 0, 0], ...second, 2);
      if (s < 3.2 && s > 0) {
        const push = Math.min(44, 30 / (s * s) + 4);
        view.arrow([-half - 10, 0, 0], [-half - 10 - push, 0, 0], COLORS.bad, 3);
        view.arrow([half + 10, 0, 0], [half + 10 + push, 0, 0], COLORS.bad, 3);
      }
    } else {
      const since = time - FUSE;
      const flash = Math.max(0, 1 - since * 1.4);
      if (flash > 0) view.ball([0, 0, 0], 10 + 34 * since, '#fde68a', { opacity: flash * 0.8, bias: 60 });
      const total = reaction.products.length;
      const top = Math.max(...reaction.products.map((p) => Math.sqrt(p.energy / p.mass)));
      reaction.products.forEach((p, i) => {
        const a = 0.5 + (2 * Math.PI * i) / total;
        const d = 8 + (80 * Math.min(1, since / 2.4) * Math.sqrt(p.energy / p.mass)) / top;
        const at = [d * Math.cos(a), d * Math.sin(a), 0] as const;
        nucleus(view, at, ...PARTS[p.name], 5);
        if (since > 0.5) view.label(at, 'k-text', `${p.name} ${formatNumber(p.energy, 1)} MeV`, { dy: Math.sin(a) >= 0 ? -16 : 24 });
      });
    }
    view.paint(kit.layer);

    // barrier: repulsion against distance
    const xMax = niceMax(FAR * near);
    const yMax = niceMax(v.energy * 3);
    const { X, Y } = axes(kit, GRAPH, xMax, yMax, 'jarak (fm)', 'energi (keV)');
    const from = (reaction.charges * COULOMB) / yMax;
    const curve = Array.from({ length: 61 }, (_, i) => from + ((xMax - from) * i) / 60).map((r) => `${X(r).toFixed(1)} ${Y((reaction.charges * COULOMB) / r).toFixed(1)}`);
    kit.path(`M ${X(0)} ${Y(0)} L ${X(0)} ${Y(yMax)} L ${curve.join(' L ')} L ${X(xMax)} ${Y(0)} Z`, 'none', 0, 'rgba(245,158,11,0.18)');
    kit.path(`M ${curve.join(' L ')}`, COLORS.wall, 2.2);
    kit.line(X(near), Y(v.energy), X(xMax), Y(v.energy), COLORS.energy, 1.8);
    kit.line(X(0), Y(v.energy), X(near), Y(v.energy), COLORS.energy, 1.4, '3 3');
    if (!fused) kit.circle(X(Math.min(xMax, s * near)), Y(v.energy), 4.5, '#ffffff', '#0f172a');
    kit.text(X(near) + 8, Y(yMax) + 8, 'dinding tolakan', 'k-text', 'start', COLORS.wall);

    kit.text(12, 18, reaction.name, 'k-strong');
    kit.text(388, 18, `energi tumbukan ${formatNumber(v.energy, 0)} keV`, 'k-strong', 'end', COLORS.energy);
    const status = time < BOUNCE ? 'Hampir selalu: ditolak dan memantul' : !fused ? `Sesekali (kira-kira 1 dari ${big(1 / chance)}): menembus dinding` : `Menyatu: melepas ${formatNumber(reaction.energy, 1)} MeV`;
    kit.text(200, 272, status, 'k-strong', 'middle', time < BOUNCE ? COLORS.wall : COLORS.good);
    kit.text(200, 288, 'Merah: proton. Abu-abu: neutron. Ukuran inti tidak berskala.', 'k-muted', 'middle');
    return {
      formulaHtml: `r = Z₁ Z₂ e² / (4πε₀ E) = ${formatNumber(reaction.charges * COULOMB, 0)} / ${formatNumber(v.energy, 0)} = <b>${formatNumber(near, 0)} fm</b>`,
      items: [
        { label: 'Jarak balik tanpa efek kuantum', value: formatNumber(near, 0), unit: 'fm' },
        { label: 'Peluang menembus dinding: 1 dari', value: big(1 / chance), unit: '' },
        { label: 'Suhu dengan kT sebesar energi ini', value: formatNumber(v.energy * MILLION_KELVIN, 0), unit: 'juta K' },
        { label: 'Energi yang dilepas', value: formatNumber(reaction.energy, 1), unit: 'MeV' },
        { label: 'Energi lepas dibagi energi tumbukan', value: formatNumber((reaction.energy * 1000) / v.energy, 0), unit: 'kali' },
      ],
      note: 'Inti harus sampai beberapa fm agar gaya inti menariknya. Peluang memakai faktor Gamow saja, sehingga hanya menunjukkan orde besarnya. Tumbukan digambar tepat berhadapan.',
      done: time >= PLAY,
    };
  };
  const big = (n: number) => (n < 1e6 ? formatNumber(n < 100 ? n : Number(n.toPrecision(2)), 0) : formatSci(n, 1));

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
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
