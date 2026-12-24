// Lanjut level: 1s mixed with a higher state. The cloud beats at the transition frequency; only a partner with l = 1 moves its
// centre, which is what makes light with one photon.
import { beatPeriod, candidates, GROUND, gap, lifetime, meanHeight, mixedRadius, photonNm, radial, radialChance, radiusFor, shown, type State } from '../../../core/physics/hydrogen-orbitals';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, CENTER, COLORS, curve, dots, GRAPH, minus, niceMax, nucleus, REACH, scaled, stage } from './view';

type Partner = '2p' | '2s' | '3p' | '3d';
interface Values {
  partner: Partner;
  share: number; // %
  graph: 'sway' | 'radial';
}

const STATES: Record<Partner, State> = { '2p': { n: 2, l: 1, m: 0 }, '2s': { n: 2, l: 0, m: 0 }, '3p': { n: 3, l: 1, m: 0 }, '3d': { n: 3, l: 2, m: 0 } };
const BEAT = 4; // s on screen for one beat
const DOTS = 2000; // about half are shown at any moment

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { ...CENTER, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Awan elektron dari campuran dua keadaan, dan grafik letak pusat awan atau sebaran jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { partner: '2p', share: 50, graph: 'sway' };
  let points = candidates(STATES['2p'], 0.5, DOTS);
  let time = 0;

  const draw = (): Readout => {
    const other = STATES[v.partner];
    const p = v.share / 100;
    const mixed = p > 0 && p < 1;
    const turn = time / BEAT;
    const px = REACH / (p > 0 ? radiusFor(other.n, other.l, 0.96) : radiusFor(1, 0, 0.98));
    const height = meanHeight(other, p, turn);
    const radius = mixedRadius(other, p, turn);
    const allowedJump = other.l === 1;

    kit.clear();
    const layer = dots(view, kit.layer, points.filter((q) => shown(q, turn)).map((q) => ({ p: scaled(q.p, px), color: COLORS.mixed })));
    layer.back();
    view.line([[0, -REACH - 6, 0], [0, REACH + 6, 0]], COLORS.node, 0.8, { bias: -300 });
    nucleus(view);
    view.paint(kit.layer);
    layer.front();
    const centre = view.at([0, height * px, 0]);
    kit.circle(centre.x, centre.y, 4.5, COLORS.last, '#0f172a');

    if (v.graph === 'sway') {
      const T = beatPeriod(other);
      const span = 0.8; // a0 up and down
      const X = (t: number) => GRAPH.x + (t / (2 * T)) * GRAPH.width;
      const Y = (z: number) => GRAPH.y + (GRAPH.height * (1 - z / span)) / 2;
      const bottom = GRAPH.y + GRAPH.height;
      kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${bottom} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
      kit.text(GRAPH.x - 20, GRAPH.y - 12, 'tinggi pusat (a₀)', 'k-muted');
      for (const z of [-span, 0, span]) kit.text(GRAPH.x - 5, Y(z) + 3.5, minus(z, 1), 'k-muted', 'end');
      for (const k of [1, 2]) kit.text(X(k * T), bottom + 14, formatNumber(k * T, 2), 'k-muted', 'middle');
      kit.text(GRAPH.x + GRAPH.width / 2, bottom + 28, 'waktu (fs)', 'k-muted', 'middle');
      kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), COLORS.node, 0.8, '3 3');
      kit.path(curve((t) => meanHeight(other, p, t / T), 2 * T, X, Y), COLORS.last, 2);
      kit.circle(X((turn % 2) * T), Y(height), 4, COLORS.last, '#0f172a');
    } else {
      const state = p > 0 ? other : GROUND;
      const xMax = niceMax(radiusFor(state.n, state.l, 0.99));
      const cross = other.l === 0 ? 2 * Math.sqrt(p * (1 - p)) * Math.cos(2 * Math.PI * turn) : 0;
      const f = (r: number) => (1 - p) * radialChance(1, 0, r) + p * radialChance(other.n, other.l, r) + cross * r * r * radial(1, 0, r) * radial(other.n, other.l, r);
      const { X, Y } = axes(kit, GRAPH, xMax, 0.6, 'jarak r (a₀)', 'peluang per a₀');
      kit.path(curve(f, xMax, X, Y, 160), COLORS.mixed, 2);
      kit.line(X(radius), GRAPH.y, X(radius), GRAPH.y + GRAPH.height, COLORS.good, 1.5, '4 3');
      kit.text(330, 254, 'hijau: jarak rata-rata', 'k-muted', 'middle', COLORS.good);
    }
    kit.text(330, 240, 'bola kuning: pusat awan', 'k-muted', 'middle', COLORS.last);

    const name = !mixed ? (p > 0 ? v.partner : '1s') : `1s + ${v.partner}`;
    kit.text(12, 18, mixed ? `Campuran ${name}` : `Keadaan ${name} saja`, 'k-strong');
    kit.text(388, 18, `pusat ${minus(height, 2)} a₀`, 'k-strong', 'end', COLORS.last);
    kit.text(12, 34, mixed ? `satu goyangan ${formatNumber(beatPeriod(other), 3)} fs, jarak rata-rata ${formatNumber(radius, 2)} a₀` : `awan diam, jarak rata-rata ${formatNumber(radius, 2)} a₀`, 'k-text');
    const status = !mixed ? 'Satu keadaan saja: bentuk awan tidak berubah'
      : allowedJump ? `Pusat awan naik turun: cahaya ${formatNumber(photonNm(other), 1)} nm`
      : other.l === 0 ? 'Awan berdenyut, pusatnya diam: Δl = 0 terlarang'
      : 'Bentuk berubah, pusatnya diam: Δl = 2 terlarang';
    kit.text(200, 272, status, 'k-strong', 'middle', mixed && !allowedJump ? COLORS.warn : COLORS.good);
    kit.text(200, 288, mixed ? 'Diperlambat sekitar sepuluh ribu triliun kali.' : 'Titik: tempat elektron mungkin ditemukan.', 'k-muted', 'middle');
    const pure = !mixed ? (p > 0 ? other : GROUND) : null;
    return {
      formulaHtml: pure
        ? `⟨r⟩ = a₀[3n² − l(l + 1)]/2 = a₀[${3 * pure.n ** 2} − ${pure.l * (pure.l + 1)}]/2 = <b>${formatNumber(radius, 2)} a₀</b>`
        : `f = ΔE/h = ${formatNumber(gap(other), 2)} eV/h = <b>${formatNumber(1 / beatPeriod(other), 3)} × 10¹⁵ Hz</b>, λ = c/f = <b>${formatNumber(photonNm(other), 1)} nm</b>`,
      items: [
        { label: 'Selisih energi ΔE', value: formatNumber(gap(other), 2), unit: 'eV' },
        { label: 'Jarak rata-rata ⟨r⟩', value: formatNumber(radius, 2), unit: 'a₀' },
        { label: 'Goyangan pusat terjauh', value: formatNumber(Math.abs(meanHeight(other, p, 0)), 3), unit: 'a₀' },
        ...(v.partner === '2p' ? [{ label: 'Umur rata-rata 2p', value: formatNumber(lifetime(other), 2), unit: 'ns' }] : []),
      ],
      note: 'Bagian campuran dibuat tetap selama gambar bergerak. Pada atom sungguhan bagian keadaan atas perlahan berkurang karena atom memancarkan cahaya. Spin dan pergeseran energi yang sangat kecil tidak dihitung.',
    };
  };

  return {
    update(values) {
      if (values.partner !== v.partner || values.share !== v.share) points = candidates(STATES[values.partner], values.share / 100, DOTS);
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
