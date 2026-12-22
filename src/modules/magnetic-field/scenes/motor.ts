// Lanjut level: a flat coil (fixed area 20 cm^2) in a uniform field, seen end-on along its rotation axis, plus a graph of the
// torque tau = N I A B sin(theta) against the angle theta between the coil's normal and B (core/physics/magnetic-field.ts).
// Each long side carries current out of (dot) or into (cross) the page; the forces on the two sides are equal, opposite and
// vertical, so they turn the coil. The commutator is schematic: the graph shows how it keeps the torque in one direction after
// half a turn (solid) compared with a coil without one (dashed).
import { formatFixed, formatNumber } from '../../../core/format';
import { coilTorque } from '../../../core/physics/magnetic-field';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addArrow, addChevron, addConductor, addText, isZero, mountSvg, sig3 } from './view';

export interface MotorValues {
  turns: number;
  current: number; // A
  field: number; // T
  angle: number; // degrees, between the coil's normal and B
}

/** Coil area, m^2 (20 cm^2, fixed by the spec). */
const AREA = 20e-4;
const DEG = Math.PI / 180;
const CX = 100;
const CY = 140;
const HALF = 48;
const SIDE_R = 8;
const FORCE_PX = 28;
/** Shorter force arrows near theta = 180 degrees, where both forces point toward the coil's centre and would meet there. */
const FORCE_PX_INWARD = 14;
const NORMAL_PX = 40;
const GRAPH = { x: 242, y: 62, width: 148, height: 110 };

/** Screen point at a world offset from the coil centre (y up). */
function at(wx: number, wy: number): [number, number] {
  return [CX + wx, CY - wy];
}

export function createScene(host: HTMLElement): Scene<MotorValues> {
  const { root, svg } = mountSvg(host, 'Kumparan dalam medan magnet dilihat dari ujung sumbu putar, dan grafik torsi terhadap sudut');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function drawCoil(values: MotorValues, torque: number): void {
    // uniform field, left to right
    for (const y of [80, 110, 140, 170, 200]) {
      layer.append(svgEl('line', { class: 'mf-fieldline', x1: 16, y1: y, x2: 182, y2: y, opacity: 0.6 }));
      addChevron(layer, 182, y, 1, 0, COLORS.field, 4.5, 0.85);
    }
    addText(layer, 'mf-strong', 188, 204, 'B', 'start', COLORS.field);

    const s = Math.sin(values.angle * DEG);
    const c = Math.cos(values.angle * DEG);
    // side 1 at p = HALF (-sin, cos) carries current out of the page; with the normal n = (cos, sin) this matches the right-hand rule
    const [x1, y1] = at(-HALF * s, HALF * c);
    const [x2, y2] = at(HALF * s, -HALF * c);
    layer.append(svgEl('line', { class: 'mf-edge', x1, y1, x2, y2 }));

    // angle arc from B (+x) to the normal, and the normal itself
    if (values.angle > 0) {
      const points: string[] = [];
      for (let i = 0; i <= 30; i += 1) {
        const a = (values.angle * DEG * i) / 30;
        const [x, y] = at(20 * Math.cos(a), 20 * Math.sin(a));
        points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      layer.append(svgEl('polyline', { points: points.join(' '), fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.2 }));
      const [lx, ly] = at(30 * Math.cos((values.angle * DEG) / 2), 30 * Math.sin((values.angle * DEG) / 2));
      // near theta = 180 degrees the label would sit on the vertical force arrow: shift it sideways
      addText(layer, 'mf-text', values.angle > 150 ? lx - 10 : lx, ly + 4, 'θ', 'middle');
    }
    const [nx, ny] = at(NORMAL_PX * c, NORMAL_PX * s);
    addArrow(layer, CX, CY, nx, ny, COLORS.normal, 3);
    const [tx, ty] = at((NORMAL_PX + 10) * c, (NORMAL_PX + 10) * s);
    addText(layer, 'mf-strong', tx, ty + 4, 'n', 'middle', COLORS.normal);

    addConductor(layer, x1, y1, SIDE_R, true);
    addConductor(layer, x2, y2, SIDE_R, false);
    // forces on the sides: up on the side with current out of the page, down on the other (F = I L x B)
    const forcePx = c < -0.9 ? FORCE_PX_INWARD : FORCE_PX;
    addArrow(layer, x1, y1 - SIDE_R - 1, x1, y1 - SIDE_R - 1 - forcePx, COLORS.force, 4);
    addArrow(layer, x2, y2 + SIDE_R + 1, x2, y2 + SIDE_R + 1 + forcePx, COLORS.force, 4);
    addText(layer, 'mf-strong', x1 + 7, y1 - SIDE_R - forcePx + 6, 'F', 'start', COLORS.force);
    addText(layer, 'mf-strong', x2 + 7, y2 + SIDE_R + forcePx, 'F', 'start', COLORS.force);

    // turning direction (clockwise as seen), only when there is a torque
    if (!isZero(torque)) {
      const r = 68;
      const points: string[] = [];
      for (let i = 0; i <= 20; i += 1) {
        const a = (200 - (40 * i) / 20) * DEG;
        const [x, y] = at(r * Math.cos(a), r * Math.sin(a));
        points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      layer.append(svgEl('polyline', { points: points.join(' '), fill: 'none', stroke: COLORS.torque, 'stroke-width': 2.5 }));
      const [ex, ey] = at(r * Math.cos(160 * DEG), r * Math.sin(160 * DEG));
      addChevron(layer, ex, ey, Math.sin(160 * DEG), Math.cos(160 * DEG), COLORS.torque, 6);
      const [lx, ly] = at((r + 10) * Math.cos(180 * DEG), 0);
      addText(layer, 'mf-strong', lx, ly + 4, 'τ', 'middle', COLORS.torque);
    }
  }

  function drawGraph(values: MotorValues, torque: number, maxTorque: number): void {
    const g = GRAPH;
    const px = (deg: number): number => g.x + (deg / 360) * g.width;
    const zero = g.y + g.height / 2;
    const py = (fraction: number): number => zero - fraction * (g.height / 2 - 6);
    layer.append(svgEl('rect', { x: g.x, y: g.y, width: g.width, height: g.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }));
    addText(layer, 'mf-text', g.x + g.width / 2, g.y - 8, 'Torsi τ (N·m) terhadap θ', 'middle');
    const labels: [number, string][] = [
      [1, sig3(maxTorque)],
      [0, '0'],
      [-1, `−${sig3(maxTorque)}`],
    ];
    for (const [f, label] of labels) {
      const y = py(f);
      layer.append(svgEl('line', { class: 'mf-tick', x1: g.x, y1: y, x2: g.x + g.width, y2: y, 'stroke-opacity': f === 0 ? 0.9 : 0.3 }));
      addText(layer, 'mf-muted', g.x - 4, y + 3.5, label, 'end');
    }
    for (const deg of [0, 90, 180, 270, 360]) {
      layer.append(svgEl('line', { class: 'mf-tick', x1: px(deg), y1: g.y + g.height, x2: px(deg), y2: g.y + g.height + 4 }));
      addText(layer, 'mf-muted', px(deg), g.y + g.height + 15, `${deg}°`, deg === 360 ? 'end' : 'middle');
    }
    // the curve: |sin| with a commutator; sin (negative after 180 degrees) without one
    const solid: string[] = [];
    const dashed: string[] = [];
    for (let deg = 0; deg <= 360; deg += 3) {
      const sine = Math.sin(deg * DEG);
      solid.push(`${px(deg).toFixed(1)},${py(Math.abs(sine)).toFixed(1)}`);
      if (deg >= 180) dashed.push(`${px(deg).toFixed(1)},${py(sine).toFixed(1)}`);
    }
    layer.append(
      svgEl('polyline', { class: 'mf-curve', points: dashed.join(' '), stroke: COLORS.torque, 'stroke-dasharray': '5 4', opacity: 0.7 }),
      svgEl('polyline', { class: 'mf-curve', points: solid.join(' '), stroke: COLORS.torque }),
    );
    // the chosen angle
    const xNow = px(values.angle);
    layer.append(svgEl('line', { x1: xNow, y1: g.y, x2: xNow, y2: g.y + g.height, stroke: '#e2e8f0', 'stroke-width': 1.2 }));
    layer.append(svgEl('circle', { cx: xNow, cy: py(torque / maxTorque), r: 4.5, fill: COLORS.torque, stroke: '#0f172a', 'stroke-width': 1.5 }));

    // legend and the schematic commutator
    const ly = g.y + g.height + 30;
    layer.append(svgEl('line', { x1: g.x, y1: ly - 4, x2: g.x + 20, y2: ly - 4, stroke: COLORS.torque, 'stroke-width': 2.5 }));
    addText(layer, 'mf-muted', g.x + 26, ly, 'dengan komutator');
    layer.append(svgEl('line', { x1: g.x, y1: ly + 10, x2: g.x + 20, y2: ly + 10, stroke: COLORS.torque, 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: 0.7 }));
    addText(layer, 'mf-muted', g.x + 26, ly + 14, 'tanpa komutator');
  }

  function drawCommutator(): void {
    const x = 214;
    const y = 238;
    const r = 9;
    // two half rings with gaps at top and bottom, brushes left (+) and right (−)
    const arc = (start: number, end: number): string => {
      const a0 = start * DEG;
      const a1 = end * DEG;
      return `M${(x + r * Math.cos(a0)).toFixed(1)} ${(y - r * Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 0 ${(x + r * Math.cos(a1)).toFixed(1)} ${(y - r * Math.sin(a1)).toFixed(1)}`;
    };
    layer.append(
      svgEl('path', { d: arc(105, 255), fill: 'none', stroke: '#f59e0b', 'stroke-width': 3.5 }),
      svgEl('path', { d: arc(-75, 75), fill: 'none', stroke: '#f59e0b', 'stroke-width': 3.5 }),
      svgEl('rect', { x: x - r - 9, y: y - 3, width: 7, height: 6, fill: '#94a3b8' }),
      svgEl('rect', { x: x + r + 2, y: y - 3, width: 7, height: 6, fill: '#94a3b8' }),
    );
    addText(layer, 'mf-muted', x + r + 14, y - 3, 'Komutator (skema): membalik');
    addText(layer, 'mf-muted', x + r + 14, y + 10, 'arah arus tiap ½ putaran');
  }

  return {
    update(values: MotorValues) {
      const torque = coilTorque(values.turns, values.current, AREA, values.field, values.angle);
      const maxTorque = coilTorque(values.turns, values.current, AREA, values.field, 90);
      layer.replaceChildren();
      drawCoil(values, torque);
      drawGraph(values, torque, maxTorque);
      drawCommutator();
      addText(layer, 'mf-text', 200, 18, `Kumparan ${formatNumber(values.turns, 0)} lilitan, A = 20 cm², dilihat dari ujung sumbu putarnya`, 'middle');
      addText(layer, 'mf-muted', 200, 33, '⊙ arus keluar bidang, ⊗ arus masuk bidang, n = normal kumparan', 'middle');
      addText(layer, 'mf-big', 200, 270, `τ = N I A B sin θ = ${sig3(torque)} N·m`, 'middle', COLORS.torque);
      addText(layer, 'mf-text', 200, 288, `Torsi maksimum (θ = 90°): ${sig3(maxTorque)} N·m`, 'middle');
      const direction = isZero(torque) ? 'tidak ada torsi' : 'searah jarum jam (n berputar menuju B)';
      readout = {
        formulaHtml:
          `τ = N I A B sin θ = ${formatNumber(values.turns, 0)} × ${formatFixed(values.current, 1)} A × 2,0 × 10<sup>−3</sup> m² × ${formatFixed(values.field, 2)} T × sin ${formatNumber(values.angle, 0)}° = <b>${sig3(torque)} N·m</b><br>` +
          `τ<sub>maks</sub> = N I A B = <b>${sig3(maxTorque)} N·m</b> (θ = 90°)`,
        items: [
          { label: 'Jumlah lilitan (N)', value: formatNumber(values.turns, 0), unit: 'lilitan' },
          { label: 'Arus (I)', value: formatFixed(values.current, 1), unit: 'A' },
          { label: 'Luas kumparan (A, tetap)', value: '20', unit: 'cm²' },
          { label: 'Kuat medan (B)', value: formatFixed(values.field, 2), unit: 'T' },
          { label: 'Sudut normal kumparan dan medan (θ)', value: formatNumber(values.angle, 0), unit: '°' },
          { label: 'sin θ', value: formatFixed(Math.sin(values.angle * DEG), 3) },
          { label: 'Torsi (τ)', value: sig3(torque), unit: 'N·m' },
          { label: 'Torsi maksimum (θ = 90°)', value: sig3(maxTorque), unit: 'N·m' },
          { label: 'Arah putar', value: direction },
        ],
        note:
          'Medan dianggap seragam dan kumparan kaku. Gaya pada kedua sisi panjang selalu sama besar dan berlawanan arah; yang berubah dengan θ adalah lengan gayanya, sehingga torsi sebanding dengan sin θ. Pada θ = 0° dan 180° torsi nol. Komutator digambar secara skematis. Motor nyata juga mengalami gesekan dan GGL induksi balik yang tidak dimodelkan di sini.',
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
