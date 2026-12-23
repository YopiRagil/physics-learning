// Menengah level: a boat crosses a 60 m wide river, seen from above. The boat moves at u relative to the water along its
// heading (angle theta upstream of straight across) and the water flows downstream at w, so relative to the ground
// v = u + w (vectors): across u cos(theta), along the river w - u sin(theta) (core/physics/relative-motion.ts).
// Animated 3D view from above at a slant, to be turned by dragging (distances across the river look shorter than along it). Long crossings play faster. Arrows: 10 px per m/s in the river,
// 14 px per m/s in the flat vector diagram, which shows the true angles.
import { formatFixed } from '../../../core/format';
import { noDriftHeading, riverCrossing } from '../../../core/physics/relative-motion';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, createArrow, mountSvg, placeLabel, show, textWidth, sig3, signed2 } from './view';

export const WIDTH = 60; // m, fixed by the spec
// flat map of the river, px: x along it, y from the far to the near bank
const FAR_Y = 40;
const NEAR_Y = 160; // 120 px for 60 m
const PX_PER_M = (NEAR_Y - FAR_Y) / WIDTH; // 2 px per m
/** Map point (and a height, px) in the world of the picture: its middle is the middle of the river. */
const world = (x: number, y: number, height = 0): Vec3 => [x - 200, height, y - (FAR_Y + NEAR_Y) / 2];
const PICTURE = { top: 22, height: 154 }; // part of the stage that shows the river
const BANK = 5; // px, height of the banks above the water
const LAND = 340; // px, half of the drawn land and water, more than the stage shows so that a turned picture stays full
const TREES = [[14, 17], [40, 13], [352, 14], [382, 18]]; // map x and height
const FOAM = Array.from({ length: 21 }, (_, i) => ({ x: (i * 157) % 400, y: FAR_Y + 14 + (i % 7) * 15 }));
const CURRENTS = [40, 260, 350]; // map x of the arrows that show the current
const LONGEST = 8; // s on screen
const START_X = 150;
const X_MIN = 14;
const X_MAX = 386;
const RIVER_ARROW = 10; // px per m/s at the boat
const DIAGRAM_ARROW = 14; // px per m/s in the vector diagram
const ORIGIN = { x: 110, y: 288 };

export interface RiverValues {
  /** Speed of the boat relative to the water, m/s. */
  boat: number;
  /** Speed of the current, m/s. */
  river: number;
  /** Heading, degrees upstream of straight across. */
  heading: number;
}

/** Pure physics for this scene. */
export function computeRiver({ boat, river, heading }: RiverValues) {
  return { ...riverCrossing(boat, river, WIDTH, heading), noDrift: noDriftHeading(boat, river) };
}

/** Drift in words: "40,0 m ke hilir", "3,43 m ke hulu", "0 m (tepat di seberang)". */
export function driftText(drift: number): string {
  if (Math.abs(drift) < 1e-9) return '0 m (tepat di seberang)';
  return `${sig3(Math.abs(drift))} m ke ${drift > 0 ? 'hilir' : 'hulu'}`;
}

/** Upright solid on the outline (map points, convex), from height `low` to `high`. */
function levelPrism(view: View3d, outline: [number, number][], low: number, high: number, color: string, top: string, bias: number): void {
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    view.face([world(...p, low), world(...q, low), world(...q, high), world(...p, high)], shade(color, 0.7 + 0.08 * (i % 4)), { bias });
  });
  view.face(outline.map((p) => world(...p, high)), top, { bias: bias + 1, stroke: '#1e293b' });
}

/** Fir tree: a trunk and a six-sided cone. */
function tree(view: View3d, x: number, height: number): void {
  const [cx, , cz] = world(x, FAR_Y - 14);
  view.box([cx, BANK + 3, cz], [3, 6, 3], '#5b4632');
  const rim = (i: number): Vec3 => [cx + 9 * Math.cos((i * Math.PI) / 3), BANK + 6, cz + 9 * Math.sin((i * Math.PI) / 3)];
  for (let i = 0; i < 6; i += 1) view.face([rim(i), rim(i + 1), [cx, BANK + 6 + height, cz]], shade('#5a9144', 0.7 + 0.1 * Math.abs(3 - i)), { bias: 5 });
}

export function createScene(host: HTMLElement): Scene<RiverValues> {
  const { root, svg } = mountSvg(host, 'Perahu menyeberangi sungai dilihat dari atas, dengan lintasan, hanyutan, dan penjumlahan vektor kecepatan');
  svg.append(
    svgEl('text', { class: 'rm-muted', x: 10, y: 14 }, 'Sungai selebar 60 m. Arus ke kanan (hilir). Geser gambar untuk memutar.'),
    svgEl('text', { class: 'rm-muted rm-halo', x: 392, y: 172, 'text-anchor': 'end' }, 'tepi awal'),
  );
  const currentLabel = svgEl('text', { class: 'rm-text rm-halo', x: 16, y: 172 });
  const clock = svgEl('text', { class: 'rm-text rm-halo', x: 232, y: 172, 'text-anchor': 'middle' });
  svg.append(currentLabel, clock);

  const picture = createPicture3d(svg, { cx: 200, cy: 112, scale: 1, yaw: 0.08, pitch: 0.88 }, (view) => {
    drawRiver(view);
    drawCourse(view);
    drawBoat(view);
  }, 'rm-halo', { yaw: 0.25, pitch: [0.7, 1] });
  // a nested viewport keeps the river clear of the vector diagram
  const frame = svgEl('svg', { x: 0, y: PICTURE.top, width: 400, height: PICTURE.height, viewBox: `0 ${PICTURE.top} 400 ${PICTURE.height}` });
  svg.prepend(frame);
  frame.append(picture.layer);

  // vector diagram
  svg.append(
    svgEl('text', { class: 'rm-strong', x: 10, y: 194 }, 'v = u + w'),
    svgEl('circle', { cx: ORIGIN.x, cy: ORIGIN.y, r: 2.5, fill: '#e2e8f0' }),
    svgEl('text', { class: 'rm-muted', x: 214, y: 196 }, 'biru: u, perahu terhadap air'),
    svgEl('text', { class: 'rm-muted', x: 214, y: 211 }, 'biru muda: w, air terhadap tanah'),
    svgEl('text', { class: 'rm-muted', x: 214, y: 226 }, 'kuning: v, perahu terhadap tanah'),
  );
  const dU = createArrow(svg, COLORS.a, 3.5);
  const dW = createArrow(svg, COLORS.current, 3.5);
  const dV = createArrow(svg, COLORS.relative, 3.5);
  const dULabel = svgEl('text', { class: 'rm-strong rm-halo', style: `fill:${COLORS.a}` });
  const dWLabel = svgEl('text', { class: 'rm-strong rm-halo', style: `fill:${COLORS.current}` });
  const dVLabel = svgEl('text', { class: 'rm-strong rm-halo', style: `fill:${COLORS.relative}` });
  const driftLine = svgEl('text', { class: 'rm-strong', x: 214, y: 256 });
  const zeroLine = svgEl('text', { class: 'rm-text', x: 214, y: 274 });
  const zeroLine2 = svgEl('text', { class: 'rm-text', x: 214, y: 289 });
  svg.append(dULabel, dWLabel, dVLabel, driftLine, zeroLine, zeroLine2);

  let readout: Readout;
  let current: RiverValues;
  let elapsed = 0; // s of real time
  let drifted = 0; // px, displacement of the foam

  /** Time at which the boat lands or leaves the picture, and how much faster than reality the crossing plays. */
  function run(): { end: number; rate: number } {
    const calc = computeRiver(current);
    const landX = START_X + calc.drift * PX_PER_M;
    const edge = landX > X_MAX ? X_MAX : landX < X_MIN ? X_MIN : landX;
    const end = landX === START_X ? calc.time : (calc.time * (edge - START_X)) / (landX - START_X);
    return { end, rate: Math.max(1, end / LONGEST) };
  }

  /** Water with foam and current arrows, and the two banks. */
  function drawRiver(view: View3d): void {
    view.face([world(200 - LAND, FAR_Y), world(200 + LAND, FAR_Y), world(200 + LAND, NEAR_Y), world(200 - LAND, NEAR_Y)], '#0e3a5c', { bias: BEHIND });
    for (const side of [-1, 1]) {
      const middle = side * ((NEAR_Y - FAR_Y) / 2 + LAND / 2);
      view.box([0, 0, middle], [2 * LAND, 2 * BANK, LAND], '#3f5233', { bias: BEHIND + 1 });
    }
    for (const [x, height] of TREES) tree(view, x, height);
    for (const f of FOAM) {
      const x = 6 + ((f.x + drifted) % 378);
      view.line([world(x, f.y), world(x + 10, f.y)], '#7dd3fc', 1.3, { opacity: 0.45, bias: BEHIND / 2 });
    }
    const half = current.river * 4; // the length shows w
    for (const x of CURRENTS) view.arrow(world(x - half, NEAR_Y - 10), world(x + half, NEAR_Y - 10), COLORS.current, 3, { bias: BEHIND / 4 });
  }

  /** The planned path with its landing point, the path so far, the line straight across and the heading without drift. */
  function drawCourse(view: View3d): void {
    const calc = computeRiver(current);
    const start = world(START_X, NEAR_Y);
    const across = world(START_X, FAR_Y);
    const flat = BEHIND / 4;
    view.line([start, across], '#94a3b8', 1, { dash: '3 3', bias: flat });
    for (const p of [start, across]) view.ball(p, 3, '#e2e8f0', { bias: flat + 3 });

    // path to scale, ended at the stage edges
    const landX = START_X + calc.drift * PX_PER_M;
    const inside = landX >= X_MIN && landX <= X_MAX;
    const endX = inside ? landX : landX > X_MAX ? X_MAX : X_MIN;
    const share = inside ? 1 : (endX - START_X) / (landX - START_X);
    const end = world(endX, NEAR_Y + share * (FAR_Y - NEAR_Y));
    view.line([start, end], COLORS.relative, 2, { dash: '6 4', bias: flat + 1 });
    if (inside) view.ball(end, 4, COLORS.relative, { bias: flat + 4 });

    // the far-bank labels sit on opposite sides of the straight-across mark so they never overlap
    const label = `mendarat${inside ? '' : ' di luar gambar'}, ${driftText(calc.drift)}`;
    if (Math.abs(calc.drift) < 1e-9) {
      view.label(across, 'rm-strong', 'mendarat tepat di seberang', { dy: -9 });
    } else {
      const right = calc.drift > 0;
      view.label(across, 'rm-muted', 'tepat di seberang', { dx: right ? -6 : 6, dy: -9, anchor: right ? 'end' : 'start' });
      if (!inside) view.label(world(right ? 300 : 80, FAR_Y), 'rm-strong', label, { dy: 18 });
      else if (right) view.label(world(Math.max(landX, START_X + 6 + textWidth(label) / 2), FAR_Y), 'rm-strong', label, { dy: -9 });
      // an upstream landing label goes below the far-bank labels so it may use the whole stage width
      else view.label(end, 'rm-strong', label, { dy: 16 });
    }

    // heading without drift
    if (calc.noDrift !== null && current.river > 0) {
      const angle = (calc.noDrift * Math.PI) / 180;
      const tip = world(START_X - Math.sin(angle) * 74, NEAR_Y - Math.cos(angle) * 74);
      view.line([start, tip], '#4ade80', 1.5, { dash: '4 3', bias: flat + 2 });
      // at the far side of the ray tip, away from the boat and its u and v labels
      view.label(tip, 'rm-strong', `θ₀ = ${formatFixed(calc.noDrift, 1)}°`, { dx: -40, dy: -8, fill: '#4ade80' });
    }
  }

  /** The boat at the present time, pointing along its heading (not along its path), with the arrows u and v. */
  function drawBoat(view: View3d): void {
    const { boat, heading } = current;
    const calc = computeRiver(current);
    const { x: across, y: along } = calc.groundVelocity;
    const theta = (heading * Math.PI) / 180;
    const [hx, hy] = [-Math.sin(theta), -Math.cos(theta)]; // heading on the map
    const bx = START_X + along * elapsed * PX_PER_M;
    const by = NEAR_Y - across * elapsed * PX_PER_M;
    if (elapsed > 0) view.line([world(START_X, NEAR_Y), world(bx, by)], COLORS.relative, 2.4, { bias: BEHIND / 4 + 3 });

    const outline = (forward: number, side: number): [number, number] => [bx + hx * forward - hy * side, by + hy * forward + hx * side];
    levelPrism(view, [outline(14, 0), outline(3, 6), outline(-11, 5), outline(-11, -5), outline(3, -6)], 0, 7, '#9a3412', '#cbd5e1', 100);
    levelPrism(view, [outline(1, 3), outline(-7, 3), outline(-7, -3), outline(1, -3)], 7, 14, '#64748b', '#f8fafc', 120);

    const deck = 7;
    const uTip: [number, number] = [bx + hx * (14 + boat * RIVER_ARROW), by + hy * (14 + boat * RIVER_ARROW)];
    const vTip: [number, number] = [bx + along * RIVER_ARROW, by - across * RIVER_ARROW];
    view.arrow(world(bx + hx * 14, by + hy * 14, deck), world(...uTip, deck), COLORS.a, 3.5, { bias: 500 });
    view.arrow(world(bx, by, deck), world(...vTip, deck), COLORS.relative, 3.5, { bias: 510 });
    if (elapsed >= run().end * 0.6) return; // near the bank the labels would cover the landing label
    // labels beside the tips, u on the upstream side of its arrow and v on the downstream side of its arrow
    const [vx, vy] = [along / calc.groundSpeed, -across / calc.groundSpeed];
    view.label(world(uTip[0] + hx * 4 + hy * 10, uTip[1] + hy * 4 - hx * 10, deck), 'rm-strong', 'u', { dy: 4, fill: COLORS.a });
    view.label(world(vTip[0] + vx * 4 - vy * 10, vTip[1] + vy * 4 + vx * 10, deck), 'rm-strong', 'v', { dy: 4, fill: COLORS.relative });
  }

  function drawMotion(): void {
    const { rate } = run();
    clock.textContent = `t = ${formatFixed(elapsed, 1)} s${rate > 1.05 ? ` (dipercepat ${formatFixed(rate, 1)}×)` : ''}`;
    picture.redraw();
  }

  function update(values: RiverValues): Readout {
    const { boat, river, heading } = values;
    const calc = computeRiver(values);
    const { x: across, y: along } = calc.groundVelocity;
    const theta = (heading * Math.PI) / 180;
    const headingDir = { x: -Math.sin(theta), y: -Math.cos(theta) }; // on the flat map: upstream is -x, far bank is -y
    current = values;
    elapsed = 0;
    drifted = 0;

    currentLabel.textContent = river > 0 ? `arus w = ${formatFixed(river, 1)} m/s` : 'air diam (w = 0)';
    drawMotion();

    if (calc.noDrift !== null && river > 0) {
      zeroLine.textContent = `Tanpa hanyutan: θ₀ = ${formatFixed(calc.noDrift, 1)}°`;
      zeroLine2.textContent = '(garis hijau putus-putus)';
    } else if (calc.noDrift !== null) {
      zeroLine.textContent = 'Air diam: θ = 0° tanpa hanyutan';
      zeroLine2.textContent = '(u = v bila w = 0)';
    } else {
      zeroLine.textContent = 'u ≤ w: tidak ada haluan';
      zeroLine2.textContent = 'tanpa hanyutan';
    }
    driftLine.textContent = `Hanyut ${driftText(calc.drift)}`;

    // vector diagram: u from the origin, w from the tip of u, v from the origin to the end
    const uEnd = { x: ORIGIN.x + headingDir.x * boat * DIAGRAM_ARROW, y: ORIGIN.y + headingDir.y * boat * DIAGRAM_ARROW };
    const vEnd = { x: ORIGIN.x + along * DIAGRAM_ARROW, y: ORIGIN.y - across * DIAGRAM_ARROW };
    dU.set(ORIGIN.x, ORIGIN.y, uEnd.x, uEnd.y);
    const wDrawn = dW.set(uEnd.x, uEnd.y, vEnd.x, vEnd.y);
    dV.set(ORIGIN.x, ORIGIN.y, vEnd.x, vEnd.y);
    placeLabel(dULabel, 'u', (ORIGIN.x + uEnd.x) / 2 - 10, (ORIGIN.y + uEnd.y) / 2 + 4, true, 4, 206);
    placeLabel(dWLabel, 'w', (uEnd.x + vEnd.x) / 2, uEnd.y - 7, true, 4, 206);
    show(dWLabel, wDrawn);
    placeLabel(dVLabel, 'v', (ORIGIN.x + vEnd.x) / 2 + 10, (ORIGIN.y + vEnd.y) / 2 + 10, true, 4, 206);

    const alongWord = Math.abs(along) < 1e-9 ? '' : along > 0 ? ' ke hilir' : ' ke hulu';
    const zeroText =
      calc.noDrift !== null
        ? `θ₀ = arcsin(w / u) = arcsin(${formatFixed(river, 1)} / ${formatFixed(boat, 1)}) = <b>${formatFixed(calc.noDrift, 1)}°</b>`
        : `w / u = ${formatFixed(river, 1)} / ${formatFixed(boat, 1)} ≥ 1: tidak ada sudut tanpa hanyutan`;
    // the crossing component is shown with 3 significant digits, or more when 3 would not reproduce the shown time
    let acrossText = sig3(across);
    for (let extra = 1; extra <= 3 && sig3(WIDTH / Number(acrossText.replace(',', '.'))) !== sig3(calc.time); extra++) {
      acrossText = formatFixed(across, Math.max(0, 2 + extra - Math.floor(Math.log10(Math.abs(across)) + 1e-9)));
    }
    readout = {
      formulaHtml:
        `v<sub>seberang</sub> = u cos θ = ${formatFixed(boat, 1)} × cos ${formatFixed(heading, 0)}° = <b>${acrossText}</b> m/s; ` +
        `v<sub>sungai</sub> = w − u sin θ = ${formatFixed(river, 1)} − ${formatFixed(boat, 1)} × sin ${formatFixed(heading, 0)}° = <b>${signed2(along)}</b> m/s<br>` +
        `t = 60 / ${acrossText} = <b>${sig3(calc.time)}</b> s; hanyutan = v<sub>sungai</sub> × t = <b>${driftText(calc.drift)}</b><br>` +
        zeroText,
      items: [
        { label: 'Laju perahu terhadap air (u)', value: formatFixed(boat, 1), unit: 'm/s' },
        { label: 'Laju arus (w)', value: formatFixed(river, 1), unit: 'm/s' },
        { label: 'Sudut haluan ke arah hulu (θ)', value: formatFixed(heading, 0), unit: '°' },
        { label: 'Komponen menyeberang (u cos θ)', value: acrossText, unit: 'm/s' },
        { label: `Komponen sepanjang sungai (w − u sin θ)${alongWord}`, value: formatFixed(Math.abs(along), 2), unit: 'm/s' },
        { label: 'Laju terhadap tanah (|v|)', value: sig3(calc.groundSpeed), unit: 'm/s' },
        { label: 'Waktu menyeberang (t)', value: sig3(calc.time), unit: 's' },
        { label: 'Hanyutan', value: driftText(calc.drift) },
        calc.noDrift !== null
          ? { label: 'Sudut tanpa hanyutan (θ₀)', value: formatFixed(calc.noDrift, 1), unit: '°' }
          : { label: 'Sudut tanpa hanyutan (θ₀)', value: 'tidak ada (u ≤ w)' },
      ],
      note:
        'Perahu menghadap ke arah haluannya (panah biru u), tetapi bergerak di atas tanah sepanjang panah kuning v: arus ikut membawanya ke hilir. Waktu menyeberang hanya bergantung pada komponen menyeberang u cos θ, bukan pada arus. Bila w = 0, panah u dan v berimpit (u = v). Mengarahkan haluan ke hulu mengurangi hanyutan ke hilir (melewati θ₀, perahu justru bergeser ke hulu) tetapi memperlama penyeberangan. Sungai dilihat miring, jadi jarak menyeberang tampak lebih pendek dan sudut di sungai tampak berubah; sudut yang sebenarnya terlihat pada diagram vektor. Panjang panah sebanding dengan laju. Sungai dianggap memiliki lebar dan arus yang seragam.',
    };
    return readout;
  }

  return {
    update,
    tick(dt) {
      const { end, rate } = run();
      const before = elapsed;
      elapsed = Math.min(end, elapsed + dt * rate);
      drifted += current.river * (elapsed - before) * PX_PER_M;
      drawMotion();
      return { ...readout, done: elapsed >= end };
    },
    reset() {
      elapsed = 0;
      drifted = 0;
      picture.resetView();
      if (current) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
