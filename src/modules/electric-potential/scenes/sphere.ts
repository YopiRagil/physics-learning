// Lanjut level: a charged sphere (total charge Q, radius R), either a conductor (all charge on the surface) or an insulating
// ball with the charge spread evenly through its volume. Left: a cross-section with the Gaussian surface through the probe
// radius r. Right: graphs of E(r) and V(r) from 0 to 60 cm with R and the probe marked. Gauss's law gives the flux through
// the Gaussian surface, Phi = Q_inside / epsilon0. Static scene: it redraws when a slider changes.
import { formatNumber } from '../../../core/format';
import { gaussFlux, sphereField, spherePotential, type SphereKind } from '../../../core/physics/potential';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, NANO, addText, mountSvg, num, pointsAttr } from './view';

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

/**
 * Charge inside a Gaussian sphere of radius r, C. A conductor keeps all its charge on the surface (r >= R encloses all of it);
 * the insulating ball holds a uniform charge density, so a sphere of radius r < R encloses the volume fraction (r / R)^3.
 */
export function enclosedCharge(kind: SphereKind, charge: number, radius: number, r: number): number {
  if (r >= radius) return charge;
  return kind === 'conductor' ? 0 : charge * (r / radius) ** 3;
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

export function createScene(host: HTMLElement): Scene<SphereValues> {
  const { root, svg } = mountSvg(host, 'Penampang bola bermuatan dengan permukaan Gauss, serta grafik medan E(r) dan potensial V(r)');
  const layer = svgEl('g');
  svg.append(layer);
  let readout!: Readout;

  function drawSection(values: SphereValues, calc: SphereCalc): void {
    const { cx, cy, pxPerCm } = DRAW;
    const R = values.radius * pxPerCm;
    addText(layer, 'ep-muted', cx, 22, 'Penampang bola', 'middle');
    if (calc.kind === 'conductor') {
      layer.append(svgEl('circle', { cx, cy, r: R, fill: '#64748b', 'fill-opacity': 0.35, stroke: '#cbd5e1', 'stroke-width': 1.5 }));
      const marks = Math.max(6, Math.min(18, Math.round(2 * values.radius / 3) + values.charge));
      for (let i = 0; i < marks; i += 1) {
        const a = (i / marks) * 2 * Math.PI;
        drawPlus(layer, cx + R * Math.cos(a), cy + R * Math.sin(a), 2.6);
      }
    } else {
      layer.append(svgEl('circle', { cx, cy, r: R, fill: COLORS.positive, 'fill-opacity': 0.22, stroke: COLORS.positive, 'stroke-width': 1.2 }));
      // Evenly spread marks on a square grid inside the disc (schematic: the charge fills the whole ball).
      const step = Math.max(7, R / 3.2);
      for (let gx = -R; gx <= R; gx += step) {
        for (let gy = -R; gy <= R; gy += step) {
          if (Math.hypot(gx, gy) <= R - 3) drawPlus(layer, cx + gx, cy + gy, 2.2);
        }
      }
    }
    // Gaussian surface and probe.
    const rp = values.r * pxPerCm;
    if (rp > 0) layer.append(svgEl('circle', { class: 'ep-probe-ring', cx, cy, r: rp.toFixed(1) }));
    layer.append(svgEl('circle', { cx: cx + rp, cy, r: 4, fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 1.5 }));
    addText(layer, 'ep-strong', cx + rp, cy - 9, 'P', 'middle');
    addText(layer, 'ep-text', cx, 246, `${calc.kind === 'conductor' ? 'Konduktor' : 'Isolator merata'}, R = ${num(values.radius, 0)} cm`, 'middle');
    addText(layer, 'ep-text', cx, 262, `Q = +${num(values.charge, 0)} nC`, 'middle', COLORS.positive);
    addText(layer, 'ep-muted', cx, 280, 'Kuning: permukaan Gauss', 'middle', COLORS.probe);
    addText(layer, 'ep-muted', cx, 293, values.r === 0 ? 'r = 0: menyusut ke titik pusat' : `berjari-jari r = ${num(values.r, 0)} cm`, 'middle', COLORS.probe);
  }

  function drawGraph(box: { top: number; height: number }, title: string, maxLabel: string, color: string, f: (rCm: number) => number, max: number, values: SphereValues): void {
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
    inside.push([gx(values.radius), gy(insideLimit(values, f))]);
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
  function insideLimit(values: SphereValues, f: (rCm: number) => number): number {
    return f(values.radius * (1 - 1e-9));
  }

  function draw(values: SphereValues, calc: SphereCalc): void {
    layer.replaceChildren();
    drawSection(values, calc);
    const q = values.charge * NANO;
    const big = values.radius * CM;
    drawGraph(E_BOX, 'Medan E(r)', `${num(calc.fieldSurface, 1)} N/C`, COLORS.curveE, (rCm) => sphereField(calc.kind, q, big, rCm * CM), calc.fieldSurface, values);
    drawGraph(V_BOX, 'Potensial V(r)', `${num(calc.potentialCenter, 1)} V`, COLORS.curveV, (rCm) => spherePotential(calc.kind, q, big, rCm * CM), calc.potentialCenter, values);
    const axisY = V_BOX.top + V_BOX.height + 14;
    const rx = GRAPH_X + (values.radius / R_MAX_CM) * GRAPH_W;
    addText(layer, 'ep-muted', GRAPH_X, axisY, '0', 'middle');
    addText(layer, 'ep-muted', rx, axisY, 'R', 'middle');
    addText(layer, 'ep-muted', GRAPH_X + GRAPH_W, axisY, '60 cm', 'end');
    addText(layer, 'ep-muted', GRAPH_X + GRAPH_W / 2, axisY + 14, 'jarak dari pusat r', 'middle');
  }

  function makeReadout(values: SphereValues, calc: SphereCalc): Readout {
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
        `<br>E = <b>${num(calc.field, 1)} N/C</b>,  V = <b>${num(calc.potential, 1)} V</b>,  Φ = Q<sub>dalam</sub> / ε<sub>0</sub> = <b>${num(calc.flux, 1)} N·m²/C</b>`,
      items: [
        { label: 'Jenis bola', value: calc.kind === 'conductor' ? 'Konduktor (muatan di permukaan)' : 'Isolator (muatan merata di volume)' },
        { label: 'Jarak P dari pusat (r)', value: num(values.r, 0), unit: 'cm' },
        { label: 'Medan di P (E)', value: num(calc.field, 1), unit: 'N/C' },
        { label: 'Potensial di P (V)', value: num(calc.potential, 1), unit: 'V' },
        { label: 'Muatan di dalam permukaan Gauss', value: formatNumber(calc.enclosed / NANO, 3), unit: 'nC' },
        { label: 'Fluks lewat permukaan Gauss (Φ)', value: num(calc.flux, 1), unit: 'N·m²/C' },
        { label: 'Medan di permukaan (r = R)', value: num(calc.fieldSurface, 1), unit: 'N/C' },
        { label: 'Potensial di pusat (r = 0)', value: num(calc.potentialCenter, 1), unit: 'V' },
      ],
      note: notes.join(' '),
      done: true,
    };
  }

  return {
    update(values: SphereValues): Readout {
      const calc = computeSphere(values);
      draw(values, calc);
      readout = makeReadout(values, calc);
      return readout;
    },
    tick(): Readout {
      return readout;
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}

/** A small '+' mark (two short strokes) centered at (x, y). */
function drawPlus(layer: SVGElement, x: number, y: number, half: number): void {
  layer.append(svgEl('path', { d: `M ${(x - half).toFixed(1)} ${y.toFixed(1)} H ${(x + half).toFixed(1)} M ${x.toFixed(1)} ${(y - half).toFixed(1)} V ${(y + half).toFixed(1)}`, stroke: '#fecaca', 'stroke-width': 1.4 }));
}
