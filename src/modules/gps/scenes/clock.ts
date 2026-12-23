// Menengah level: the receiver clock runs ahead by dt, so every measured distance grows by c dt (signalDistance). Left: the model
// map, where a shift of some hundred metres cannot be seen. Right: a zoom around the receiver drawn to scale; at this zoom the
// circles look like straight lines. True lines (dashed) meet at the receiver, measured lines (solid) do not. Static scene.
import { signalDistance, type Point } from '../../../core/physics/gps';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, SATELLITES, acrossBoard, distanceTo, drawBoard, fixed, hoop, line, mountSvg, rich, satellite, toUnits, wall } from './view';

export interface ClockValues {
  /** Receiver clock error, ns. */
  error: number;
}

/** Fixed receiver of this level, thousands of km (the default position of the Dasar level). */
const RECEIVER: Point = { x: 5, y: 3 };
const MAP_SCALE = 12; // px per thousand km
const MAP = { width: 14 * MAP_SCALE, height: 11 * MAP_SCALE };
/** Map units (thousands of km, y up) to a point of the small board, px. */
const project = (p: Point): Point => ({ x: (p.x + 2) * MAP_SCALE - MAP.width / 2, y: p.y * MAP_SCALE - MAP.height / 2 });
const ZOOM = { width: 186, height: 220 };
/** Zoom scale, pixels per metre. */
const ZOOM_SCALE = 0.1;
/** The receiver on the zoom board, px. */
const CENTRE: Point = { x: -2, y: 66 };
const FRONT = 8; // px, arrows and receiver lie just before the walls

export function createScene(host: HTMLElement): Scene<ClockValues> {
  const { root, svg } = mountSvg(
    host,
    'Peta tiga lingkaran jarak dan perbesaran di sekitar penerima: galat jam menggeser ketiga garis jarak sehingga tidak bertemu di satu titik',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 292, cy: 142, scale: 1, yaw: 0.18, pitch: 0.16 };
  const mapCamera: Camera = { ...camera, cx: 96, cy: 93 };
  const view = createView3d(camera, rich);
  const mapView = createView3d(mapCamera, rich);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 0.9] });
  let values: ClockValues;
  let readout: Readout;

  const draw = (): Readout => {
      // both boards turn together
      Object.assign(mapCamera, { yaw: camera.yaw, pitch: camera.pitch });
      const shift = signalDistance(values.error * 1e-9);
      const shiftText = fixed(shift, 1);
      const errorText = fixed(values.error, 0);
      const ranges = SATELLITES.map((s) => {
        const metres = distanceTo(s, RECEIVER);
        const units = toUnits(metres);
        // direction from the satellite to the receiver
        return { ...s, metres, ux: (RECEIVER.x - s.x) / units, uy: (RECEIVER.y - s.y) / units };
      });
      layer.replaceChildren();

      // overview map
      drawBoard(mapView, MAP, MAP_SCALE);
      for (const s of ranges) hoop(mapView, MAP, project(s), toUnits(s.metres + shift) * MAP_SCALE, s.color, 1.5, 5);
      for (const s of ranges) {
        const c = project(s);
        satellite(mapView, c, s.color, 0.8);
        mapView.label([c.x, c.y, 8], 'gp-text', s.name, { dx: 15, dy: 4, anchor: 'start', fill: s.color });
      }
      const r = project(RECEIVER);
      const corners = [[-6, -6], [6, -6], [6, 6], [-6, 6], [-6, -6]].map(([dx, dy]): Vec3 => [r.x + dx, r.y + dy, FRONT]);
      mapView.line(corners, COLORS.receiver, 1.5, { bias: 100 });

      // zoom around the receiver
      drawBoard(view, ZOOM, 500 * ZOOM_SCALE);
      const from = mapView.at([r.x + 6, r.y, FRONT]);
      const to = view.at([-ZOOM.width / 2, r.y, 0]);
      const rangeLine = (ux: number, uy: number, metres: number) => {
        const foot = { x: CENTRE.x + ux * metres * ZOOM_SCALE, y: CENTRE.y + uy * metres * ZOOM_SCALE };
        return acrossBoard(ZOOM, foot, -uy, ux);
      };
      for (const s of ranges) {
        const trueLine = values.error > 0 && rangeLine(s.ux, s.uy, 0);
        if (trueLine) view.line(trueLine.map((p): Vec3 => [p.x, p.y, 1]), s.color, 1, { dash: '2 4', bias: -20 });
        const measured = rangeLine(s.ux, s.uy, shift);
        if (measured) wall(view, measured, s.color);
      }
      // arrows of equal length c dt; too short to draw below 20 px
      const length = shift * ZOOM_SCALE;
      const receiver: Vec3 = [CENTRE.x, CENTRE.y, FRONT];
      if (length >= 20) {
        for (const s of ranges) view.arrow(receiver, [CENTRE.x + s.ux * length, CENTRE.y + s.uy * length, FRONT], s.color, 1.5, { bias: 100 });
      }
      view.ball(receiver, 5, COLORS.receiver, { bias: 200 });
      view.label(receiver, 'gp-text', 'letak sebenarnya', { dy: -20, fill: COLORS.receiver });
      const [barX, barY] = [8 - ZOOM.width / 2, 8 - ZOOM.height / 2];
      view.line([[barX, barY, 1], [barX + 500 * ZOOM_SCALE, barY, 1]], '#e2e8f0', 2, { bias: 50 });
      view.label([barX, barY, 1], 'gp-muted', '500 m', { dy: -6, anchor: 'start' });
      mapView.paint(layer);
      view.paint(layer);
      line(layer, from.x, from.y, to.x, to.y, COLORS.receiver, 1, '3 3');
      rich(layer, 'gp-muted', 8, 16, 'Peta (model datar)');
      rich(layer, 'gp-muted', 200, 16, 'Perbesaran di sekitar penerima');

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
  };

  return {
    update(next: ClockValues) {
      values = next;
      return draw();
    },
    tick: () => readout,
    reset() {
      orbit.reset();
      if (values) draw();
    },
    destroy: () => root.remove(),
  };
}
