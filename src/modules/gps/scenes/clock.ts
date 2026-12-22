// Menengah level: the receiver clock runs ahead by dt, so every measured distance grows by c dt (signalDistance). Left: the model
// map, where a shift of some hundred metres cannot be seen. Right: a zoom around the receiver drawn to scale; at this zoom the
// circles look like straight lines. True lines (dashed) meet at the receiver, measured lines (solid) do not. Static scene.
import { signalDistance, type Point } from '../../../core/physics/gps';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS,
  SATELLITES,
  arrow,
  clippedPanel,
  distanceTo,
  dot,
  fixed,
  line,
  mapProjection,
  mountSvg,
  rangeCircle,
  rich,
  satellite,
  toUnits,
} from './view';

export interface ClockValues {
  /** Receiver clock error, ns. */
  error: number;
}

/** Fixed receiver of this level, thousands of km (the default position of the Dasar level). */
const RECEIVER: Point = { x: 5, y: 3 };
const MAP = { x: 8, y: 26, width: 176, height: 132 };
const MAP_SCALE = 12;
const project = mapProjection(MAP, MAP_SCALE, -2);
const ZOOM = { x: 194, y: 26, width: 198, height: 230 };
/** Zoom scale, pixels per metre. */
const ZOOM_SCALE = 0.1;
const CENTRE = { x: 293, y: 70 };

export function createScene(host: HTMLElement): Scene<ClockValues> {
  const { root, svg } = mountSvg(
    host,
    'Peta tiga lingkaran jarak dan perbesaran di sekitar penerima: galat jam menggeser ketiga garis jarak sehingga tidak bertemu di satu titik',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: ClockValues) {
      const shift = signalDistance(values.error * 1e-9);
      const shiftText = fixed(shift, 1);
      const errorText = fixed(values.error, 0);
      const ranges = SATELLITES.map((s) => {
        const metres = distanceTo(s, RECEIVER);
        const units = toUnits(metres);
        // direction from the satellite to the receiver, in stage orientation (y down)
        return { ...s, metres, ux: (RECEIVER.x - s.x) / units, uy: -(RECEIVER.y - s.y) / units };
      });
      layer.replaceChildren();

      // overview map
      rich(layer, 'gp-muted', MAP.x, 18, 'Peta (model datar)');
      const map = clippedPanel(layer, MAP);
      for (const s of ranges) rangeCircle(map, project(s), toUnits(s.metres + shift) * MAP_SCALE, s.color, 1.5);
      for (const s of ranges) {
        const c = project(s);
        satellite(map, c.x, c.y, s.color, 0.8);
        rich(map, 'gp-text', c.x + 13, c.y + 4, s.name, 'start', s.color);
      }
      const r = project(RECEIVER);
      layer.append(svgEl('rect', { x: r.x - 6, y: r.y - 6, width: 12, height: 12, fill: 'none', stroke: COLORS.receiver, 'stroke-width': 1.5 }));
      line(layer, r.x + 6, r.y, ZOOM.x, r.y, COLORS.receiver, 1, '3 3');

      // zoom around the receiver
      rich(layer, 'gp-muted', ZOOM.x, 18, 'Perbesaran di sekitar penerima');
      const zoom = clippedPanel(layer, ZOOM);
      const rangeLine = (ux: number, uy: number, metres: number, color: string, width: number, dash?: string) => {
        const fx = CENTRE.x + ux * metres * ZOOM_SCALE;
        const fy = CENTRE.y + uy * metres * ZOOM_SCALE;
        line(zoom, fx - uy * 400, fy + ux * 400, fx + uy * 400, fy - ux * 400, color, width, dash);
      };
      if (values.error > 0) for (const s of ranges) rangeLine(s.ux, s.uy, 0, s.color, 1, '2 4');
      for (const s of ranges) rangeLine(s.ux, s.uy, shift, s.color, 2.2);
      // arrows of equal length c dt; too short to draw below 20 px
      const length = shift * ZOOM_SCALE;
      if (length >= 20) {
        for (const s of ranges) arrow(zoom, CENTRE.x, CENTRE.y, CENTRE.x + s.ux * length, CENTRE.y + s.uy * length, s.color, 1.5);
      }
      dot(zoom, CENTRE.x, CENTRE.y, 5, COLORS.receiver);
      rich(zoom, 'gp-text', CENTRE.x, CENTRE.y - 26, 'letak sebenarnya', 'middle', COLORS.receiver);
      const barY = ZOOM.y + ZOOM.height - 8;
      line(layer, ZOOM.x + 8, barY, ZOOM.x + 8 + 500 * ZOOM_SCALE, barY, '#e2e8f0', 2);
      rich(layer, 'gp-muted', ZOOM.x + 8, barY - 6, '500 m');

      // numbers under the map
      rich(layer, 'gp-text', 8, 178, `Jam penerima maju ${errorText} ns`);
      rich(layer, 'gp-strong', 8, 196, `c·δt = ${shiftText} m`, 'start', COLORS.receiver);
      rich(layer, 'gp-muted', 8, 214, 'Jarak terukur:');
      ranges.forEach((s, i) => rich(layer, 'gp-text', 8, 229 + i * 14, `${s.name}: ${fixed((s.metres + shift) / 1000, 3)} km`, 'start', s.color));

      rich(
        layer,
        'gp-strong',
        200,
        276,
        values.error > 0 ? 'Ketiga garis jarak tidak bertemu di satu titik' : 'Jam tepat: ketiga garis jarak bertemu di penerima',
        'middle',
      );
      rich(layer, 'gp-muted', 200, 291, values.error > 0 ? 'putus-putus: jarak sebenarnya; garis penuh: jarak terukur' : 'garis penuh: jarak terukur = jarak sebenarnya', 'middle');

      readout = {
        formulaHtml:
          `Δr = c δt = 299.792.458 m/s × ${errorText} ns = <b>${shiftText} m</b>` +
          `<br>r<sub>terukur</sub> = r + c δt (galat yang sama untuk semua satelit)`,
        items: [
          { label: 'Galat jam penerima (δt)', value: errorText, unit: 'ns' },
          { label: 'Galat jarak (c·δt)', value: shiftText, unit: 'm' },
          ...ranges.flatMap((s) => [
            { label: `Jarak sebenarnya ke ${s.name}`, value: fixed(s.metres / 1000, 3), unit: 'km' },
            { label: `Jarak terukur ke ${s.name}`, value: fixed((s.metres + shift) / 1000, 3), unit: 'km' },
          ]),
        ],
        note: 'Pada peta datar ini yang dicari hanya tiga: x, y, dan δt, jadi tiga satelit sebenarnya sudah cukup untuk menemukan galat jam sekaligus posisinya. Di ruang tiga dimensi ada empat hal yang dicari: x, y, z, dan galat jam δt. Karena itu penerima nyata memakai sedikitnya empat satelit. Peta ini model datar; atmosfer dan pantulan sinyal diabaikan. Pada perbesaran ini lengkung lingkaran terlalu kecil untuk terlihat, jadi tampak sebagai garis lurus.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: () => root.remove(),
  };
}
