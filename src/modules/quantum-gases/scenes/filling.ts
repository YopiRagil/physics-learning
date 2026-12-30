// Menengah level: electrons of a metal stacked up to the Fermi energy, and the three occupancy rules side by side in one gas.
import { alphas, chemicalPotential, fermi, fermiEnergy, fermiSpeed, FREE, heatShare, liftedShare, occupancy, thermalEv, type Kind, type MetalName } from '../../../core/physics/quantum-gases';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, percent, runner, stage } from './view';

interface Values { topic: 'metal' | 'rules'; metal: MetalName; temperature: number; crowding: number }

const END = 9; // s
const LAYERS = 14; // 1 eV each
const HIGH = 12.5; // px per eV
const KINDS: Kind[] = ['fermion', 'classical', 'boson'];
const THIN = 0.02; // n lambda^3 at the start of the film
const TOP = 3; // occupancy at the top of the bars

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.4, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Elektron logam yang mengisi tingkat energi, atau tiga aturan pengisian dibandingkan', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.45, pitch: [0.15, 0.6] });

  const drawMetal = (v: Values, time: number): Readout => {
    const kelvin = v.temperature * clamp(time / 5, 0.02, 1);
    const ef = fermiEnergy(FREE[v.metal].density);
    const kt = thermalEv(kelvin);
    const mu = chemicalPotential(ef, kt);
    const lifted = liftedShare(ef, kt, mu);
    const beat = Math.floor(time / 0.45);
    kit.clear();
    for (let layer = 0; layer < LAYERS; layer += 1) {
      const wide = Math.max(2, Math.round(2.3 * Math.sqrt(layer + 0.5)));
      const seats = wide * 2;
      const y = -84 + (layer + 0.5) * HIGH;
      const half = (wide * 14) / 2 + 3;
      view.face([[-half, y - 5, -15], [half, y - 5, -15], [half, y - 5, 15], [-half, y - 5, 15]], '#334155', { opacity: 0.45, bias: -100, stroke: '#64748b' });
      for (let j = 0; j < seats; j += 1) {
        const energy = layer + (j + 0.5) / seats;
        if (hash(layer * 31 + j * 7 + beat * 1.7) >= fermi((energy - mu) / kt)) continue;
        view.ball([((j % wide) - (wide - 1) / 2) * 14 + 1.6 * Math.sin(time * 5 + j * 2.4 + layer), y, j < wide ? -7 : 7], 5, Math.abs(energy - mu) < 2 * kt ? COLORS.heat : COLORS.fermion);
      }
    }
    view.label([0, -84, 15], 'k-text', 'dasar: energi 0', { dy: 16 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 14, 1, 'energi (eV)', 'bagian terisi');
    kit.line(X(ef), Y(0), X(ef), Y(1), COLORS.line, 1.2, '3 3');
    kit.path(curve(Array.from({ length: 201 }, (_, i): [number, number] => [X((14 * i) / 200), Y(fermi(((14 * i) / 200 - mu) / kt))])), COLORS.fermion, 2.2);
    kit.text(336, 236, `garis: E Fermi ${formatNumber(ef, 1)} eV`, 'k-muted', 'middle');

    const melted = v.temperature > FREE[v.metal].melts;
    kit.text(12, 18, `${FREE[v.metal].name}, ${formatNumber(Math.round(kelvin), 0)} K`, 'k-strong');
    kit.text(388, 18, `naik: ${percent(lifted)} elektron`, 'k-strong', 'end', COLORS.heat);
    kit.text(12, 34, `kT = ${formatFixed(kt, 3)} eV, energi Fermi ${formatFixed(ef, 2)} eV`, 'k-text');
    kit.text(200, 272, lifted < 0.02 ? 'Hampir semua elektron terkunci di tempatnya' : 'Hanya elektron dekat puncak yang bisa naik', 'k-strong', 'middle', lifted < 0.02 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, melted ? `Hitungan saja: di atas ${formatNumber(FREE[v.metal].melts, 0)} K logam ini sudah cair.` : 'Jingga: elektron di dekat batas. Goyangan hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `E<sub>F</sub> = (ħ²/2m)(3π²n)<sup>2/3</sup> = <b>${formatFixed(ef, 2)} eV</b>, T<sub>F</sub> = E<sub>F</sub>/k = ${formatNumber(Math.round(ef / thermalEv(1) / 100) * 100, 0)} K`,
      items: [
        { label: 'Laju elektron pada energi Fermi', value: formatNumber(Math.round(fermiSpeed(ef) / 1e4) * 10, 0), unit: 'km/s' },
        { label: 'Elektron di atas energi Fermi', value: percent(lifted) },
        { label: 'Kapasitas kalor elektron dibanding gas biasa', value: percent(heatShare(ef, kt)) },
      ],
      note: 'Elektron dianggap bebas dan tidak saling menolak. Suhu naik perlahan sampai nilai slider. Kerapatan elektron dari tabel Ashcroft dan Mermin.',
    };
  };

  const drawRules = (v: Values, time: number): Readout => {
    const crowding = THIN * (v.crowding / THIN) ** clamp(time / 7);
    const alpha = alphas(crowding);
    const first = Object.fromEntries(KINDS.map((k) => [k, occupancy(k, 0, alpha[k])])) as Record<Kind, number>;
    kit.clear();
    view.box([0, -68, 0], [186, 5, 110], '#334155', { bias: -300 });
    KINDS.forEach((kind, row) => {
      for (let i = 0; i < 7; i += 1) {
        const height = Math.max(1.5, Math.min(TOP, occupancy(kind, i * 0.5, alpha[kind])) * 42);
        view.box([-72 + i * 24, -65 + height / 2, 36 - row * 36], [17, height, 20], COLORS[kind]);
      }
      if (first[kind] > TOP) view.arrow([-72, -65 + TOP * 42, 36 - row * 36], [-72, -65 + TOP * 42 + 24, 36 - row * 36], COLORS[kind], 5, { bias: 50 });
    });
    view.label([0, -68, 55], 'k-text', 'energi rendah → tinggi', { dy: 18 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 3, TOP, 'energi / kT', 'isi tiap keadaan');
    kit.line(X(0), Y(1), X(3), Y(1), COLORS.line, 1, '3 3');
    for (const kind of KINDS) {
      const points: [number, number][] = [];
      for (let i = 0; i <= 120; i += 1) { const n = occupancy(kind, i / 40, alpha[kind]); if (n <= TOP) points.push([X(i / 40), Y(n)]); }
      kit.path(curve(points), COLORS[kind], 2.2);
    }
    kit.text(388, 78, 'biru: fermion', 'k-muted', 'end', COLORS.fermion);
    kit.text(388, 90, 'kuning: boson', 'k-muted', 'end', COLORS.boson);
    kit.text(388, 102, 'abu-abu: biasa', 'k-muted', 'end');

    const spread = first.boson / first.fermion;
    kit.text(12, 18, `Kepadatan kuantum ${formatNumber(crowding, 2)}`, 'k-strong');
    kit.text(388, 18, `boson ${formatNumber(first.boson, first.boson < 10 ? 2 : 0)} : fermion ${formatFixed(first.fermion, 2)}`, 'k-strong', 'end', COLORS.boson);
    kit.text(12, 34, 'isi keadaan terendah pada jumlah partikel yang sama', 'k-text');
    kit.text(200, 272, spread < 1.25 ? 'Renggang atau panas: ketiga aturan hampir sama' : first.boson > TOP ? 'Boson menumpuk di bawah, fermion tidak pernah lewat 1' : 'Mulai berbeda: boson berkumpul, fermion menghindar', 'k-strong', 'middle', spread < 1.25 ? COLORS.good : COLORS.boson);
    kit.text(200, 288, 'Suhu turun perlahan pada jumlah partikel yang tetap.', 'k-muted', 'middle');
    return {
      formulaHtml: 'n(E) = 1 / (e<sup>(E − μ)/kT</sup> <b>+ 1</b>) fermion, <b>− 1</b> boson, <b>+ 0</b> partikel biasa',
      items: KINDS.map((k) => ({ label: `μ/kT ${k === 'classical' ? 'partikel biasa' : k}`, value: formatFixed(-alpha[k], 3).replace('-', '−') })),
      note: 'Kepadatan kuantum adalah n λ³: banyak partikel dalam kubus selebar panjang gelombang termal. Satu arah spin. Batang boson dipotong di 3, panah berarti lebih tinggi.',
    };
  };

  const { scene, redraw } = runner<Values>({ topic: 'metal', metal: 'copper', temperature: 300, crowding: 1.5 }, END, () => {}, (v, t) => (v.topic === 'metal' ? drawMetal(v, t) : drawRules(v, t)), () => orbit.reset(), kit.destroy);
  return scene;
}
