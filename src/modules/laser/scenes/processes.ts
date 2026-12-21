// Dasar level: the three photon processes on two-level atoms (absorption, spontaneous emission, stimulated emission with an
// identical second photon). Middle: a row of 20 atoms, upper-level ones as many as the chosen fraction f2. Bottom: photons in
// against the expected photons out (2 f2 per photon in, expectedPhotonsOut) and whether the atoms damp, pass or amplify light.
// The photons here are a generic laser transition (yellow), not a specific medium. Every number comes from
// core/physics/laser.ts. Static scene.
import { expectedPhotonsOut } from '../../../core/physics/laser';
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

  return {
    update(values: ProcessesValues) {
      const f2 = Math.round(values.upper) / 100;
      const nIn = Math.round(values.photons);
      const perPhoton = expectedPhotonsOut(f2);
      const nOut = perPhoton * nIn;
      const upperCount = Math.round(f2 * ATOMS);
      layer.replaceChildren();

      // ---- three processes
      rich(layer, 'ls-muted', 8, 13, 'Tiga proses foton (lingkaran pudar: sebelum, penuh: sesudah)');
      const panels: ['absorb' | 'spont' | 'stim', string, string][] = [
        ['absorb', 'Absorpsi:', 'foton diserap, atom naik'],
        ['spont', 'Emisi spontan:', 'arah dan fase acak'],
        ['stim', 'Emisi terstimulasi:', '2 foton identik'],
      ];
      panels.forEach(([kind, title, line], i) => {
        const x = 8 + i * 130;
        panel(layer, x, kind);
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
        const up = i < upperCount;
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
      rich(layer, 'ls-text', 200, 251, `Rata-rata ${fixed(perPhoton, 1)} foton keluar untuk tiap foton masuk (2 f_{2}).`, 'middle');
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
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
