// Lanjut level: the primary and secondary rainbow in the sky above the horizon. The picture is a map of azimuth (horizontal, measured
// from the direction opposite the Sun) against elevation (vertical) with the same scale on both axes. Every bow is a circle of
// constant angular radius on the sky around the antisolar point, which lies h below the horizon; on this flat plot the circles come
// out slightly distorted. Radii, top elevations and horizon half widths
// come from core/physics/dispersion.ts. Bows that do not clear the horizon are not drawn. Static scene.
import { COLOURS, bowHorizonHalfWidth, bowTopElevation, rainbowRadius, type ColourId } from '../../../core/physics/dispersion';
import { svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';
import { HEX, along, arcPath, deg, fixed, head, indexOf, line, mountSvg, pathData, px, rich, type Point } from './view';

export interface SkyValues {
  /** Elevation of the Sun, degrees. */
  sun: number;
  bow: string;
}

const DEG = Math.PI / 180;
const SCALE = 3.3; // px per degree
const CX = 200;
const HORIZON = 222;
const BELOW = 'di bawah cakrawala';

/** Points of a circle of angular radius `radius` around the antisolar point, only the part above the horizon ([] when none). */
function arcAboveHorizon(radius: number, sun: number): Point[] {
  if (bowTopElevation(radius, sun) <= 0) return [];
  const [sr, cr, sh, ch] = [Math.sin(radius * DEG), Math.cos(radius * DEG), Math.sin(sun * DEG), Math.cos(sun * DEG)];
  const psi0 = Math.acos((cr * sh) / (sr * ch));
  return Array.from({ length: 81 }, (_, k) => {
    const psi = psi0 * (k / 40 - 1);
    const up = -cr * sh + sr * ch * Math.cos(psi);
    const forward = cr * ch + sr * sh * Math.cos(psi);
    const side = sr * Math.sin(psi);
    return { x: CX + (Math.atan2(side, forward) / DEG) * SCALE, y: HORIZON - (Math.asin(Math.max(0, up)) / DEG) * SCALE };
  });
}

export function createScene(host: HTMLElement): Scene<SkyValues> {
  const { root, svg } = mountSvg(host, 'Pemandangan langit di atas cakrawala dengan busur pelangi utama dan pelangi kedua di sekitar titik lawan Matahari');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  const radius = (id: ColourId, k: 1 | 2) => rainbowRadius(indexOf('water', id), k);

  return {
    update(values: SkyValues) {
      const h = values.sun;
      const orders: (1 | 2)[] = values.bow === 'primary' ? [1] : values.bow === 'secondary' ? [2] : [1, 2];
      layer.replaceChildren();

      // ---- sky, dark band, bows, ground
      layer.append(svgEl('rect', { x: 0, y: 0, width: 400, height: HORIZON, fill: '#24405f' }));
      const red1 = radius('red', 1);
      const red2 = radius('red', 2);
      const outer = orders.length === 2 ? arcAboveHorizon(red2, h) : [];
      const inner = orders.length === 2 ? arcAboveHorizon(red1, h) : [];
      if (outer.length > 0) {
        // without a primary bow above the horizon the band reaches down to the horizon (the path closes along it)
        layer.append(svgEl('path', { d: `${pathData([...outer, ...inner.reverse()])} Z`, fill: '#0b1a2e', 'fill-opacity': 0.75 }));
        const top = bowTopElevation(red2, h) * SCALE;
        const bottom = Math.max(0, bowTopElevation(red1, h)) * SCALE;
        // no label when the band is thinner than the text
        if (top - bottom > 14) rich(layer, 'dp-sky', CX, inner.length > 0 ? HORIZON - (top + bottom) / 2 + 3 : HORIZON - 4, 'pita gelap Alexander', 'middle');
      }
      const visible: (1 | 2)[] = [];
      for (const k of orders) {
        for (const { id } of COLOURS) {
          const points = arcAboveHorizon(radius(id, k), h);
          if (points.length === 0) continue;
          if (!visible.includes(k)) visible.push(k);
          layer.append(
            svgEl('path', { d: pathData(points), fill: 'none', stroke: HEX[id], 'stroke-width': k === 1 ? 1.5 : 2.2, 'stroke-opacity': k === 1 ? 1 : 0.7 }),
          );
        }
      }
      layer.append(svgEl('rect', { x: 0, y: HORIZON, width: 400, height: 300 - HORIZON, fill: '#16301f' }));
      line(layer, 'dp-tick', { x: 0, y: HORIZON }, { x: 400, y: HORIZON }, { style: 'opacity:1' });
      for (const az of [-40, -20, 20, 40]) {
        const x = CX + az * SCALE;
        line(layer, 'dp-tick', { x, y: HORIZON }, { x, y: HORIZON + 4 });
        rich(layer, 'dp-sky', x, HORIZON + 14, `${Math.abs(az)}°`, 'middle');
      }

      // ---- labels of the tops
      if (visible.includes(1)) {
        const violetTop = bowTopElevation(radius('violet', 1), h);
        if (violetTop * SCALE > 34) {
          const y = HORIZON - violetTop * SCALE;
          rich(layer, 'dp-sky', CX, y + 14, 'pelangi utama', 'middle');
          rich(layer, 'dp-sky', CX, y + 25, `puncak merah ${deg(bowTopElevation(red1, h))}`, 'middle');
        }
      }
      if (visible.includes(2)) {
        const y = HORIZON - bowTopElevation(radius('violet', 2), h) * SCALE;
        rich(layer, 'dp-sky', CX, y - 6, `pelangi kedua, puncak ungu ${deg(bowTopElevation(radius('violet', 2), h))}`, 'middle');
      }
      if (visible.length === 0) {
        // the violet edge of the secondary bow is the last one to set
        const otherUp = bowTopElevation(radius('violet', 2), h) > 0;
        rich(layer, 'dp-strong', CX, 140, otherUp ? 'Busur yang dipilih tidak muncul di atas cakrawala' : 'Tidak ada busur di atas cakrawala', 'middle');
      }

      // ---- inset: the Sun behind the observer
      rich(layer, 'dp-text', 8, 15, `Matahari di belakang pengamat, tinggi h = ${h}°`);
      const eye: Point = { x: 58, y: 66 };
      const sun = along(eye, 180 + h, 36);
      line(layer, 'dp-guide', { x: 14, y: eye.y }, { x: 72, y: eye.y });
      line(layer, 'dp-ray', sun, eye, { stroke: '#fde047' });
      head(layer, along(eye, 180 + h, 14), h, '#fde047', 4);
      layer.append(svgEl('circle', { cx: px(sun.x), cy: px(sun.y), r: 6, fill: '#fde047' }));
      layer.append(svgEl('circle', { cx: eye.x, cy: eye.y, r: 3, fill: '#e2e8f0' }));
      if (h >= 10) layer.append(svgEl('path', { class: 'dp-arc', d: arcPath(eye, 20, 180, 180 + h) }));

      // ---- antisolar point
      const pointY = HORIZON + h * SCALE;
      const where = h === 0 ? 'di cakrawala' : `${h}° di bawah`;
      if (h <= 15) {
        line(layer, 'dp-tick', { x: CX - 5, y: pointY }, { x: CX + 5, y: pointY }, { style: 'opacity:1;stroke:#f8fafc' });
        line(layer, 'dp-tick', { x: CX, y: pointY - 5 }, { x: CX, y: pointY + 5 }, { style: 'opacity:1;stroke:#f8fafc' });
      } else {
        line(layer, 'dp-guide', { x: CX, y: HORIZON + 6 }, { x: CX, y: 266 });
        head(layer, { x: CX, y: 268 }, 90, '#f8fafc');
      }
      const labelY = Math.max(252, h <= 15 ? pointY + 3 : 262);
      rich(layer, 'dp-sky', CX + 10, labelY, `titik lawan Matahari (${where})`);
      rich(layer, 'dp-sky', 8, 252, 'azimut dari arah lawan Matahari');
      const hidden = orders.filter((k) => !visible.includes(k)).map((k) => (k === 1 ? 'pelangi utama' : 'pelangi kedua'));
      rich(
        layer,
        'dp-sky',
        CX,
        292,
        hidden.length > 0 ? `Tidak tampak karena ${BELOW}: ${hidden.join(' dan ')}` : 'Peta datar azimut dan ketinggian: bentuk busur sedikit terdistorsi.',
        'middle',
      );

      // ---- readout
      const items: ReadoutItem[] = [{ label: 'Tinggi Matahari (h)', value: h, unit: '°' }];
      const lines: string[] = [];
      for (const k of orders) {
        const bow = k === 1 ? 'utama' : 'kedua';
        const colours: [ColourId, string][] = [['red', 'merah'], ['violet', 'ungu']];
        for (const [id, name] of colours) items.push({ label: `Radius ${name}, pelangi ${bow}`, value: fixed(radius(id, k)), unit: '°' });
        for (const [id, name] of colours) {
          const rho = radius(id, k);
          const top = bowTopElevation(rho, h);
          const width = bowHorizonHalfWidth(rho, h);
          const up = top > 0 && width !== null;
          items.push(up ? { label: `Tinggi puncak ${name}, pelangi ${bow}`, value: fixed(top), unit: '°' } : { label: `Tinggi puncak ${name}, pelangi ${bow}`, value: BELOW });
          items.push(
            up
              ? { label: `Setengah lebar di cakrawala ${name}, pelangi ${bow}`, value: fixed(width), unit: '°' }
              : { label: `Setengah lebar di cakrawala ${name}, pelangi ${bow}`, value: BELOW },
          );
          if (id === 'red') {
            lines.push(
              `pelangi ${bow}, merah: puncak = ${deg(rho)} − ${h}° = ` +
                (up ? `<b>${deg(top)}</b>, cos Δaz = cos ${deg(rho)} / cos ${h}° → Δaz = <b>${deg(width)}</b>` : `${deg(top)} → <b>${BELOW}</b>`),
            );
          }
        }
      }
      readout = {
        formulaHtml: `tinggi puncak = ρ − h,  cos ρ = cos h cos Δaz<br>${lines.join('<br>')}`,
        items,
        note:
          'Pelangi utama merah di luar, pelangi kedua merah di dalam. Pengamat dianggap berdiri di tanah datar dan hanya melihat tetes di atas cakrawala. ' +
          'Kecerahan dan lebar warna pelangi nyata, yang bergantung pada ukuran tetes, tidak dimodelkan.',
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
