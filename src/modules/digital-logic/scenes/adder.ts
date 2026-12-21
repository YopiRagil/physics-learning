// Menengah level: a 4-bit ripple-carry adder. A and B are shown as 4-bit rows (most significant bit on the left), four full-adder
// boxes are chained right to left with the carry wires between them (carry-in enters on the right, carry-out leaves on the
// left), and the sum bits sit under the boxes. All bits come from rippleAdd() in core/physics/digital-logic.ts. When the
// carry-out is 1 the sum no longer fits in 4 bits and an overflow notice shows the 4-bit result = sum - 16. Static scene.
import { type Bit, rippleAdd } from '../../../core/physics/digital-logic';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, bitString, drawBit, drawWire, mountSvg, rich } from './view';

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

  return {
    update(values: AdderValues) {
      const a = clampInt(values.a, 15);
      const b = clampInt(values.b, 15);
      const cin: Bit = Number(values.cin) === 1 ? 1 : 0;
      const r = rippleAdd(a, b, WIDTH, cin);
      layer.replaceChildren();

      // row labels and weights
      rich(layer, 'dl-strong', 6, ROW_A + 4, `A = ${a}`);
      rich(layer, 'dl-strong', 6, ROW_B + 4, `B = ${b}`);
      rich(layer, 'dl-text', 6, SUM_Y + 4, 'Hasil');

      for (const stage of r.stages) {
        const cx = COL_X[stage.position];
        rich(layer, 'dl-small', cx, 18, `2${SUPERSCRIPT[stage.position]} = ${2 ** stage.position}`, 'middle');
        // input bits, A slightly left and B slightly right so each wire runs straight down into the box
        drawWire(layer, [[cx - 11, ROW_A + 8], [cx - 11, BOX_TOP]], stage.a);
        drawWire(layer, [[cx + 11, ROW_B + 8], [cx + 11, BOX_TOP]], stage.b);
        drawBit(layer, cx - 11, ROW_A, stage.a);
        drawBit(layer, cx + 11, ROW_B, stage.b);
        // full-adder box
        layer.append(svgEl('rect', { class: 'dl-box', x: cx - BOX_HALF, y: BOX_TOP, width: 2 * BOX_HALF, height: BOX_BOTTOM - BOX_TOP, rx: 5 }));
        rich(layer, 'dl-strong', cx, CARRY_Y + 2, 'PP', 'middle');
        rich(layer, 'dl-small', cx, CARRY_Y + 16, `bit ${stage.position}`, 'middle');
        // sum output
        drawWire(layer, [[cx, BOX_BOTTOM], [cx, SUM_Y - 8]], stage.sum);
        drawBit(layer, cx, SUM_Y, stage.sum);
        // carry out of this stage: to the next box on the left, or out of the adder
        const left = cx - BOX_HALF;
        if (stage.position < WIDTH - 1) {
          const next = COL_X[stage.position + 1] + BOX_HALF;
          drawWire(layer, [[left, CARRY_Y], [next, CARRY_Y]], stage.carryOut);
          drawBit(layer, (left + next) / 2, CARRY_Y - 14, stage.carryOut, 13);
        }
      }

      // carry-in on the right
      const right = COL_X[0] + BOX_HALF;
      drawWire(layer, [[right, CARRY_Y], [364, CARRY_Y]], cin);
      drawBit(layer, 372, CARRY_Y, cin);
      rich(layer, 'dl-text', 372, CARRY_Y - 16, 'C_{in}', 'middle');
      // carry-out on the left (weight 16)
      const leftEnd = COL_X[WIDTH - 1] - BOX_HALF;
      drawWire(layer, [[leftEnd, CARRY_Y], [54, CARRY_Y]], r.carryOut);
      drawBit(layer, 46, CARRY_Y, r.carryOut);
      if (r.overflow) layer.append(svgEl('rect', { x: 36, y: CARRY_Y - 10, width: 20, height: 20, rx: 4, fill: 'none', stroke: COLORS.warn, 'stroke-width': 2 }));
      rich(layer, 'dl-text', 46, CARRY_Y - 16, 'C_{out}', 'middle', r.overflow ? COLORS.warn : undefined);
      rich(layer, 'dl-small', 46, CARRY_Y + 22, '(16)', 'middle');

      // decimal values and overflow
      const sumBits = bitString(r.sumBits);
      rich(layer, 'dl-strong', 200, 190, `A + B + C_{in} = ${a} + ${b} + ${cin} = ${r.total}`, 'middle');
      rich(layer, 'dl-text', 200, 208, `Hasil 4 bit: ${sumBits} (biner) = ${r.value}, C_{out} = ${r.carryOut}`, 'middle');
      if (r.overflow) {
        rich(layer, 'dl-warn', 200, 226, `Luap: jumlah ${r.total} > 15, hasil 4 bit = jumlah − 16 = ${r.value}`, 'middle');
      } else {
        rich(layer, 'dl-text', 200, 226, `Tanpa luap: ${r.total} ≤ 15 muat dalam 4 bit.`, 'middle', COLORS.high);
      }
      rich(layer, 'dl-muted', 200, 248, 'Carry merambat dari kanan ke kiri: tiap penjumlah penuh menunggu', 'middle');
      rich(layer, 'dl-muted', 200, 262, 'carry dari tingkat sebelumnya, jadi keempat tingkat bekerja berurutan.', 'middle');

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}

