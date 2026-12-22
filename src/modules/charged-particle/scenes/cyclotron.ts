// Lanjut level: a cyclotron. Two hollow D-shaped electrodes (dees) sit in a uniform magnetic field B pointing into the page; an
// alternating voltage across the gap gives the particle a kick at every crossing, so it moves on semicircles of growing radius.
// Non-relativistic values: f = qB/(2 pi m) (independent of the radius), exit speed v = qBR/m and kinetic energy mv^2/2. The
// better values come from the exit momentum p = qBR (exact at any speed): gamma, beta, kinetic energy (gamma - 1) m c^2 and
// f = qB/(2 pi gamma m) (core/physics/charged-particle.ts). A warning is shown when the true v/c exceeds 0.1, the module's own
// rule of thumb. The drawing is a sketch: the dee size grows with R but is not to scale, and the spiral has only a few turns
// (radius proportional to the square root of the number of gap crossings, as for equal kicks). Animated 3D view: the dees lie
// flat, B points down. Every half turn takes the same time, whatever its radius, and the dees swap their signs in step.
import { formatFixed } from '../../../core/format';
import {
  PARTICLES,
  cyclotronFrequency,
  cyclotronSpeed,
  kineticEnergy,
  momentumFromField,
  relativisticBeta,
  relativisticCyclotronFrequency,
  relativisticGamma,
  relativisticKineticEnergy,
} from '../../../core/physics/charged-particle';
import { ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, addText, chargeLabel, mountSvg, sig3 } from './view';

export interface CyclotronValues {
  particle: string; // 'proton' | 'deuteron' | 'alpha'
  field: number; // T
  radius: number; // m
}

/** True v/c (from the momentum) above which the non-relativistic formulas are flagged on screen (the module's rule of thumb). */
export const BETA_WARN = 0.1;

const GAP = 10;
const DEE_HALF_HEIGHT = 6;
/** Seconds on screen for one half turn (a sketch, not to scale) and the pause before the next particle. */
const HALF_TURN_TIME = 0.7;
const REST = 0.8;
/** Part of every half turn spent on crossing the gap. */
const CROSSING = 0.1;
/** Semicircles in the sketched spiral (odd, so the last one is in the right dee). */
const HALF_TURNS = 7;
const NAME: Record<string, string> = { proton: 'proton', deuteron: 'deuteron', alpha: 'alfa' };
const COLOR: Record<string, string> = { proton: COLORS.proton, deuteron: COLORS.deuteron, alpha: COLORS.alpha };
const MEV = ELEMENTARY_CHARGE * 1e6; // J

interface CyclotronResult {
  /** Non-relativistic orbital frequency, Hz. */
  f: number;
  /** Relativistic orbital frequency at the exit, Hz. */
  fRel: number;
  /** Non-relativistic exit speed qBR/m, m/s. */
  v: number;
  /** True v/c from the momentum. */
  beta: number;
  gamma: number;
  /** Kinetic energies, MeV. */
  energyNr: number;
  energyRel: number;
}

function deeRadiusPx(radius: number): number {
  return 45 + (55 * (radius - 0.1)) / 0.9;
}

/**
 * Position after `u` half turns in the plane of the dees: semicircles centred on the dee edges, alternating between the dees,
 * joined by short gap crossings where the radius grows; after a last quarter turn the beam leaves straight along -z.
 */
function spiralPoint(rDee: number, u: number): Vec3 {
  const radiusOf = (i: number) => (rDee - 6) * Math.sqrt((i + 1) / HALF_TURNS);
  const i = Math.min(HALF_TURNS - 1, Math.floor(u));
  const side = i % 2 === 0 ? 1 : -1; // right dee first, then left
  const r = radiusOf(i);
  const f = u - i;
  if (f < CROSSING && i > 0) {
    // from the end of the previous half turn, across the gap, to the start of this one
    const s = f / CROSSING;
    const from = radiusOf(i - 1);
    return [side * (GAP / 2) * (2 * s - 1), 0, side * (from + (r - from) * s)];
  }
  const angle = (Math.PI * (f - CROSSING)) / (1 - CROSSING);
  if (i === HALF_TURNS - 1 && angle > Math.PI / 2) return [GAP / 2 + r, 0, -r * (angle - Math.PI / 2)];
  const a = Math.max(0, angle);
  return [side * (GAP / 2 + r * Math.sin(a)), 0, side * r * Math.cos(a)];
}

/** Half turns until the particle has left the dees. */
function spiralEnd(rDee: number): number {
  return HALF_TURNS - 1 + CROSSING + (1 - CROSSING) * (0.5 + (rDee + 14) / (Math.PI * (rDee - 6)));
}

export function createScene(host: HTMLElement): Scene<CyclotronValues> {
  const { root, svg } = mountSvg(host, 'Siklotron: dua dee berbentuk D dalam medan magnet, lintasan spiral partikel, dan nilai frekuensi, laju, energi, dan faktor Lorentz');
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 124, cy: 164, scale: 0.95, yaw: 0.3, pitch: 0.85 };
  const view = createView3d(camera, addText);
  let current: CyclotronValues;
  let r: CyclotronResult;
  let readout: Readout;
  let time = 0;
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): void {
    const values = current;
    layer.replaceChildren();
    const color = COLOR[values.particle];
    const rDee = deeRadiusPx(values.radius);
    const end = spiralEnd(rDee);
    const u = (time % (end * HALF_TURN_TIME + REST)) / HALF_TURN_TIME;
    // the dee the particle is about to enter is negative at every crossing (whole u)
    const rightSign = -Math.cos(Math.PI * u);

    // the two dees: hollow half discs, floor and lid, with the path between them
    for (const side of [1, -1]) {
      const sign = side * rightSign;
      const tint = sign >= 0 ? COLORS.plus : COLORS.minus;
      const half = (y: number): Vec3[] => Array.from({ length: 25 }, (_, i) => {
        const a = -Math.PI / 2 + (Math.PI * i) / 24;
        return [side * (GAP / 2 + rDee * Math.cos(a)), y, rDee * Math.sin(a)];
      });
      const floor = half(-DEE_HALF_HEIGHT);
      const lid = half(DEE_HALF_HEIGHT);
      view.face(floor, '#475569', { bias: -400, stroke: '#94a3b8' });
      view.face(floor, tint, { bias: -390, opacity: 0.45 * Math.abs(sign) });
      for (let i = 0; i < 24; i += 1) view.face([floor[i], floor[i + 1], lid[i + 1], lid[i]], '#94a3b8', { bias: -200, opacity: 0.55 });
      view.face(lid, '#94a3b8', { bias: 200, opacity: 0.12, stroke: '#e2e8f0' });
      view.label([side * rDee * 0.55, 0, 0], 'cp-strong', sign >= 0 ? '+' : '−', { dy: 5, fill: tint });
    }
    // field, pointing down
    for (const x of [-0.5, 0.5]) for (const z of [-0.45, 0.45]) view.arrow([x * rDee, 52, z * rDee], [x * rDee, 12, z * rDee], COLORS.field, 1.6, { opacity: 0.8, bias: 400 });
    view.label([-0.5 * rDee, 52, -0.45 * rDee], 'cp-strong', 'B', { dy: -4, fill: COLORS.field });

    // spiral (sketch), the travelled part and the particle
    const path = (to: number): Vec3[] => {
      const steps = Math.max(1, Math.ceil(to * 24));
      return Array.from({ length: steps + 1 }, (_, i) => spiralPoint(rDee, (to * i) / steps));
    };
    view.line(path(end), color, 1.2, { opacity: 0.5 });
    const now = Math.min(u, end);
    view.line(path(now), color, 2.4, { bias: 5 });
    view.ball(spiralPoint(rDee, now), 5.5, color, { bias: 250 });
    const tip = spiralPoint(rDee, end);
    view.arrow([tip[0], 0, tip[2] + 16], tip, color, 2.5, { bias: 20 });
    view.label(tip, 'cp-small', 'berkas keluar', { dx: 4, dy: -6 });

    // alternating voltage between the dees
    const sy = Math.min(280, camera.cy + rDee * camera.scale + 6);
    const wire = (side: number): string => {
      const p = view.at([side * (GAP / 2 + 4), -DEE_HALF_HEIGHT, rDee]);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)} ${(p.x).toFixed(1)},${sy} ${camera.cx + side * 7},${sy}`;
    };
    layer.append(...[-1, 1].map((side) => svgEl('polyline', { points: wire(side), fill: 'none', stroke: '#94a3b8', 'stroke-width': 1 })));
    view.paint(layer);
    layer.append(svgEl('circle', { cx: camera.cx, cy: sy, r: 7, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 1 }));
    addText(layer, 'cp-strong', camera.cx, sy + 4, '~', 'middle');
    addText(layer, 'cp-small', camera.cx + 34, sy + 4, `${sig3(r.f / 1e6)} MHz`, 'start');

    // values column: non-relativistic first, then the better values from the momentum p = qBR
    const x0 = 250;
    addText(layer, 'cp-muted', x0, 56, 'Non-relativistik:', 'start');
    addText(layer, 'cp-text', x0, 70, `f = qB/(2πm) = ${sig3(r.f / 1e6)} MHz`, 'start');
    addText(layer, 'cp-text', x0, 84, `v = qBR/m = ${sig3(r.v / 1e6)} Mm/s`, 'start');
    addText(layer, 'cp-text', x0, 98, `E = mv²/2 = ${sig3(r.energyNr)} MeV`, 'start');
    addText(layer, 'cp-muted', x0, 118, 'Dari momentum p = qBR:', 'start');
    addText(layer, 'cp-strong', x0, 133, `v/c = ${formatFixed(r.beta, 3)}`, 'start');
    addText(layer, 'cp-strong', x0, 148, `γ = ${formatFixed(r.gamma, 3)}`, 'start');
    addText(layer, 'cp-strong', x0, 163, `E = ${sig3(r.energyRel)} MeV`, 'start');
    addText(layer, 'cp-text', x0, 178, `f = qB/(2πγm) = ${sig3(r.fRel / 1e6)} MHz`, 'start');
    const warn = r.beta > BETA_WARN;
    layer.append(svgEl('rect', { x: x0 - 5, y: 188, width: 148, height: 60, rx: 5, fill: warn ? COLORS.warn : '#1e293b', 'fill-opacity': warn ? 0.18 : 0.6, stroke: warn ? COLORS.warn : '#475569', 'stroke-width': 1.2 }));
    const lines = warn
      ? ['⚠ v/c > 0,1', 'Rumus non-relativistik', 'kurang tepat: γ > 1,', 'frekuensi edar turun.']
      : ['v/c ≤ 0,1', 'Rumus non-relativistik', 'masih cukup baik', '(γ hampir 1).'];
    lines.forEach((line, i) => addText(layer, i === 0 ? 'cp-strong' : 'cp-small', x0, 203 + i * 13, line, 'start', i === 0 && warn ? COLORS.warn : undefined));
    addText(layer, 'cp-small', x0, 268, 'f tidak bergantung pada R', 'start');
    addText(layer, 'cp-small', x0, 280, '(selama v ≪ c).', 'start');

    addText(layer, 'cp-text', 200, 18, `Siklotron: ${NAME[values.particle]}, B = ${formatFixed(values.field, 1)} T, R = ${formatFixed(values.radius, 2)} m`, 'middle');
    addText(layer, 'cp-muted', 200, 34, 'B ke bawah; spiral dan tempo hanya skema. Geser gambar untuk memutar.', 'middle');
  }

  return {
    update(values: CyclotronValues) {
      const p = PARTICLES[values.particle];
      if (!p) throw new RangeError(`unknown particle "${values.particle}"`);
      const momentum = momentumFromField(p.charge, values.field, values.radius);
      const gamma = relativisticGamma(momentum, p.mass);
      const v = cyclotronSpeed(p.charge, values.field, values.radius, p.mass);
      current = values;
      r = {
        f: cyclotronFrequency(p.charge, values.field, p.mass),
        fRel: relativisticCyclotronFrequency(p.charge, values.field, p.mass, gamma),
        v,
        beta: relativisticBeta(momentum, p.mass),
        gamma,
        energyNr: kineticEnergy(p.mass, v) / MEV,
        energyRel: relativisticKineticEnergy(momentum, p.mass) / MEV,
      };
      draw();
      const warn = r.beta > BETA_WARN;
      readout = {
        formulaHtml: `p = qBR; γ = √(1 + (p/(mc))²) = <b>${formatFixed(r.gamma, 3)}</b>; v/c = <b>${formatFixed(r.beta, 3)}</b>; E = (γ − 1)mc² = <b>${sig3(r.energyRel)} MeV</b>`,
        items: [
          { label: 'Partikel', value: `${p.name} (q = ${chargeLabel(p.charge)})` },
          { label: 'Kuat medan magnet (B)', value: formatFixed(values.field, 1), unit: 'T' },
          { label: 'Jari-jari dee (R)', value: formatFixed(values.radius, 2), unit: 'm' },
          { label: 'f = qB/(2πm) (non-relativistik)', value: sig3(r.f / 1e6), unit: 'MHz' },
          { label: 'v = qBR/m (non-relativistik)', value: sig3(r.v / 1e6), unit: 'Mm/s' },
          { label: 'E = mv²/2 (non-relativistik)', value: sig3(r.energyNr), unit: 'MeV' },
          { label: 'v/c (dari momentum)', value: formatFixed(r.beta, 3) },
          { label: 'Faktor Lorentz (γ, dari momentum)', value: formatFixed(r.gamma, 3) },
          { label: 'E kinetik relativistik ((γ − 1)mc²)', value: sig3(r.energyRel), unit: 'MeV' },
          { label: 'f (relativistik) = qB/(2πγm)', value: sig3(r.fRel / 1e6), unit: 'MHz' },
          { label: 'Ketepatan rumus', value: warn ? 'v/c > 0,1: rumus non-relativistik kurang tepat' : 'v/c ≤ 0,1: rumus non-relativistik cukup baik' },
        ],
        note:
          'Nilai non-relativistik memakai massa tetap. Nilai yang lebih tepat dihitung dari momentum keluar p = qBR, yang berlaku pada laju berapa pun: γ = √(1 + (p/(mc))²), v/c = p/(γmc), dan energi kinetik (γ − 1)mc². Batas v/c > 0,1 untuk peringatan adalah patokan modul ini sendiri. Pada laju tinggi momentum menjadi γmv, sehingga frekuensi edar f = qB/(2πγm) turun dan partikel tertinggal dari tegangan bolak-balik yang frekuensinya tetap; siklotron dalam simulasi ini tidak mengoreksinya. Medan magnet dianggap seragam; tumbukan dengan gas diabaikan. 1 MeV = 1,602 × 10⁻¹³ J. Spiral, ukuran dee, dan tempo animasi hanya skema; siklotron nyata membuat partikel berputar ratusan kali dalam waktu yang sangat singkat.',
      };
      return readout;
    },
    tick(dt) {
      time += dt;
      draw();
      return readout;
    },
    reset() {
      time = 0;
      orbit.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
