// Menengah level: three resistors on one ideal battery, wired in series, in parallel, or mixed (R1 in series with the
// parallel pair R2 and R3). All numbers come from core/physics/circuits.ts. The dots are a visual cue only: each wire
// segment gets the current that really flows through it (total current on the rails, branch current in a branch).
import { network, type Layout, type Network } from '../../../core/physics/circuits';
import type { Readout, Scene } from '../../../core/types';
import { svgEl } from '../../../core/svg';
import type { Flow, Pt } from './view';
import { addText, chain, createBattery, createFlow, drawNode, drawResistor, drawWire, mountSvg, num, zigzag } from './view';

export interface NetworkValues {
  layout: string;
  voltage: number;
  r1: number;
  r2: number;
  r3: number;
}

export function toLayout(value: string): Layout {
  return value === 'seri' || value === 'paralel' || value === 'campuran' ? value : 'campuran';
}

/** Pure physics for this scene: the whole network (equivalent resistance, total current and power, V, I, P of each resistor). */
export function computeNetwork({ layout, voltage, r1, r2, r3 }: NetworkValues): Network {
  return network(toLayout(layout), r1, r2, r3, voltage);
}

const BX = 48; // battery wire
const TOP = 70;
const BOTTOM = 230;
const BAT_Y = 150;

interface Segment {
  points: Pt[];
  closed: boolean;
  /** Signed current along the segment, A. */
  current: (n: Network) => number;
}

interface LabelSpot {
  x: number;
  y: number;
  anchor: 'start' | 'middle';
}

interface Build {
  segments: Segment[];
  resistors: Pt[][];
  nodes: Pt[];
  labels: LabelSpot[];
}

const total = (n: Network): number => n.total.current;
const branch = (k: 0 | 1 | 2) => (n: Network): number => n.resistors[k].current;

function leftColumnUp(): Pt[] {
  return [[BX, BAT_Y - 8], [BX, TOP]];
}

function leftColumnDown(): Pt[] {
  return [[BX, BOTTOM], [BX, BAT_Y + 8], [BX, BAT_Y - 8]];
}

function buildLayout(layout: Layout): Build {
  if (layout === 'seri') {
    const z = [zigzag([90, TOP], [150, TOP]), zigzag([190, TOP], [250, TOP]), zigzag([290, TOP], [350, TOP])];
    const loop = chain(leftColumnUp(), z[0], z[1], z[2], [[370, TOP], [370, BOTTOM]], leftColumnDown().slice(0, 2));
    return {
      segments: [{ points: loop, closed: true, current: total }],
      resistors: z,
      nodes: [],
      labels: [120, 220, 320].map((x) => ({ x, y: 90, anchor: 'middle' as const })),
    };
  }
  const sideLabels = (xs: number[]): LabelSpot[] => xs.map((x) => ({ x: x + 13, y: 135, anchor: 'start' as const }));
  if (layout === 'paralel') {
    const xs = [126, 216, 306];
    const z = xs.map((x) => zigzag([x, 120], [x, 180]));
    const segments: Segment[] = [
      { points: chain(leftColumnUp(), [[xs[0], TOP]]), closed: false, current: total },
      { points: [[xs[0], TOP], [xs[1], TOP]], closed: false, current: (n) => n.resistors[1].current + n.resistors[2].current },
      { points: [[xs[1], TOP], [xs[2], TOP]], closed: false, current: branch(2) },
      ...xs.map((x, k): Segment => ({ points: chain([[x, TOP]], z[k], [[x, BOTTOM]]), closed: false, current: branch(k as 0 | 1 | 2) })),
      { points: [[xs[2], BOTTOM], [xs[1], BOTTOM]], closed: false, current: branch(2) },
      { points: [[xs[1], BOTTOM], [xs[0], BOTTOM]], closed: false, current: (n) => n.resistors[1].current + n.resistors[2].current },
      { points: chain([[xs[0], BOTTOM]], leftColumnDown()), closed: false, current: total },
    ];
    return {
      segments,
      resistors: z,
      nodes: [[xs[0], TOP], [xs[1], TOP], [xs[0], BOTTOM], [xs[1], BOTTOM]],
      labels: sideLabels(xs),
    };
  }
  // campuran: R1 on the top rail, then R2 and R3 side by side
  const z1 = zigzag([105, TOP], [165, TOP]);
  const z2 = zigzag([225, 120], [225, 180]);
  const z3 = zigzag([315, 120], [315, 180]);
  return {
    segments: [
      { points: chain(leftColumnUp(), z1, [[225, TOP]]), closed: false, current: total },
      { points: [[225, TOP], [315, TOP]], closed: false, current: branch(2) },
      { points: chain([[225, TOP]], z2, [[225, BOTTOM]]), closed: false, current: branch(1) },
      { points: chain([[315, TOP]], z3, [[315, BOTTOM]]), closed: false, current: branch(2) },
      { points: [[315, BOTTOM], [225, BOTTOM]], closed: false, current: branch(2) },
      { points: chain([[225, BOTTOM]], leftColumnDown()), closed: false, current: total },
    ],
    resistors: [z1, z2, z3],
    nodes: [[225, TOP], [225, BOTTOM]],
    labels: [{ x: 135, y: 92, anchor: 'middle' }, ...sideLabels([225, 315])],
  };
}

const LAYOUT_TITLE: Record<Layout, string> = {
  seri: 'Seri: satu jalur, arus sama di semua resistor',
  paralel: 'Paralel: tiga jalur, tegangan sama di semua resistor',
  campuran: 'Campuran: R₁ seri dengan R₂ dan R₃ yang paralel',
};

const LAYOUT_NAME: Record<Layout, string> = { seri: 'Seri', paralel: 'Paralel', campuran: 'Campuran (R₁ seri dengan R₂ ∥ R₃)' };

interface ResistorLabel {
  name: SVGTextElement;
  voltage: SVGTextElement;
  current: SVGTextElement;
}

export function createScene(host: HTMLElement): Scene<NetworkValues> {
  const { root, svg } = mountSvg(host, 'Tiga resistor pada satu baterai dengan susunan seri, paralel, atau campuran dan titik-titik arus yang bergerak');
  const wires = svgEl('g');
  const resistorLayer = svgEl('g');
  const batteryLayer = svgEl('g');
  const dots = svgEl('g');
  const labelLayer = svgEl('g');
  const fixed = svgEl('g');
  svg.append(wires, resistorLayer, batteryLayer, dots, labelLayer, fixed);

  const battery = createBattery(batteryLayer, BX, BAT_Y, -1);
  battery.setPolarity('up');
  const title = addText(fixed, 'ck-muted', 10, 18, '');
  const batteryText = addText(fixed, 'ck-strong', 60, 176, '');
  const totalsText = addText(fixed, 'ck-strong', 200, 258, '', 'middle');
  addText(fixed, 'ck-muted', 200, 284, 'Titik = arah arus (dari kutub +); makin cepat bila arus makin besar', 'middle');

  let layout: Layout | null = null;
  let build: Build;
  let flows: Flow[] = [];
  let labels: ResistorLabel[] = [];
  let values!: NetworkValues;
  let calc!: Network;
  let started = false;
  let cached!: Readout;

  function rebuild(next: Layout): void {
    layout = next;
    build = buildLayout(next);
    wires.replaceChildren();
    resistorLayer.replaceChildren();
    dots.replaceChildren();
    labelLayer.replaceChildren();
    flows = [];
    for (const segment of build.segments) {
      drawWire(wires, segment.closed ? [...segment.points, segment.points[0]] : segment.points);
      const flow = createFlow(dots);
      flow.setPath(segment.points, segment.closed);
      flows.push(flow);
    }
    for (const points of build.resistors) drawResistor(resistorLayer, points);
    for (const [x, y] of build.nodes) drawNode(wires, x, y);
    labels = build.labels.map((spot) => ({
      name: addText(labelLayer, 'ck-strong', spot.x, spot.y, '', spot.anchor),
      voltage: addText(labelLayer, 'ck-volt', spot.x, spot.y + 13, '', spot.anchor),
      current: addText(labelLayer, 'ck-amp', spot.x, spot.y + 26, '', spot.anchor),
    }));
    title.textContent = LAYOUT_TITLE[next];
  }

  function readout(): Readout {
    const l = toLayout(values.layout);
    const { voltage, r1, r2, r3 } = values;
    const rs = [r1, r2, r3];
    const [a, b, c] = calc.resistors;
    const sumPower = a.power + b.power + c.power;
    const same = Math.abs(sumPower - calc.total.power) <= 1e-9 * Math.max(1, calc.total.power);
    const rt = calc.total.resistance;
    let formula: string;
    let note: string;
    const smallest = Math.min(r1, r2, r3);
    if (l === 'seri') {
      formula =
        `R = R₁ + R₂ + R₃ = ${num(r1)} + ${num(r2)} + ${num(r3)} = <b>${num(rt)}</b> Ω<br>` +
        `I = V / R = ${num(voltage)} / ${num(rt)} = <b>${num(calc.total.current)}</b> A (sama di setiap resistor)<br>` +
        `V₁ + V₂ + V₃ = ${num(a.voltage)} + ${num(b.voltage)} + ${num(c.voltage)} = ${num(a.voltage + b.voltage + c.voltage)} V`;
      note =
        'Susunan seri: hanya ada satu jalur, jadi arus sama besar di setiap resistor (titik bergerak sama cepat) dan tegangan baterai terbagi di antara resistor: V₁ + V₂ + V₃ = V. Resistor dengan hambatan terbesar mendapat tegangan dan daya terbesar.';
    } else if (l === 'paralel') {
      const inv = 1 / r1 + 1 / r2 + 1 / r3;
      formula =
        `1 / R = 1 / R₁ + 1 / R₂ + 1 / R₃ = ${num(1 / r1)} + ${num(1 / r2)} + ${num(1 / r3)} = ${num(inv)} Ω⁻¹, jadi R = <b>${num(rt)}</b> Ω<br>` +
        `I = V / R = ${num(voltage)} / ${num(rt)} = <b>${num(calc.total.current)}</b> A<br>` +
        `I₁ + I₂ + I₃ = ${num(a.current)} + ${num(b.current)} + ${num(c.current)} = ${num(a.current + b.current + c.current)} A`;
      note = `Susunan paralel: setiap resistor tersambung langsung ke kedua kutub baterai, jadi tegangannya sama dengan tegangan baterai, dan arus total terbagi: I = I₁ + I₂ + I₃. Hambatan total (${num(rt)} Ω) lebih kecil dari hambatan terkecil (${num(smallest)} Ω), karena arus mendapat lebih banyak jalur. Resistor dengan hambatan terkecil dialiri arus dan menerima daya terbesar.`;
    } else {
      const pair = (r2 * r3) / (r2 + r3);
      formula =
        `R₂ ∥ R₃ = (${num(r2)} × ${num(r3)}) / (${num(r2)} + ${num(r3)}) = ${num(pair)} Ω,&nbsp; R = R₁ + R₂₃ = ${num(r1)} + ${num(pair)} = <b>${num(rt)}</b> Ω<br>` +
        `I = V / R = ${num(voltage)} / ${num(rt)} = <b>${num(calc.total.current)}</b> A, mengalir lewat R₁<br>` +
        `V₁ + V₂₃ = ${num(a.voltage)} + ${num(b.voltage)} = ${num(a.voltage + b.voltage)} V,&nbsp; I₂ + I₃ = ${num(b.current)} + ${num(c.current)} = ${num(b.current + c.current)} A`;
      note =
        'Susunan campuran: seluruh arus melewati R₁, lalu terbagi ke R₂ dan R₃ yang paralel. R₂ dan R₃ mendapat tegangan yang sama (V₂ = V₃), sedangkan R₁ dan pasangan paralel itu berbagi tegangan baterai: V₁ + V₂ = V. Sederhanakan dari bagian paralel dulu, lalu jumlahkan dengan R₁.';
    }
    note += ' Daya total sama dengan jumlah daya semua resistor: energi yang diberikan baterai berubah menjadi panas di resistor.';
    if (!started) note = `Tekan Mulai untuk menggerakkan titik arus. ${note}`;
    const items: Readout['items'] = [
      { label: 'Susunan', value: LAYOUT_NAME[l] },
      { label: 'Tegangan baterai (V)', value: num(voltage), unit: 'V' },
      { label: 'Hambatan total (R)', value: num(rt), unit: 'Ω' },
      { label: 'Arus total (I = V / R)', value: num(calc.total.current), unit: 'A' },
      { label: 'Daya total (P = V · I)', value: num(calc.total.power), unit: 'W' },
    ];
    if (l === 'campuran') items.push({ label: 'R₂ ∥ R₃', value: num((r2 * r3) / (r2 + r3)), unit: 'Ω' });
    calc.resistors.forEach((s, k) => {
      const sub = '₁₂₃'[k];
      items.push(
        { label: `V${sub} (pada R${sub} = ${num(rs[k])} Ω)`, value: num(s.voltage), unit: 'V' },
        { label: `I${sub} (lewat R${sub})`, value: num(s.current), unit: 'A' },
        { label: `P${sub} (di R${sub})`, value: num(s.power), unit: 'W' },
      );
    });
    items.push(
      { label: 'P₁ + P₂ + P₃', value: num(sumPower), unit: 'W' },
      { label: 'Sama dengan daya total?', value: same ? 'ya, sama' : 'tidak' },
    );
    return { formulaHtml: formula, items, note };
  }

  function draw(): void {
    flows.forEach((flow, i) => flow.setCurrent(build.segments[i].current(calc)));
    calc.resistors.forEach((s, k) => {
      const sub = '₁₂₃'[k];
      labels[k].name.textContent = `R${sub} = ${num(values[(['r1', 'r2', 'r3'] as const)[k]])} Ω`;
      labels[k].voltage.textContent = `V = ${num(s.voltage)} V`;
      labels[k].current.textContent = `I = ${num(s.current)} A`;
    });
    batteryText.textContent = `V = ${num(values.voltage)} V`;
    totalsText.textContent = `R total = ${num(calc.total.resistance)} Ω  ·  I = ${num(calc.total.current)} A  ·  P = ${num(calc.total.power)} W`;
  }

  return {
    update(next: NetworkValues) {
      values = next;
      const wanted = toLayout(values.layout);
      if (wanted !== layout) rebuild(wanted);
      calc = computeNetwork(values);
      draw();
      cached = readout();
      return cached;
    },
    tick(dt: number) {
      for (const flow of flows) flow.advance(dt);
      if (!started) {
        started = true;
        cached = readout();
      }
      return cached;
    },
    reset() {
      started = false;
      for (const flow of flows) flow.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
