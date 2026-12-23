// Lanjut level: a bimetal strip clamped on the left, drawn in 3D, with the metal of larger alpha on top. It is drawn as a
// true circular arc of radius R and length L (one scale for both directions; only the thickness is enlarged, by the factor on
// screen): heated it bends down toward the metal that expands less, cooled it bends up, at 20 deg C it is straight. Below: the free
// length change of each metal, the reason for the bending. Physics from core/physics/thermal-expansion.ts. Static scene.
import {
  BIMETALS,
  bimetalBendAngle,
  bimetalRadius,
  bimetalTipDeflection,
  lengthChange,
  temperatureChange,
  temperatureChangeForDeflection,
} from '../../../core/physics/thermal-expansion';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, alphaText, changeColor, fixed, mountSvg, px, rich, sig, signed, stageSpace } from './view';

export interface BimetalValues {
  pair: string;
  /** Total thickness h, mm. */
  thickness: number;
  /** Strip length L, cm. */
  length: number;
  /** Temperature, deg C. */
  temperature: number;
}

/** Colours are markers only. */
const METAL_COLOR: Record<string, string> = { aluminium: '#e2e8f0', brass: '#facc15', copper: '#fb923c', iron: '#3b82f6' };
const STRIP = { x0: 34, y0: 82, length: 260, depth: 36 };
const PARTS = 16; // flat pieces along the drawn strip
const THICKNESS_PX_PER_MM = 10;
const TARGET_MM = 5;
const BARS = { zero: 170, perMm: 260, y: 218 };

export function createScene(host: HTMLElement): Scene<BimetalValues> {
  const { root, svg } = mountSvg(
    host,
    'Keping bimetal dari samping, dijepit di kiri, terdiri atas dua logam berbeda warna; saat dipanaskan ujung bebasnya menekuk ke sisi logam yang memuai lebih kecil, saat didinginkan ke sisi sebaliknya; di bawahnya batang perubahan panjang tiap logam bila bebas',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(170, STRIP.y0, -0.12, 0.25);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'te-halo', { yaw: 0.2, pitch: [0.1, 0.33] });
  let readout: Readout;

  return {
    update(values: BimetalValues) {
      const pair = BIMETALS[String(values.pair)] ?? BIMETALS.alfe;
      const h = values.thickness;
      const L = values.length;
      const T = values.temperature;
      const dT = temperatureChange(T);
      const Lm = L / 100;
      const R = bimetalRadius(pair, h / 1000, dT);
      const tip = bimetalTipDeflection(R, Lm) * 1000;
      const angle = bimetalBendAngle(R, Lm);
      const angleDeg = (angle * 180) / Math.PI;
      const need = temperatureChangeForDeflection(pair, h / 1000, Lm, TARGET_MM / 1000);
      const high = pair.high.name.toLowerCase();
      const low = pair.low.name.toLowerCase();
      const dHigh = lengthChange(pair.high.alpha, L * 10, dT);
      const dLow = lengthChange(pair.low.alpha, L * 10, dT);
      const color = changeColor(dT);
      const straight = dT === 0;
      const down = dT >= 0 ? 1 : -1;
      const perMm = STRIP.length / (L * 10);
      layer.replaceChildren();

      // ---- strip: arc points at an offset from the bonded middle line (offset > 0 is below the middle line)
      const Rpx = R * 1000 * perMm;
      const at = (f: number, offset: number): [number, number] => {
        const a = f * angle;
        const mx = straight ? f * STRIP.length : Rpx * Math.sin(a);
        const my = straight ? 0 : Rpx * (1 - Math.cos(a));
        return [STRIP.x0 + mx - offset * down * Math.sin(a), STRIP.y0 + down * my + offset * Math.cos(a)];
      };
      const fs = Array.from({ length: PARTS + 1 }, (_, i) => i / PARTS);
      const half = (h * THICKNESS_PX_PER_MM) / 2;
      const [tipX, tipY] = at(1, 0);
      rich(layer, 'te-muted', 8, 14, `Atas: ${high} (memuai lebih besar).`, 'start', METAL_COLOR[pair.high.id]);
      rich(layer, 'te-muted', 208, 14, `Bawah: ${low} (memuai lebih kecil).`, 'start', METAL_COLOR[pair.low.id]);
      const targetY = STRIP.y0 + down * TARGET_MM * perMm;
      const cm = 10 * perMm;
      paint = (view) => {
        const { at: place, mark, text } = space;
        const z = STRIP.depth / 2;
        const point = (f: number, offset: number, side: number): Vec3 => {
          const [x, y] = at(f, offset);
          return place(x, y, side * z);
        };
        view.box(place(STRIP.x0 - 7, STRIP.y0), [16, 48, STRIP.depth + 16], '#475569', { bias: 50 });
        for (const [metal, a, b] of [[pair.high, -half, 0], [pair.low, 0, half]] as const) {
          const color = METAL_COLOR[metal.id];
          // end of the strip, then its front side
          view.face([point(1, a, -1), point(1, a, 1), point(1, b, 1), point(1, b, -1)], shade(color, 0.6), { bias: -100 });
          view.face([...fs.map((f) => point(f, a, 1)), ...[...fs].reverse().map((f) => point(f, b, 1))], shade(color, 0.85), { bias: 10 });
        }
        // top of the upper metal; it gets darker where it slopes away from the light above
        for (let i = 0; i < PARTS; i += 1) {
          const slope = down * angle * ((i + 0.5) / PARTS);
          view.face([point(fs[i], -half, 1), point(fs[i + 1], -half, 1), point(fs[i + 1], -half, -1), point(fs[i], -half, -1)], shade(METAL_COLOR[pair.high.id], 1.1 * Math.cos(slope)), { bias: -50 });
        }
        mark(view, STRIP.x0, STRIP.y0, 300, STRIP.y0, COLORS.before, 1, '3 3');
        mark(view, 225, targetY, 300, targetY, COLORS.same, 1.3, '5 3');
        mark(view, tipX, STRIP.y0, tipX, tipY, COLORS.point, 1.5);
        view.ball(place(tipX, tipY), 3, COLORS.point, { bias: 500 });
        text(view, 'te-strong', tipX + 12, tipY + 4, straight ? 'δ = 0 mm' : `δ = ${sig(tip)} mm`, 'start', COLORS.point);
        for (const [xa, ya, xb, yb] of [[0, 33, 0, 39], [0, 36, cm, 36], [cm, 33, cm, 39]]) mark(view, STRIP.x0 + xa, ya, STRIP.x0 + xb, yb, COLORS.before);
        text(view, 'te-muted', STRIP.x0 + cm + 5, 39, '1 cm');
      };
      picture.redraw();

      // ---- numbers, in the free corner under the clamp
      const verdict = straight ? 'Lurus pada 20 °C' : `Menekuk ke ${dT > 0 ? 'bawah' : 'atas'}, ke sisi ${dT > 0 ? low : high}`;
      rich(layer, 'te-strong', 8, 141, verdict, 'start', color);
      rich(layer, 'te-text', 8, 156, straight ? 'R tak terhingga' : `R = ${sig(R)} m`);
      rich(layer, 'te-text', 8, 171, `Sudut lengkung = ${straight ? '0' : sig(angleDeg)}°`);

      // ---- free length change of each metal
      rich(layer, 'te-muted', 8, 199, `Perubahan panjang bila tiap logam bebas (L = ${L} cm, ΔT = ${fixed(dT, 0)} K):`);
      [
        { m: pair.high, d: dHigh },
        { m: pair.low, d: dLow },
      ].forEach(({ m, d }, i) => {
        const y = BARS.y + i * 17;
        const w = Math.abs(d) * BARS.perMm;
        rich(layer, 'te-text', 8, y + 4, `${m.name}: ${signed(d, 4)} mm`);
        if (w > 0) layer.append(svgEl('rect', { x: px(d > 0 ? BARS.zero : BARS.zero - w), y: y - 5, width: px(w), height: 10, fill: METAL_COLOR[m.id] }));
      });
      layer.append(svgEl('line', { class: 'te-axis', x1: BARS.zero, x2: BARS.zero, y1: BARS.y - 9, y2: BARS.y + 26 }));

      rich(layer, 'te-muted', 8, 262, `Garis hijau: simpangan 5 mm, perlu |ΔT| ≈ ${sig(need)} K (rumus simpangan kecil).`, 'start', COLORS.same);
      rich(layer, 'te-muted', 8, 276, 'Putus-putus abu-abu: posisi lurus. Warna logam hanya penanda.');
      rich(layer, 'te-muted', 8, 290, `Lengkungan sesuai skala; tebal digambar ${fixed(THICKNESS_PX_PER_MM / perMm, 1)} kali lebih besar.`);

      const dAlpha = `${fixed((pair.high.alpha - pair.low.alpha) * 1e6, 0)} × 10⁻⁶`;
      const hM = `${fixed(h, 1)} × 10⁻³ m`;
      readout = {
        formulaHtml:
          (straight
            ? `ΔT = 0 K, jadi <b>R tak terhingga</b> (keping lurus)<br>δ = <b>0 mm</b>,  sudut lengkung = <b>0°</b>`
            : `R = 2h / (3 Δα |ΔT|) = 2 × ${hM} / (3 × ${dAlpha} /K × ${fixed(Math.abs(dT), 0)} K) = <b>${sig(R)} m</b>` +
              `<br>sudut = L/R = ${fixed(Lm, 2)} m / ${sig(R)} m = ${sig(angle)} rad = <b>${sig(angleDeg)}°</b>` +
              `<br>δ = R (1 − cos(L/R)) = <b>${sig(tip)} mm</b>`) +
          `<br>simpangan 5 mm: |ΔT| ≈ 4hδ / (3 Δα L<sup>2</sup>) = <b>${sig(need)} K</b>`,
        items: [
          { label: 'Pasangan logam', value: pair.name },
          { label: `Koefisien muai ${high} (α₁)`, value: alphaText(pair.high.alpha), unit: '/K' },
          { label: `Koefisien muai ${low} (α₂)`, value: alphaText(pair.low.alpha), unit: '/K' },
          { label: 'Perubahan suhu (ΔT)', value: fixed(dT, 0), unit: 'K' },
          straight ? { label: 'Jari-jari lengkung (R)', value: 'tak terhingga' } : { label: 'Jari-jari lengkung (R)', value: sig(R), unit: 'm' },
          { label: 'Simpangan ujung bebas (δ)', value: straight ? '0' : sig(tip), unit: 'mm' },
          { label: 'Sudut lengkung (L/R)', value: straight ? '0' : sig(angleDeg), unit: '°' },
          { label: 'Arah tekukan', value: straight ? 'lurus' : `ke sisi ${dT > 0 ? low : high}` },
          { label: 'Besar ΔT untuk simpangan 5 mm', value: sig(need), unit: 'K' },
        ],
        note:
          'Kedua lapisan sama tebal dan dianggap sama kaku (modulus elastis sama); pasangan logam nyata bisa sedikit berbeda. Koefisien muai adalah nilai buku teks yang dibulatkan dan dianggap tetap. ΔT untuk 5 mm memakai rumus simpangan kecil, jadi hanya pendekatan. ' +
          (need > 100 ? 'Di sini ΔT untuk 5 mm melebihi rentang slider: hanya hasil hitungan rumus, bukan suhu yang bisa dicoba di layar. ' : '') +
          (dT < 0 && need > 20 && need <= 100 ? 'Dengan pendinginan, slider hanya mencapai |ΔT| = 20 K, jadi garis 5 mm di sisi ini tidak tercapai. ' : '') +
          (angleDeg > 20 ? 'Sudut lengkungnya besar, jadi anggap hasil ini ilustrasi. ' : '') +
          `Keping digambar selalu sama panjang di layar; garis 1 cm menunjukkan skalanya.`,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
