// Lanjut level: two batteries (E1 with R1, E2 with R2) feed a middle resistor R3 between the same two rails. The learner
// sets E1, E2 (may be negative, which reverses the battery), R1, R2 and R3. The currents come from core/physics/circuits.ts
// (Kirchhoff's laws solved in closed form). Reference directions: I1 and I2 point up through their branches, I3 points down
// through R3. A negative current flows against its reference arrow: the filled arrow and the dots then reverse.
import { twoLoop, type TwoLoop } from '../../../core/physics/circuits';
import type { Readout, Scene } from '../../../core/types';
import { svgEl } from '../../../core/svg';
import { formatNumber } from '../../../core/format';
import type { Flow, Pt } from './view';
import { BAT, ZERO_CURRENT, addText, chain, createBattery, createCurrentArrow, createFlow, drawNode, drawReferenceArrow, drawResistor, drawWire, mountSvg, num, signed, zigzag } from './view';

export interface KirchhoffValues {
  e1: number;
  e2: number;
  r1: number;
  r2: number;
  r3: number;
}

/** Pure physics for this scene: branch currents, junction voltage and source powers. */
export function computeKirchhoff({ e1, e2, r1, r2, r3 }: KirchhoffValues): TwoLoop {
  return twoLoop(e1, e2, r1, r2, r3);
}

const X1 = 56;
const X3 = 200;
const X2 = 344;
const TOP = 62;
const BOTTOM = 232;
const BAT_Y = 190;

function polarityOf(e: number): 'up' | 'down' | 'none' {
  return e > 0 ? 'up' : e < 0 ? 'down' : 'none';
}

/** A number with up to 2 decimals, in parentheses when negative, for the equations. */
function term(value: number, digits = 2): string {
  const text = formatNumber(value, digits).replace('-', '−');
  if (text === '0') return text;
  return value < 0 ? `(${text})` : text;
}

function term3(value: number): string {
  return formatNumber(value, 3).replace('-', '−');
}

function directionText(current: number, referenceName: string, oppositeName: string): string {
  if (Math.abs(current) < ZERO_CURRENT) return 'tidak ada arus';
  return current > 0 ? `${referenceName} (searah acuan)` : `${oppositeName} (berlawanan acuan)`;
}

function sourceStatus(power: number): string {
  if (Math.abs(power) < ZERO_CURRENT) return 'tidak memberi atau menerima daya';
  return power > 0 ? 'memberi daya' : 'sedang diisi';
}

export function createScene(host: HTMLElement): Scene<KirchhoffValues> {
  const { root, svg } = mountSvg(host, 'Dua baterai dengan resistor masing-masing dan satu resistor di tengah, dengan arus tiap cabang dan arah acuannya');
  const wires = svgEl('g');
  const parts = svgEl('g');
  const dots = svgEl('g');
  const marks = svgEl('g');
  svg.append(wires, parts, dots, marks);

  // Routes of the dots; the positive direction is up in branches 1 and 2, down in branch 3, and along the arrows on the rails.
  const z1 = zigzag([X1, 122], [X1, 82], 6, 4, 7);
  const z2 = zigzag([X2, 122], [X2, 82], 6, 4, 7);
  const z3 = zigzag([X3, 120], [X3, 180]);
  const paths: Pt[][] = [
    chain([[X1, BOTTOM], [X1, BAT_Y + BAT], [X1, BAT_Y - BAT], [X1, 122]], z1, [[X1, TOP], [X3, TOP]]),
    chain([[X2, BOTTOM], [X2, BAT_Y + BAT], [X2, BAT_Y - BAT], [X2, 122]], z2, [[X2, TOP], [X3, TOP]]),
    chain([[X3, TOP], [X3, 120]], z3, [[X3, BOTTOM]]),
    [[X3, BOTTOM], [X1, BOTTOM]],
    [[X3, BOTTOM], [X2, BOTTOM]],
  ];
  const flows: Flow[] = paths.map((path) => {
    drawWire(wires, path);
    const flow = createFlow(dots);
    flow.setPath(path, false);
    return flow;
  });
  // Which current drives each route: i1, i2, i3, i1 (bottom left rail), i2 (bottom right rail).
  const pick = (c: TwoLoop): number[] => [c.i1, c.i2, c.i3, c.i1, c.i2];
  for (const z of [z1, z2, z3]) drawResistor(parts, z);
  drawNode(wires, X3, TOP);
  drawNode(wires, X3, BOTTOM);
  const battery1 = createBattery(parts, X1, BAT_Y, -1);
  const battery2 = createBattery(parts, X2, BAT_Y, 1);

  const arrow1 = createCurrentArrow(marks);
  const arrow2 = createCurrentArrow(marks);
  const arrow3 = createCurrentArrow(marks);
  drawReferenceArrow(marks, X1 - 16, 152, 0, -1);
  drawReferenceArrow(marks, X2 + 16, 152, 0, -1);
  drawReferenceArrow(marks, X3 - 14, 91, 0, 1);

  addText(marks, 'ck-muted', 10, 18, 'Dua baterai memberi makan resistor tengah R₃');
  const junctionText = addText(marks, 'ck-volt', X3, 40, '', 'middle');
  addText(marks, 'ck-strong', X3 + 10, 57, 'A');
  addText(marks, 'ck-strong', X3 + 10, 249, 'B');
  const r1Text = addText(marks, 'ck-strong', X1 + 10, 104, '');
  const r2Text = addText(marks, 'ck-strong', X2 - 10, 104, '', 'end');
  const r3Text = addText(marks, 'ck-strong', X3 + 12, 153, '');
  const e1Text = addText(marks, 'ck-volt', X1 + 22, 194, '');
  const e2Text = addText(marks, 'ck-volt', X2 - 22, 194, '', 'end');
  const i1Text = addText(marks, 'ck-amp', X1, 262, '', 'middle');
  const i2Text = addText(marks, 'ck-amp', X2, 262, '', 'middle');
  const i3Text = addText(marks, 'ck-amp', X3, 262, '', 'middle');
  const i1Sub = addText(marks, 'ck-muted', X1, 275, '', 'middle');
  const i2Sub = addText(marks, 'ck-muted', X2, 275, '', 'middle');
  const i3Sub = addText(marks, 'ck-muted', X3, 275, '', 'middle');
  addText(marks, 'ck-muted', 200, 292, 'Panah penuh = arah arus sebenarnya, panah kosong = arah acuan', 'middle');

  let values!: KirchhoffValues;
  let calc!: TwoLoop;
  let started = false;
  let cached!: Readout;

  function readout(): Readout {
    const { e1, e2, r1, r2, r3 } = values;
    const { i1, i2, i3, junction, powerSource1, powerSource2, powerResistors } = calc;
    const residual1 = e1 - i1 * r1 - i3 * r3;
    const residual2 = e2 - i2 * r2 - i3 * r3;
    const sumSources = powerSource1 + powerSource2;
    const same = Math.abs(sumSources - powerResistors) <= 1e-9 * Math.max(1, Math.abs(powerResistors));
    const formula =
      `Titik cabang A: I₁ + I₂ = I₃ → ${term(i1, 3)} + ${term(i2, 3)} = ${term(i3, 3)} A<br>` +
      `Simpal kiri: E₁ − I₁R₁ − I₃R₃ = ${term(e1)} − ${term(i1 * r1)} − ${term(i3 * r3)} = <b>${term(residual1)}</b> V<br>` +
      `Simpal kanan: E₂ − I₂R₂ − I₃R₃ = ${term(e2)} − ${term(i2 * r2)} − ${term(i3 * r3)} = <b>${term(residual2)}</b> V<br>` +
      `V<sub>A</sub> = (E₁/R₁ + E₂/R₂) / (1/R₁ + 1/R₂ + 1/R₃) = (${term(e1 / r1)} + ${term(e2 / r2)}) / (${term3(1 / r1)} + ${term3(1 / r2)} + ${term3(1 / r3)}) = <b>${term(junction)}</b> V`;

    const negatives: string[] = [];
    if (i1 < -ZERO_CURRENT) negatives.push('I₁');
    if (i2 < -ZERO_CURRENT) negatives.push('I₂');
    if (i3 < -ZERO_CURRENT) negatives.push('I₃');
    let note = '';
    if (!started) note += 'Tekan Mulai untuk menggerakkan titik arus. ';
    if (e1 === 0 && e2 === 0) {
      note += 'Kedua baterai bernilai 0 V, jadi tidak ada sumber energi dan tidak ada arus di cabang mana pun. ';
    } else {
      if (negatives.length > 0) {
        note += `${negatives.join(' dan ')} bertanda negatif: arus sebenarnya mengalir berlawanan dengan panah acuan (panah penuh dan titik sudah dibalik). Itu bukan kesalahan hitung, hanya arah acuan yang kita pilih berbeda dengan arah sebenarnya. `;
      }
      const charged: string[] = [];
      if (powerSource1 < -ZERO_CURRENT) charged.push('baterai 1');
      if (powerSource2 < -ZERO_CURRENT) charged.push('baterai 2');
      if (charged.length > 0) note += `Daya ${charged.join(' dan ')} negatif: arus masuk lewat kutub + dan baterainya sedang diisi, bukan memberi energi. `;
    }
    note += 'Hukum titik cabang dan kedua hukum simpal selalu terpenuhi, dan daya yang diberikan baterai sama dengan daya panas di resistor. Baterai dianggap ideal; R₁ dan R₂ boleh dipandang sebagai hambatan dalam baterai atau resistor tambahan.';

    return {
      formulaHtml: formula,
      items: [
        { label: 'I₁ (cabang 1, acuan ke atas)', value: signed(i1), unit: 'A' },
        { label: 'I₂ (cabang 2, acuan ke atas)', value: signed(i2), unit: 'A' },
        { label: 'I₃ (lewat R₃, acuan ke bawah)', value: signed(i3), unit: 'A' },
        { label: 'Arah I₁ sebenarnya', value: directionText(i1, 'ke atas', 'ke bawah') },
        { label: 'Arah I₂ sebenarnya', value: directionText(i2, 'ke atas', 'ke bawah') },
        { label: 'Arah I₃ sebenarnya', value: directionText(i3, 'ke bawah', 'ke atas') },
        { label: 'Tegangan titik A terhadap B (V_A)', value: num(junction), unit: 'V' },
        { label: 'Daya baterai 1 (E₁ · I₁)', value: signed(powerSource1), unit: 'W' },
        { label: 'Status baterai 1', value: sourceStatus(powerSource1) },
        { label: 'Daya baterai 2 (E₂ · I₂)', value: signed(powerSource2), unit: 'W' },
        { label: 'Status baterai 2', value: sourceStatus(powerSource2) },
        { label: 'Jumlah daya baterai (P₁ + P₂)', value: num(sumSources), unit: 'W' },
        { label: 'Daya panas di resistor (I₁²R₁ + I₂²R₂ + I₃²R₃)', value: num(powerResistors), unit: 'W' },
        { label: 'Keduanya sama?', value: same ? 'ya, sama' : 'tidak' },
      ],
      note: note.trim(),
    };
  }

  function draw(): void {
    const currents = pick(calc);
    flows.forEach((flow, k) => flow.setCurrent(currents[k]));
    arrow1.set(X1, 152, 0, -1, calc.i1);
    arrow2.set(X2, 152, 0, -1, calc.i2);
    arrow3.set(X3, 91, 0, 1, calc.i3);
    battery1.setPolarity(polarityOf(values.e1));
    battery2.setPolarity(polarityOf(values.e2));
    r1Text.textContent = `R₁ = ${num(values.r1)} Ω`;
    r2Text.textContent = `R₂ = ${num(values.r2)} Ω`;
    r3Text.textContent = `R₃ = ${num(values.r3)} Ω`;
    e1Text.textContent = `E₁ = ${num(values.e1)} V`;
    e2Text.textContent = `E₂ = ${num(values.e2)} V`;
    junctionText.textContent = `Tegangan titik A = ${num(calc.junction)} V (terhadap B)`;
    const label = (text: SVGTextElement, sub: SVGTextElement, name: string, arrow: string, current: number): void => {
      text.textContent = `${name} ${arrow} = ${signed(current)} A`;
      sub.textContent = Math.abs(current) < ZERO_CURRENT ? '(tidak ada arus)' : current < 0 ? '(berlawanan acuan)' : '';
    };
    label(i1Text, i1Sub, 'I₁', '↑', calc.i1);
    label(i2Text, i2Sub, 'I₂', '↑', calc.i2);
    label(i3Text, i3Sub, 'I₃', '↓', calc.i3);
  }

  return {
    update(next: KirchhoffValues) {
      values = next;
      calc = computeKirchhoff(values);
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
