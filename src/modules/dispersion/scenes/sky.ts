// Lanjut level: the primary and secondary rainbow on the dome of the sky, in 3D. The observer stands in the middle of the ground, the Sun is
// behind them and the antisolar point lies h below the horizon in front of them. Every bow is a circle of constant angular radius
// around that point, drawn as directions on the dome. Radii, top elevations and horizon half widths come from
// core/physics/dispersion.ts. Bows that do not clear the horizon are not drawn. Static scene.
import { COLOURS, bowHorizonHalfWidth, bowTopElevation, rainbowRadius, type ColourId } from '../../../core/physics/dispersion';
import { arc, BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { HEX, deg, fixed, indexOf, mountSvg, rich } from './view';

export interface SkyValues {
  /** Elevation of the Sun, degrees. */
  sun: number;
  bow: string;
}

const DEG = Math.PI / 180;
const DOME = 186; // px, radius of the drawn dome
const SUN_DISTANCE = 96; // px, the Sun is drawn close by; only its direction counts
const BELOW = 'di bawah cakrawala';

/** Point on the dome in a direction: azimuth from the direction opposite the Sun (right positive) and elevation, degrees. */
function onDome(azimuth: number, elevation: number, radius = DOME): Vec3 {
  const level = radius * Math.cos(elevation * DEG);
  return [level * Math.sin(azimuth * DEG), radius * Math.sin(elevation * DEG), -level * Math.cos(azimuth * DEG)];
}

/** Circle of angular radius `radius` around the antisolar point on the dome, only the part above the horizon ([] when none). */
function arcAboveHorizon(radius: number, sun: number): Vec3[] {
  if (bowTopElevation(radius, sun) <= 0) return [];
  const [sr, cr, sh, ch] = [Math.sin(radius * DEG), Math.cos(radius * DEG), Math.sin(sun * DEG), Math.cos(sun * DEG)];
  const psi0 = Math.acos((cr * sh) / (sr * ch));
  return Array.from({ length: 61 }, (_, k): Vec3 => {
    const psi = psi0 * (k / 30 - 1);
    const up = -cr * sh + sr * ch * Math.cos(psi);
    const forward = cr * ch + sr * sh * Math.cos(psi);
    return [DOME * sr * Math.sin(psi), DOME * Math.max(0, up), -DOME * forward];
  });
}

export function createScene(host: HTMLElement): Scene<SkyValues> {
  const { root, svg } = mountSvg(host, 'Pemandangan langit di atas cakrawala dengan busur pelangi utama dan pelangi kedua di sekitar titik lawan Matahari');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let paintSky: (view: View3d) => void; // set by update(): draws the sky for the present values
  const picture = createPicture3d(svg, { cx: 200, cy: 224, scale: 1, yaw: 0.2, pitch: 0.24 }, (view) => paintSky(view), 'dp-halo', { yaw: 0.6, pitch: [0.1, 0.34] });
  const radius = (id: ColourId, k: 1 | 2) => rainbowRadius(indexOf('water', id), k);

  return {
    update(values: SkyValues) {
      const h = values.sun;
      const orders: (1 | 2)[] = values.bow === 'primary' ? [1] : values.bow === 'secondary' ? [2] : [1, 2];
      layer.replaceChildren();

      const red1 = radius('red', 1);
      const red2 = radius('red', 2);
      const visible = orders.filter((k) => COLOURS.some(({ id }) => bowTopElevation(radius(id, k), h) > 0));

      paintSky = (view) => {
        // ---- the far half of the dome (its inner side) and the ground
        const { yaw } = picture.camera;
        const [columns, rows] = [10, 6];
        const facing = yaw / DEG; // azimuth of the middle of the far side
        for (let a = 0; a < columns; a += 1) {
          for (let e = 0; e < rows; e += 1) {
            const [a0, a1] = [facing - 90 + (180 * a) / columns, facing - 90 + (180 * (a + 1)) / columns];
            const [e0, e1] = [(90 * e) / rows, (90 * (e + 1)) / rows];
            view.face([onDome(a0, e0), onDome(a1, e0), onDome(a1, e1), onDome(a0, e1)], shade('#2b5278', 1.12 - 0.09 * e), { bias: BEHIND });
          }
        }
        view.face(arc([0, 0, 0], DOME, 0, 2 * Math.PI, 'level'), '#1d4a2c', { opacity: 0.88, bias: BEHIND / 2 });
        view.line(arc([0, 0, 0], DOME, 0, 2 * Math.PI, 'level'), '#86efac', 1, { bias: BEHIND / 3, opacity: 0.6 });

        // ---- dark band and bows
        const outer = orders.length === 2 ? arcAboveHorizon(red2, h) : [];
        const inner = orders.length === 2 ? arcAboveHorizon(red1, h) : [];
        if (outer.length > 0) {
          // the edges of the band are joined along the horizon; without a primary bow the band reaches down to it
          const foot = bowHorizonHalfWidth(red2, h) ?? 0;
          const innerFoot = inner.length > 0 ? (bowHorizonHalfWidth(red1, h) ?? 0) : 0;
          const horizon = (from: number, to: number) => Array.from({ length: 9 }, (_, k) => onDome(from + ((to - from) * k) / 8, 0));
          view.face([...outer, ...horizon(foot, innerFoot), ...inner.toReversed(), ...horizon(-innerFoot, -foot)], '#0b1a2e', { opacity: 0.7, bias: BEHIND / 4 });
          const top = bowTopElevation(red2, h);
          const bottom = Math.max(0, bowTopElevation(red1, h));
          // no label when the band is thinner than the text
          if (top - bottom > 5) view.label(onDome(0, inner.length > 0 ? (top + bottom) / 2 : 0), 'dp-sky', 'pita gelap Alexander', { dy: inner.length > 0 ? 3 : -4 });
        }
        for (const k of visible) {
          for (const { id } of COLOURS) {
            view.line(arcAboveHorizon(radius(id, k), h), HEX[id], k === 1 ? 1.8 : 2.2, { opacity: k === 1 ? 1 : 0.7, bias: BEHIND / 5 });
          }
        }

        // ---- azimuth marks on the horizon
        for (const azimuth of [-40, -20, 20, 40]) {
          view.line([onDome(azimuth, 0), onDome(azimuth, 0, DOME - 7)], '#d1fae5', 1.2, { bias: BEHIND / 6 });
          view.label(onDome(azimuth, 0, DOME - 7), 'dp-sky', `${Math.abs(azimuth)}°`, { dy: 11 });
        }

        // ---- labels of the tops
        if (visible.includes(1)) {
          const violetTop = bowTopElevation(radius('violet', 1), h);
          if (violetTop > 11) {
            view.label(onDome(0, violetTop), 'dp-sky', 'pelangi utama', { dy: 14 });
            view.label(onDome(0, violetTop), 'dp-sky', `puncak merah ${deg(bowTopElevation(red1, h))}`, { dy: 25 });
          }
        }
        if (visible.includes(2)) {
          const violetTop = bowTopElevation(radius('violet', 2), h);
          view.label(onDome(0, violetTop), 'dp-sky', `pelangi kedua, puncak ungu ${deg(violetTop)}`, { dy: -6 });
        }

        // ---- the observer, the Sun behind them and the opposite direction
        view.cylinder([0, 0, 0], 3.5, 10, '#e2e8f0', { bias: 100 });
        view.ball([0, 14, 0], 4, '#fcd9b6', { bias: 101 });
        view.label([0, 0, 0], 'dp-sky', 'pengamat', { dx: -8, dy: 8, anchor: 'end' });
        const sun: Vec3 = [0, SUN_DISTANCE * Math.sin(h * DEG), SUN_DISTANCE * Math.cos(h * DEG)];
        view.line([sun, [0, 0, 0]], '#fde047', 1.6, { bias: 90 });
        view.ball(sun, 8, '#fde047', { bias: 110 });
        view.label(sun, 'dp-sky', 'Matahari', { dx: 12, dy: 3, anchor: 'start' });
        if (h >= 10) {
          const level = Array.from({ length: 13 }, (_, k): Vec3 => [0, 44 * Math.sin((h * DEG * k) / 12), 44 * Math.cos((h * DEG * k) / 12)]);
          view.line([[0, 0, 0], [0, 0, SUN_DISTANCE]], '#d1fae5', 0.9, { dash: '3 3', bias: 80 });
          view.line(level, '#f8fafc', 1.3, { bias: 95 });
        }
        // a steep direction would leave the stage: then an arrow points the way
        const far = h <= 30;
        const opposite = onDome(0, -h, far ? DOME : 50);
        view.line([[0, 0, 0], opposite], '#f8fafc', 1, { dash: '3 3', bias: BEHIND / 7 });
        if (far) {
          const [x, y, z] = opposite;
          view.line([[x - 5, y, z], [x + 5, y, z]], '#f8fafc', 1.6, { bias: BEHIND / 7 });
          view.line([[x, y - 5, z], [x, y + 5, z]], '#f8fafc', 1.6, { bias: BEHIND / 7 });
        } else view.arrow(onDome(0, -h, 36), opposite, '#f8fafc', 1.5, { bias: BEHIND / 7 });
      };
      picture.redraw();

      rich(layer, 'dp-text', 8, 15, `Matahari di belakang pengamat, tinggi h = ${h}°`);
      const place = h === 0 ? 'tepat di cakrawala' : `${h}° di bawah cakrawala`;
      rich(layer, 'dp-sky', 200, 281, `${h <= 30 ? 'tanda + putih' : 'panah putih'}: ${h <= 30 ? '' : 'arah '}titik lawan Matahari, ${place}`, 'middle');
      rich(layer, 'dp-sky', 392, 28, 'azimut dari arah lawan Matahari', 'end');
      if (visible.length === 0) {
        // the violet edge of the secondary bow is the last one to set
        const otherUp = bowTopElevation(radius('violet', 2), h) > 0;
        rich(layer, 'dp-strong', 200, 120, otherUp ? 'Busur yang dipilih tidak muncul di atas cakrawala' : 'Tidak ada busur di atas cakrawala', 'middle');
      }
      const hidden = orders.filter((k) => !visible.includes(k)).map((k) => (k === 1 ? 'pelangi utama' : 'pelangi kedua'));
      rich(
        layer,
        'dp-sky',
        200,
        294,
        hidden.length > 0 ? `Tidak tampak karena ${BELOW}: ${hidden.join(' dan ')}` : 'Tiap busur adalah lingkaran di kubah langit, berpusat di titik lawan Matahari.',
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
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
