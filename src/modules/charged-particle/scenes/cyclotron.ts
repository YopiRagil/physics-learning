// Lanjut level: a cyclotron. Two hollow D-shaped electrodes (dees) sit in a uniform magnetic field B pointing into the page; an
// alternating voltage across the gap gives the particle a kick at every crossing, so it moves on semicircles of growing radius.
// The orbital frequency f = qB/(2 pi m) does not depend on the radius, the exit speed at the dee radius R is v = qBR/m and the
// kinetic energy is mv^2/2 (non-relativistic, core/physics/charged-particle.ts). The Lorentz factor is shown, with a warning
// when v/c > 0.1. The drawing is a sketch: the dee size grows with R but is not to scale, and the spiral has only a few turns
// (radius proportional to the square root of the number of gap crossings, as for equal kicks).
import { formatFixed } from '../../../core/format';
import { PARTICLES, beta, cyclotronFrequency, cyclotronSpeed, kineticEnergy, lorentzFactor } from '../../../core/physics/charged-particle';
import { ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addArrow, addText, mountSvg, sig3 } from './view';

export interface CyclotronValues {
  particle: string; // 'proton' | 'deuteron' | 'alpha'
  field: number; // T
  radius: number; // m
}

/** v/c above which the non-relativistic formulas are flagged on screen. */
export const BETA_WARN = 0.1;

const CX = 130;
const CY = 168;
const GAP = 10;
/** Semicircles in the sketched spiral (odd, so the last one is in the right dee). */
const HALF_TURNS = 7;
const NAME: Record<string, string> = { proton: 'proton', deuteron: 'deuteron', alpha: 'alfa' };
const COLOR: Record<string, string> = { proton: COLORS.proton, deuteron: COLORS.deuteron, alpha: COLORS.alpha };
const MEV = ELEMENTARY_CHARGE * 1e6; // J

function deeRadiusPx(radius: number): number {
  return 45 + (55 * (radius - 0.1)) / 0.9;
}

/**
 * SVG path of the spiral: semicircles centred on the dee centre line, alternating between the dees, joined by short slanted
 * gap crossings (where the radius grows), then a quarter arc and the exit line.
 */
function spiralPath(rDee: number): { d: string; exitX: number; exitTop: number } {
  const rIn = rDee - 6;
  const radii = Array.from({ length: HALF_TURNS }, (_, i) => rIn * Math.sqrt((i + 1) / HALF_TURNS));
  const xr = CX + GAP / 2;
  const xl = CX - GAP / 2;
  let d = `M${CX} ${(CY + radii[0]).toFixed(1)}L${xr} ${(CY + radii[0]).toFixed(1)}`;
  radii.forEach((r, i) => {
    const right = i % 2 === 0; // right dee: bottom to top (counterclockwise on screen); left dee: top to bottom
    if (i > 0) d += `L${right ? xr : xl} ${(right ? CY + r : CY - r).toFixed(1)}`;
    if (i === HALF_TURNS - 1) {
      // quarter arc to the outermost point, where the deflector sends the beam out
      d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(xr + r).toFixed(1)} ${CY}`;
      return;
    }
    d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${right ? xr : xl} ${(right ? CY - r : CY + r).toFixed(1)}`;
  });
  const exitX = xr + radii[radii.length - 1];
  const exitTop = CY - rDee - 12;
  d += `L${exitX.toFixed(1)} ${exitTop.toFixed(1)}`;
  return { d, exitX, exitTop };
}

export function createScene(host: HTMLElement): Scene<CyclotronValues> {
  const { root, svg } = mountSvg(host, 'Siklotron: dua dee berbentuk D dalam medan magnet, lintasan spiral partikel, dan nilai frekuensi, laju, energi, dan faktor Lorentz');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function draw(values: CyclotronValues, f: number, v: number, b: number, energyMev: number, gamma: number): void {
    layer.replaceChildren();
    const color = COLOR[values.particle];
    const rDee = deeRadiusPx(values.radius);
    const xr = CX + GAP / 2;
    const xl = CX - GAP / 2;

    // the two dees (flat sides facing each other across the gap)
    for (const [x, sweep] of [[xr, 1], [xl, 0]] as const) {
      layer.append(svgEl('path', { d: `M${x} ${CY - rDee}A${rDee} ${rDee} 0 0 ${sweep} ${x} ${CY + rDee}Z`, fill: '#334155', 'fill-opacity': 0.55, stroke: '#94a3b8', 'stroke-width': 1.5 }));
    }
    addText(layer, 'cp-muted', CX - rDee * 0.72 - 4, CY - rDee * 0.72 - 4, 'dee', 'end');
    addText(layer, 'cp-muted', CX + rDee * 0.72 + 4, CY + rDee * 0.72 + 12, 'dee', 'start');

    // spiral (sketch) and exit beam
    const spiral = spiralPath(rDee);
    layer.append(svgEl('path', { class: 'cp-path', d: spiral.d, style: `stroke:${color};stroke-width:1.8` }));
    addArrow(layer, spiral.exitX, spiral.exitTop + 14, spiral.exitX, spiral.exitTop, color, 2.5);
    addText(layer, 'cp-small', spiral.exitX - 6, spiral.exitTop + 6, 'berkas keluar', 'end');

    // alternating voltage across the gap
    const sy = CY + rDee + 12;
    const sideY = CY + Math.sqrt(rDee * rDee - 100);
    layer.append(
      svgEl('polyline', { points: `${xl - 10},${sideY.toFixed(1)} ${xl - 10},${sy} ${CX - 7},${sy}`, fill: 'none', stroke: '#94a3b8', 'stroke-width': 1 }),
      svgEl('polyline', { points: `${xr + 10},${sideY.toFixed(1)} ${xr + 10},${sy} ${CX + 7},${sy}`, fill: 'none', stroke: '#94a3b8', 'stroke-width': 1 }),
      svgEl('circle', { cx: CX, cy: sy, r: 7, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 1 }),
    );
    addText(layer, 'cp-strong', CX, sy + 4, '~', 'middle');
    addText(layer, 'cp-small', CX + 12, sy + 4, `${sig3(f / 1e6)} MHz`, 'start');

    // values column
    const x0 = 252;
    addText(layer, 'cp-muted', x0, 66, 'f = qB/(2πm)', 'start');
    addText(layer, 'cp-strong', x0, 82, `f = ${sig3(f / 1e6)} MHz`, 'start');
    addText(layer, 'cp-muted', x0, 104, 'v = qBR/m', 'start');
    addText(layer, 'cp-strong', x0, 120, `v = ${sig3(v / 1e6)} Mm/s`, 'start');
    addText(layer, 'cp-text', x0, 136, `v/c = ${formatFixed(b, 3)}`, 'start');
    addText(layer, 'cp-muted', x0, 158, 'E = mv²/2', 'start');
    addText(layer, 'cp-strong', x0, 174, `E = ${sig3(energyMev)} MeV`, 'start');
    addText(layer, 'cp-text', x0, 190, `γ = ${formatFixed(gamma, 3)}`, 'start');
    const warn = b > BETA_WARN;
    layer.append(svgEl('rect', { x: x0 - 6, y: 202, width: 150, height: 62, rx: 5, fill: warn ? COLORS.warn : '#1e293b', 'fill-opacity': warn ? 0.18 : 0.6, stroke: warn ? COLORS.warn : '#475569', 'stroke-width': 1.2 }));
    const lines = warn
      ? ['⚠ v/c > 0,1', 'Rumus non-relativistik kurang', 'tepat: massa efektif naik,', 'frekuensi edar turun.']
      : ['v/c ≤ 0,1', 'Rumus non-relativistik masih', 'cukup baik (γ hampir 1).'];
    lines.forEach((line, i) => addText(layer, i === 0 ? 'cp-strong' : 'cp-small', x0, 218 + i * 13, line, 'start', i === 0 && warn ? COLORS.warn : undefined));
    addText(layer, 'cp-small', x0, 282, 'f tidak bergantung pada R.', 'start');

    addText(layer, 'cp-text', 200, 18, `Siklotron: ${NAME[values.particle]}, B = ${formatFixed(values.field, 1)} T, R = ${formatFixed(values.radius, 2)} m`, 'middle');
    addText(layer, 'cp-muted', 200, 34, 'B ⊗ masuk bidang; spiral dan ukuran dee hanya skema', 'middle');
  }

  return {
    update(values: CyclotronValues) {
      const p = PARTICLES[values.particle];
      if (!p) throw new RangeError(`unknown particle "${values.particle}"`);
      const f = cyclotronFrequency(p.charge, values.field, p.mass);
      const v = cyclotronSpeed(p.charge, values.field, values.radius, p.mass);
      const b = beta(v);
      const gamma = lorentzFactor(v);
      const energyMev = kineticEnergy(p.mass, v) / MEV;
      draw(values, f, v, b, energyMev, gamma);
      const warn = b > BETA_WARN;
      readout = {
        formulaHtml: `f = qB/(2πm) = <b>${sig3(f / 1e6)} MHz</b>; v = qBR/m = <b>${sig3(v / 1e6)} Mm/s</b>; E = mv²/2 = <b>${sig3(energyMev)} MeV</b>`,
        items: [
          { label: 'Partikel', value: `${p.name} (q = ${values.particle === 'alpha' ? '2e' : 'e'})` },
          { label: 'Kuat medan magnet (B)', value: formatFixed(values.field, 1), unit: 'T' },
          { label: 'Jari-jari dee (R)', value: formatFixed(values.radius, 2), unit: 'm' },
          { label: 'Frekuensi siklotron (f)', value: sig3(f / 1e6), unit: 'MHz' },
          { label: 'Laju keluar (v)', value: sig3(v / 1e6), unit: 'Mm/s' },
          { label: 'v/c', value: formatFixed(b, 3) },
          { label: 'Energi kinetik non-relativistik (E)', value: sig3(energyMev), unit: 'MeV' },
          { label: 'Faktor Lorentz (γ)', value: formatFixed(gamma, 3) },
          { label: 'Ketepatan rumus', value: warn ? 'v/c > 0,1: rumus non-relativistik kurang tepat' : 'v/c ≤ 0,1: rumus non-relativistik cukup baik' },
        ],
        note:
          'Rumus yang dipakai non-relativistik dan medan magnet dianggap seragam; tumbukan dengan gas dan efek lain diabaikan. Bila v/c > 0,1, massa efektif partikel naik (faktor γ), sehingga frekuensi edarnya turun dan partikel tertinggal dari tegangan bolak-balik; energi yang tampil lalu hanya hasil rumus model. 1 MeV = 1,602 × 10⁻¹³ J. Spiral dan ukuran dee hanya skema.',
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
