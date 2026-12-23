// Dasar level: one logic gate. The chosen gate (AND, OR, NOT, NAND, NOR, XOR, XNOR) is a solid in the shape of its standard symbol
// (a bubble on the inverting gates) on a board, the input and output wires colored by logic level, and beside it the truth table from
// core/physics/digital-logic.ts with the current row highlighted. NOT uses only input A; its table has two rows. Static scene.
import { GATE_IDS, GATE_INPUTS, type Bit, type GateId, gateOutput, truthTable } from '../../../core/physics/digital-logic';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard } from './board';
import { COLORS, drawWire, levelColor, levelTextColor, mountSvg, px, rich, type Pt } from './view';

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
const DEPTH = 18; // px, thickness of the gate
const BODY_COLOR = '#64748b';

function toGate(value: string): GateId {
  return GATE_IDS.find((g) => g === value) ?? 'and';
}

function toBit(value: string | number): Bit {
  return Number(value) === 1 ? 1 : 0;
}

/** Points of a quadratic curve from p0 to p2 with control point p1, both ends included. */
function bend(p0: Pt, p1: Pt, p2: Pt, parts = 8): Pt[] {
  return Array.from({ length: parts + 1 }, (_, i): Pt => {
    const u = i / parts;
    const mix = (k: 0 | 1) => (1 - u) ** 2 * p0[k] + 2 * u * (1 - u) * p1[k] + u * u * p2[k];
    return [mix(0), mix(1)];
  });
}

/** Outline of the gate body, the x of its output tip (before any bubble) and where the input wires end. */
function gateBody(gate: GateId): { outline: Pt[]; tip: number; inputEnd: number } {
  if (gate === 'not') return { outline: [[BODY_X, 64], [164, MID], [BODY_X, 136]], tip: 164, inputEnd: BODY_X };
  if (gate === 'and' || gate === 'nand') {
    const nose = Array.from({ length: 13 }, (_, i): Pt => [140 + 40 * Math.sin((Math.PI * i) / 12), MID - 40 * Math.cos((Math.PI * i) / 12)]);
    return { outline: [[BODY_X, TOP], ...nose, [BODY_X, BOTTOM]], tip: 180, inputEnd: BODY_X };
  }
  // OR family: concave back, pointed front; the back curve at the input heights lies 8.7 px right of its ends
  const outline = [
    ...bend([BODY_X, TOP], [156, TOP], [186, MID]),
    ...bend([186, MID], [156, BOTTOM], [BODY_X, BOTTOM]).slice(1),
    ...bend([BODY_X, BOTTOM], [BODY_X + 25, MID], [BODY_X, TOP]).slice(1, -1),
  ];
  return { outline, tip: 186, inputEnd: BODY_X + 8.7 - (gate === 'xor' || gate === 'xnor' ? 10 : 0) };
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
  let shown: { gate: GateId; a: Bit; b: Bit; out: Bit };
  const picture = createPicture3d(svg, { cx: 140, cy: MID, scale: 1, yaw: 0.2, pitch: 0.28 }, (view) => drawCircuit(view), '', { yaw: 0.3, pitch: [0.05, 0.5] });

  function drawCircuit(view: View3d): void {
    const { gate, a, b, out } = shown;
    const board = createBoard(view, [140, MID]);
    board.slab(6, 48, 274, 152);
    const { outline, tip, inputEnd } = gateBody(gate);
    const outStart = INVERTED[gate] ? tip + 10 : tip;
    board.wire([[outStart - 4, MID], [OUT_END, MID]], levelColor(out));
    const inputs: [string, number, Bit][] = GATE_INPUTS[gate] === 1 ? [['A', MID, a]] : [['A', Y_A, a], ['B', Y_B, b]];
    for (const [name, y, bit] of inputs) {
      board.wire([[42, y], [inputEnd + 4, y]], levelColor(bit));
      board.bit(34, y, bit);
      board.label(16, y + 4, 'dl-strong', name);
    }
    board.solid(outline, DEPTH, BODY_COLOR);
    if (gate === 'xor' || gate === 'xnor') {
      // the second back curve, as a thin bent plate
      const back = bend([BODY_X - 10, TOP], [BODY_X + 15, MID], [BODY_X - 10, BOTTOM]);
      for (let i = 1; i < back.length; i += 1) {
        const [p, q] = [back[i - 1], back[i]];
        view.face([board.at(...p, 0), board.at(...q, 0), board.at(...q, 17), board.at(...p, 17)], '#475569', { bias: 5 });
      }
      view.line(back.map(([x, y]) => board.at(x, y, 17)), '#cbd5e1', 2.4, { bias: 20 });
    }
    if (INVERTED[gate]) board.ball(tip + 5, MID, 5.5, '#cbd5e1');
    board.bit(OUT_END + 8, MID, out);
    board.label(OUT_END + 26, MID + 4, 'dl-strong', 'Q');
  }

  return {
    update(values: GatesValues) {
      const gate = toGate(values.gate);
      const a = toBit(values.a);
      const b = toBit(values.b);
      const single = GATE_INPUTS[gate] === 1;
      const out = gateOutput(gate, a, single ? 0 : b);
      layer.replaceChildren();

      shown = { gate, a, b, out };
      picture.redraw();
      rich(layer, 'dl-big', 140, 30, `Gerbang ${NAME[gate]}`, 'middle');
      rich(layer, 'dl-text', 140, 178, expressionFor(gate), 'middle');
      if (single) rich(layer, 'dl-muted', 140, 192, 'NOT hanya memakai A; B tidak dipakai.', 'middle');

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
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
