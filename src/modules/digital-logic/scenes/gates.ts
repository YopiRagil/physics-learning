// Dasar level: one logic gate. The chosen gate (AND, OR, NOT, NAND, NOR, XOR, XNOR) is drawn with its standard symbol (a bubble
// on the inverting gates), the input and output wires colored by logic level, and beside it the truth table from
// core/physics/digital-logic.ts with the current row highlighted. NOT uses only input A; its table has two rows. Static scene.
import { GATE_IDS, GATE_INPUTS, type Bit, type GateId, gateOutput, truthTable } from '../../../core/physics/digital-logic';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, drawBit, drawWire, levelTextColor, mountSvg, px, rich } from './view';

export interface GatesValues {
  gate: string;
  a: string;
  b: string;
}

const NAME: Record<GateId, string> = { and: 'AND', or: 'OR', not: 'NOT', nand: 'NAND', nor: 'NOR', xor: 'XOR', xnor: 'XNOR' };

const RULE: Record<GateId, string> = {
  and: 'Keluaran 1 hanya jika A dan B keduanya 1.',
  or: 'Keluaran 1 jika paling sedikit satu masukan bernilai 1.',
  not: 'Keluaran selalu kebalikan dari masukan A.',
  nand: 'Kebalikan AND: keluaran 0 hanya jika A dan B keduanya 1.',
  nor: 'Kebalikan OR: keluaran 1 hanya jika A dan B keduanya 0.',
  xor: 'Keluaran 1 jika A dan B berbeda.',
  xnor: 'Keluaran 1 jika A dan B sama.',
};

/** The non-inverted gate inside each inverting gate, and its operator sign. */
const BASE: Partial<Record<GateId, { gate: GateId; sign: string }>> = {
  and: { gate: 'and', sign: '·' },
  or: { gate: 'or', sign: '+' },
  xor: { gate: 'xor', sign: '⊕' },
  nand: { gate: 'and', sign: '·' },
  nor: { gate: 'or', sign: '+' },
  xnor: { gate: 'xor', sign: '⊕' },
};

const INVERTED: Record<GateId, boolean> = { and: false, or: false, not: true, nand: true, nor: true, xor: false, xnor: true };

const BODY_X = 96;
const TOP = 60;
const BOTTOM = 140;
const MID = 100;
const Y_A = 78;
const Y_B = 122;
const OUT_END = 232;
const TABLE_X = 286;

function toGate(value: string): GateId {
  return GATE_IDS.find((g) => g === value) ?? 'and';
}

function toBit(value: string | number): Bit {
  return Number(value) === 1 ? 1 : 0;
}

/** Draws the gate body; returns the x of the output tip (before any bubble) and where the input wires end. */
function drawGateBody(layer: SVGElement, gate: GateId): { tip: number; inputEnd: number } {
  if (gate === 'not') {
    layer.append(svgEl('path', { class: 'dl-gate', d: `M ${BODY_X} 64 L 164 ${MID} L ${BODY_X} 136 Z` }));
    return { tip: 164, inputEnd: BODY_X };
  }
  if (gate === 'and' || gate === 'nand') {
    layer.append(svgEl('path', { class: 'dl-gate', d: `M ${BODY_X} ${TOP} H 140 A 40 40 0 0 1 140 ${BOTTOM} H ${BODY_X} Z` }));
    return { tip: 180, inputEnd: BODY_X };
  }
  // OR family: concave back, pointed front
  layer.append(
    svgEl('path', {
      class: 'dl-gate',
      d: `M ${BODY_X} ${TOP} Q ${BODY_X + 25} ${MID} ${BODY_X} ${BOTTOM} Q 156 ${BOTTOM} 186 ${MID} Q 156 ${TOP} ${BODY_X} ${TOP} Z`,
    }),
  );
  // the back curve at the input heights lies 8.7 px right of its ends
  let inputEnd = BODY_X + 8.7;
  if (gate === 'xor' || gate === 'xnor') {
    layer.append(svgEl('path', { class: 'dl-part', d: `M ${BODY_X - 10} ${TOP} Q ${BODY_X + 15} ${MID} ${BODY_X - 10} ${BOTTOM}` }));
    inputEnd = BODY_X - 10 + 8.7;
  }
  return { tip: 186, inputEnd };
}

/** Text of the Boolean expression with the current values filled in, for the formula panel. */
function formulaFor(gate: GateId, a: Bit, b: Bit, out: Bit): string {
  if (gate === 'not') return `Q = NOT A = NOT ${a} = <b>${out}</b>`;
  const base = BASE[gate]!;
  const inner = gateOutput(base.gate, a, b);
  if (!INVERTED[gate]) return `Q = A ${base.sign} B = ${a} ${base.sign} ${b} = <b>${out}</b>`;
  return `Q = NOT (A ${base.sign} B) = NOT (${a} ${base.sign} ${b}) = NOT ${inner} = <b>${out}</b>`;
}

function expressionFor(gate: GateId): string {
  if (gate === 'not') return 'Q = NOT A';
  const base = BASE[gate]!;
  return INVERTED[gate] ? `Q = NOT (A ${base.sign} B)` : `Q = A ${base.sign} B`;
}

export function createScene(host: HTMLElement): Scene<GatesValues> {
  const { root, svg } = mountSvg(host, 'Gerbang logika dengan masukan A dan B, keluaran Q, dan tabel kebenarannya; baris yang sedang berlaku disorot');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: GatesValues) {
      const gate = toGate(values.gate);
      const a = toBit(values.a);
      const b = toBit(values.b);
      const single = GATE_INPUTS[gate] === 1;
      const out = gateOutput(gate, a, single ? 0 : b);
      layer.replaceChildren();

      // gate and wires
      rich(layer, 'dl-big', 140, 34, `Gerbang ${NAME[gate]}`, 'middle');
      const { tip, inputEnd } = drawGateBody(layer, gate);
      let outStart = tip;
      if (INVERTED[gate]) {
        layer.append(svgEl('circle', { class: 'dl-gate', cx: tip + 5, cy: MID, r: 5 }));
        outStart = tip + 10;
      }
      if (single) {
        drawWire(layer, [[46, MID], [inputEnd, MID]], a);
        rich(layer, 'dl-strong', 14, MID + 4, 'A', 'middle');
        drawBit(layer, 34, MID, a);
      } else {
        drawWire(layer, [[46, Y_A], [inputEnd, Y_A]], a);
        drawWire(layer, [[46, Y_B], [inputEnd, Y_B]], b);
        rich(layer, 'dl-strong', 14, Y_A + 4, 'A', 'middle');
        rich(layer, 'dl-strong', 14, Y_B + 4, 'B', 'middle');
        drawBit(layer, 34, Y_A, a);
        drawBit(layer, 34, Y_B, b);
      }
      drawWire(layer, [[outStart, MID], [OUT_END, MID]], out);
      drawBit(layer, OUT_END + 12, MID, out);
      rich(layer, 'dl-strong', OUT_END + 30, MID + 4, 'Q', 'middle');
      rich(layer, 'dl-text', 140, 170, expressionFor(gate), 'middle');
      if (single) rich(layer, 'dl-muted', 140, 186, 'NOT hanya memakai A; B tidak dipakai.', 'middle');

      // truth table
      const rows = truthTable(gate);
      const cols = single ? [{ x: TABLE_X + 26, key: 'a' as const, head: 'A' }, { x: TABLE_X + 80, key: 'out' as const, head: 'Q' }] : [
        { x: TABLE_X + 18, key: 'a' as const, head: 'A' },
        { x: TABLE_X + 48, key: 'b' as const, head: 'B' },
        { x: TABLE_X + 86, key: 'out' as const, head: 'Q' },
      ];
      rich(layer, 'dl-text', TABLE_X + 53, 36, 'Tabel kebenaran', 'middle');
      const headY = 58;
      for (const c of cols) rich(layer, 'dl-strong', c.x, headY, c.head, 'middle');
      layer.append(svgEl('line', { class: 'dl-tick', x1: TABLE_X, x2: TABLE_X + 106, y1: headY + 6, y2: headY + 6, style: 'opacity:0.8' }));
      // the line between the inputs and the output column
      const sepX = single ? TABLE_X + 53 : TABLE_X + 67;
      layer.append(svgEl('line', { class: 'dl-tick', x1: sepX, x2: sepX, y1: headY - 12, y2: headY + 8 + rows.length * 22, style: 'opacity:0.8' }));
      rows.forEach((row, i) => {
        const y = headY + 24 + i * 22;
        const active = row.a === a && (single || row.b === b);
        if (active) {
          layer.append(svgEl('rect', { x: TABLE_X, y: px(y - 15), width: 106, height: 20, rx: 4, fill: COLORS.curve, 'fill-opacity': 0.22, stroke: COLORS.curve, 'stroke-width': 1.2 }));
        }
        for (const c of cols) {
          const bit = row[c.key];
          const isOut = c.key === 'out';
          rich(layer, isOut ? 'dl-strong' : 'dl-text', c.x, y, String(bit), 'middle', isOut ? levelTextColor(bit) : undefined);
        }
      });
      if (single) rich(layer, 'dl-muted', TABLE_X + 53, headY + 24 + 2 * 22 + 4, 'B tidak dipakai', 'middle');

      // rule and current row
      rich(layer, 'dl-text', 200, 216, RULE[gate], 'middle');
      const now = single ? `Sekarang: A = ${a} → Q = ${out}` : `Sekarang: A = ${a}, B = ${b} → Q = ${out}`;
      rich(layer, 'dl-strong', 200, 236, now, 'middle', levelTextColor(out));

      // legend
      const ly = 278;
      drawWire(layer, [[60, ly - 4], [84, ly - 4]], 1);
      rich(layer, 'dl-muted', 90, ly, 'tingkat 1 (tinggi)');
      drawWire(layer, [[210, ly - 4], [234, ly - 4]], 0);
      rich(layer, 'dl-muted', 240, ly, 'tingkat 0 (rendah)');

      readout = {
        formulaHtml: formulaFor(gate, a, b, out),
        items: [
          { label: 'Gerbang', value: NAME[gate] },
          { label: 'Masukan A', value: a },
          { label: 'Masukan B', value: single ? 'tidak dipakai' : b },
          { label: 'Keluaran Q', value: out },
        ],
        note:
          'Pada aljabar Boole, tanda · berarti AND, + berarti OR, dan ⊕ berarti XOR. Tanda + di sini bukan penjumlahan: pada OR, 1 + 1 = 1. ' +
          'Tingkat 1 dan 0 mewakili tegangan tinggi dan rendah pada kawat.',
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
