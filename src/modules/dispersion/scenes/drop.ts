// Menengah level: one ray of one colour in a spherical water drop (refraction in, one internal reflection, refraction out) and the
// graph of its deviation D = 180 + 2i - 4r against the angle of incidence, with the minimum (the rainbow ray). All angles come from
// core/physics/dispersion.ts; the drop picture is drawn with the true angles. Static scene.
import { dropDeviation, prismRay, rainbowIncidence, rainbowMinimumDeviation } from '../../../core/physics/dispersion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { ACCENT, COLOUR_NAME, HEX, WHITE, along, arcPath, colourOf, deg, fixed, head, indexOf, line, mountSvg, pathData, px, rich, type Point } from './view';

export interface DropValues {
  colour: string;
  /** Angle of incidence on the drop, degrees. */
  incidence: number;
}

const CENTRE: Point = { x: 112, y: 112 };
const RADIUS = 58;
const GRAPH = { x0: 244, x1: 388, y0: 200, y1: 48, iMax: 90, dMin: 130, dMax: 180 };
/** Left limit of everything drawn around the drop. */
const LEFT = 6;
const gx = (i: number) => GRAPH.x0 + (i / GRAPH.iMax) * (GRAPH.x1 - GRAPH.x0);
const gy = (d: number) => GRAPH.y0 - ((d - GRAPH.dMin) / (GRAPH.dMax - GRAPH.dMin)) * (GRAPH.y0 - GRAPH.y1);

export function createScene(host: HTMLElement): Scene<DropValues> {
  const { root, svg } = mountSvg(
    host,
    'Kiri: satu sinar membias masuk ke tetes air, memantul sekali, lalu membias keluar. Kanan: grafik deviasi terhadap sudut datang dengan titik minimum',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: DropValues) {
      const colour = colourOf(values.colour);
      const name = COLOUR_NAME[colour.id];
      const hex = HEX[colour.id];
      const n = indexOf('water', colour.id);
      const i = values.incidence;
      const r = prismRay(n, 0, i).r1; // refraction at the first surface
      const d = dropDeviation(n, i, 1);
      const back = 180 - d;
      const iMin = rainbowIncidence(n, 1);
      const dMin = rainbowMinimumDeviation(n, 1);
      layer.replaceChildren();

      // ---- drop
      rich(layer, 'dp-strong', 8, 16, `Tetes air, sinar ${name} (${colour.nm} nm)`);
      layer.append(svgEl('circle', { class: 'dp-glass', cx: CENTRE.x, cy: CENTRE.y, r: RADIUS }));
      const a0 = 180 + i;
      const p0 = along(CENTRE, a0, RADIUS);
      const p1 = along(CENTRE, a0 + 180 - 2 * r, RADIUS);
      const p2 = along(CENTRE, a0 + 2 * (180 - 2 * r), RADIUS);
      line(layer, 'dp-guide', CENTRE, along(p0, a0, 26));
      line(layer, 'dp-guide', CENTRE, p1);
      line(layer, 'dp-guide', CENTRE, along(p2, a0 + 2 * (180 - 2 * r), 14));
      layer.append(svgEl('circle', { cx: CENTRE.x, cy: CENTRE.y, r: 2, fill: '#bfdbfe' }));
      // at i = 0 the outgoing ray runs back along the incoming one: a wider white line stays visible behind it
      line(layer, 'dp-ray', { x: LEFT, y: p0.y }, p0, { stroke: WHITE, style: `stroke-width:${i === 0 ? 6 : 2.2}` });
      head(layer, { x: 24, y: p0.y }, 0, WHITE, i === 0 ? 8 : 5);
      rich(layer, 'dp-small', LEFT, p0.y + (i >= 45 ? 13 : -22), 'sinar Matahari');
      if (i === 0) rich(layer, 'dp-small', LEFT, 190, 'sinar keluar berimpit dengan sinar masuk');
      const outLength = Math.min(84, (p2.x - LEFT) / Math.cos((180 - d) * (Math.PI / 180)));
      const end = along(p2, d, outLength);
      layer.append(svgEl('path', { class: 'dp-ray', d: pathData([p0, p1, p2, end]), stroke: hex, style: 'stroke-width:2.2' }));
      head(layer, along(p2, d, outLength * 0.75), d, hex);

      // angles i and r at the entry point
      if (i >= 20) {
        layer.append(svgEl('path', { class: 'dp-arc', d: arcPath(p0, 17, 180, a0) }));
        const li = along(p0, 180 + i / 2, Math.max(25, 7 / Math.sin((i / 2) * (Math.PI / 180))));
        rich(layer, 'dp-text', li.x, li.y + 3, 'i', 'middle');
        layer.append(svgEl('path', { class: 'dp-arc', d: arcPath(p0, 22, i - r, i) }));
        const lr = along(p0, i - r / 2, Math.max(31, 7 / Math.sin((r / 2) * (Math.PI / 180))));
        rich(layer, 'dp-text', lr.x, lr.y + 3, 'r', 'middle');
      }
      // deviation at the exit point: from the original direction (right) clockwise to the outgoing ray
      if (i > 0) {
        line(layer, 'dp-guide', along(p2, 180, Math.min(80, p2.x - LEFT)), along(p2, 0, 44));
        layer.append(svgEl('path', { d: arcPath(p2, 20, 0, d), fill: 'none', stroke: ACCENT, 'stroke-width': 1.5 }));
        const ld = along(p2, d / 2, 30);
        rich(layer, 'dp-text', ld.x, ld.y + 4, 'D', 'middle', ACCENT);
      }
      rich(layer, 'dp-small', 8, 262, `i = ${i}°,  r = ${deg(r)},  D = ${deg(d)}`);
      rich(layer, 'dp-small', 8, 275, `sudut dari titik lawan Matahari = 180° − D = ${deg(back)}`);

      // ---- graph
      rich(layer, 'dp-strong', GRAPH.x0 - 18, 36, 'Deviasi D terhadap i');
      for (let k = 130; k <= 180; k += 10) {
        line(layer, 'dp-tick', { x: GRAPH.x0, y: gy(k) }, { x: GRAPH.x1, y: gy(k) }, { style: 'opacity:0.25' });
        rich(layer, 'dp-small', GRAPH.x0 - 4, gy(k) + 3, `${k}°`, 'end');
      }
      for (let k = 0; k <= 90; k += 30) {
        line(layer, 'dp-tick', { x: gx(k), y: GRAPH.y0 }, { x: gx(k), y: GRAPH.y0 + 4 });
        rich(layer, 'dp-small', gx(k), GRAPH.y0 + 14, `${k}°`, 'middle');
      }
      line(layer, 'dp-tick', { x: GRAPH.x0, y: GRAPH.y0 }, { x: GRAPH.x1, y: GRAPH.y0 });
      line(layer, 'dp-tick', { x: GRAPH.x0, y: GRAPH.y0 }, { x: GRAPH.x0, y: GRAPH.y1 });
      rich(layer, 'dp-small', (GRAPH.x0 + GRAPH.x1) / 2, GRAPH.y0 + 26, 'sudut datang i', 'middle');
      const curve = Array.from({ length: 86 }, (_, k) => ({ x: gx(k), y: gy(dropDeviation(n, k, 1)) }));
      line(layer, 'dp-guide', { x: GRAPH.x0, y: gy(dMin) }, { x: GRAPH.x1, y: gy(dMin) });
      layer.append(svgEl('path', { class: 'dp-ray', d: pathData(curve), stroke: hex, style: 'stroke-width:2.2' }));
      layer.append(svgEl('circle', { cx: px(gx(iMin)), cy: px(gy(dMin)), r: 3, fill: WHITE }));
      rich(layer, 'dp-small', gx(iMin), gy(dMin) + 14, `minimum ${deg(dMin)}`, 'middle');
      layer.append(svgEl('circle', { cx: px(gx(i)), cy: px(gy(d)), r: 5, fill: 'none', stroke: ACCENT, 'stroke-width': 2 }));
      rich(layer, 'dp-small', 226, 245, 'lingkaran: sinar di gambar kiri', 'start', ACCENT);
      rich(layer, 'dp-small', 226, 258, 'titik putih: deviasi minimum');
      rich(layer, 'dp-small', 200, 293, 'Di sekitar minimum D hampir tetap, jadi banyak sinar keluar searah.', 'middle');

      readout = {
        formulaHtml:
          `sin r = sin i / n = sin ${i}° / ${fixed(n, 4)} → r = <b>${deg(r)}</b>` +
          `<br>D = 180° + 2i − 4r = <b>${deg(d)}</b>,  180° − D = <b>${deg(back)}</b>` +
          `<br>cos<sup>2</sup> i<sub>min</sub> = (n<sup>2</sup> − 1) / 3 → i<sub>min</sub> = ${deg(iMin)}, D<sub>min</sub> = <b>${deg(dMin)}</b>`,
        items: [
          { label: 'Warna', value: `${name} (${colour.nm} nm)` },
          { label: 'Indeks bias air (n)', value: fixed(n, 4) },
          { label: 'Sudut datang (i)', value: i, unit: '°' },
          { label: 'Sudut bias (r)', value: fixed(r), unit: '°' },
          { label: 'Deviasi (D)', value: fixed(d), unit: '°' },
          { label: 'Sudut dari titik lawan Matahari (180° − D)', value: fixed(back), unit: '°' },
          { label: 'Deviasi minimum (D min)', value: fixed(dMin), unit: '°' },
          { label: 'Sudut datang pada minimum', value: fixed(iMin), unit: '°' },
        ],
        note:
          'Hanya sinar dengan satu pantulan di dalam tetes yang digambar. Pada tiap permukaan sebagian cahaya juga dipantulkan atau diteruskan ke arah lain; bagian itu tidak digambar. ' +
          'Indeks bias air dihitung dari nilai buku teks yang dibulatkan.',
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
