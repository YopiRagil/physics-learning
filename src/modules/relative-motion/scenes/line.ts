// Dasar level: two cars on one straight road, A behind B by a fixed gap of 100 m. Top panel: velocities seen from the ground.
// Bottom panel: the same situation seen from car B, where B is at rest and A moves with v_AB = v_A - v_B
// (core/physics/relative-motion.ts). Animated 3D view with a fixed camera (yaw 0, so lengths along the road are to scale): both
// panels show the same moment. In the top one the posts stand still, in the bottom one B stands still and the posts move by.
// The run ends when the cars meet or when they are too far apart to draw; long runs play faster. Arrow lengths are proportional
// (2 px per m/s, the same in both panels).
import { relativeVelocity1D, timeToMeet } from '../../../core/physics/relative-motion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { addCar, createView3d, type Camera } from '../../../core/view3d';
import { formatFixed, formatNumber } from '../../../core/format';
import { COLORS, createArrow, mountSvg, placeSubLabel, sig3, signedInt } from './view';

export const GAP = 100; // m, fixed by the spec
const B_X = 320; // where B is drawn at the start
const SCALE_CLOSING = 2.4; // px per m: 240 px for 100 m
const SCALE_LEAVING = 1.2; // when the gap grows
const MAX_GAP = 290; // px, the cars leave the panel beyond this
const LONGEST = 8; // s on screen until the cars meet
const NEVER = 10; // s shown when they never meet
const POST_EVERY = 50; // m
const ROAD_HALF = 24;
const PX_PER_MS = 2; // arrow length: 2 px per m/s (v_AB ranges from -30 to 60 m/s -> -60 to 120 px)

export interface LineValues {
  /** Speed of A along +x, m/s (0..30). */
  speedA: number;
  /** Signed velocity of B, m/s (negative: towards A). */
  speedB: number;
}

/** Pure physics for this scene. */
export function computeLine({ speedA, speedB }: LineValues) {
  const relative = relativeVelocity1D(speedA, speedB);
  const time = timeToMeet(speedA, speedB, GAP);
  return { relative, time, meetAt: time === null ? null : speedA * time };
}

/** What happens, in words, for the given signs. */
function eventText(speedA: number, speedB: number): string {
  if (speedB > 0) return 'A menyusul B';
  if (speedB === 0) return 'A tiba di B (B diam)';
  return speedA > 0 ? 'A dan B berpapasan' : 'B tiba di A (A diam)';
}

/** Duration of the run (s) and how much faster than reality it plays. */
function runTime(relative: number, time: number | null): { end: number; rate: number } {
  if (time !== null) return { end: time, rate: Math.max(1, time / LONGEST) };
  const apart = relative < 0 ? (MAX_GAP / SCALE_LEAVING - GAP) / -relative : NEVER;
  return { end: Math.min(NEVER, apart), rate: 1 };
}

interface Panel {
  camera: Camera;
  stage: SVGGElement;
  arrowA: ReturnType<typeof createArrow>;
  arrowB: ReturnType<typeof createArrow>;
  labelA: SVGTextElement;
  labelB: SVGTextElement;
}

export function createScene(host: HTMLElement): Scene<LineValues> {
  const { root, svg } = mountSvg(host, 'Dua mobil di jalan lurus, dilihat dari tanah dan dilihat dari mobil B, dengan panah kecepatan');
  svg.append(svgEl('text', { class: 'rm-muted', x: 10, y: 14 }, 'A semula 100 m di belakang B; + ke kanan'));

  function panel(title: string, titleY: number, roadY: number): Panel {
    const stage = svgEl('g');
    svg.append(stage, svgEl('text', { class: 'rm-strong rm-halo', x: 10, y: titleY }, title));
    const arrowA = createArrow(svg, COLORS.a);
    const arrowB = createArrow(svg, COLORS.b);
    const labelA = svgEl('text', { class: 'rm-strong rm-halo' });
    const labelB = svgEl('text', { class: 'rm-strong rm-halo' });
    svg.append(labelA, labelB);
    return { camera: { cx: 0, cy: roadY, scale: 1, yaw: 0, pitch: 0.42 }, stage, arrowA, arrowB, labelA, labelB };
  }

  const drawText = (layer: SVGElement, cls: string, x: number, y: number, content: string, anchor = 'start') =>
    layer.append(svgEl('text', { class: `${cls} rm-halo`, x, y, 'text-anchor': anchor }, content));
  const ground = panel('Dilihat dari tanah (orang di tepi jalan)', 36, 92);
  const fromB = panel('Dilihat dari mobil B (B dianggap diam)', 150, 206);
  const summary = svgEl('text', { class: 'rm-strong' });
  const detail = svgEl('text', { class: 'rm-muted', x: 200, y: 286, 'text-anchor': 'middle' });
  const clock = svgEl('text', { class: 'rm-muted', x: 390, y: 14, 'text-anchor': 'end' });
  svg.append(summary, detail, clock);

  let readout: Readout;

  let current: LineValues;
  let elapsed = 0; // s of real time

  /** Draws one panel: cars at screen positions xa and xb, posts of the ground shifted so that metre 0 is at `origin`. */
  function drawPanel(p: Panel, xa: number, xb: number, origin: number, scale: number, vA: number, vB: number, subA: string, subB: string): void {
    p.stage.replaceChildren();
    const view = createView3d(p.camera, drawText);
    view.face([[0, 0, -ROAD_HALF], [400, 0, -ROAD_HALF], [400, 0, ROAD_HALF], [0, 0, ROAD_HALF]], '#334155', { bias: -500 });
    const step = POST_EVERY * scale;
    for (let n = Math.ceil((10 - origin) / step); origin + n * step <= 390; n += 1) {
      const x = origin + n * step;
      view.box([x, 9, -ROAD_HALF - 4], [3, 18, 3], '#94a3b8', { bias: -300 });
      view.label([x, 0, ROAD_HALF], 'rm-muted', `${formatNumber(n * POST_EVERY, 0)} m`, { dy: 12 });
      // lane dashes move with the ground
      for (let k = 0; k < 4; k += 1) view.line([[x + (k * step) / 4, 0.2, 0], [x + ((k + 0.5) * step) / 4, 0.2, 0]], '#94a3b8', 1.2, { bias: -400 });
    }
    addCar(view, xb, -11, COLORS.b, current.speedB < 0 ? -1 : 1);
    addCar(view, xa, 11, COLORS.a);
    view.label([xa, 8, 19], 'rm-strong', 'A', { dy: 3 });
    view.label([xb, 8, -3], 'rm-strong', 'B', { dy: 3 });
    // the present gap
    const y = p.camera.cy + 36;
    p.stage.append(svgEl('line', { class: 'rm-guide', x1: xa, x2: xb, y1: y, y2: y }));
    for (const x of [xa, xb]) p.stage.append(svgEl('line', { class: 'rm-guide', x1: x, x2: x, y1: y - 5, y2: y + 5 }));
    view.paint(p.stage);
    const gap = GAP + (current.speedB - current.speedA) * elapsed;
    const text = `jarak ${formatFixed(Math.max(0, gap), 0)} m`;
    drawText(p.stage, 'rm-muted', Math.min(355, Math.max(45, (xa + xb) / 2)), y + 13, text, 'middle');

    const arrowY = p.camera.cy - 32;
    const labelY = p.camera.cy - 44;
    const drawnA = p.arrowA.set(xa, arrowY, xa + vA * PX_PER_MS, arrowY);
    const drawnB = p.arrowB.set(xb, arrowY - 5, xb + vB * PX_PER_MS, arrowY - 5);
    placeSubLabel(p.labelA, 'v', subA, drawnA ? ` = ${signedInt(vA)} m/s` : ' = 0 (diam)', 80, labelY, 4, 196);
    placeSubLabel(p.labelB, 'v', subB, drawnB ? ` = ${signedInt(vB)} m/s` : ' = 0 (diam)', 320, labelY, 204, 396);
    p.labelA.style.fill = COLORS.a;
    p.labelB.style.fill = COLORS.b;
  }

  function draw(): void {
    const { speedA, speedB } = current;
    const { relative, time } = computeLine(current);
    const { rate } = runTime(relative, time);
    const scale = relative < 0 ? SCALE_LEAVING : SCALE_CLOSING;
    const a = speedA * elapsed;
    const b = GAP + speedB * elapsed;
    // seen from the ground: the picture shifts only when a car would leave it; metre 0 is where A started
    const start = B_X - GAP * scale;
    const low = start + Math.min(a, b) * scale;
    const high = start + Math.max(a, b) * scale;
    const shift = high > 350 ? 350 - high : low < 40 ? 40 - low : 0;
    const origin = start + shift;
    drawPanel(ground, origin + a * scale, origin + b * scale, origin, scale, speedA, speedB, 'A', 'B');
    // seen from B: B stays put and the ground passes with the velocity -vB
    drawPanel(fromB, B_X + (a - b) * scale, B_X, B_X - b * scale, scale, relative, 0, 'AB', 'B');
    clock.textContent = `t = ${formatFixed(elapsed, 1)} s${rate > 1.05 ? ` (dipercepat ${formatFixed(rate, 1)}×)` : ''}`;
  }

  function update(values: LineValues): Readout {
    const { speedA, speedB } = values;
    const { relative, time, meetAt } = computeLine(values);
    current = values;
    elapsed = 0;
    draw();

    const vAB = ` = ${signedInt(relative)} m/s`;
    if (time !== null && meetAt !== null) {
      placeSubLabel(summary, 'v', 'AB', `${vAB} > 0: ${eventText(speedA, speedB)} setelah ${sig3(time)} s`, 200, 268);
      detail.textContent = speedA > 0 ? `Saat bertemu, A sudah menempuh ${sig3(meetAt)} m dari posisi awalnya.` : 'A diam; B yang menempuh 100 m sampai ke A.';
    } else if (relative === 0) {
      placeSubLabel(summary, 'v', 'AB', ' = 0 m/s: jarak tetap 100 m', 200, 268);
      detail.textContent = speedA === 0 ? 'Kedua mobil diam.' : 'A dan B sama cepat dan searah: A tidak pernah menyusul B.';
    } else {
      placeSubLabel(summary, 'v', 'AB', `${vAB} < 0: jarak makin besar`, 200, 268);
      detail.textContent = speedA > 0 ? 'B menjauh lebih cepat daripada A mengejar: A tidak menyusul B.' : 'A diam dan B menjauh: A tidak menyusul B.';
    }

    const minusB = speedB < 0 ? `(${signedInt(speedB)})` : signedInt(speedB);
    let formulaHtml = `v<sub>AB</sub> = v<sub>A</sub> − v<sub>B</sub> = ${signedInt(speedA)} − ${minusB} = <b>${signedInt(relative)}</b> m/s`;
    if (time !== null) formulaHtml += `<br>t = jarak / v<sub>AB</sub> = 100 / ${signedInt(relative)} = <b>${sig3(time)}</b> s`;
    else formulaHtml += '<br>v<sub>AB</sub> ≤ 0: jarak tidak berkurang, tidak ada waktu bertemu';

    readout = {
      formulaHtml,
      items: [
        { label: 'Laju A (vA, ke kanan)', value: signedInt(speedA), unit: 'm/s' },
        { label: 'Kecepatan B (vB, + ke kanan)', value: signedInt(speedB), unit: 'm/s' },
        { label: 'Kecepatan A relatif terhadap B (vAB)', value: signedInt(relative), unit: 'm/s' },
        { label: 'Jarak awal (tetap)', value: '100', unit: 'm' },
        time !== null
          ? { label: 'Waktu hingga bertemu (t)', value: sig3(time), unit: 's' }
          : { label: 'Waktu hingga bertemu (t)', value: 'tidak bertemu' },
        meetAt !== null
          ? { label: 'Jarak tempuh A sampai bertemu', value: sig3(meetAt), unit: 'm' }
          : { label: 'Jarak tempuh A sampai bertemu', value: '–' },
      ],
      note:
        'Dilihat dari mobil B, B diam dan A bergerak dengan vAB = vA − vB. Jarak 100 m tertutup dengan laju vAB itu, jadi waktunya cukup dihitung di kerangka B. Kalau B datang dari depan (kecepatan negatif), lajunya justru menambah vAB. Panjang panah sebanding dengan kecepatan (skala sama di kedua panel). Jarak sepanjang jalan digambar berskala, ukuran mobil tidak. Penjumlahan kecepatan seperti ini (Galileo) berlaku untuk laju yang jauh di bawah laju cahaya.',
    };
    return readout;
  }

  return {
    update,
    tick(dt) {
      const { relative, time } = computeLine(current);
      const { end, rate } = runTime(relative, time);
      elapsed = Math.min(end, elapsed + dt * rate);
      draw();
      return { ...readout, done: elapsed >= end };
    },
    reset() {
      elapsed = 0;
    },
    destroy() {
      root.remove();
    },
  };
}
