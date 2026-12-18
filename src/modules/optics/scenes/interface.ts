// Shared scene for the Dasar (reflection and refraction) and Menengah (total internal reflection) levels: a flat boundary
// between air and a medium, one incident ray, the reflected ray and the refracted ray. All angles are measured from the normal.
// Light goes air -> medium in 'refraction' mode and medium -> air in 'critical' mode. The picture and the numbers both come from atInterface().
import { AIR, MEDIA, atInterface } from '../../../core/physics/optics';
import type { Interface, Medium } from '../../../core/physics/optics';
import { formatFixed } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, arcBetween, mountSvg } from './view';
import type { Vec } from './view';

export type InterfaceMode = 'refraction' | 'critical';

export interface InterfaceValues {
  /** 'air' | 'kaca' | 'intan' */
  medium: string;
  /** Angle of incidence from the normal, degrees. */
  angle: number;
}

export interface InterfaceResult extends Interface {
  medium: Medium;
  n1: number;
  n2: number;
  /** n1 sin(theta_i) / n2: the sine of the refracted angle when it is at most 1. */
  sinRefracted: number;
}

const P = { x: 200, y: 150 };
const RAY = 112;
const ARC = 36;
const SYMBOL = 50;
const MEDIUM_FILL: Record<string, string> = { air: '#38bdf8', kaca: '#6ee7b7', intan: '#c7d2fe' };

/** Pure physics for this scene: angles in degrees. */
export function computeInterface({ medium, angle }: InterfaceValues, mode: InterfaceMode): InterfaceResult {
  const m = MEDIA[medium];
  if (!m) throw new RangeError(`unknown medium: ${medium}`);
  const [n1, n2] = mode === 'refraction' ? [AIR.n, m.n] : [m.n, AIR.n];
  const result = atInterface(n1, n2, angle);
  return { ...result, medium: m, n1, n2, sinRefracted: (n1 * Math.sin((angle * Math.PI) / 180)) / n2 };
}

const deg = (v: number): string => `${formatFixed(v, 1)}°`;
const unit = (angle: number, sx: number, sy: number): Vec => ({ x: sx * Math.sin((angle * Math.PI) / 180), y: sy * Math.cos((angle * Math.PI) / 180) });

export function createInterfaceScene(host: HTMLElement, mode: InterfaceMode): Scene<InterfaceValues> {
  const { root, svg } = mountSvg(host, mode === 'refraction'
    ? 'Sinar cahaya dari udara mengenai batas dengan air, kaca, atau intan, dengan sinar pantul dan sinar bias'
    : 'Sinar cahaya dari dalam air, kaca, atau intan menuju udara, dengan sinar pantul, sinar bias, dan sudut kritis');

  // The medium fills the lower half; light comes from the air side (above) in refraction mode and from the medium side in critical mode.
  const mediumRect = svgEl('rect', { x: 0, y: P.y, width: 400, height: 150, opacity: 0.3 });
  const airLabel = svgEl('text', { class: 'op-muted', x: 10, y: 16 }, 'Udara (n = 1,00)');
  const mediumLabel = svgEl('text', { class: 'op-text', x: 10, y: 292 });
  const incident = svgEl('polygon', { fill: COLORS.incident });
  const reflected = svgEl('polygon', { fill: COLORS.reflected });
  const refracted = svgEl('polygon', { fill: COLORS.refracted });
  const criticalLine = svgEl('line', { x1: P.x, y1: P.y, stroke: COLORS.critical, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
  const criticalLabel = svgEl('text', { class: 'op-text op-halo', fill: COLORS.critical });
  const arcIncident = svgEl('path', { fill: 'none', stroke: COLORS.incident, 'stroke-width': 1.5 });
  const arcReflected = svgEl('path', { fill: 'none', stroke: COLORS.reflected, 'stroke-width': 1.5 });
  const arcRefracted = svgEl('path', { fill: 'none', stroke: COLORS.refracted, 'stroke-width': 1.5 });
  const symI = svgEl('text', { class: 'op-strong op-halo', 'text-anchor': 'middle' }, 'θᵢ');
  const symR = svgEl('text', { class: 'op-strong op-halo', 'text-anchor': 'middle' }, 'θᵣ');
  const symT = svgEl('text', { class: 'op-strong op-halo', 'text-anchor': 'middle' }, 'θₜ');
  const lineI = svgEl('text', { class: 'op-strong', x: 390, y: 16, 'text-anchor': 'end', fill: COLORS.incident });
  const lineR = svgEl('text', { class: 'op-strong', x: 390, y: 30, 'text-anchor': 'end', fill: COLORS.reflected });
  const lineT = svgEl('text', { class: 'op-strong', x: 390, y: 44, 'text-anchor': 'end', fill: COLORS.refracted });
  const banner = svgEl('text', { class: 'op-strong op-halo', x: 200, y: 72, 'text-anchor': 'middle', fill: COLORS.critical });

  svg.append(
    svgEl('rect', { x: 0, y: 0, width: 400, height: P.y, fill: '#94a3b8', opacity: 0.06 }),
    mediumRect,
    svgEl('line', { class: 'op-axis', x1: 0, y1: P.y, x2: 400, y2: P.y, 'stroke-width': 2 }),
    svgEl('line', { class: 'op-dim', x1: P.x, y1: 6, x2: P.x, y2: 294 }),
    svgEl('text', { class: 'op-muted', x: P.x + 5, y: 292 }, 'normal'),
    airLabel, mediumLabel, criticalLine, criticalLabel,
    incident, reflected, refracted, arcIncident, arcReflected, arcRefracted, symI, symR, symT,
    lineI, lineR, lineT, banner,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: InterfaceValues;
  let calc!: InterfaceResult;

  function ray(el: SVGPolygonElement, from: Vec, to: Vec, visible: boolean): void {
    el.setAttribute('points', visible ? arrowPoints(from.x, from.y, to.x, to.y, 3) : '');
  }

  function draw(): void {
    const upper = mode === 'refraction'; // true: the incident ray is above the boundary
    const sy = upper ? -1 : 1; // screen direction (+1 = down) of the incident side
    const thetaI = values.angle;
    const thetaT = calc.refracted;
    const inc = unit(thetaI, -1, sy);
    const ref = unit(thetaI, 1, sy);
    const tra = thetaT === null ? null : unit(thetaT, 1, -sy);
    const at = (v: Vec, len: number): Vec => ({ x: P.x + v.x * len, y: P.y + v.y * len });

    mediumRect.setAttribute('fill', MEDIUM_FILL[values.medium]);
    mediumLabel.textContent = `${calc.medium.name} (n = ${formatFixed(calc.medium.n, 2)})`;
    ray(incident, at(inc, RAY), P, true);
    ray(reflected, P, at(ref, RAY), true);
    if (tra) ray(refracted, P, at(tra, RAY), true);
    else ray(refracted, P, P, false);

    const normalIn: Vec = { x: 0, y: sy };
    const normalOut: Vec = { x: 0, y: -sy };
    const showArc = (path: SVGPathElement, sym: SVGTextElement, angle: number, normal: Vec, dir: Vec, sideX: number): void => {
      if (angle < 0.5) {
        path.setAttribute('d', '');
        sym.setAttribute('x', String(P.x + sideX * 12));
        sym.setAttribute('y', String(P.y + normal.y * 30));
        return;
      }
      path.setAttribute('d', arcBetween(P.x, P.y, ARC, normal, dir));
      const mid = unit(angle / 2, sideX, normal.y);
      // Keep the symbol off the normal line and away from its mirror twin at small angles.
      const offset = sideX * Math.max(14, Math.abs(mid.x * SYMBOL));
      sym.setAttribute('x', (P.x + offset).toFixed(1));
      sym.setAttribute('y', (P.y + mid.y * SYMBOL + 4).toFixed(1));
    };
    showArc(arcIncident, symI, thetaI, normalIn, inc, -1);
    showArc(arcReflected, symR, thetaI, normalIn, ref, 1);
    if (tra && thetaT !== null) showArc(arcRefracted, symT, thetaT, normalOut, tra, 1);
    else arcRefracted.setAttribute('d', '');
    if (!tra) symT.setAttribute('visibility', 'hidden');
    else symT.setAttribute('visibility', 'visible');

    lineI.textContent = `θᵢ (datang) = ${deg(thetaI)}`;
    lineR.textContent = `θᵣ (pantul) = ${deg(calc.reflected)}`;
    lineT.textContent = thetaT === null ? 'tidak ada sinar bias' : `θₜ (bias) = ${deg(thetaT)}`;

    if (mode === 'critical' && calc.critical !== null) {
      const c = unit(calc.critical, -1, sy);
      const end = at(c, RAY + 8);
      criticalLine.setAttribute('x2', end.x.toFixed(1));
      criticalLine.setAttribute('y2', end.y.toFixed(1));
      const lab = at(c, RAY + 8);
      criticalLabel.textContent = `θc = ${deg(calc.critical)}`;
      criticalLabel.setAttribute('x', Math.max(8, lab.x - 28).toFixed(1));
      criticalLabel.setAttribute('y', Math.min(284, lab.y + 14).toFixed(1));
      criticalLine.setAttribute('visibility', 'visible');
      criticalLabel.setAttribute('visibility', 'visible');
    } else {
      criticalLine.setAttribute('visibility', 'hidden');
      criticalLabel.setAttribute('visibility', 'hidden');
    }
    banner.textContent = calc.totalReflection ? 'Pemantulan sempurna: semua cahaya dipantulkan' : '';
  }

  function readout(): Readout {
    const n1 = formatFixed(calc.n1, 2);
    const n2 = formatFixed(calc.n2, 2);
    const thetaT = calc.refracted;
    const sinI = formatFixed(Math.sin((values.angle * Math.PI) / 180), 3);
    let formulaHtml: string;
    if (thetaT === null) {
      formulaHtml =
        'n<sub>1</sub> sin θ<sub>1</sub> = n<sub>2</sub> sin θ<sub>2</sub><br>' +
        `sin θ<sub>2</sub> = ${n1} · ${sinI} / ${n2} = <b>${formatFixed(calc.sinRefracted, 3)}</b> &gt; 1 → tidak ada sinar bias`;
    } else {
      formulaHtml =
        'n<sub>1</sub> sin θ<sub>1</sub> = n<sub>2</sub> sin θ<sub>2</sub><br>' +
        `${n1} · sin ${deg(values.angle)} = ${n2} · sin θ<sub>2</sub> → θ<sub>2</sub> = <b>${deg(thetaT)}</b>`;
    }
    let bend = 'lurus (tidak membelok)';
    if (thetaT !== null && values.angle > 0) bend = calc.n2 > calc.n1 ? 'mendekati normal' : 'menjauhi normal';
    if (thetaT === null) bend = 'tidak ada sinar bias';
    const items = [
      { label: 'Medium', value: calc.medium.name, unit: '' },
      { label: 'Indeks bias medium (n)', value: formatFixed(calc.medium.n, 2), unit: '' },
      { label: 'Sudut datang (θᵢ)', value: formatFixed(values.angle, 1), unit: '°' },
      { label: 'Sudut pantul (θᵣ)', value: formatFixed(calc.reflected, 1), unit: '°' },
      { label: 'Sudut bias (θₜ)', value: thetaT === null ? 'tidak ada' : formatFixed(thetaT, 1), unit: thetaT === null ? '' : '°' },
      { label: 'Arah sinar bias', value: bend, unit: '' },
    ];
    if (mode === 'critical') items.push({ label: 'Sudut kritis (θc)', value: calc.critical === null ? '-' : formatFixed(calc.critical, 1), unit: '°' });
    let note: string;
    if (mode === 'refraction') {
      note = 'Semua sudut diukur dari garis normal (garis putus-putus tegak lurus batas), bukan dari permukaan. Sudut pantul selalu sama dengan sudut datang. Dari udara ke medium yang lebih rapat optik (n lebih besar), sinar bias membelok mendekati normal. Pada sudut datang 0° sinar menembus lurus. Tebal dan kecerahan sinar tidak menunjukkan intensitas.';
    } else if (thetaT === null) {
      note = 'Sudut datang lebih besar dari sudut kritis, jadi tidak ada sinar yang keluar ke udara: semua cahaya dipantulkan kembali ke dalam medium (pemantulan sempurna). Peristiwa ini hanya terjadi bila cahaya datang dari medium berindeks bias lebih besar menuju yang lebih kecil.';
    } else {
      note = 'Dari medium yang lebih rapat ke udara, sinar bias menjauhi normal. Makin besar sudut datang, makin besar sudut bias; di sudut kritis sinar bias menyusuri batas (90°), dan di atasnya terjadi pemantulan sempurna. Selama ada sinar bias, sebagian cahaya tetap dipantulkan dan bagian itu makin besar mendekati sudut kritis (intensitas tidak dihitung, jadi kecerahan sinar tidak berarti).';
    }
    return { formulaHtml, items, note, done: true };
  }

  return {
    update(next: InterfaceValues): Readout {
      values = next;
      calc = computeInterface(values, mode);
      draw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
