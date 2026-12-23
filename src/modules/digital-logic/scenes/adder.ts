// Menengah level: a 4-bit ripple-carry adder. A and B are shown as 4-bit rows (most significant bit on the left), four full-adder
// blocks on a board are chained right to left with the carry wires between them (carry-in enters on the right, carry-out leaves on the
// left), and the sum bits sit under the boxes. All bits come from rippleAdd() in core/physics/digital-logic.ts. When the
// carry-out is 1 the sum no longer fits in 4 bits and an overflow notice shows the 4-bit result = sum - 16. Static scene.
import { type Bit, rippleAdd } from '../../../core/physics/digital-logic';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard } from './board';
import { COLORS, bitString, drawWire, levelColor, mountSvg, rich, type Pt } from './view';

export interface AdderValues {
  a: number;
  b: number;
  cin: string;
}

const WIDTH = 4;
/** Column centers, index = bit position (bit 0 on the right). */
const COL_X = [320, 250, 180, 110];
const BOX_HALF = 25;
const BOX_TOP = 92;
const BOX_BOTTOM = 136;
const CARRY_Y = 114;
const ROW_A = 42;
const ROW_B = 66;
const SUM_Y = 160;
const MIDDLE: Pt = [200, 90]; // the board turns about this point
const SUPERSCRIPT = ['⁰', '¹', '²', '³'];

function clampInt(value: number, max: number): number {
  return Math.min(max, Math.max(0, Math.round(Number(value) || 0)));
}

export function createScene(host: HTMLElement): Scene<AdderValues> {
  const { root, svg } = mountSvg(
    host,
    'Penjumlah biner 4 bit: bit A dan B masuk ke empat penjumlah penuh yang dirangkai dari kanan ke kiri lewat kawat carry, dengan bit hasil di bawahnya dan carry-out di kiri',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: { a: number; b: number; cin: Bit; r: ReturnType<typeof rippleAdd> };
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.1, pitch: 0.24 }, (view) => drawCircuit(view), '', { yaw: 0.12, pitch: [0.05, 0.4] });

  function drawCircuit(view: View3d): void {
    const { a, b, cin, r } = shown;
    const board = createBoard(view, MIDDLE);
    board.slab(3, 6, 397, 174);

    // row labels and weights
    board.label(10, ROW_A + 4, 'dl-strong', `A = ${a}`, 'start');
    board.label(10, ROW_B + 4, 'dl-strong', `B = ${b}`, 'start');
    board.label(10, SUM_Y + 4, 'dl-text', 'Hasil', 'start');

    for (const stage of r.stages) {
      const cx = COL_X[stage.position];
      board.label(cx, 22, 'dl-small', `2${SUPERSCRIPT[stage.position]} = ${2 ** stage.position}`);
      // input bits, A slightly left and B slightly right so each wire runs straight down into the block
      board.wire([[cx - 11, ROW_A], [cx - 11, BOX_TOP + 4]], levelColor(stage.a));
      board.wire([[cx + 11, ROW_B], [cx + 11, BOX_TOP + 4]], levelColor(stage.b));
      board.bit(cx - 11, ROW_A, stage.a);
      board.bit(cx + 11, ROW_B, stage.b);
      // sum output
      board.wire([[cx, BOX_BOTTOM - 4], [cx, SUM_Y]], levelColor(stage.sum));
      board.bit(cx, SUM_Y, stage.sum);
      // carry out of this stage: to the next block on the left, or out of the adder
      const left = cx - BOX_HALF;
      if (stage.position < WIDTH - 1) {
        const next = COL_X[stage.position + 1] + BOX_HALF;
        board.wire([[left + 4, CARRY_Y], [next - 4, CARRY_Y]], levelColor(stage.carryOut));
        board.bit((left + next) / 2, CARRY_Y - 15, stage.carryOut, 13);
      }
    }

    // carry-in on the right
    board.wire([[COL_X[0] + BOX_HALF - 4, CARRY_Y], [374, CARRY_Y]], levelColor(cin));
    board.bit(374, CARRY_Y, cin);
    board.label(374, CARRY_Y - 16, 'dl-text', 'C_{in}');
    // carry-out on the left (weight 16)
    board.wire([[COL_X[WIDTH - 1] - BOX_HALF + 4, CARRY_Y], [46, CARRY_Y]], levelColor(r.carryOut));
    if (r.overflow) board.block(46, CARRY_Y, [22, 22, 8], COLORS.warn, 10);
    board.bit(46, CARRY_Y, r.carryOut);
    board.label(46, CARRY_Y - 16, 'dl-text', 'C_{out}', 'middle', r.overflow ? COLORS.warn : undefined);
    board.label(46, CARRY_Y + 24, 'dl-small', '(16)');

    for (const stage of r.stages) {
      const cx = COL_X[stage.position];
      board.block(cx, (BOX_TOP + BOX_BOTTOM) / 2, [2 * BOX_HALF, BOX_BOTTOM - BOX_TOP, 22], '#475569');
      view.label(board.at(cx, CARRY_Y, 19), 'dl-strong dl-halo', 'PP', { dy: 2 });
      view.label(board.at(cx, CARRY_Y, 19), 'dl-text dl-halo', `bit ${stage.position}`, { dy: 16 });
    }
  }

  return {
    update(values: AdderValues) {
      const a = clampInt(values.a, 15);
      const b = clampInt(values.b, 15);
      const cin: Bit = Number(values.cin) === 1 ? 1 : 0;
      const r = rippleAdd(a, b, WIDTH, cin);
      layer.replaceChildren();

      shown = { a, b, cin, r };
      picture.redraw();

      // decimal values and overflow
      const sumBits = bitString(r.sumBits);
      rich(layer, 'dl-strong', 200, 194, `A + B + C_{in} = ${a} + ${b} + ${cin} = ${r.total}`, 'middle');
      rich(layer, 'dl-text', 200, 212, `Hasil 4 bit: ${sumBits} (biner) = ${r.value}, C_{out} = ${r.carryOut}`, 'middle');
      if (r.overflow) {
        rich(layer, 'dl-warn', 200, 229, `Luap: jumlah ${r.total} > 15, hasil 4 bit = jumlah − 16 = ${r.value}`, 'middle');
      } else {
        rich(layer, 'dl-text', 200, 229, `Tanpa luap: ${r.total} ≤ 15 muat dalam 4 bit.`, 'middle', COLORS.high);
      }
      rich(layer, 'dl-muted', 200, 250, 'Carry merambat dari kanan ke kiri: tiap penjumlah penuh menunggu', 'middle');
      rich(layer, 'dl-muted', 200, 264, 'carry dari tingkat sebelumnya, jadi keempat tingkat bekerja berurutan.', 'middle');

      // legend
      const ly = 286;
      drawWire(layer, [[20, ly - 4], [40, ly - 4]], 1);
      rich(layer, 'dl-muted', 45, ly, 'bit 1');
      drawWire(layer, [[92, ly - 4], [112, ly - 4]], 0);
      rich(layer, 'dl-muted', 117, ly, 'bit 0');
      rich(layer, 'dl-muted', 170, ly, 'PP = penjumlah penuh');

      const stageLines = r.stages
        .map(
          (s) =>
            `bit ${s.position}: ${s.a} + ${s.b} + ${s.carryIn} = ${s.a + s.b + s.carryIn} → S<sub>${s.position}</sub> = <b>${s.sum}</b>, carry = <b>${s.carryOut}</b>`,
        )
        .join('<br>');
      readout = {
        formulaHtml:
          'S = A ⊕ B ⊕ C<sub>in</sub>,  C<sub>out</sub> = A·B + C<sub>in</sub>·(A ⊕ B)<br>' +
          stageLines +
          `<br>${a} + ${b} + ${cin} = <b>${r.total}</b>` +
          (r.overflow ? ` → luap, hasil 4 bit = ${r.total} − 16 = <b>${r.value}</b>` : ''),
        items: [
          { label: 'A (desimal = biner)', value: `${a} = ${bitString(r.stages.map((s) => s.a))}₂` },
          { label: 'B (desimal = biner)', value: `${b} = ${bitString(r.stages.map((s) => s.b))}₂` },
          { label: 'Carry masuk (C_in)', value: cin },
          { label: 'Carry keluar tiap tingkat (bit 0, 1, 2, 3)', value: r.stages.map((s) => s.carryOut).join(', ') },
          { label: 'Hasil 4 bit', value: `${sumBits}₂ = ${r.value}` },
          { label: 'Carry keluar (C_out)', value: r.carryOut },
          { label: 'Jumlah penuh (A + B + C_in)', value: r.total },
          { label: 'Luap', value: r.overflow ? `ya (${r.total} − 16 = ${r.value})` : 'tidak' },
        ],
        note:
          'Bilangan tak bertanda 4 bit: 0 sampai 15. Carry-out bernilai 16 bila dihitung sebagai bit kelima. ' +
          'Layar menampilkan keadaan akhir setelah carry selesai merambat; waktu tunda tiap gerbang tidak dimodelkan.',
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

