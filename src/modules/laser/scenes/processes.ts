// Dasar level: the three photon processes on two-level atoms (absorption, spontaneous emission, stimulated emission with an
// identical second photon). Middle: a row of 20 atoms, upper-level ones as many as the chosen fraction f2. Bottom: photons in
// against the expected photons out (2 f2 per photon in, expectedPhotonsOut) and whether the atoms damp, pass or amplify light.
// The photons here are a generic laser transition (yellow), not a specific medium. Every number comes from
// core/physics/laser.ts. Played, the three panels run in a loop and every round sends the photons to randomly chosen atoms of the
// row, so the learner sees single results scatter around the average.
import { expectedPhotonsOut } from '../../../core/physics/laser';
import { seededRandom } from '../../../core/physics/brownian';
import { formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, arrow, fixed, mountSvg, photon, px, rich } from './view';

export interface ProcessesValues {
  /** Atoms in the upper level, percent. */
  upper: number;
  /** Photons sent in. */
  photons: number;
}

const ATOMS = 20;
/** Largest number of photons on the slider: the bar scale goes to twice this (every photon doubled). */
const PHOTONS_MAX = 10;
const BAR = { x: 140, width: 240 };
/** One round, s: the photon meets the atom at MEET and the photons that leave are gone at GONE. */
const ROUND = 4;
const MEET = 1.4;
const GONE = 3;

/** The atoms (0 to 19) met by the photons of one round: different atoms, chosen at random but the same in every replay. */
function atomsMet(round: number, photons: number): number[] {
  const random = seededRandom(1000 + round * 97);
  const atoms = Array.from({ length: ATOMS }, (_, i) => i);
  for (let i = 0; i < photons; i += 1) {
    const j = i + Math.floor(random() * (ATOMS - i));
    [atoms[i], atoms[j]] = [atoms[j], atoms[i]];
  }
  return atoms.slice(0, photons);
}

/** The same panel while it is played: `t` s into the round. */
function playPanel(layer: SVGElement, x: number, kind: 'absorb' | 'spont' | 'stim', t: number, round: number): void {
  const [upY, lowY, midY] = [36, 66, 51];
  const [lx0, lx1, ax] = [x + 38, x + 78, x + 58];
  for (const y of [upY, lowY]) layer.append(svgEl('line', { class: 'ls-level', x1: lx0, x2: lx1, y1: y, y2: y }));
  rich(layer, 'ls-small', lx0 - 3, upY + 3, 'E_{2}', 'end');
  rich(layer, 'ls-small', lx0 - 3, lowY + 3, 'E_{1}', 'end');
  const met = t >= MEET;
  const up = kind === 'absorb' ? met : !met;
  layer.append(svgEl('circle', { cx: ax, cy: up ? upY : lowY, r: 4.5, fill: up ? COLORS.upper : COLORS.lower }));
  if (met && t < MEET + 0.4) layer.append(svgEl('circle', { cx: ax, cy: up ? upY : lowY, r: px(5 + 20 * (t - MEET)), fill: 'none', stroke: COLORS.photon, 'stroke-width': 1.5 }));
  if (kind !== 'spont' && !met) photon(layer, x + 2 + (t / MEET) * 26, midY, 26, 0, COLORS.photon);
  if (kind === 'absorb' || !met || t > GONE) return;
  const way = (t - MEET) / (GONE - MEET);
  if (kind === 'stim') for (const dy of [-6, 6]) photon(layer, ax + 4 + way * 30, midY + dy, 26, 0, COLORS.photon);
  else {
    // a new direction every round
    const tilt = 0.7 * Math.sin(round * 2.4 + 1);
    const angle = round % 2 ? Math.PI + tilt : tilt;
    photon(layer, ax + Math.cos(angle) * (6 + way * 24), midY + Math.sin(angle) * (6 + way * 24), 26, angle, COLORS.photon);
  }
}

/** One process panel: two levels, the atom before (hollow) and after (filled), photons in and out. */
function panel(layer: SVGElement, x: number, kind: 'absorb' | 'spont' | 'stim'): void {
  const upY = 36;
  const lowY = 66;
  const lx0 = x + 38;
  const lx1 = x + 78;
  layer.append(svgEl('line', { class: 'ls-level', x1: lx0, x2: lx1, y1: upY, y2: upY }), svgEl('line', { class: 'ls-level', x1: lx0, x2: lx1, y1: lowY, y2: lowY }));
  rich(layer, 'ls-small', lx0 - 3, upY + 3, 'E_{2}', 'end');
  rich(layer, 'ls-small', lx0 - 3, lowY + 3, 'E_{1}', 'end');
  const ax = (lx0 + lx1) / 2;
  const midY = (upY + lowY) / 2;
  if (kind === 'absorb') {
    photon(layer, x + 2, midY, 30, 0, COLORS.photon);
    layer.append(svgEl('circle', { cx: ax, cy: lowY, r: 4, fill: COLORS.lower, 'fill-opacity': 0.35, stroke: COLORS.lower }));
    arrow(layer, ax, lowY - 5, ax, upY + 5, COLORS.decay, 1.5);
    layer.append(svgEl('circle', { cx: ax, cy: upY, r: 4, fill: COLORS.upper }));
  } else if (kind === 'spont') {
    layer.append(svgEl('circle', { cx: ax, cy: upY, r: 4, fill: COLORS.upper, 'fill-opacity': 0.35, stroke: COLORS.upper }));
    arrow(layer, ax, upY + 5, ax, lowY - 5, COLORS.decay, 1.5);
    layer.append(svgEl('circle', { cx: ax, cy: lowY, r: 4, fill: COLORS.lower }));
    photon(layer, lx1 + 4, midY, 30, -0.6, COLORS.photon, 1.3);
  } else {
    photon(layer, x + 2, midY, 30, 0, COLORS.photon);
    layer.append(svgEl('circle', { cx: ax, cy: upY, r: 4, fill: COLORS.upper, 'fill-opacity': 0.35, stroke: COLORS.upper }));
    arrow(layer, ax, upY + 5, ax, lowY - 5, COLORS.decay, 1.5);
    layer.append(svgEl('circle', { cx: ax, cy: lowY, r: 4, fill: COLORS.lower }));
    photon(layer, lx1 + 4, midY - 6, 34, 0, COLORS.photon);
    photon(layer, lx1 + 4, midY + 6, 34, 0, COLORS.photon);
  }
}

export function createScene(host: HTMLElement): Scene<ProcessesValues> {
  const { root, svg } = mountSvg(
    host,
    'Tiga proses foton pada atom dua tingkat (absorpsi, emisi spontan, emisi terstimulasi), sederet 20 atom dengan sebagian di tingkat atas, dan perbandingan foton masuk dengan foton keluar rata-rata',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let values: ProcessesValues;
  let time: number | null = null; // s since Mulai; null shows the finished picture

  const render = (): Readout => {
    const f2 = Math.round(values.upper) / 100;
    const nIn = Math.round(values.photons);
    const perPhoton = expectedPhotonsOut(f2);
    const nOut = perPhoton * nIn;
    const upperCount = Math.round(f2 * ATOMS);
    const round = time === null ? 0 : Math.floor(time / ROUND);
    const t = time === null ? 0 : time % ROUND;
    const met = new Set(time === null ? [] : atomsMet(round, nIn));
    layer.replaceChildren();

    // ---- three processes
    rich(layer, 'ls-muted', 8, 13, time === null ? 'Tiga proses foton (lingkaran pudar: sebelum, penuh: sesudah)' : 'Tiga proses foton');
    const panels: ['absorb' | 'spont' | 'stim', string, string][] = [
      ['absorb', 'Absorpsi:', 'foton diserap, atom naik'],
      ['spont', 'Emisi spontan:', 'arah dan fase acak'],
      ['stim', 'Emisi terstimulasi:', '2 foton identik'],
    ];
    panels.forEach(([kind, title, line], i) => {
      const x = 8 + i * 130;
      if (time === null) panel(layer, x, kind);
      else playPanel(layer, x, kind, t, round);
      rich(layer, 'ls-text', x + 58, 86, title, 'middle');
      rich(layer, 'ls-small', x + 58, 98, line, 'middle');
    });

    // ---- row of 20 atoms
    rich(layer, 'ls-muted', 8, 117, `20 atom: ${upperCount} di tingkat atas, ${ATOMS - upperCount} di tingkat bawah (f_{2} = ${values.upper} %)`);
    const upY = 130;
    const lowY = 152;
    for (let i = 0; i < ATOMS; i++) {
      const cx = 40 + i * 17.5;
      layer.append(
        svgEl('line', { class: 'ls-tick', x1: px(cx - 6), x2: px(cx + 6), y1: upY, y2: upY, style: 'opacity:0.7' }),
        svgEl('line', { class: 'ls-tick', x1: px(cx - 6), x2: px(cx + 6), y1: lowY, y2: lowY, style: 'opacity:0.7' }),
      );
      const wasUp = i < upperCount;
      const hit = met.has(i);
      const up = hit && t >= MEET ? !wasUp : wasUp;
      if (hit && t >= MEET / 2) layer.append(svgEl('circle', { cx: px(cx), cy: up ? upY : lowY, r: 7.5, fill: 'none', stroke: COLORS.photon, 'stroke-width': 1.5 }));
      if (hit && wasUp && t >= MEET && t < GONE) {
        // the photon that came in and its twin
        const cy = lowY + 8 + (8 * (t - MEET)) / (GONE - MEET);
        for (const dx of [-3, 3]) layer.append(svgEl('circle', { cx: px(cx + dx), cy: px(cy), r: 1.8, fill: COLORS.photon }));
      }
      layer.append(svgEl('circle', { cx: px(cx), cy: up ? upY : lowY, r: 4.5, fill: up ? COLORS.upper : COLORS.lower }));
    }
    rich(layer, 'ls-small', 26, upY + 3, 'E_{2}', 'end');
    rich(layer, 'ls-small', 26, lowY + 3, 'E_{1}', 'end');

    // ---- photons in and out
    const scale = BAR.width / (2 * PHOTONS_MAX);
    const rows: [string, number, string][] = [
      [`Foton masuk: ${nIn}`, nIn, COLORS.photon],
      [`Keluar rata-rata: ${formatNumber(nOut, 1)}`, nOut, perPhoton > 1 ? COLORS.gain : perPhoton < 1 ? COLORS.loss : COLORS.photon],
    ];
    rows.forEach(([label, value, color], i) => {
      const y = 178 + i * 18;
      rich(layer, 'ls-text', 8, y + 4, label);
      layer.append(svgEl('rect', { x: BAR.x, y: y - 6, width: BAR.width, height: 11, fill: 'none', class: 'ls-frame' }));
      if (value > 0) layer.append(svgEl('rect', { x: BAR.x, y: y - 6, width: px(value * scale), height: 11, fill: color, 'fill-opacity': 0.85 }));
    });
    for (const n of [0, 5, 10, 15, 20]) {
      const tx = BAR.x + n * scale;
      layer.append(svgEl('line', { class: 'ls-tick', x1: px(tx), x2: px(tx), y1: 202, y2: 206 }));
      rich(layer, 'ls-small', tx, 215, String(n), 'middle');
    }

    let verdict: string;
    let verdictColor: string;
    if (perPhoton < 1) {
      verdict = `f_{2} = ${values.upper} % < 50 %: atom-atom meredam cahaya`;
      verdictColor = COLORS.loss;
    } else if (perPhoton > 1) {
      verdict = `f_{2} = ${values.upper} % > 50 %: atom-atom menguatkan cahaya`;
      verdictColor = COLORS.gain;
    } else {
      verdict = 'f_{2} = 50 %: tidak meredam dan tidak menguatkan';
      verdictColor = COLORS.photon;
    }
    rich(layer, 'ls-strong', 200, 236, verdict, 'middle', verdictColor);
    const finished = time === null ? 0 : round + (t >= MEET ? 1 : 0);
    if (finished === 0) {
      rich(layer, 'ls-text', 200, 251, `Rata-rata ${fixed(perPhoton, 1)} foton keluar untuk tiap foton masuk (2 f_{2}).`, 'middle');
    } else {
      let [last, total] = [0, 0];
      for (let k = 0; k < finished; k += 1) {
        last = 2 * atomsMet(k, nIn).filter((atom) => atom < upperCount).length;
        total += last;
      }
      rich(layer, 'ls-text', 200, 251, `Putaran ${finished}: ${last} foton keluar. Rata-rata sejauh ini ${fixed(total / finished, 2)}.`, 'middle');
    }
    rich(layer, 'ls-small', 200, 272, 'Pada atom dua tingkat, pemompaan dengan cahaya paling jauh menyamakan populasi', 'middle');
    rich(layer, 'ls-small', 200, 284, '(f_{2} → 1/2), jadi tidak bisa menguatkan. Laser butuh tiga atau empat tingkat.', 'middle');

    const kind = perPhoton < 1 ? 'peredam' : perPhoton > 1 ? 'penguat' : 'tidak meredam, tidak menguatkan';
    readout = {
      formulaHtml:
        `foton keluar per foton masuk = 2 f<sub>2</sub> = 2 × ${fixed(f2, 2)} = <b>${fixed(perPhoton, 1)}</b>` +
        `<br>foton keluar rata-rata = ${nIn} × ${fixed(perPhoton, 1)} = <b>${formatNumber(nOut, 1)}</b> (${kind})`,
      items: [
        { label: 'Atom di tingkat atas (f₂)', value: values.upper, unit: '%' },
        { label: 'Atom di tingkat atas dari 20 di gambar', value: upperCount },
        { label: 'Foton masuk', value: nIn },
        { label: 'Foton keluar per foton masuk (2f₂)', value: fixed(perPhoton, 1) },
        { label: 'Foton keluar rata-rata', value: formatNumber(nOut, 1) },
        { label: 'Sifat kumpulan atom', value: kind },
      ],
      note:
        'Model sederhana: tiap foton bertemu satu atom. Atom bawah menyerapnya (0 foton keluar), atom atas memancarkan foton kedua yang identik (2 foton keluar). ' +
        'Emisi spontan tidak dihitung di sini. Angka foton keluar adalah rata-rata, jadi boleh tidak bulat.',
    };
    return readout;
  };

  return {
    update(next: ProcessesValues) {
      values = next;
      time = null;
      return render();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return render();
    },
    reset() {
      time = null;
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
