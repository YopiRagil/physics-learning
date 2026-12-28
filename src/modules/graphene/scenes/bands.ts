// Lanjut level: the tight-binding energy surfaces of graphene, the cone at K with a photon, and nanotubes (n, m) that may or may not have a gap.
import { BOND, corner, fermiSpeed, hopSum, K_LENGTH, M_LENGTH, photonK, tube, tubeBonds, type Point, type TubeKind } from '../../../core/physics/graphene';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, ease, GRAPH, part, runner, span, stage } from './view';

interface Values { topic: 'zone' | 'cone' | 'tube'; hop: number; photon: number; n: number; m: number }

/** One trip along G-K-M-G: [seconds, stop reached]; equal stops are pauses. */
const TRIP: [number, number][] = [[0, 0], [3, 1], [5, 1], [6.5, 2], [8, 2], [11, 3]];
const LOOP = 4; // s on screen between two photons
const RINGS = [0, 0.3, 0.55, 0.75, 0.9, 1];

const minus = (text: string) => text.replace('-', '−');
const kilo = (speed: number) => formatNumber(speed / 1000, 0);
const mix = (a: Point, b: Point, f: number): Point => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
/** The brighter, the higher the energy. */
const paint = (hue: number, high: number) => `hsl(${hue} 70% ${(30 + 34 * clamp(high)).toFixed(0)}%)`;

const KINDS: Record<TubeKind, { name: string; text: string; color: string }> = {
  armchair: { name: 'habis dibagi 3 dan n = m', text: 'Tanpa celah: elektron bisa naik sedikit demi sedikit', color: COLORS.good },
  metal: { name: 'habis dibagi 3', text: 'Tanpa celah dalam model ini: bersifat logam', color: COLORS.good },
  gap: { name: 'tidak habis dibagi 3', text: 'Ada celah: bersifat semikonduktor', color: COLORS.warn },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 152, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Energi elektron di grafena dan nanotabung karbon', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.6, pitch: [0.1, 0.8] });

  /** Energy axes from -max to max; returns the mappings. */
  const energyAxes = (max: number, xMin: number, xMax: number, xName: string) => {
    const { x, y, width, height } = GRAPH;
    const X = (value: number) => x + ((value - xMin) / (xMax - xMin)) * width;
    const Y = (e: number) => y + (height / 2) * (1 - e / max);
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.line(x, Y(0), x + width, Y(0), 'var(--c-stage-muted)', 0.8, '3 3');
    kit.text(x - 20, y - 12, 'energi (eV)', 'k-muted');
    for (const e of [-max, 0, max]) kit.text(x - 5, Y(e) + 3.5, minus(formatNumber(e, 1)), 'k-muted', 'end');
    kit.text(x + width / 2, y + height + 28, xName, 'k-muted', 'middle');
    return { X, Y };
  };

  const zone = (v: Values, t: number): Readout => {
    const flat = 62 / K_LENGTH;
    const high = 7;
    const spot = ([kx, ky]: Point, sign: number): Vec3 => [kx * flat, sign * v.hop * hopSum(kx, ky) * high, ky * flat];
    for (let i = 0; i < 6; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const [a, b] = [mix(corner(i), corner(i + 1), j / 4), mix(corner(i), corner(i + 1), (j + 1) / 4)];
        for (let r = 1; r < RINGS.length; r += 1) {
          const [inner, outer] = [RINGS[r - 1], RINGS[r]];
          const quad: Point[] = [[a[0] * inner, a[1] * inner], [a[0] * outer, a[1] * outer], [b[0] * outer, b[1] * outer], [b[0] * inner, b[1] * inner]];
          const level = quad.reduce((sum, p) => sum + hopSum(p[0], p[1]), 0) / 12;
          for (const sign of [1, -1]) view.face(quad.map((p) => spot(p, sign)), paint(sign > 0 ? 200 : 262, level), { opacity: 0.82 });
        }
      }
    }
    for (let i = 0; i < 6; i += 1) view.ball(spot(corner(i), 1), 3, COLORS.light, { bias: 40 });
    // one trip through the special points
    const [k, middle] = [corner(5), mix(corner(5), corner(6), 0.5)];
    const stops = [0, K_LENGTH, K_LENGTH + K_LENGTH / 2, K_LENGTH + K_LENGTH / 2 + M_LENGTH];
    const along = (s: number): Point => (s <= stops[1] ? mix([0, 0], k, s / stops[1]) : s <= stops[2] ? mix(k, middle, (s - stops[1]) / (stops[2] - stops[1])) : mix(middle, [0, 0], (s - stops[2]) / M_LENGTH));
    const clock = part(t / 11) * 11;
    const leg = Math.max(1, TRIP.findIndex(([end]) => clock < end));
    const [[t0, from], [t1, to]] = [TRIP[leg - 1], TRIP[leg]];
    const now = stops[from] + (stops[to] - stops[from]) * ease((clock - t0) / (t1 - t0));
    const here = along(now);
    const energy = v.hop * hopSum(here[0], here[1]);
    view.ball(spot(here, 1), 5, COLORS.electron, { bias: 90 });
    view.ball(spot(here, -1), 5, COLORS.hole, { bias: 90 });
    view.paint(kit.layer);
    const { X, Y } = energyAxes(10, 0, stops[3], 'jalan di peta gelombang');
    stops.forEach((s, i) => {
      kit.text(X(s), GRAPH.y + GRAPH.height + 14, ['Γ', 'K', 'M', 'Γ'][i], 'k-text', 'middle');
      if (i === 1 || i === 2) kit.line(X(s), GRAPH.y, X(s), GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 0.6, '2 3');
    });
    for (const sign of [1, -1]) kit.path(curve(span(0, stops[3], 60).map((s) => [X(s), Y(sign * v.hop * hopSum(...along(s)))])), sign > 0 ? COLORS.upper : COLORS.lower, 2);
    for (const sign of [1, -1]) kit.circle(X(now), Y(sign * energy), 3.6, sign > 0 ? COLORS.electron : COLORS.hole);
    const distance = 2 * energy;
    kit.text(12, 18, 'Dua pita energi grafena', 'k-strong');
    kit.text(388, 18, `jarak pita ${formatNumber(distance, 1)} eV`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, 'biru: pita atas, ungu: pita bawah', 'k-text');
    const near = distance < 0.35;
    kit.text(200, 272, near ? 'Di K kedua pita bersentuhan: tanpa celah' : from === 2 && to === 2 ? 'Di M kedua pita terpisah sejauh 2t' : 'Di sini kedua pita terpisah', 'k-strong', 'middle', near ? COLORS.good : undefined);
    kit.text(200, 288, 'Titik kuning: sudut K. Mendatar: gelombang. Tegak: energi.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ± t |f(k)|, t = ${formatNumber(v.hop, 1)} eV, |f| = <b>${formatNumber(energy / v.hop, 2)}</b>`,
      items: [
        { label: 'Jarak pita di Γ (6t)', value: formatNumber(6 * v.hop, 1), unit: 'eV' },
        { label: 'Jarak pita di M (2t)', value: formatNumber(2 * v.hop, 1), unit: 'eV' },
        { label: 'Jarak pita di K', value: 0, unit: 'eV' },
      ],
      note: 'Model lompatan ke tiga tetangga terdekat. Di dekat K hasilnya baik; di dekat Γ pita sungguhan berbeda dan tidak setangkup.',
    };
  };

  const cone = (v: Values, t: number): Readout => {
    const speed = fermiSpeed(v.hop);
    const slope = 1.5 * v.hop * BOND; // eV nm
    const q = photonK(v.photon, v.hop);
    const [flat, high, edge] = [23, 36, 1.7];
    const reach = edge / slope;
    const spot = (radius: number, angle: number, sign: number): Vec3 => [radius * Math.cos(angle) * flat, sign * slope * radius * high, radius * Math.sin(angle) * flat];
    for (let r = 0; r < 4; r += 1) {
      for (let i = 0; i < 20; i += 1) {
        const [a, b] = [(i * Math.PI) / 10, ((i + 1) * Math.PI) / 10];
        for (const sign of [1, -1]) view.face([spot((reach * r) / 4, a, sign), spot((reach * (r + 1)) / 4, a, sign), spot((reach * (r + 1)) / 4, b, sign), spot((reach * r) / 4, b, sign)], paint(sign > 0 ? 200 : 262, 0.25 + r / 5), { opacity: 0.5 });
      }
    }
    const beat = Math.floor(t / LOOP);
    const phase = part(t / LOOP) * LOOP;
    const angle = 0.75 + beat * 2.4;
    const [low, up] = [spot(q, angle, -1), spot(q, angle, 1)];
    const lift = ease((phase - 1.2) / 0.8);
    view.line([low, up], COLORS.light, 1.4, { dash: '3 3', bias: 60 });
    if (phase < 1.2) {
      const gone = 110 * (1 - phase / 1.2);
      const wave = Array.from({ length: 25 }, (_, i): Vec3 => [low[0] - gone - 30 + i * 1.25, low[1] + 5 * Math.sin(i * 1.05), low[2]]);
      view.line(wave, COLORS.light, 2, { bias: 80 });
    }
    if (lift > 0) view.ball(low, 4.5, '#0f172a', { bias: 70 });
    view.ball([low[0], low[1] + (up[1] - low[1]) * lift, low[2]], 5, COLORS.electron, { bias: 90 });
    view.paint(kit.layer);
    const { X, Y } = energyAxes(2, -3, 3, 'jarak dari K (1/nm)');
    for (const x of [-3, 0, 3]) kit.text(X(x), GRAPH.y + GRAPH.height + 14, minus(String(x)), 'k-muted', 'middle');
    const [kx, ky] = corner(0);
    for (const sign of [1, -1]) {
      kit.path(curve(span(-3, 3, 48).map((d) => [X(d), Y(sign * v.hop * hopSum(kx, ky + d))])), COLORS.warn, 1.6);
      kit.path(curve([[-3, sign * 3 * slope], [0, 0], [3, sign * 3 * slope]].map(([d, e]) => [X(d), Y(e)])), sign > 0 ? COLORS.upper : COLORS.lower, 2);
    }
    kit.line(X(q), Y(-v.photon / 2), X(q), Y(v.photon / 2), COLORS.light, 1.6, '3 3');
    kit.circle(X(q), Y((lift * 2 - 1) * (v.photon / 2)), 4, COLORS.electron);
    kit.text(332, 240, 'jingga: hitungan utuh', 'k-muted', 'middle', COLORS.warn);
    const half = formatNumber(v.photon / 2, 2);
    kit.text(12, 18, 'Kerucut di titik K', 'k-strong');
    kit.text(388, 18, `foton ${formatNumber(v.photon, 1)} eV`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, `kemiringan: laju ${kilo(speed)} km/s`, 'k-text');
    kit.text(200, 272, phase < 1.2 ? 'Foton datang' : lift < 1 ? 'Foton diserap, elektron naik tegak' : `Elektron di +${half} eV, lubang di −${half} eV`, 'k-strong', 'middle', lift >= 1 ? COLORS.good : undefined);
    kit.text(200, 288, 'Mendatar: gelombang elektron, bukan tempatnya di lembaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ħ v<sub>F</sub> |k|, v<sub>F</sub> = 3 t a<sub>cc</sub> / (2ħ) = <b>${formatNumber(speed / 1e6, 2)} × 10⁶ m/s</b>`,
      items: [
        { label: 'Laju Fermi', value: kilo(speed), unit: 'km/s' },
        { label: 'Jarak dari K', value: formatNumber(q, 2), unit: '1/nm' },
        { label: 'Laju cahaya dibanding laju Fermi', value: formatNumber(299792458 / speed, 0), unit: 'kali' },
      ],
      note: 'Grafena dianggap netral: pita bawah penuh, pita atas kosong. Makin jauh dari K, garis lurus makin meleset dari hitungan utuh.',
    };
  };

  const roll = (v: Values, t: number): Readout => {
    const m = Math.min(v.m, v.n);
    const { around, diameter, kind, gap, angle } = tube(v.n, m, v.hop);
    const info = KINDS[kind];
    const k = 82;
    const length = 1.7;
    const r = (diameter / 2) * k;
    const spin = 0.35 * t;
    const spot = ([u, w]: Point): Vec3 => {
      const a = (2 * Math.PI * u) / around + spin;
      return [(w - length / 2) * k, r * Math.cos(a), r * Math.sin(a)];
    };
    for (const [a, b] of tubeBonds(v.n, m, length)) {
      const [p, q] = [spot(a), spot(b)];
      const front = p[2] + q[2] > 0;
      view.line([p, q], front ? COLORS.bond : COLORS.far, front ? 1.7 : 1.1, { bias: front ? 5 : -5 });
    }
    // the rolled-up vector (n, m) runs once around the tube
    view.line(span(0, around, 36).map((u) => spot([u, length / 2])), COLORS.light, 1.8, { bias: 8, opacity: 0.8 });
    view.paint(kit.layer);
    const { X, Y } = energyAxes(1, -2, 2, 'k searah tabung (1/nm)');
    for (const x of [-2, 0, 2]) kit.text(X(x), GRAPH.y + GRAPH.height + 14, minus(String(x)), 'k-muted', 'middle');
    const slope = 1.5 * v.hop * BOND;
    const band = (d: number) => Math.hypot(slope * d, gap / 2);
    const shown = span(-2, 2, 80).filter((d) => band(d) <= 1);
    if (kind === 'gap') for (const sign of [1, -1]) kit.path(curve(shown.map((d) => [X(d), Y(sign * band(d))])), sign > 0 ? COLORS.upper : COLORS.lower, 2);
    else for (const sign of [1, -1]) kit.path(curve([[-1 / slope, -sign], [1 / slope, sign]].map(([d, e]) => [X(d), Y(e)])), sign > 0 ? COLORS.upper : COLORS.lower, 2);
    // an electron pushed along the tube: without a gap it climbs on, with a gap it turns back
    const far = shown[shown.length - 1] * 0.95;
    const d = -far + 2 * far * part(t / 4 + 0.25);
    kit.circle(X(d), Y(kind === 'gap' ? -band(d) : slope * d), 4, COLORS.electron);
    kit.text(12, 18, `Nanotabung (${v.n}, ${m})`, 'k-strong');
    kit.text(388, 18, kind === 'gap' ? `celah ${formatNumber(gap, 2)} eV` : 'celah 0 eV', 'k-strong', 'end', info.color);
    kit.text(12, 34, `n − m = ${v.n - m}, ${info.name}`, 'k-text');
    kit.text(12, 50, `garis tengah ${formatNumber(diameter, 2)} nm`, 'k-text');
    kit.text(200, 272, info.text, 'k-strong', 'middle', info.color);
    kit.text(200, 288, 'Lingkar kuning: arah gulungan (n, m), satu kali keliling.', 'k-muted', 'middle');
    return {
      formulaHtml: `d = a √(n² + nm + m²) / π = <b>${formatNumber(diameter, 2)} nm</b>${kind === 'gap' ? `, E<sub>g</sub> = 2 t a<sub>cc</sub> / d = <b>${formatNumber(gap, 2)} eV</b>` : ', E<sub>g</sub> = <b>0</b>'}`,
      items: [
        { label: 'Garis tengah', value: formatNumber(diameter, 2), unit: 'nm' },
        { label: 'Celah energi', value: formatNumber(gap, 2), unit: 'eV' },
        { label: 'Sudut gulungan', value: formatNumber(angle, 1), unit: '°' },
      ],
      note: `${v.m > v.n ? `Nilai m dipakai paling besar sama dengan n, jadi m = ${m}. ` : ''}${kind === 'metal' ? 'Lengkungan dinding bisa membuka celah kecil pada tabung jenis ini; model datar tidak memuatnya.' : kind === 'armchair' ? 'Tabung n = m tetap tanpa celah walaupun dindingnya melengkung.' : 'Rumus celah ini mengabaikan lengkungan, jadi kasar untuk tabung yang sangat sempit.'}`,
    };
  };

  const run = runner<Values>({ topic: 'zone', hop: 2.8, photon: 1.6, n: 10, m: 0 }, (v) => (v.topic === 'zone' ? 4 : v.topic === 'cone' ? 2.4 : 0), (v, t) => {
    kit.clear();
    return v.topic === 'tube' ? roll(v, t) : v.topic === 'cone' ? cone(v, t) : zone(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
