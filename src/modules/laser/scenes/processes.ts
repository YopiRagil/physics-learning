// Dasar level: the three photon processes on two-level atoms (absorption, spontaneous emission, stimulated emission with an
// identical second photon), with the levels as shelves and the atoms as balls. Middle: a row of 20 atoms, upper-level ones as many as the chosen fraction f2. Bottom: photons in
// against the expected photons out (2 f2 per photon in, expectedPhotonsOut) and whether the atoms damp, pass or amplify light.
// The photons here are a generic laser transition (yellow), not a specific medium. Every number comes from
// core/physics/laser.ts. Played, the three panels run in a loop and every round sends the photons to randomly chosen atoms of the
// row, so the learner sees single results scatter around the average.
import { expectedPhotonsOut } from '../../../core/physics/laser';
import { seededRandom } from '../../../core/physics/brownian';
import { formatNumber } from '../../../core/format';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, fixed, mountSvg, photon, px, rich } from './view';

export interface ProcessesValues {
  /** Atoms in the upper level, percent. */
  upper: number;
  /** Photons sent in. */
  photons: number;
}

const ATOMS = 20;
/** Largest number of photons on the slider: the bar scale goes to twice this (every photon doubled). */
const PHOTONS_MAX = 10;
const ATOM = 4.8; // px, radius of an atom
/** World point for a place on the stage, `z` px in front of the middle plane; the picture turns about (200, 88). */
const at = (x: number, y: number, z = 0): Vec3 => [x - 200, 88 - y, z];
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

type Kind = 'absorb' | 'spont' | 'stim';
const PANEL = { upper: 36, lower: 66, middle: 51 }; // stage heights of the two levels and of the photons

/** Atom resting on the shelf at stage height `shelf`; a faded one shows where it was before. */
function atom(view: View3d, x: number, shelf: number, upper: boolean, faded = false): void {
  view.ball(at(x, shelf - ATOM - 1), ATOM, upper ? COLORS.upper : COLORS.lower, { bias: 20, ...(faded ? { opacity: 0.5 } : {}) });
}

function shelf(view: View3d, x0: number, x1: number, y: number, name: string): void {
  view.box(at((x0 + x1) / 2, y), [x1 - x0, 2.5, 20], '#94a3b8');
  view.label(at(x0, y), 'ls-small', name, { dx: -4, dy: 3, anchor: 'end' });
}

function levels(view: View3d, x: number): number {
  shelf(view, x + 38, x + 78, PANEL.upper, 'E_{2}');
  shelf(view, x + 38, x + 78, PANEL.lower, 'E_{1}');
  return x + 58;
}

/** One process while it is played: `t` s into the round. */
function playPanel(view: View3d, x: number, kind: Kind, t: number, round: number): void {
  const { upper, lower, middle } = PANEL;
  const ax = levels(view, x);
  const met = t >= MEET;
  const up = kind === 'absorb' ? met : !met;
  const level = up ? upper : lower;
  atom(view, ax, level, up);
  if (met && t < MEET + 0.4) view.line(arc(at(ax, level - ATOM - 1), 5 + 20 * (t - MEET)), COLORS.photon, 1.5, { bias: 100 });
  if (kind !== 'spont' && !met) photon(view, at(x + 2 + (t / MEET) * 26, middle), 26, 0, COLORS.photon);
  if (kind === 'absorb' || !met || t > GONE) return;
  const way = (t - MEET) / (GONE - MEET);
  if (kind === 'stim') for (const dy of [-6, 6]) photon(view, at(ax + 4 + way * 30, middle + dy), 26, 0, COLORS.photon);
  else {
    // a new direction every round
    const tilt = 0.7 * Math.sin(round * 2.4 + 1);
    const angle = round % 2 ? Math.PI - tilt : -tilt;
    photon(view, at(ax + Math.cos(angle) * (6 + way * 24), middle - Math.sin(angle) * (6 + way * 24)), 26, angle, COLORS.photon);
  }
}

/** One process as a still picture: the two levels, the atom before (faded) and after, photons in and out. */
function panel(view: View3d, x: number, kind: Kind): void {
  const { upper, lower, middle } = PANEL;
  const ax = levels(view, x);
  const rises = kind === 'absorb';
  const [from, to] = rises ? [lower, upper] : [upper, lower];
  atom(view, ax, from, !rises, true);
  atom(view, ax, to, rises);
  view.arrow(at(ax, rises ? from - 11 : from + 2), at(ax, rises ? to + 2 : to - 11), COLORS.decay, 2, { bias: 50 });
  if (kind !== 'spont') photon(view, at(x + 2, middle), 30, 0, COLORS.photon);
  if (kind === 'spont') photon(view, at(x + 82, middle), 30, 0.6, COLORS.photon);
  if (kind === 'stim') for (const dy of [-6, 6]) photon(view, at(x + 82, middle + dy), 34, 0, COLORS.photon);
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
  let shown: { nIn: number; upperCount: number; round: number; t: number };
  const picture = createPicture3d(svg, { cx: 200, cy: 90, scale: 1, yaw: 0.05, pitch: 0.22 }, (view) => drawAtoms(view), 'ls-halo', { yaw: 0.11, pitch: [0.05, 0.3] });

  function drawAtoms(view: View3d): void {
    const { nIn, upperCount, round, t } = shown;
    const panels: [Kind, string, string][] = [
      ['absorb', 'Absorpsi:', 'foton diserap, atom naik'],
      ['spont', 'Emisi spontan:', 'arah dan fase acak'],
      ['stim', 'Emisi terstimulasi:', '2 foton identik'],
    ];
    panels.forEach(([kind, title, line], i) => {
      const x = 8 + i * 130;
      if (time === null) panel(view, x, kind);
      else playPanel(view, x, kind, t, round);
      view.label(at(x + 58, 86), 'ls-text', title);
      view.label(at(x + 58, 98), 'ls-small', line);
    });

    // ---- row of 20 atoms on two long shelves
    view.label(at(8, 113), 'ls-muted', `20 atom: ${upperCount} di tingkat atas, ${ATOMS - upperCount} di tingkat bawah (f_{2} = ${values.upper} %)`, { anchor: 'start' });
    const [upY, lowY] = [136, 158];
    shelf(view, 30, 384, upY, 'E_{2}');
    shelf(view, 30, 384, lowY, 'E_{1}');
    const met = new Set(time === null ? [] : atomsMet(round, nIn));
    for (let i = 0; i < ATOMS; i++) {
      const cx = 40 + i * 17.5;
      const wasUp = i < upperCount;
      const hit = met.has(i);
      const up = hit && t >= MEET ? !wasUp : wasUp;
      const level = up ? upY : lowY;
      atom(view, cx, level, up);
      if (hit && t >= MEET / 2) view.line(arc(at(cx, level - ATOM - 1), 7.5), COLORS.photon, 1.5, { bias: 40 });
      if (hit && wasUp && t >= MEET && t < GONE) {
        // the photon that came in and its twin leave toward the viewer
        const way = (t - MEET) / (GONE - MEET);
        for (const dx of [-3, 3]) view.ball(at(cx + dx, lowY + 3, 11 + 14 * way), 1.8, COLORS.photon, { bias: 60 });
      }
    }
  }

  const render = (): Readout => {
    const f2 = Math.round(values.upper) / 100;
    const nIn = Math.round(values.photons);
    const perPhoton = expectedPhotonsOut(f2);
    const nOut = perPhoton * nIn;
    const upperCount = Math.round(f2 * ATOMS);
    const round = time === null ? 0 : Math.floor(time / ROUND);
    const t = time === null ? 0 : time % ROUND;
    layer.replaceChildren();

    shown = { nIn, upperCount, round, t };
    picture.redraw();
    rich(layer, 'ls-muted', 8, 13, time === null ? 'Tiga proses foton (bola pudar: sebelum, penuh: sesudah)' : 'Tiga proses foton');

    // ---- photons in and out
    const scale = BAR.width / (2 * PHOTONS_MAX);
    const rows: [string, number, string][] = [
      [`Foton masuk: ${nIn}`, nIn, COLORS.photon],
      [`Keluar rata-rata: ${formatNumber(nOut, 1)}`, nOut, perPhoton > 1 ? COLORS.gain : perPhoton < 1 ? COLORS.loss : COLORS.photon],
    ];
    rows.forEach(([label, value, color], i) => {
      const y = 180 + i * 17;
      rich(layer, 'ls-text', 8, y + 4, label);
      layer.append(svgEl('rect', { x: BAR.x, y: y - 6, width: BAR.width, height: 11, fill: 'none', class: 'ls-frame' }));
      if (value > 0) layer.append(svgEl('rect', { x: BAR.x, y: y - 6, width: px(value * scale), height: 11, fill: color, 'fill-opacity': 0.85 }));
    });
    for (const n of [0, 5, 10, 15, 20]) {
      const tx = BAR.x + n * scale;
      layer.append(svgEl('line', { class: 'ls-tick', x1: px(tx), x2: px(tx), y1: 203, y2: 207 }));
      rich(layer, 'ls-small', tx, 216, String(n), 'middle');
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
      picture.resetView();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
