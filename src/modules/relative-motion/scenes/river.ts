// Menengah level: a boat crosses a 60 m wide river, seen from above. The boat moves at u relative to the water along its
// heading (angle theta upstream of straight across) and the water flows downstream at w, so relative to the ground
// v = u + w (vectors): across u cos(theta), along the river w - u sin(theta) (core/physics/relative-motion.ts).
// Animated 3D view: the water is seen from above at a slant (a fixed tilt, so distances along the river are to scale and
// distances across it are drawn shorter by the factor TILT). Long crossings play faster. Arrows: 10 px per m/s in the river,
// 14 px per m/s in the flat vector diagram, which shows the true angles.
import { formatFixed } from '../../../core/format';
import { noDriftHeading, riverCrossing } from '../../../core/physics/relative-motion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createArrow, mountSvg, placeLabel, setLine, show, sig3, signed2 } from './view';

export const WIDTH = 60; // m, fixed by the spec
const FAR_Y = 40;
const NEAR_Y = 160; // 120 px for 60 m
const PX_PER_M = (NEAR_Y - FAR_Y) / WIDTH; // 2 px per m
/** Slanted view: the flat map height above the near bank is multiplied by this factor. */
const TILT = 0.78;
const gy = (mapY: number): number => NEAR_Y - (NEAR_Y - mapY) * TILT;
const FAR_SCREEN = gy(FAR_Y);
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

export function createScene(host: HTMLElement): Scene<RiverValues> {
  const { root, svg } = mountSvg(host, 'Perahu menyeberangi sungai dilihat dari atas, dengan lintasan, hanyutan, dan penjumlahan vektor kecepatan');
  svg.append(
    svgEl('text', { class: 'rm-muted', x: 10, y: 14 }, 'Sungai selebar 60 m, dilihat miring dari atas. Arus ke kanan (hilir).'),
    svgEl('rect', { class: 'rm-bank', x: 0, y: 22, width: 400, height: FAR_SCREEN - 22 }),
    svgEl('rect', { class: 'rm-water', x: 0, y: FAR_SCREEN, width: 400, height: NEAR_Y - FAR_SCREEN }),
    svgEl('rect', { x: 0, y: FAR_SCREEN, width: 400, height: 5, fill: '#5b4632' }),
    svgEl('rect', { class: 'rm-bank', x: 0, y: NEAR_Y, width: 400, height: 16 }),
    svgEl('text', { class: 'rm-muted', x: 392, y: 172, 'text-anchor': 'end' }, 'tepi awal'),
    svgEl('line', { class: 'rm-guide', x1: START_X, x2: START_X, y1: NEAR_Y, y2: FAR_SCREEN }),
    svgEl('circle', { cx: START_X, cy: FAR_SCREEN, r: 3, fill: '#e2e8f0' }),
    svgEl('circle', { cx: START_X, cy: NEAR_Y, r: 3, fill: '#e2e8f0' }),
  );

  // trees on the far bank and foam carried by the current
  for (const [x, h] of [[24, 20], [58, 15], [338, 16], [376, 21]]) {
    svg.append(
      svgEl('rect', { x: x - 1.5, y: 44, width: 3, height: 12, fill: '#5b4632' }),
      svgEl('polygon', { points: `${x - 9},47 ${x},${47 - h} ${x + 9},47`, fill: '#4d7c3a', stroke: '#2f4d22' }),
    );
  }
  const foam = Array.from({ length: 21 }, (_, i) => {
    const el = svgEl('line', { stroke: '#7dd3fc', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0.45 });
    svg.append(el);
    return { el, x: (i * 157) % 400, y: FAR_SCREEN + 12 + (i % 7) * 12 };
  });

  // decorative current arrows: length proportional to w
  const currents = [
    { x: 40, y: 150 },
    { x: 260, y: 150 },
    { x: 350, y: 150 },
  ].map((p) => ({ ...p, arrow: createArrow(svg, COLORS.current, 3) }));
  const targetLabel = svgEl('text', { class: 'rm-muted rm-halo', y: FAR_SCREEN - 6 }, 'tepat di seberang');
  svg.append(targetLabel);
  const currentLabel = svgEl('text', { class: 'rm-text rm-halo', x: 16, y: 172 });
  svg.append(currentLabel);

  const zeroRay = svgEl('line', { class: 'rm-zero' });
  const zeroLabel = svgEl('text', { class: 'rm-strong rm-halo', style: 'fill:#4ade80' });
  const path = svgEl('line', { class: 'rm-path' });
  const landing = svgEl('circle', { r: 4, fill: COLORS.relative, stroke: '#713f12', 'stroke-width': 1 });
  const landingLabel = svgEl('text', { class: 'rm-strong rm-halo' });
  const travelled = svgEl('line', { stroke: COLORS.relative, 'stroke-width': 2.4 });
  const clock = svgEl('text', { class: 'rm-text rm-halo', x: 232, y: 172, 'text-anchor': 'middle' });
  svg.append(zeroRay, path, travelled, landing, landingLabel, clock);
  const boatShape = svgEl('g');
  svg.append(boatShape);
  const uArrow = createArrow(svg, COLORS.a, 3.5);
  const vArrow = createArrow(svg, COLORS.relative, 3.5);
  const uLabel = svgEl('text', { class: 'rm-strong rm-halo', style: `fill:${COLORS.a}` });
  const vLabel = svgEl('text', { class: 'rm-strong rm-halo', style: `fill:${COLORS.relative}` });
  svg.append(uLabel, vLabel, zeroLabel);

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

  /** The boat, its arrows and the foam at the present time. */
  function drawMotion(): void {
    const { boat, river, heading } = current;
    const calc = computeRiver(current);
    const { x: across, y: along } = calc.groundVelocity;
    const theta = (heading * Math.PI) / 180;
    const headingDir = { x: -Math.sin(theta), y: -Math.cos(theta) };
    const bx = START_X + along * elapsed * PX_PER_M;
    const by = NEAR_Y - across * elapsed * PX_PER_M;
    setLine(travelled, START_X, NEAR_Y, bx, gy(by));
    const { rate, end } = run();
    clock.textContent = `t = ${formatFixed(elapsed, 1)} s${rate > 1.05 ? ` (dipercepat ${formatFixed(rate, 1)}×)` : ''}`;
    for (const f of foam) {
      const x = 6 + ((f.x + drifted) % 378);
      setLine(f.el, x, f.y, x + 10, f.y);
    }

    // hull (a stack of outlines gives it height) and a small cabin, pointing along the heading, not along the path
    const nx = -headingDir.y;
    const ny = headingDir.x;
    const outline = (forward: number, side: number): [number, number] => [bx + headingDir.x * forward + nx * side, by + headingDir.y * forward + ny * side];
    const slab = (points: [number, number][], lift: number, fill: string) =>
      svgEl('polygon', { points: points.map((p) => `${p[0].toFixed(1)},${(gy(p[1]) - lift).toFixed(1)}`).join(' '), fill, stroke: '#1e293b', 'stroke-width': 0.7 });
    const hull = [outline(14, 0), outline(3, 6), outline(-11, 5), outline(-11, -5), outline(3, -6)];
    const cabin = [outline(1, 3), outline(-7, 3), outline(-7, -3), outline(1, -3)];
    boatShape.replaceChildren(
      ...[0, 1, 2, 3, 4].map((lift) => slab(hull, lift, '#7c2d12')),
      slab(hull, 5, '#cbd5e1'),
      ...[6, 7, 8, 9].map((lift) => slab(cabin, lift, '#475569')),
      slab(cabin, 10, '#f8fafc'),
    );

    const uTip = { x: bx + headingDir.x * (14 + boat * RIVER_ARROW), y: gy(by + headingDir.y * (14 + boat * RIVER_ARROW)) };
    uArrow.set(bx + headingDir.x * 14, gy(by + headingDir.y * 14), uTip.x, uTip.y);
    const vTip = { x: bx + along * RIVER_ARROW, y: gy(by - across * RIVER_ARROW) };
    vArrow.set(bx, gy(by), vTip.x, vTip.y);
    // labels beside the tips, u on the upstream side of its arrow and v on the downstream side of its arrow
    placeLabel(uLabel, 'u', uTip.x + headingDir.x * 4 + headingDir.y * 10, Math.min(NEAR_Y - 6, uTip.y + headingDir.y * 4 - headingDir.x * 10 + 4));
    show(uLabel, elapsed < end * 0.6); // near the bank the labels would cover the landing label
    const vDir = { x: along / calc.groundSpeed, y: -across / calc.groundSpeed };
    placeLabel(vLabel, 'v', vTip.x + vDir.x * 4 - vDir.y * 10, Math.min(NEAR_Y - 6, vTip.y + vDir.y * 4 + vDir.x * 10 + 4));
    show(vLabel, elapsed < end * 0.6);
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

    // current arrows
    for (const c of currents) c.arrow.set(c.x - (river * 8) / 2, c.y, c.x + (river * 8) / 2, c.y);
    currentLabel.textContent = river > 0 ? `arus w = ${formatFixed(river, 1)} m/s` : 'air diam (w = 0)';

    // path to scale, clipped at the stage edges
    const landX = START_X + calc.drift * PX_PER_M;
    let endX = landX;
    let endY = FAR_Y;
    const inside = landX >= X_MIN && landX <= X_MAX;
    if (!inside) {
      const edge = landX > X_MAX ? X_MAX : X_MIN;
      const s = (edge - START_X) / (landX - START_X);
      endX = edge;
      endY = NEAR_Y + s * (FAR_Y - NEAR_Y);
    }
    setLine(path, START_X, NEAR_Y, endX, gy(endY));
    show(landing, inside);
    landing.setAttribute('cx', endX.toFixed(1));
    landing.setAttribute('cy', FAR_SCREEN.toFixed(1));
    // the far-bank labels sit on opposite sides of the straight-across mark so they never overlap
    const zeroDrift = Math.abs(calc.drift) < 1e-9;
    show(targetLabel, !zeroDrift);
    targetLabel.setAttribute('x', String(calc.drift >= 0 ? START_X - 6 : START_X + 6));
    targetLabel.setAttribute('text-anchor', calc.drift >= 0 ? 'end' : 'start');
    if (zeroDrift) {
      placeLabel(landingLabel, 'mendarat tepat di seberang', START_X, FAR_SCREEN - 6, true);
    } else if (inside) {
      const right = calc.drift > 0;
      // an upstream landing label goes below the far-bank labels so it may use the whole stage width
      if (right) placeLabel(landingLabel, `mendarat, ${driftText(calc.drift)}`, landX, FAR_SCREEN - 6, true, START_X + 4, 396);
      else placeLabel(landingLabel, `mendarat, ${driftText(calc.drift)}`, landX, FAR_SCREEN + 14, true, 4, 396);
    } else {
      placeLabel(landingLabel, `mendarat di luar gambar, ${driftText(calc.drift)}`, landX > X_MAX ? 300 : 80, FAR_SCREEN + 16, true);
    }

    drawMotion();

    // zero-drift heading
    if (calc.noDrift !== null && river > 0) {
      const t0 = (calc.noDrift * Math.PI) / 180;
      const rx = START_X - Math.sin(t0) * 74;
      const ry = gy(NEAR_Y - Math.cos(t0) * 74);
      setLine(zeroRay, START_X, NEAR_Y, rx, ry);
      show(zeroRay, true);
      // at the far side of the ray tip, away from the boat and its u and v labels
      placeLabel(zeroLabel, `θ₀ = ${formatFixed(calc.noDrift, 1)}°`, rx - 40, ry - 12);
      show(zeroLabel, true);
      zeroLine.textContent = `Tanpa hanyutan: θ₀ = ${formatFixed(calc.noDrift, 1)}°`;
      zeroLine2.textContent = '(garis hijau putus-putus)';
    } else if (calc.noDrift !== null) {
      show(zeroRay, false);
      show(zeroLabel, false);
      zeroLine.textContent = 'Air diam: θ = 0° tanpa hanyutan';
      zeroLine2.textContent = '(u = v bila w = 0)';
    } else {
      show(zeroRay, false);
      show(zeroLabel, false);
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
    },
    destroy() {
      root.remove();
    },
  };
}
