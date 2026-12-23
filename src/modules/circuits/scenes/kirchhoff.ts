// Lanjut level: two batteries (E1 with R1, E2 with R2) feed a middle resistor R3 between the same two rails. The learner
// sets E1, E2 (may be negative, which reverses the battery), R1, R2 and R3. The currents come from core/physics/circuits.ts
// (Kirchhoff's laws solved in closed form). Reference directions: I1 and I2 point up through their branches, I3 points down
// through R3. A negative current flows against its reference arrow: the filled arrow and the dots then reverse.
import { twoLoop, type TwoLoop } from '../../../core/physics/circuits';
import type { Readout, Scene } from '../../../core/types';
import { formatNumber } from '../../../core/format';
import type { Flow, Polarity, Pt } from './view';
import { ZERO_CURRENT, addText, chain, createCircuit, createFlow, mountSvg, num, signed } from './view';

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

function polarityOf(e: number): Polarity {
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
  // Routes of the dots; the positive direction is up in branches 1 and 2, down in branch 3, and along the arrows on the rails.
  const resistors: [Pt, Pt][] = [[[X1, 126], [X1, 78]], [[X2, 126], [X2, 78]], [[X3, 120], [X3, 180]]];
  const paths: Pt[][] = [
    chain([[X1, BOTTOM]], resistors[0], [[X1, TOP], [X3, TOP]]),
    chain([[X2, BOTTOM]], resistors[1], [[X2, TOP], [X3, TOP]]),
    chain([[X3, TOP]], resistors[2], [[X3, BOTTOM]]),
    [[X3, BOTTOM], [X1, BOTTOM]],
    [[X3, BOTTOM], [X2, BOTTOM]],
  ];
  const flows: Flow[] = paths.map((path) => {
    const flow = createFlow();
    flow.setPath(path, false);
    return flow;
  });
  // Which current drives each route: i1, i2, i3, i1 (bottom left rail), i2 (bottom right rail).
  const pick = (c: TwoLoop): number[] => [c.i1, c.i2, c.i3, c.i1, c.i2];

  const picture = createCircuit(svg, { top: 42, bottom: 250 }, (circuit) => {
    for (const path of paths) circuit.wire(path);
    circuit.node(X3, TOP);
    circuit.node(X3, BOTTOM);
    for (const [from, to] of resistors) circuit.resistor(from, to);
    circuit.battery(X1, BAT_Y, polarityOf(values.e1), -1);
    circuit.battery(X2, BAT_Y, polarityOf(values.e2), 1);
    for (const flow of flows) circuit.dots(flow.dots());
    circuit.arrow(X1, 148, 0, -1, calc.i1);
    circuit.arrow(X2, 148, 0, -1, calc.i2);
    circuit.arrow(X3, 91, 0, 1, calc.i3);
    circuit.reference(X1 - 18, 148, 0, -1);
    circuit.reference(X2 + 18, 148, 0, -1);
    circuit.reference(X3 - 16, 91, 0, 1);
    circuit.text('ck-strong', X3 + 10, 58, 'A');
    circuit.text('ck-strong', X3 + 10, 224, 'B');
    circuit.text('ck-strong', X1 + 13, 106, `R₁ = ${num(values.r1)} Ω`);
    circuit.text('ck-strong', X2 - 13, 106, `R₂ = ${num(values.r2)} Ω`, 'end');
    circuit.text('ck-strong', X3 + 14, 153, `R₃ = ${num(values.r3)} Ω`);
    circuit.text('ck-volt', X1 + 18, 194, `E₁ = ${num(values.e1)} V`);
    circuit.text('ck-volt', X2 - 18, 194, `E₂ = ${num(values.e2)} V`, 'end');
  });
  addText(svg, 'ck-muted', 10, 16, 'Dua baterai memberi makan resistor tengah R₃');
  const junctionText = addText(svg, 'ck-volt', 200, 32, '', 'middle');
  const currentTexts = [X1, X2, X3].map((x) => ({ value: addText(svg, 'ck-amp', x, 265, '', 'middle'), remark: addText(svg, 'ck-muted', x, 278, '', 'middle') }));
  addText(svg, 'ck-muted', 200, 294, 'Panah penuh = arah arus sebenarnya, panah kosong = arah acuan', 'middle');

  let values!: KirchhoffValues;
  let calc!: TwoLoop;
  let started = false;
  let cached: Readout | undefined;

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

  return {
    update(next: KirchhoffValues) {
      values = next;
      calc = computeKirchhoff(values);
      const currents = pick(calc);
      flows.forEach((flow, k) => flow.setCurrent(currents[k]));
      junctionText.textContent = `Tegangan titik A = ${num(calc.junction)} V (terhadap B)`;
      currentTexts.forEach(({ value, remark }, k) => {
        value.textContent = `${['I₁ ↑', 'I₂ ↑', 'I₃ ↓'][k]} = ${signed(currents[k])} A`;
        remark.textContent = Math.abs(currents[k]) < ZERO_CURRENT ? '(tidak ada arus)' : currents[k] < 0 ? '(berlawanan acuan)' : '';
      });
      picture.redraw();
      cached = readout();
      return cached;
    },
    tick(dt: number) {
      for (const flow of flows) flow.advance(dt);
      picture.redraw();
      if (!started) {
        started = true;
        cached = readout();
      }
      return cached ?? readout();
    },
    reset() {
      started = false;
      for (const flow of flows) flow.reset();
      picture.resetView();
      if (cached) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
