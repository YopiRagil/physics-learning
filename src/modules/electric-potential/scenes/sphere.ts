// Lanjut level: a charged sphere (total charge Q, radius R), either a conductor (all charge on the surface) or an insulating
// ball with the charge spread evenly through its volume. Left: the ball cut in half, with the Gaussian surface through the probe
// radius r. Right: graphs of E(r) and V(r) from 0 to 60 cm with R and the probe marked. Gauss's law gives the flux through
// the Gaussian surface, Phi = Q_inside / epsilon0. Static scene: it redraws when a slider changes or the
// ball is turned.
import { formatSci } from '../../../core/format';
import { enclosedCharge, gaussFlux, sphereField, spherePotential, type SphereKind } from '../../../core/physics/potential';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, NANO, addText, mountSvg, num, pointsAttr, rimPoint, shell } from './view';

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface SphereValues {
  charge: number; // nC
  radius: number; // cm
  kind: string; // 'conductor' | 'insulator'
  r: number; // cm, probe radius
}

const CM = 0.01;
const R_MAX_CM = 60; // end of the graphs and largest probe radius
const DRAW = { cx: 100, cy: 140, pxPerCm: 1.5 };
const GRAPH_X = 218;
const GRAPH_W = 170;
const E_BOX = { top: 36, height: 88 };
const V_BOX = { top: 170, height: 88 };
const SAMPLES = 120;

export interface SphereCalc {
  kind: SphereKind;
  field: number; // N/C at the probe
  potential: number; // V at the probe
  enclosed: number; // C inside the Gaussian sphere of radius r
  flux: number; // N m^2/C through it
  fieldSurface: number; // N/C at r = R (the largest field, the top of the E graph)
  potentialCenter: number; // V at r = 0 (the largest potential, the top of the V graph)
}

export function sphereKind(kind: string): SphereKind {
  return kind === 'insulator' ? 'insulator' : 'conductor';
}

/** Pure physics for this scene (Q in nC, R and r in cm). */
export function computeSphere({ charge, radius, kind, r }: SphereValues): SphereCalc {
  const type = sphereKind(kind);
  const q = charge * NANO;
  const big = radius * CM;
  const small = r * CM;
  const enclosed = enclosedCharge(type, q, big, small);
  return {
    kind: type,
    field: sphereField(type, q, big, small),
    potential: spherePotential(type, q, big, small),
    enclosed,
    flux: gaussFlux(enclosed),
    fieldSurface: sphereField(type, q, big, big),
    potentialCenter: spherePotential(type, q, big, 0),
  };
}

/** Readout number: `digits` decimals, or scientific notation (3 significant figures) when nonzero but below 0.1 in size, so small
 * values such as the charge and flux near the center of the insulating ball never round to zero. */
function small(value: number, digits: number): string {
  if (value !== 0 && Math.abs(value) < 0.1) return formatSci(value, 2).replace('-', '−');
  return num(value, digits);
}

export function createScene(host: HTMLElement): Scene<SphereValues> {
  const { root, svg } = mountSvg(host, 'Penampang bola bermuatan dengan permukaan Gauss, serta grafik medan E(r) dan potensial V(r)');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout | undefined;
  let values!: SphereValues;
  let calc!: SphereCalc;

  const camera: Camera = { cx: DRAW.cx, cy: DRAW.cy, scale: 1, yaw: 0.3, pitch: 0.3 };
  // turned less than a quarter, so that the cut side stays in view
  const picture = createPicture3d(svg, camera, (view) => drawBall(view), 'ep-halo', { yaw: 0.9, pitch: [0.1, 1.1] });

  /** The far half of the ball with its flat cut side toward the viewer, the Gaussian surface and the probe. */
  function drawBall(view: View3d): void {
    const { pxPerCm } = DRAW;
    const R = values.radius * pxPerCm;
    const conductor = calc.kind === 'conductor';
    const color = conductor ? '#94a3b8' : COLORS.positive;
    const plus = ([x, y, z]: Vec3, half: number, bias: number) => {
      view.line([[x - half, y, z], [x + half, y, z]], '#fecaca', 1.4, { bias });
      view.line([[x, y - half, z], [x, y + half, z]], '#fecaca', 1.4, { bias });
    };
    // outline of the half ball: the part of the round outline behind the cut, closed by the cut side
    const back = Array.from({ length: 48 }, (_, i) => rimPoint(camera, R, (i * 2 * Math.PI) / 48)).map(([x, y, z]): Vec3 => {
      if (z <= 0) return [x, y, z];
      const flat = Math.hypot(x, y) || 1;
      return [(x * R) / flat, (y * R) / flat, 0];
    });
    view.face(back, shade(color, 0.5), { bias: -300, stroke: color });
    const cut = arc([0, 0, 0], R);
    view.face(cut, shade(color, conductor ? 0.55 : 0.4), { bias: -200, stroke: '#cbd5e1' });
    if (conductor) {
      const marks = Math.max(6, Math.min(18, Math.round(2 * values.radius / 3) + values.charge));
      for (let i = 0; i < marks; i += 1) {
        const a = (i / marks) * 2 * Math.PI;
        plus([R * Math.cos(a), R * Math.sin(a), 0], 2.6, 50);
      }
    } else {
      // Evenly spread marks on a square grid on the cut side (schematic: the charge fills the whole ball).
      const step = Math.max(7, R / 3.2);
      for (let gx = -R; gx <= R; gx += step) {
        for (let gy = -R; gy <= R; gy += step) {
          if (Math.hypot(gx, gy) <= R - 3) plus([gx, gy, 0], 2.2, 50);
        }
      }
    }
    // Gaussian surface and probe.
    const rp = values.r * pxPerCm;
    if (rp > 0) {
      shell(view, camera, rp, COLORS.probe, { fill: 0.05, line: 1, width: 1.8, dash: '5 3', bias: 100 });
      view.line(arc([0, 0, 0], rp), COLORS.probe, 1, { dash: '2 3', opacity: 0.8, bias: 101 });
    }
    view.ball([rp, 0, 0], 4, '#ffffff', { bias: 200 });
    view.label([rp, 0, 0], 'ep-strong', 'P', { dy: -9 });
  }

  function drawCaptions(): void {
    const { cx } = DRAW;
    addText(layer, 'ep-muted', cx, 22, 'Penampang bola', 'middle');
    addText(layer, 'ep-text', cx, 246, `${calc.kind === 'conductor' ? 'Konduktor' : 'Isolator merata'}, R = ${num(values.radius, 0)} cm`, 'middle');
    addText(layer, 'ep-text', cx, 262, `Q = +${num(values.charge, 0)} nC`, 'middle', COLORS.positive);
    addText(layer, 'ep-muted', cx, 280, 'Kuning: permukaan Gauss', 'middle', COLORS.probe);
    addText(layer, 'ep-muted', cx, 293, values.r === 0 ? 'r = 0: menyusut ke titik pusat' : `berjari-jari r = ${num(values.r, 0)} cm`, 'middle', COLORS.probe);
  }

  function drawGraph(box: { top: number; height: number }, title: string, maxLabel: string, color: string, f: (rCm: number) => number, max: number): void {
    const gx = (rCm: number): number => GRAPH_X + (rCm / R_MAX_CM) * GRAPH_W;
    const gy = (v: number): number => box.top + box.height - (v / max) * box.height;
    const bottom = box.top + box.height;
    layer.append(svgEl('rect', { class: 'ep-box', x: GRAPH_X, y: box.top, width: GRAPH_W, height: box.height }));
    layer.append(svgEl('line', { class: 'ep-grid', x1: GRAPH_X, y1: box.top, x2: GRAPH_X + GRAPH_W, y2: box.top }));
    addText(layer, 'ep-text', GRAPH_X, box.top - 8, title, 'start', color);
    addText(layer, 'ep-muted', GRAPH_X + GRAPH_W - 3, box.top + 11, maxLabel, 'end');
    addText(layer, 'ep-muted', GRAPH_X - 4, bottom + 3.5, '0', 'end');
    // Surface r = R.
    layer.append(svgEl('line', { class: 'ep-dim', x1: gx(values.radius), y1: box.top, x2: gx(values.radius), y2: bottom }));
    // Curve: inside (0..R) and outside (R..60 cm) as two pieces, so the conductor's jump in E is not drawn as a line.
    const inside: [number, number][] = [];
    const outside: [number, number][] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const rCm = (R_MAX_CM * i) / SAMPLES;
      if (rCm < values.radius) inside.push([gx(rCm), gy(f(rCm))]);
      else outside.push([gx(rCm), gy(f(rCm))]);
    }
    inside.push([gx(values.radius), gy(insideLimit(f))]);
    outside.unshift([gx(values.radius), gy(f(values.radius))]);
    layer.append(
      svgEl('polyline', { class: 'ep-curve', stroke: color, points: pointsAttr(inside) }),
      svgEl('polyline', { class: 'ep-curve', stroke: color, points: pointsAttr(outside) }),
    );
    // Probe.
    layer.append(svgEl('line', { class: 'ep-probe-ring', x1: gx(values.r), y1: box.top, x2: gx(values.r), y2: bottom, 'stroke-width': 1 }));
    layer.append(svgEl('circle', { cx: gx(values.r), cy: gy(f(values.r)), r: 4, fill: COLORS.probe, stroke: '#0f172a', 'stroke-width': 1.5 }));
  }

  /** Value of the curve just inside the surface (the conductor's field jumps at r = R; every other curve is continuous). */
  function insideLimit(f: (rCm: number) => number): number {
    return f(values.radius * (1 - 1e-9));
  }

  function draw(): void {
    picture.redraw();
    layer.replaceChildren();
    drawCaptions();
    const q = values.charge * NANO;
    const big = values.radius * CM;
    drawGraph(E_BOX, 'Medan E(r)', `${num(calc.fieldSurface, 1)} N/C`, COLORS.curveE, (rCm) => sphereField(calc.kind, q, big, rCm * CM), calc.fieldSurface);
    drawGraph(V_BOX, 'Potensial V(r)', `${num(calc.potentialCenter, 1)} V`, COLORS.curveV, (rCm) => spherePotential(calc.kind, q, big, rCm * CM), calc.potentialCenter);
    const axisY = V_BOX.top + V_BOX.height + 14;
    const rx = GRAPH_X + (values.radius / R_MAX_CM) * GRAPH_W;
    addText(layer, 'ep-muted', GRAPH_X, axisY, '0', 'middle');
    addText(layer, 'ep-muted', rx, axisY, 'R', 'middle');
    addText(layer, 'ep-muted', GRAPH_X + GRAPH_W, axisY, '60 cm', 'end');
    addText(layer, 'ep-muted', GRAPH_X + GRAPH_W / 2, axisY + 14, 'jarak dari pusat r', 'middle');
  }

  function makeReadout(): Readout {
    const inside = values.r < values.radius;
    const onSurface = values.r === values.radius;
    const notes: string[] = [];
    if (calc.kind === 'conductor') {
      notes.push(inside
        ? 'P berada di dalam konduktor. Semua muatan ada di permukaan, jadi permukaan Gauss di dalam tidak melingkupi muatan: E = 0, dan V sama di seluruh bagian dalam (sama dengan V di permukaan).'
        : onSurface
          ? 'P tepat di permukaan konduktor: nilai E di sini adalah medan tepat di luar permukaan (tepat di dalam, E = 0).'
          : 'P di luar bola: medan dan potensialnya sama seperti muatan titik Q di pusat bola.');
    } else {
      notes.push(inside
        ? 'P berada di dalam bola isolator. Permukaan Gauss hanya melingkupi bagian muatan (r / R)³, jadi E naik sebanding r dari nol di pusat. V terbesar di pusat, 1,5 kali V di permukaan.'
        : 'P di luar atau di permukaan bola: medan dan potensialnya sama seperti muatan titik Q di pusat bola.');
    }
    if (values.r === 0) notes.push('Di pusat (r = 0) permukaan Gauss menyusut menjadi titik, jadi muatan di dalamnya dan fluksnya nol.');
    notes.push('Hukum Gauss: fluks medan yang keluar dari permukaan tertutup sama dengan muatan di dalamnya dibagi ε₀, berapa pun ukurannya. Acuan V = 0 di jauh tak hingga.');
    return {
      formulaHtml:
        (inside
          ? calc.kind === 'conductor'
            ? 'r &lt; R (konduktor): E = 0,  V = k Q / R'
            : 'r &lt; R (isolator merata): E = k Q r / R³,  V = k Q (3R² − r²) / (2R³)'
          : 'r ≥ R: E = k Q / r²,  V = k Q / r') +
        `<br>E = <b>${small(calc.field, 1)} N/C</b>,  V = <b>${num(calc.potential, 1)} V</b>,  Φ = Q<sub>dalam</sub> / ε<sub>0</sub> = <b>${small(calc.flux, 1)} N·m²/C</b>`,
      items: [
        { label: 'Jenis bola', value: calc.kind === 'conductor' ? 'Konduktor (muatan di permukaan)' : 'Isolator (muatan merata di volume)' },
        { label: 'Jarak P dari pusat (r)', value: num(values.r, 0), unit: 'cm' },
        { label: 'Medan di P (E)', value: small(calc.field, 1), unit: 'N/C' },
        { label: 'Potensial di P (V)', value: num(calc.potential, 1), unit: 'V' },
        { label: 'Muatan di dalam permukaan Gauss', value: small(calc.enclosed / NANO, 3), unit: 'nC' },
        { label: 'Fluks lewat permukaan Gauss (Φ)', value: small(calc.flux, 1), unit: 'N·m²/C' },
        { label: 'Medan di permukaan (r = R)', value: num(calc.fieldSurface, 1), unit: 'N/C' },
        { label: 'Potensial di pusat (r = 0)', value: num(calc.potentialCenter, 1), unit: 'V' },
      ],
      note: notes.join(' '),
      done: true,
    };
  }

  return {
    update(next: SphereValues): Readout {
      values = next;
      calc = computeSphere(values);
      draw();
      readout = makeReadout();
      return readout;
    },
    tick(): Readout {
      return readout ?? makeReadout();
    },
    reset(): void {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
