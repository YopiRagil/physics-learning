// Lanjut level: a flat coil (fixed area 20 cm^2) turning between two magnet poles (animated 3D view, rotation axis along z), plus a graph of the
// torque tau = N I A B sin(theta) against the angle theta between the coil's normal and B (core/physics/magnetic-field.ts).
// The forces on the two long sides are equal, opposite and vertical, so they turn the coil. When theta reaches 0 the commutator
// reverses the current, theta starts again from 180 degrees and the torque keeps its direction (solid curve); without one it
// would reverse (dashed). The angular speed follows a sketched inertia and friction, not real values.
import { formatFixed, formatNumber } from '../../../core/format';
import { coilTorque } from '../../../core/physics/magnetic-field';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, addText, isZero, mountSvg, sig3 } from './view';

export interface MotorValues {
  turns: number;
  current: number; // A
  field: number; // T
  angle: number; // degrees, between the coil's normal and B
}

/** Coil area, m^2 (20 cm^2, fixed by the spec). */
const AREA = 20e-4;
const DEG = Math.PI / 180;
const HALF = 44;
const HALF_LENGTH = 34;
const FORCE_PX = 26;
const NORMAL_PX = 40;
/** Sketched dynamics: steady angular speed (rad/s) grows with the torque; the coil needs about 1/GRIP seconds to reach it. */
const SPEED_MIN = 1;
const SPEED_RANGE = 5;
const GRIP = 1.5;
/** Largest torque on the sliders, N m (200 turns, 5 A, 0.5 T). */
const TORQUE_TOP = coilTorque(200, 5, AREA, 0.5, 90);
/** A gentle push, so the coil also leaves the dead points at 0 and 180 degrees. */
const NUDGE = 0.35;
const GRAPH = { x: 242, y: 62, width: 148, height: 110 };

export function createScene(host: HTMLElement): Scene<MotorValues> {
  const { root, svg } = mountSvg(host, 'Kumparan dalam medan magnet dilihat dari ujung sumbu putar, dan grafik torsi terhadap sudut');
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 100, cy: 142, scale: 0.86, yaw: 0.5, pitch: 0.32 };
  const view = createView3d(camera, addText);
  let current: MotorValues;
  /** Angle between the normal and B (degrees, 0 to 180), the number of commutations, and the angular speed (rad/s, clockwise). */
  let theta = 0;
  let flips = 0;
  let spin = 0;
  const orbit = attachOrbit(svg, camera, () => draw());

  function drawCoil(values: MotorValues, torque: number): void {
    // poles and the uniform field from N to S (+x)
    view.box([-86, 0, 0], [22, 84, 80], COLORS.north, { bias: -200 });
    view.box([86, 0, 0], [22, 84, 80], COLORS.south, { bias: camera.yaw > 0 ? -200 : 0 });
    view.label([-86, 0, 40], 'mf-strong', 'N', { dy: 4, fill: '#fff' });
    view.label([86, 0, 40], 'mf-strong', 'S', { dy: 4, fill: '#fff' });
    for (const y of [-32, 0, 32]) for (const z of [-28, 28]) view.arrow([-72, y, z], [73, y, z], COLORS.field, 1.2, { opacity: 0.55, bias: z });
    view.label([60, 32, -28], 'mf-strong', 'B', { dy: -6, fill: COLORS.field });

    const s = Math.sin(values.angle * DEG);
    const c = Math.cos(values.angle * DEG);
    // side 1 at HALF (-sin, cos) carries current toward the viewer; with the normal n = (cos, sin) this is the right-hand rule
    const p1: [number, number] = [-HALF * s, HALF * c];
    const p2: [number, number] = [HALF * s, -HALF * c];
    const L = HALF_LENGTH;
    view.line([[0, 0, -L - 22], [0, 0, L + 22]], '#cbd5e1', 2, { opacity: 0.8 });
    view.face([[...p1, L], [...p1, -L], [...p2, -L], [...p2, L]], COLORS.current, { opacity: 0.14 });
    // the two long sides keep their own color, so the turning can be followed through a commutation
    const odd = flips % 2 === 1;
    const [color1, color2] = odd ? ['#fb923c', COLORS.current] : [COLORS.current, '#fb923c'];
    view.line([[...p1, L], [...p1, -L]], color1, 4.5);
    view.line([[...p2, L], [...p2, -L]], color2, 4.5);
    view.line([[...p1, -L], [...p2, -L]], COLORS.current, 3);
    for (const [p, q] of [[p1, 5], [p2, 5]] as const) view.line([[...p, L], [(p[0] * q) / HALF, (p[1] * q) / HALF, L]], COLORS.current, 3);
    // current direction on the long sides
    view.arrow([...p1, -12], [...p1, 16], '#ffffff', 2, { bias: 30 });
    view.arrow([...p2, 16], [...p2, -12], '#ffffff', 2, { bias: 30 });

    // commutator: two half rings that turn with the coil, and the fixed brushes
    const ringZ = L + 14;
    for (const [side, color] of [[1, color1], [-1, color2]] as const) {
      const ring: Vec3[] = Array.from({ length: 13 }, (_, i) => {
        const a = values.angle * DEG + (side * Math.PI) / 2 + (i / 12 - 0.5) * Math.PI * 0.86;
        return [8 * Math.cos(a), 8 * Math.sin(a), ringZ];
      });
      view.line(ring, color, 4, { bias: 40 });
    }
    for (const x of [-14, 14]) view.box([x, 0, ringZ], [7, 6, 8], '#94a3b8', { bias: 45 });

    // angle from B (+x) to the normal, and the normal itself
    if (values.angle > 1) {
      view.line(Array.from({ length: 25 }, (_, i): Vec3 => [20 * Math.cos((values.angle * DEG * i) / 24), 20 * Math.sin((values.angle * DEG * i) / 24), 0]), '#e2e8f0', 1.4, { bias: 60 });
      const mid = (values.angle * DEG) / 2;
      view.label([30 * Math.cos(mid), 30 * Math.sin(mid), 0], 'mf-text', 'θ', { dy: 4 });
    }
    view.arrow([0, 0, 0], [NORMAL_PX * c, NORMAL_PX * s, 0], COLORS.normal, 3, { bias: 65 });
    view.label([(NORMAL_PX + 9) * c, (NORMAL_PX + 9) * s, 0], 'mf-strong', 'n', { dy: 4, fill: COLORS.normal });

    // forces on the sides: up on side 1, down on side 2 (F = I L x B)
    view.arrow([...p1, 0], [p1[0], p1[1] + FORCE_PX, 0], COLORS.force, 4, { bias: 70 });
    view.arrow([...p2, 0], [p2[0], p2[1] - FORCE_PX, 0], COLORS.force, 4, { bias: 70 });
    view.label([p1[0], p1[1] + FORCE_PX, 0], 'mf-strong', 'F', { dx: 9, dy: 4, fill: COLORS.force });
    view.label([p2[0], p2[1] - FORCE_PX, 0], 'mf-strong', 'F', { dx: 9, dy: 4, fill: COLORS.force });

    // turning direction (clockwise seen from the front), only when there is a torque
    if (!isZero(torque)) {
      const turn = (a: number): Vec3 => [58 * Math.cos(a * DEG), 58 * Math.sin(a * DEG), ringZ];
      view.line(Array.from({ length: 13 }, (_, i) => turn(65 - i * 3)), COLORS.torque, 2.5, { bias: 80 });
      view.arrow(turn(34), turn(20), COLORS.torque, 2.5, { bias: 80 });
      view.label(turn(45), 'mf-strong', 'τ', { dx: 10, dy: -2, fill: COLORS.torque });
    }
    view.paint(layer);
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
    const xNow = px(values.angle + (flips % 2 === 1 ? 180 : 0));
    layer.append(svgEl('line', { x1: xNow, y1: g.y, x2: xNow, y2: g.y + g.height, stroke: '#e2e8f0', 'stroke-width': 1.2 }));
    layer.append(svgEl('circle', { cx: xNow, cy: py(torque / maxTorque), r: 4.5, fill: COLORS.torque, stroke: '#0f172a', 'stroke-width': 1.5 }));

    // legend and the schematic commutator
    const ly = g.y + g.height + 30;
    layer.append(svgEl('line', { x1: g.x, y1: ly - 4, x2: g.x + 20, y2: ly - 4, stroke: COLORS.torque, 'stroke-width': 2.5 }));
    addText(layer, 'mf-muted', g.x + 26, ly, 'dengan komutator');
    layer.append(svgEl('line', { x1: g.x, y1: ly + 10, x2: g.x + 20, y2: ly + 10, stroke: COLORS.torque, 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: 0.7 }));
    addText(layer, 'mf-muted', g.x + 26, ly + 14, 'tanpa komutator');
  }

  /** Draws the present angle and returns its readout. The angle is rounded to 1 degree, so the numbers can be checked by hand. */
  function draw(): Readout {
    const values = { ...current, angle: Math.round(theta) };
    const torque = coilTorque(values.turns, values.current, AREA, values.field, values.angle);
    const maxTorque = coilTorque(values.turns, values.current, AREA, values.field, 90);
    layer.replaceChildren();
    drawCoil({ ...values, angle: theta }, torque);
    drawGraph(values, torque, maxTorque);
    addText(layer, 'mf-muted', GRAPH.x, 236, 'Komutator membalik arah arus');
    addText(layer, 'mf-muted', GRAPH.x, 249, 'tiap ½ putaran.');
    addText(layer, 'mf-text', 200, 18, `Kumparan ${formatNumber(values.turns, 0)} lilitan, A = 20 cm², di antara kutub magnet N dan S`, 'middle');
    addText(layer, 'mf-muted', 200, 33, 'Panah putih: arah arus, n = normal kumparan. Geser gambar untuk memutar.', 'middle');
    addText(layer, 'mf-big', 200, 270, `τ = N I A B sin θ = ${sig3(torque)} N·m`, 'middle', COLORS.torque);
    addText(layer, 'mf-text', 200, 288, `Torsi maksimum (θ = 90°): ${sig3(maxTorque)} N·m`, 'middle');
    const direction = isZero(torque) ? 'tidak ada torsi' : 'searah jarum jam (n berputar menuju B)';
    return {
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
        'Medan dianggap seragam dan kumparan kaku. Gaya pada kedua sisi panjang selalu sama besar dan berlawanan arah; yang berubah dengan θ adalah lengan gayanya, sehingga torsi sebanding dengan sin θ. Pada θ = 0° dan 180° torsi nol. Saat θ mencapai 0° komutator membalik arus, sehingga θ dihitung lagi dari 180° dan torsi tetap searah. Kecepatan putar pada animasi hanya skema. Motor nyata juga mengalami gesekan dan GGL induksi balik yang tidak dimodelkan di sini.',
    };
  }

  return {
    update(values: MotorValues) {
      current = values;
      theta = values.angle;
      flips = 0;
      spin = 0;
      return draw();
    },
    tick(dt) {
      const { turns, current: amps, field } = current;
      const strength = coilTorque(turns, amps, AREA, field, 90) / TORQUE_TOP;
      const steady = SPEED_MIN + SPEED_RANGE * Math.cbrt(strength);
      spin = Math.max(NUDGE, spin + GRIP * dt * (steady * (Math.PI / 2) * Math.sin(theta * DEG) - spin));
      theta -= (spin * dt) / DEG;
      if (theta <= 0) {
        theta += 180;
        flips += 1;
      }
      return draw();
    },
    reset: orbit.reset,
    destroy() {
      root.remove();
    },
  };
}
