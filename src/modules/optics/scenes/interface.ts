// Shared scene for the Dasar (reflection and refraction) and Menengah (total internal reflection) levels: a flat boundary
// between air and a medium, one incident ray, the reflected ray and the refracted ray. All angles are measured from the normal.
// Light goes air -> medium in 'refraction' mode and medium -> air in 'critical' mode. The picture and the numbers both come from atInterface().
// In 3D the medium is a block and the rays lie in one upright plane (z = 0), where all drawn angles are true.
import { AIR, MEDIA, atInterface } from '../../../core/physics/optics';
import type { Interface, Medium } from '../../../core/physics/optics';
import { formatFixed } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, beam, glassSolid, mountSvg } from './view';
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

/** Block of the medium below the boundary y = 0, px; the ray meets the boundary at the origin. */
const BLOCK = { half: 172, height: 120, depth: 92 };
const ORIGIN: Vec = { x: 0, y: 0 };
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
/** Direction at `angle` degrees from the normal; sx is the side (+1 = right), sy is +1 above and -1 below the boundary. */
const unit = (angle: number, sx: number, sy: number): Vec => ({ x: sx * Math.sin((angle * Math.PI) / 180), y: sy * Math.cos((angle * Math.PI) / 180) });

export function createInterfaceScene(host: HTMLElement, mode: InterfaceMode): Scene<InterfaceValues> {
  const { root, svg } = mountSvg(host, mode === 'refraction'
    ? 'Sinar cahaya dari udara mengenai batas dengan air, kaca, atau intan, dengan sinar pantul dan sinar bias'
    : 'Sinar cahaya dari dalam air, kaca, atau intan menuju udara, dengan sinar pantul, sinar bias, dan sudut kritis');

  const mediumLabel = svgEl('text', { class: 'op-text', x: 10, y: 292 });
  const lineI = svgEl('text', { class: 'op-strong', x: 390, y: 16, 'text-anchor': 'end', fill: COLORS.incident });
  const lineR = svgEl('text', { class: 'op-strong', x: 390, y: 30, 'text-anchor': 'end', fill: COLORS.reflected });
  const lineT = svgEl('text', { class: 'op-strong', x: 390, y: 44, 'text-anchor': 'end', fill: COLORS.refracted });
  const banner = svgEl('text', { class: 'op-strong op-halo', x: 200, y: 72, 'text-anchor': 'middle', fill: COLORS.critical });

  svg.append(
    svgEl('text', { class: 'op-muted', x: 10, y: 16 }, 'Udara (n = 1,00)'),
    mediumLabel,
    lineI, lineR, lineT, banner,
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 148, scale: 1, yaw: 0.14, pitch: 0.24 }, (view) => {
    // The medium fills the lower half; light comes from the air side (above) in refraction mode and from the medium side in critical mode.
    const upper = mode === 'refraction';
    const sy = upper ? 1 : -1; // side of the incident ray
    const thetaI = values.angle;
    const thetaT = calc.refracted;
    const { half, height, depth } = BLOCK;
    glassSolid(view, [{ x: -half, y: -height }, { x: half, y: -height }, { x: half, y: 0 }, { x: -half, y: 0 }], depth, MEDIUM_FILL[values.medium], 0.24);
    view.line([[-half, 0, 0], [half, 0, 0]], '#e2e8f0', 1.2); // where the plane of the rays cuts the boundary
    view.line([[0, -height, 0], [0, RAY + 8, 0]], '#94a3b8', 1.2, { dash: '4 3', bias: 200 });
    view.label([0, -height, 0], 'op-muted', 'normal', { dx: 5, dy: -5, anchor: 'start' });

    const at = (v: Vec, length: number): Vec => ({ x: v.x * length, y: v.y * length });
    const ray = (from: Vec, to: Vec, color: string) => {
      beam(view, from, to, color);
      view.arrow([from.x, from.y, 0], [to.x, to.y, 0], color, 3, { bias: 302 });
    };
    const incoming = unit(thetaI, -1, sy);
    if (upper) {
      const lamp = at(incoming, RAY + 12);
      view.box([lamp.x, lamp.y, 0], [26, 13, 13], '#94a3b8', { turn: Math.atan2(-incoming.y, -incoming.x), bias: 310 });
    }
    if (calc.critical !== null && mode === 'critical') {
      const end = at(unit(calc.critical, -1, sy), RAY + 8);
      beam(view, ORIGIN, end, COLORS.critical, '5 3');
      view.label([end.x, end.y, 0], 'op-text', `θc = ${deg(calc.critical)}`, { dx: -4, dy: 14 });
    }
    ray(at(incoming, RAY), ORIGIN, COLORS.incident);
    ray(ORIGIN, at(unit(thetaI, 1, sy), RAY), COLORS.reflected);
    if (thetaT !== null) ray(ORIGIN, at(unit(thetaT, 1, -sy), RAY), COLORS.refracted);

    /** Arc between the normal and a ray with its symbol; at 0 degrees only the symbol is drawn. */
    const angleArc = (name: string, angle: number, side: number, up: number, color: string) => {
      if (angle < 0.5) {
        view.label([side * 12, up * 30, 0], 'op-strong', name);
        return;
      }
      view.line(Array.from({ length: 17 }, (_, i): Vec3 => {
        const p = at(unit((angle * i) / 16, side, up), ARC);
        return [p.x, p.y, 0];
      }), color, 1.6, { bias: 303 });
      const mid = at(unit(angle / 2, side, up), SYMBOL);
      // Keep the symbol off the normal line and away from its mirror twin at small angles.
      view.label([side * Math.max(14, Math.abs(mid.x)), mid.y, 0], 'op-strong', name, { dy: 4 });
    };
    angleArc('θᵢ', thetaI, -1, sy, COLORS.incident);
    angleArc('θᵣ', thetaI, 1, sy, COLORS.reflected);
    if (thetaT !== null) angleArc('θₜ', thetaT, 1, -sy, COLORS.refracted);
  }, 'op-halo', { yaw: 0.5, pitch: [0.1, 0.7] });

  // Assigned by the first update(), before anything is drawn.
  let values!: InterfaceValues;
  let calc!: InterfaceResult;

  function draw(): void {
    picture.redraw();
    mediumLabel.textContent = `${calc.medium.name} (n = ${formatFixed(calc.medium.n, 2)})`;
    const thetaT = calc.refracted;
    lineI.textContent = `θᵢ (datang) = ${deg(values.angle)}`;
    lineR.textContent = `θᵣ (pantul) = ${deg(calc.reflected)}`;
    lineT.textContent = thetaT === null ? 'tidak ada sinar bias' : `θₜ (bias) = ${deg(thetaT)}`;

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
    reset(): void {
      picture.resetView();
      if (calc) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
