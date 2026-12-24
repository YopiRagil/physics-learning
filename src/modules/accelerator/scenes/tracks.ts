// Lanjut level: momenta read from bent muon tracks build a mass spectrum, and light that a circling beam loses.
import { lossPerTurn, massWidth, measuredMass, pairs, REST, relativeError, sagitta, TRACKER, UPSILON, WINDOW, bentMomentum, type Pair } from '../../../core/physics/accelerator';
import { formatNumber, formatSci } from '../../../core/format';
import { niceMax } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { arc, axes, COLORS, curvedBlock, energyText, GRAPH, onRing, stage } from './view';

interface Values {
  mode: 'mass' | 'light';
  field: number; // T
  error: number; // micrometre
  count: number;
  particle: 'electron' | 'proton';
  beam: number; // GeV
  radius: number; // km
}

const FILL = 9; // s to collect all events
const SHOW = 0.75; // s per drawn event
const STRETCH = 3; // drawn bend / real bend
const SCALE = 78 / TRACKER; // px per m
const LAYERS = [0.2, 0.4, 0.6, 0.8, 1];
const SPAN = WINDOW.to - WINDOW.from;
const R = 72;
const BEAM_MAX = 150;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Jejak dua muon di dalam pelacak dan sebaran massanya, atau berkas melingkar yang memancarkan cahaya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.05, 1.1] });
  let v: Values = { mode: 'mass', field: 3.8, error: 100, count: 1500, particle: 'electron', beam: 100, radius: 3 };
  let time: number | null = null;
  let key = '';
  let events: Pair[] = [];
  let masses: (number | null)[] = [];

  const prepare = () => {
    const next = `${v.field} ${v.error} ${v.count}`;
    if (next === key) return;
    key = next;
    events = pairs(v.count);
    masses = events.map((pair) => measuredMass(pair, v.field, v.error * 1e-6));
  };

  const mass = (): Readout => {
    prepare();
    const seen = time === null ? v.count : Math.min(v.count, Math.floor((v.count * time) / FILL));
    const shown = time === null ? 0 : Math.floor(time / SHOW) % events.length;
    const part = time === null ? 1 : Math.min(1, (time % SHOW) / (SHOW * 0.6));
    const upright = (r: number, a: number, z: number): Vec3 => [r * SCALE * Math.cos(a), r * SCALE * Math.sin(a), z];
    for (const layer of LAYERS) {
      for (const z of [-22, 22]) view.line(Array.from({ length: 41 }, (_, i) => upright(layer * TRACKER, (i * Math.PI) / 20, z)), z < 0 ? '#475569' : '#64748b', layer === 1 ? 1.6 : 0.8, { opacity: z < 0 ? 0.9 : 0.4, bias: -100 });
    }
    view.line([[0, 0, -70], [0, 0, 70]], '#cbd5e1', 1.2, { opacity: 0.7, bias: -60 });
    const pair = events[shown];
    pair.muons.forEach((muon) => {
      const color = muon.charge > 0 ? COLORS.two : COLORS.one;
      const bend = (-muon.charge * STRETCH * bentMomentum(v.field, 1)) / (2 * muon.momentum); // rad per m
      const place = (r: number) => upright(r, muon.direction + bend * r, 0);
      view.line(Array.from({ length: 25 }, (_, i) => place((TRACKER * part * i) / 24)), color, 2, { bias: 40 });
      for (const layer of LAYERS) if (layer <= part) view.ball(place(layer * TRACKER), 2.8, '#f8fafc', { bias: 60 });
      if (part === 1) view.label(place(TRACKER), 'k-text', `${muon.charge > 0 ? 'μ⁺' : 'μ⁻'} ${formatNumber(muon.momentum, 1)}`, { dx: 14 * Math.cos(muon.direction + bend * TRACKER), dy: 4 - 12 * Math.sin(muon.direction + bend * TRACKER), fill: color });
    });
    view.paint(kit.layer);

    const bins = new Array<number>(WINDOW.bins).fill(0);
    for (const m of masses.slice(0, seen)) {
      if (m === null) continue;
      const k = Math.floor(((m - WINDOW.from) / SPAN) * WINDOW.bins);
      if (k >= 0 && k < WINDOW.bins) bins[k] += 1;
    }
    const top = niceMax(Math.max(4, ...bins) * 1.05);
    const { x, y, width, height } = GRAPH;
    const X = (m: number) => x + ((m - WINDOW.from) / SPAN) * width;
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'banyak pasangan', 'k-muted');
    for (const f of [0.5, 1]) kit.text(x - 5, y + height * (1 - f) + 3.5, formatNumber(top * f, 1), 'k-muted', 'end');
    for (const m of [9, 10, 11]) kit.text(X(m), y + height + 14, String(m), 'k-muted', 'middle');
    kit.text(x + width / 2, y + height + 28, 'massa (GeV/c²)', 'k-muted', 'middle');
    for (const state of UPSILON) kit.line(X(state.mass), y, X(state.mass), y + height, COLORS.warn, 0.8, '3 3');
    const outline = bins.map((n, k) => `H ${(x + (k * width) / WINDOW.bins).toFixed(1)} V ${(y + height * (1 - n / top)).toFixed(1)} H ${(x + ((k + 1) * width) / WINDOW.bins).toFixed(1)}`).join(' ');
    kit.path(`M ${x} ${y + height} ${outline} V ${y + height} Z`, COLORS.good, 0.8, COLORS.good);
    kit.text(326, 240, 'jingga: massa Υ', 'k-muted', 'middle', COLORS.warn);
    kit.text(326, 254, 'sebenarnya', 'k-muted', 'middle', COLORS.warn);
    const spread = massWidth(UPSILON[1].mass, v.field, v.error * 1e-6);
    // the two small peaks need three standard deviations between them to show a dip; the tall first one stands out from two
    const apart = (a: number, b: number) => (UPSILON[b].mass - UPSILON[a].mass) / spread;
    const [near, wide] = [apart(1, 2) > 3, apart(0, 1) > 2];
    kit.text(12, 18, 'Dua muon dari Υ', 'k-strong');
    kit.text(388, 18, `goyangan massa ${formatNumber(spread * 1000, 0)} MeV`, 'k-strong', 'end', near ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${formatNumber(seen, 0)} pasangan, B = ${formatNumber(v.field, 1)} T`, 'k-text');
    const status = seen < 300 ? 'Peristiwanya masih sedikit: puncaknya belum jelas' : near ? 'Cukup teliti untuk memisahkan ketiga puncak' : wide ? 'Dua puncak di kanan melebur menjadi satu' : 'Ketiga puncak melebur: jejaknya kurang teliti';
    kit.text(200, 272, status, 'k-strong', 'middle', near && seen >= 300 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Angka di jejak: momentum (GeV/c). Lengkungnya digambar 3 kali lebih kuat.', 'k-muted', 'middle');
    return {
      formulaHtml: `s = 0,2998 B L² / (8p); pada p = 5 GeV/c: s = <b>${formatNumber(sagitta(5, v.field) * 1000, 1)} mm</b>, Δp/p = Δs/s = <b>${formatNumber(100 * relativeError(5, v.field, v.error * 1e-6), 2)}%</b>`,
      items: [
        { label: 'Jari-jari lengkung pada 5 GeV/c', value: formatNumber(5 / bentMomentum(v.field, 1), 1), unit: 'm' },
        { label: 'Jejak yang tanda muatannya salah terbaca', value: masses.slice(0, seen).filter((m) => m === null).length, unit: 'pasangan' },
      ],
      note: 'Pasangan muonnya dibuat dengan bilangan acak yang selalu sama, bukan data percobaan. Semua gerak dianggap tegak lurus berkas, dan hamburan di dalam bahan detektor tidak dihitung.',
    };
  };

  const light = (): Readout => {
    const rest = REST[v.particle];
    const radius = v.radius * 1000;
    const loss = lossPerTurn(v.beam, rest, radius);
    const share = loss / v.beam;
    const shareOf = (e: number, kind: 'electron' | 'proton') => (100 * lossPerTurn(e, REST[kind], radius)) / e;
    const turn = time === null ? 0.9 : 0.9 + 1.5 * time;
    for (let i = 0; i < 8; i += 1) curvedBlock(view, [R - 9, R + 9], [(i * Math.PI) / 4 + 0.1, ((i + 1) * Math.PI) / 4 - 0.1], [-6, 4], COLORS.magnet, { opacity: 0.55 });
    view.line(arc(R, 0, 2 * Math.PI, 5), '#cbd5e1', 1, { opacity: 0.6, bias: 12 });
    const strong = Math.min(1, share / 0.1) ** 0.35;
    if (share > 1e-6) {
      // light leaves along the tangent; older flashes are farther out
      for (let k = 0; k < 14; k += 1) {
        const born = turn - 0.16 * k;
        const from = onRing(R, born, 6);
        const go = 14 * k * 0.55;
        const dir: Vec3 = [-Math.sin(born), 0, Math.cos(born)];
        const put = (d: number): Vec3 => [from[0] + d * dir[0], 6, from[2] + d * dir[2]];
        view.line([put(go), put(go + 6 + 18 * strong)], COLORS.light, 0.6 + 1.8 * strong, { opacity: (1 - k / 15) * (0.5 + 0.5 * strong), bias: 30 });
      }
    }
    const color = v.particle === 'electron' ? COLORS.one : COLORS.two;
    view.ball(onRing(R, turn, 7), 5.5, color, { bias: 50 });
    view.paint(kit.layer);

    const top = niceMax(shareOf(BEAM_MAX, 'electron') * 1.02);
    const { X, Y } = axes(kit, GRAPH, BEAM_MAX, top, 'energi berkas (GeV)', 'hilang tiap putaran (%)');
    for (const kind of ['electron', 'proton'] as const) {
      kit.path(`M ${Array.from({ length: 41 }, (_, i) => 5 + ((BEAM_MAX - 5) * i) / 40).map((e) => `${X(e).toFixed(1)} ${Y(shareOf(e, kind)).toFixed(1)}`).join(' L ')}`, kind === 'electron' ? COLORS.one : COLORS.two, 2.2);
    }
    kit.circle(X(v.beam), Y(100 * share), 4, '#fff', '#0f172a');
    kit.text(326, 240, 'biru: elektron', 'k-muted', 'middle', COLORS.one);
    kit.text(326, 254, 'jingga: proton', 'k-muted', 'middle', COLORS.two);
    kit.text(12, 18, `${v.particle === 'electron' ? 'Elektron' : 'Proton'} ${formatNumber(v.beam, 0)} GeV`, 'k-strong');
    kit.text(388, 18, `hilang ${energyText(loss)} tiap putaran`, 'k-strong', 'end', share > 0.01 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `r = ${formatNumber(v.radius, 1)} km, γ = ${formatNumber(v.beam / rest, 0)}`, 'k-text');
    const status = v.particle === 'proton' ? 'Proton hampir tidak memancarkan cahaya' : share > 0.1 ? 'Lebih dari sepersepuluh energinya hilang tiap putaran' : share > 0.01 ? 'Energi yang hilang harus diisi lagi setiap putaran' : 'Kehilangannya kecil dibanding energi berkas';
    kit.text(200, 272, status, 'k-strong', 'middle', share > 0.01 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, share > 1e-6 ? 'Garis kuning: cahaya yang lepas searah gerak. Ukurannya tidak sesuai skala.' : 'Cahayanya terlalu lemah untuk digambar.', 'k-muted', 'middle');
    return {
      formulaHtml: `U = e² γ⁴ / (3 ε<sub>0</sub> r) = <b>${energyText(loss)}</b> tiap putaran`,
      items: [
        { label: 'Bagian dari energi berkas', value: share < 1e-5 ? formatSci(100 * share, 1) : formatNumber(100 * share, 3), unit: '%' },
        { label: 'Elektron dibanding proton pada energi sama', value: formatSci((REST.proton / REST.electron) ** 4, 2), unit: 'kali' },
      ],
      note: 'Rumus ini memakai γ yang sangat besar dan energi yang tetap selama satu putaran. Bila bagian yang hilang besar, hasilnya hanya perkiraan.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.mode === 'mass' ? mass() : light();
  };

  const aim = () => {
    orbit.reset();
    if (v.mode === 'light') camera.pitch = 0.8;
  };

  return {
    update(values) {
      const changed = values.mode !== v.mode;
      v = values;
      if (changed) aim();
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      aim();
      draw();
    },
    destroy: kit.destroy,
  };
}
