// Menengah level: the electron cloud of a small gold sphere swaying in the light field, and what larger spheres do with the light
// they catch: swallow it or throw it aside.
import { dipole, MEDIA, peak, period, sphere, sway, total, type Medium } from '../../../core/physics/plasmon';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, dashed, fraction, GRAPH, hash, stage, textColor, texts, waveAxes, waveColor } from './view';

interface Values {
  topic: 'sway' | 'size';
  medium: Medium;
  wave: number; // nm
  diameter: number; // nm
}

const END = 8; // s
const SLOW = 1e15; // light periods are drawn this much slower
const SMALL = 10; // nm, radius of the swaying sphere
const LINE: Record<Medium, string> = { air: '#94a3b8', water: '#38bdf8', glass: '#c084fc' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Awan elektron bola emas berayun mengikuti cahaya, atau butiran emas yang menelan dan melempar cahaya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.1, 0.9] });
  let v: Values = { topic: 'sway', medium: 'water', wave: 520, diameter: 40 };
  let played: number | null = null;
  const nm2 = (m2: number) => m2 * 1e18;
  const small = (nm: number, medium: Medium) => nm2(total(dipole('gold', nm, MEDIA[medium].n, SMALL)));
  const tops = Object.fromEntries((['air', 'water', 'glass'] as Medium[]).map((m) => [m, peak((nm) => small(nm, m), 450, 700)])) as Record<Medium, number>;

  const swaying = (time: number): Readout => {
    const { strength, lag } = sway('gold', v.wave, MEDIA[v.medium].n);
    const phase = (2 * Math.PI * time) / (period(v.wave) * SLOW);
    const light = Math.cos(phase);
    const shift = -strength * 1.7 * Math.cos(phase - (lag * Math.PI) / 180); // electrons move against the field
    const R = 38;
    const color = waveColor(v.wave);
    if (v.medium !== 'air') view.box([0, 0, 0], [212, 116, 70], v.medium === 'water' ? '#0e4a6b' : '#4c3a75', { opacity: 0.28, bias: -300 });
    // light wave running to the right; at x = 0 its field is cos(phase)
    const step = (2 * Math.PI) / (0.3 * v.wave); // drawn wavelength in proportion
    view.line(Array.from({ length: 71 }, (_, i): Vec3 => { const x = -105 + i * 3; return [x, 24 * Math.cos(step * x - phase), 0]; }), color, 2, { bias: -80, opacity: 0.85 });
    view.ball([0, 0, 0], R, COLORS.gold, { opacity: 0.45, bias: 0 });
    view.ball([0, shift, 0], R, COLORS.cloud, { opacity: 0.42, bias: 5 });
    for (let k = 0; k < 16; k += 1) {
      const [angle, r] = [k * 2.4, R * 0.86 * Math.sqrt((k + 0.5) / 16)];
      const [x, y] = [r * Math.cos(angle), r * Math.sin(angle)];
      view.label([x, y, 0], 'k-muted', '+', { dy: 3.5, fill: '#fecaca' });
      view.ball([x + 4, y + 3 + shift, 0], 2, COLORS.cloud, { bias: 60 });
    }
    if (Math.abs(light) > 0.05) view.arrow([74, 0, 0], [74, 34 * light, 0], color, 3, { bias: 70 });
    if (Math.abs(shift) > 1) view.arrow([56, 0, 0], [56, 2.6 * shift, 0], COLORS.cloud, 3, { bias: 70 });
    view.label([74, -44, 0], 'k-muted', 'medan', { dy: 6 });
    view.label([0, 50, 0], 'k-muted', `emas 20 nm di ${MEDIA[v.medium].name}`, { dy: -8 });
    view.paint(kit.layer);

    const { X, Y, curve } = waveAxes(kit, 400, 700, 800, [[0, '0'], [400, '400'], [800, '800']], 'penampang (nm²)', [400, 550, 700]);
    for (const m of ['air', 'water', 'glass'] as Medium[]) kit.path(m === v.medium ? curve((nm) => small(nm, m)) : dashed(curve((nm) => small(nm, m))), LINE[m], m === v.medium ? 2.4 : 1);
    const now = small(v.wave, v.medium);
    kit.circle(X(v.wave), Y(now), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, `puncak: ${tops[v.medium]} nm`, 'k-muted', 'middle', LINE[v.medium]);
    kit.text(330, 253, 'putus-putus: bahan lain', 'k-muted', 'middle');

    const top = small(tops[v.medium], v.medium);
    const near = now >= 0.95 * top;
    const status = near ? 'Beresonansi: serapan cahayanya paling besar' : v.wave < tops[v.medium] ? 'Di bawah puncak: elektron yang terikat ikut menyerap' : now > 0.4 * top ? 'Di atas puncak: serapan mulai turun' : 'Di atas puncak: awan ikut serempak, serapan kecil';
    texts(kit, `Cahaya ${v.wave} nm`, `${formatNumber((100 * now) / top, 0)}% dari puncak`, `awan tertinggal ${formatNumber(lag, 0)}° dari cahaya`, status, 'Diperlambat 10¹⁵ kali. Geseran awan (biru) sangat dilebihkan.', near, textColor(v.wave));
    return {
      formulaHtml: 'α = 4πa³ (ε − ε<sub>m</sub>) / (ε + 2ε<sub>m</sub>), terbesar di dekat <b>Re ε = −2ε<sub>m</sub></b>',
      items: [
        { label: 'Penampang bola 20 nm', value: formatNumber(now, 0), unit: 'nm²' },
        { label: 'Panjang gelombang puncak', value: tops[v.medium], unit: 'nm' },
        { label: 'Satu ayunan cahaya', value: formatNumber(period(v.wave) * 1e15, 2), unit: 'fs' },
      ],
      note: 'Rumus bola kecil dengan ε emas dari pengukuran Johnson dan Christy. Penampang adalah luas bayangan yang setara. Luas bola itu sendiri 314 nm².',
    };
  };

  const WATER = MEDIA.water.n;
  const top = new Map<number, number>();
  const best = (d: number) => { let nm = top.get(d); if (!nm) { nm = peak((x) => total(sphere('gold', x, WATER, d / 2)), 500, 620); top.set(d, nm); } return nm; };
  const share = (d: number) => { const s = sphere('gold', best(d), WATER, d / 2); return s.scattered / total(s); };

  let curves: string[] | null = null;

  const sizes = (time: number): Readout => {
    const d = v.diameter;
    const nm = best(d);
    const s = sphere('gold', nm, WATER, d / 2);
    const part = share(d);
    const R = 6 + d * 0.3;
    view.box([0, 0, 0], [212, 116, 70], '#0e4a6b', { opacity: 0.28, bias: -300 });
    view.ball([0, 0, 0], R, COLORS.gold);
    for (let k = 0; k < 20; k += 1) {
      const pace = time * 0.4 + k / 20;
      const u = fraction(pace);
      const id = k + Math.floor(pace) * 20;
      const [y, z] = [(hash(id) - 0.5) * R, (hash(id + 0.3) - 0.5) * R];
      const face = -Math.sqrt(Math.max(0, R * R - y * y - z * z));
      if (u < 0.5) { view.ball([-104 + (face + 104) * u * 2, y, z], 2.7, waveColor(nm), { bias: 60 }); continue; }
      const t = u * 2 - 1;
      if ((k + 0.5) / 20 < part) { const a = hash(id + 0.7) * 2 * Math.PI; const tilt = hash(id + 0.9) * 1.6 - 0.8; const r = R + (88 - R) * t; view.ball([r * Math.cos(a) * Math.cos(tilt), r * Math.sin(a) * 0.62, r * Math.sin(tilt) * 0.6], 2.7, waveColor(nm), { bias: 60 }); }
      else view.ball([0, 0, 0], R * (1 + 0.6 * t), COLORS.heat, { opacity: 0.1 * (1 - t), bias: 30 });
    }
    view.label([-90, 40, 0], 'k-muted', 'cahaya datang', { dy: -10 });
    view.label([0, -R, 0], 'k-text', `${d} nm`, { dy: 18 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 100, 'garis tengah bola (nm)', 'bagian dilempar (%)');
    const line = (f: (x: number) => number) => Array.from({ length: 46 }, (_, i) => `${i ? 'L' : 'M'} ${X(2 * i + 10).toFixed(1)} ${Y(100 * f(2 * i + 10)).toFixed(1)}`).join(' ');
    const simple = (x: number) => { const q = dipole('gold', best(x), WATER, x / 2); return q.scattered / total(q); };
    if (!curves) curves = [dashed(line(simple)), line(share)];
    kit.path(curves[1], COLORS.gold, 2.2);
    kit.path(curves[0], '#e2e8f0', 1.2);
    kit.circle(X(d), Y(100 * part), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'putus-putus: bola kecil', 'k-muted', 'middle');

    const eaten = 1 - part;
    const status = eaten >= 0.95 ? 'Hampir semua cahaya yang tertangkap berubah jadi panas' : part < 0.5 ? 'Lebih banyak yang ditelan daripada yang dilempar' : 'Lebih banyak yang dilempar daripada yang ditelan';
    texts(kit, `Bola emas ${d} nm di air`, `dilempar ${formatNumber(100 * part, part < 0.01 ? 1 : 0)}%`, `ditelan ${formatNumber(100 * eaten, part < 0.01 ? 1 : 0)}%, dihitung di puncaknya, ${nm} nm`, status, 'Bola cahaya: yang tertangkap saja. Jingga: menjadi panas.', true);
    const q = dipole('gold', nm, WATER, d / 2);
    return {
      formulaHtml: 'σ<sub>telan</sub> = k Im α ∝ a³ &nbsp; σ<sub>lempar</sub> = k⁴|α|² / 6π ∝ <b>a⁶</b>',
      items: [
        { label: 'Penampang telan', value: formatNumber(nm2(s.absorbed), nm2(s.absorbed) < 100 ? 1 : 0), unit: 'nm²' },
        { label: 'Penampang lempar', value: formatNumber(nm2(s.scattered), nm2(s.scattered) < 100 ? 2 : 0), unit: 'nm²' },
        { label: 'Rumus bola kecil memberi total', value: formatNumber((100 * total(q)) / total(s), 0), unit: '% dari hitungan penuh' },
      ],
      note: 'Garis penuh memakai hitungan lengkap untuk bola (teori Mie). Rumus bola kecil hanya cocok bila bola jauh lebih kecil daripada panjang gelombang.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const time = played ?? 0.35;
    const readout = v.topic === 'sway' ? swaying(time) : sizes(played ?? 3.3);
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
