// Dasar level: a narrow beam of white light through a triangular prism. The six drawn colours follow prismRay() of
// core/physics/dispersion.ts with their own refractive index. Rays and angles in the prism picture are to scale; the strip below
// is a magnified axis of the deviation angle. A colour that is totally reflected at the second face is drawn reflected inside the
// prism (dashed, up to the next face) and reads "tidak keluar". Static scene.
import { COLOURS, MATERIALS, prismRay, type ColourId, type Material, type PrismRay } from '../../../core/physics/dispersion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLOUR_NAME, HEX, WHITE, along, arcPath, deg, fixed, head, indexOf, line, mountSvg, pathData, px, rich, type Point } from './view';

export interface PrismValues {
  material: string;
  /** Apex angle, degrees. */
  apex: number;
  /** Angle of incidence on the first face, degrees. */
  incidence: number;
}

const DEG = Math.PI / 180;
const APEX: Point = { x: 190, y: 46 };
const SIDE = 146;
const BEAM = 100;
const SCREEN = 112;
const STRIP = { x0: 24, x1: 376, top: 250, axis: 268 };
const NOT_OUT = 'tidak keluar';

export const MATERIAL_NAME: Record<Material, string> = { crown: 'Kaca kron (BK7)', flint: 'Kaca flint (N-SF10)', water: 'Air' };

interface Traced {
  id: ColourId;
  n: number;
  ray: PrismRay;
  /** Where the ray meets the second face. */
  hit: Point;
}

/** End point of a ray from `p` along `angle` on the circle of radius SCREEN around `c`. */
function onScreen(p: Point, angle: number, c: Point): Point {
  const ux = Math.cos(angle * DEG);
  const uy = Math.sin(angle * DEG);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const b = dx * ux + dy * uy;
  return along(p, angle, -b + Math.sqrt(b * b - (dx * dx + dy * dy) + SCREEN * SCREEN));
}

export function createScene(host: HTMLElement): Scene<PrismValues> {
  const { root, svg } = mountSvg(
    host,
    'Berkas cahaya putih masuk ke prisma segitiga dan terurai menjadi enam warna; di bawahnya sumbu sudut deviasi yang diperbesar',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: PrismValues) {
      const material = MATERIALS.find((m) => m === values.material) ?? 'crown';
      const { apex, incidence } = values;
      const half = apex / 2;
      const entry = along(APEX, 90 + half, SIDE / 2);
      const traced: Traced[] = COLOURS.map(({ id }) => {
        const n = indexOf(material, id);
        const ray = prismRay(n, apex, incidence);
        // sine rule in the triangle apex, entry point, second hit
        const along2 = ((SIDE / 2) * Math.cos(ray.r1 * DEG)) / Math.cos(ray.r2 * DEG);
        return { id, n, ray, hit: along(APEX, 90 - half, along2) };
      });
      const out = traced.filter((t) => !t.ray.tir);
      const trapped = traced.filter((t) => t.ray.tir);
      const violet = traced[0];
      const red = traced[traced.length - 1];
      layer.replaceChildren();

      // ---- header
      rich(layer, 'dp-strong', 8, 16, MATERIAL_NAME[material]);
      rich(layer, 'dp-small', 8, 29, `puncak A = ${apex}°, datang i = ${incidence}°`);

      // ---- prism
      const left = along(APEX, 90 + half, SIDE);
      const right = along(APEX, 90 - half, SIDE);
      layer.append(svgEl('polygon', { class: 'dp-glass', points: [APEX, right, left].map((p) => `${px(p.x)},${px(p.y)}`).join(' ') }));
      layer.append(svgEl('path', { class: 'dp-arc', d: arcPath(APEX, 16, 90 - half, 90 + half) }));
      rich(layer, 'dp-small', APEX.x, APEX.y + 28, 'A', 'middle');

      // ---- incoming beam, normal of the first face, original direction
      const inAngle = half - incidence;
      const tail = along(entry, inAngle + 180, BEAM);
      const normal = half + 180;
      line(layer, 'dp-guide', along(entry, normal, 40), along(entry, normal + 180, 24));
      const rise = Math.sin(-inAngle * DEG);
      const onward = Math.min(165, rise > 0.01 ? (entry.y - 42) / rise : 165);
      const onwardEnd = along(entry, inAngle, onward);
      line(layer, 'dp-guide', entry, onwardEnd, { opacity: 0.7 });
      rich(layer, 'dp-small', onwardEnd.x - 6, onwardEnd.y - 5, 'arah semula');
      line(layer, 'dp-ray', tail, entry, { stroke: WHITE, style: 'stroke-width:2.6' });
      head(layer, along(entry, inAngle + 180, BEAM * 0.6), inAngle, WHITE);
      rich(layer, 'dp-text', Math.max(8, tail.x - 24), tail.y + 15, 'cahaya putih');
      layer.append(svgEl('path', { class: 'dp-arc', d: arcPath(entry, 26, inAngle + 180, normal) }));
      const iLabel = along(entry, (inAngle + 180 + normal) / 2, 35);
      rich(layer, 'dp-text', iLabel.x, iLabel.y + 3, 'i', 'middle');

      // ---- coloured rays
      for (const t of trapped) {
        // reflected at the second face, drawn up to the base
        const inside = half - t.ray.r1;
        const back = 180 - apex - inside;
        const end = along(t.hit, back, (left.y - t.hit.y) / Math.sin(back * DEG));
        line(layer, 'dp-ray', entry, t.hit, { stroke: HEX[t.id] });
        line(layer, 'dp-ray', t.hit, end, { stroke: HEX[t.id], 'stroke-dasharray': '4 3' });
        layer.append(svgEl('circle', { cx: px(end.x), cy: px(end.y), r: 2.2, fill: HEX[t.id] }));
      }
      if (out.length > 0) {
        const centre: Point = {
          x: out.reduce((s, t) => s + t.hit.x, 0) / out.length,
          y: out.reduce((s, t) => s + t.hit.y, 0) / out.length,
        };
        const angles = out.map((t) => t.ray.exit - half);
        const ends = out.map((t, k) => onScreen(t.hit, angles[k], centre));
        out.forEach((t, k) => layer.append(svgEl('path', { class: 'dp-ray', d: pathData([entry, t.hit, ends[k]]), stroke: HEX[t.id] })));
        const from = Math.min(...angles) - 7;
        const to = Math.max(...angles) + 7;
        layer.append(svgEl('path', { d: arcPath(centre, SCREEN + 1.5, from, to), fill: 'none', stroke: '#e2e8f0', 'stroke-width': 2.5 }));
        // steep rays end just above the strip: label the upper end of the screen there
        const steep = to > 35;
        const tag = along(centre, steep ? from : to, SCREEN + 2);
        rich(layer, 'dp-small', tag.x + 5, tag.y + (steep ? 0 : 6), 'layar');
      }
      if (trapped.length > 0) {
        // the long lists are written as an exception so the line does not run into the title
        const names =
          out.length === 0
            ? 'semua warna'
            : trapped.length > out.length
              ? `semua kecuali ${out.map((t) => COLOUR_NAME[t.id]).join(', ')}`
              : trapped.map((t) => COLOUR_NAME[t.id]).join(', ');
        rich(layer, 'dp-text', 392, 16, `Terpantul sempurna: ${names}`, 'end');
        rich(layer, 'dp-small', 392, 29, 'tidak keluar dari sisi kedua', 'end');
      }

      // ---- magnified deviation axis
      rich(layer, 'dp-text', 8, STRIP.top - 10, 'Deviasi δ (diperbesar)');
      if (out.length > 0) {
        const devs = out.map((t) => t.ray.deviation);
        const lo = Math.min(...devs);
        const hi = Math.max(...devs);
        const pad = hi > lo ? (hi - lo) * 0.15 : 0.5; // a single colour gets a 1 degree window
        const x = (d: number) => STRIP.x0 + ((d - lo + pad) / (hi - lo + 2 * pad)) * (STRIP.x1 - STRIP.x0);
        line(layer, 'dp-tick', { x: STRIP.x0, y: STRIP.axis }, { x: STRIP.x1, y: STRIP.axis });
        const span = hi - lo + 2 * pad;
        const step = [0.1, 0.2, 0.5, 1, 2, 5].find((s) => span / s <= 9) ?? 5;
        for (let k = Math.ceil((lo - pad) / step); k * step <= hi + pad; k++) {
          const tx = x(k * step);
          line(layer, 'dp-tick', { x: tx, y: STRIP.axis }, { x: tx, y: STRIP.axis + 4 });
          rich(layer, 'dp-small', tx, STRIP.axis + 14, deg(k * step, step < 1 ? 1 : 0), 'middle');
        }
        out.forEach((t) => {
          const tx = x(t.ray.deviation);
          layer.append(svgEl('rect', { x: px(tx - 1.5), y: STRIP.top, width: 3, height: STRIP.axis - STRIP.top, fill: HEX[t.id] }));
        });
      } else {
        rich(layer, 'dp-text', 200, STRIP.axis - 4, 'Tidak ada warna yang keluar dari sisi kedua', 'middle');
      }
      COLOURS.forEach(({ id }, k) => {
        const lx = 178 + k * 37;
        layer.append(svgEl('rect', { x: lx - 8, y: STRIP.top - 17, width: 6, height: 6, fill: HEX[id] }));
        rich(layer, 'dp-small', lx, STRIP.top - 11, COLOUR_NAME[id]);
      });
      rich(layer, 'dp-small', 200, 295, 'Sudut pada gambar prisma sesuai skala; hanya sumbu deviasi yang diperbesar.', 'middle');

      // ---- readout
      const dev = (t: Traced) => (t.ray.tir ? { value: NOT_OUT } : { value: fixed(t.ray.deviation), unit: '°' });
      const exit = (t: Traced) => (t.ray.tir ? { value: NOT_OUT } : { value: fixed(t.ray.exit), unit: '°' });
      const both = !violet.ray.tir && !red.ray.tir;
      const spread = violet.ray.deviation - red.ray.deviation;
      const chain = (t: Traced) =>
        `${COLOUR_NAME[t.id]}: n = ${fixed(t.n, 4)}, r<sub>1</sub> = ${deg(t.ray.r1)}, r<sub>2</sub> = ${deg(t.ray.r2)}, ` +
        (t.ray.tir
          ? `n sin r<sub>2</sub> &gt; 1 → <b>${NOT_OUT}</b>`
          : `e = ${deg(t.ray.exit)}, δ = ${incidence}° + (${deg(t.ray.exit)}) − ${apex}° = <b>${deg(t.ray.deviation)}</b>`);
      readout = {
        formulaHtml:
          'sin i = n sin r<sub>1</sub>,  r<sub>2</sub> = A − r<sub>1</sub>,  n sin r<sub>2</sub> = sin e,  δ = i + e − A' +
          `<br>${chain(violet)}<br>${chain(red)}` +
          (both ? `<br>sebaran = δ<sub>ungu</sub> − δ<sub>merah</sub> = <b>${deg(spread)}</b>` : ''),
        items: [
          { label: 'Bahan prisma', value: MATERIAL_NAME[material] },
          { label: 'Indeks bias ungu (410 nm)', value: fixed(violet.n, 4) },
          { label: 'Indeks bias merah (680 nm)', value: fixed(red.n, 4) },
          { label: 'Sudut keluar ungu (e)', ...exit(violet) },
          { label: 'Sudut keluar merah (e)', ...exit(red) },
          { label: 'Deviasi ungu (δ)', ...dev(violet) },
          { label: 'Deviasi merah (δ)', ...dev(red) },
          both
            ? { label: 'Sebaran sudut (ungu − merah)', value: fixed(spread), unit: '°' }
            : { label: 'Sebaran sudut (ungu − merah)', value: 'tidak dapat dihitung' },
        ],
        note:
          (trapped.length > 0
            ? 'Warna dengan garis putus-putus terpantul sempurna di sisi kedua, jadi tidak keluar dari sisi itu. Jalurnya hanya digambar sampai alas prisma. '
            : '') +
          (out.some((t) => t.ray.exit < 0) ? 'Sudut keluar negatif berarti berkas keluar di seberang garis normal sisi kedua. ' : '') +
          'Hanya enam panjang gelombang yang digambar; warna sebenarnya sinambung. Angka dibulatkan, jadi selisih dua angka di layar bisa berbeda 0,01° dari sebaran yang tampil.',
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
