// Menengah level: one ray of one colour in a spherical water drop (refraction in, one internal reflection, refraction out) and the
// graph of its deviation D = 180 + 2i - 4r against the angle of incidence, with the minimum (the rainbow ray). All angles come from
// core/physics/dispersion.ts; the drop is a ball in 3D and the ray lies in
// the upright plane through its centre, drawn with the true angles. Static scene.
import { dropDeviation, prismRay, rainbowIncidence, rainbowMinimumDeviation } from '../../../core/physics/dispersion';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { ACCENT, COLOUR_NAME, HEX, WHITE, along, colourOf, deg, fixed, flatPlane, indexOf, line, mountSvg, pathData, px, rich, type Point } from './view';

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
  let paintDrop: (view: View3d) => void; // set by update(): draws the drop for the present values
  const picture = createPicture3d(svg, { cx: CENTRE.x, cy: CENTRE.y, scale: 1, yaw: 0.16, pitch: 0.24 }, (view) => paintDrop(view), 'dp-halo', { yaw: 0.45, pitch: [0.1, 0.6] });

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
      paintDrop = (view) => {
        const plane = flatPlane(view, CENTRE);
        const { yaw, pitch } = picture.camera;
        const turn = Array.from({ length: 41 }, (_, k) => (2 * Math.PI * k) / 40);
        // a ball always looks like a circle: its outline lies in the plane square to the line of sight
        const outline = (r: number, x = 0, y = 0) =>
          turn.map((a): Vec3 => {
            const [across, up] = [x + r * Math.cos(a), y + r * Math.sin(a)];
            return [across * Math.cos(yaw) + up * Math.sin(yaw) * Math.sin(pitch), up * Math.cos(pitch), across * Math.sin(yaw) - up * Math.cos(yaw) * Math.sin(pitch)];
          });
        view.face(outline(RADIUS), '#1e4a78', { opacity: 0.55, bias: BEHIND, stroke: '#bfdbfe' });
        view.face(outline(RADIUS * 0.7, -RADIUS * 0.14, RADIUS * 0.16), '#60a5fa', { opacity: 0.12, bias: BEHIND * 0.9 });
        view.face(outline(RADIUS * 0.13, -RADIUS * 0.5, RADIUS * 0.62), '#ffffff', { opacity: 0.22, bias: BEHIND * 0.8 });
        view.line(turn.map((a): Vec3 => [RADIUS * Math.cos(a), RADIUS * Math.sin(a), 0]), '#bfdbfe', 1.2, { bias: BEHIND * 0.7 }); // section in which the ray lies
        view.line(turn.map((a): Vec3 => [RADIUS * Math.cos(a), 0, RADIUS * Math.sin(a)]), '#93c5fd', 0.8, { bias: BEHIND * 0.7, opacity: 0.45 });
        view.line(turn.map((a): Vec3 => [0, RADIUS * Math.cos(a), RADIUS * Math.sin(a)]), '#93c5fd', 0.8, { bias: BEHIND * 0.7, opacity: 0.45 });

        const a0 = 180 + i;
        const p0 = along(CENTRE, a0, RADIUS);
        const p1 = along(CENTRE, a0 + 180 - 2 * r, RADIUS);
        const p2 = along(CENTRE, a0 + 2 * (180 - 2 * r), RADIUS);
        plane.guide(CENTRE, along(p0, a0, 26));
        plane.guide(CENTRE, p1);
        plane.guide(CENTRE, along(p2, a0 + 2 * (180 - 2 * r), 14));
        view.ball([0, 0, 0], 2.2, '#bfdbfe', { bias: 260 });
        // at i = 0 the outgoing ray runs back along the incoming one: a wider white line stays visible behind it
        plane.line([{ x: LEFT, y: p0.y }, p0], WHITE, i === 0 ? 6 : 2.2);
        plane.head({ x: 24, y: p0.y }, 0, WHITE, i === 0 ? 8 : 5);
        plane.label({ x: LEFT, y: p0.y + (i >= 45 ? 13 : -22) }, 'dp-small', 'sinar Matahari');
        const outLength = Math.min(84, (p2.x - LEFT) / Math.cos((180 - d) * (Math.PI / 180)));
        plane.line([p0, p1, p2, along(p2, d, outLength)], hex, 2.2);
        plane.head(along(p2, d, outLength * 0.75), d, hex);

        // angles i and r at the entry point
        if (i >= 20) {
          plane.arc(p0, 17, 180, a0);
          const li = along(p0, 180 + i / 2, Math.max(25, 7 / Math.sin((i / 2) * (Math.PI / 180))));
          plane.label({ x: li.x, y: li.y + 3 }, 'dp-text', 'i', 'middle');
          plane.arc(p0, 22, i - r, i);
          const lr = along(p0, i - r / 2, Math.max(31, 7 / Math.sin((r / 2) * (Math.PI / 180))));
          plane.label({ x: lr.x, y: lr.y + 3 }, 'dp-text', 'r', 'middle');
        }
        // deviation at the exit point: from the original direction (right) clockwise to the outgoing ray
        if (i > 0) {
          plane.guide(along(p2, 180, Math.min(80, p2.x - LEFT)), along(p2, 0, 44));
          plane.arc(p2, 20, 0, d, ACCENT, 1.6);
          const ld = along(p2, d / 2, 30);
          plane.label({ x: ld.x, y: ld.y + 4 }, 'dp-text', 'D', 'middle', ACCENT);
        }
      };
      picture.redraw();
      if (i === 0) rich(layer, 'dp-small', LEFT, 190, 'sinar keluar berimpit dengan sinar masuk');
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
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
