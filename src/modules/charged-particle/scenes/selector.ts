// Dasar level: a velocity selector. Two parallel plates make a uniform electric field E pointing down; a uniform magnetic field
// B = 0.50 T (fixed) points into the page. A proton moving to the right feels an electric force qE down and a magnetic force
// qvB up. The net force per unit charge vB - E (core/physics/charged-particle.ts) decides the path: straight through the exit
// slit when v = E/B, bent up when the magnetic force wins, bent down when the electric force wins. Force arrows are drawn to
// scale; the bend of the path is only a sketch whose size grows with |vB - E|. Animated 3D view: x along the motion, y up, B
// along -z (away from the viewer). The protons cross at a pace proportional to v; the learner can turn the picture.
import { formatNumber } from '../../../core/format';
import { selectorNetForcePerCharge, selectorSpeed } from '../../../core/physics/charged-particle';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, addText, isZero, mountSvg, sig3, signed3 } from './view';

export interface SelectorValues {
  electric: number; // kV/m
  speed: number; // km/s
}

/** Fixed magnetic field of the selector, T. */
export const SELECTOR_FIELD = 0.5;

/** World layout (drawing units): plates at y = +-GAP_HALF, walls with slits at x = +-X_WALL. */
const GAP_HALF = 62;
const DEPTH = 72;
const X_WALL = 130;
const X_IN = -160;
const X_OUT = 165;
/** Force arrow length, units per kN/C (20 kN/C -> 50 units). */
const PX_PER_KN = 2.5;
/** Pace of the protons on screen, units per second for every km/s (not to scale). */
const PACE = 5;
/** Protons in flight: they follow each other at equal distances over one lap. */
const PROTONS = 5;
const LAP = X_OUT - X_IN;
/** Largest net force per charge on the sliders, kN/C, and the sketched exit offsets. */
const NET_MAX = 18;
const BEND_MIN = 10;
const BEND_MAX = 55;

/** Height of the sketched path: straight before the plates, then bent by `bend` at the exit wall. */
function pathY(x: number, bend: number): number {
  const t = Math.max(0, (x + X_WALL) / (2 * X_WALL));
  return bend * t * t;
}

/** Pure physics for this scene; forces per unit charge in kN/C. */
function compute(values: SelectorValues): { passSpeedKm: number; netKn: number; magneticKn: number } {
  const electric = values.electric * 1e3; // V/m
  const speed = values.speed * 1e3; // m/s
  const netKn = selectorNetForcePerCharge(speed, electric, SELECTOR_FIELD) / 1e3;
  return { passSpeedKm: selectorSpeed(electric, SELECTOR_FIELD) / 1e3, netKn, magneticKn: netKn + values.electric };
}

export function createScene(host: HTMLElement): Scene<SelectorValues> {
  const { root, svg } = mountSvg(host, 'Penyaring kecepatan: pelat bermuatan, medan magnet masuk bidang, gaya listrik dan gaya magnet pada proton, dan lintasannya');
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 200, cy: 138, scale: 0.92, yaw: -0.45, pitch: 0.3 };
  const view = createView3d(camera, addText);
  let current: SelectorValues;
  let readout: Readout;
  let time = 0;
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): void {
    const values = current;
    const { passSpeedKm, netKn, magneticKn } = compute(values);
    layer.replaceChildren();
    const straight = isZero(netKn);
    const bend = straight ? 0 : Math.sign(netKn) * (BEND_MIN + ((BEND_MAX - BEND_MIN) * (Math.abs(netKn) - 1)) / (NET_MAX - 1));

    // plates: + on top, - at the bottom; E points down from + to -
    view.box([0, -GAP_HALF - 4, 0], [2 * X_WALL - 14, 8, DEPTH], COLORS.minus, { bias: -300 });
    view.box([0, GAP_HALF + 4, 0], [2 * X_WALL - 14, 8, DEPTH], COLORS.plus, { bias: 300, opacity: 0.8 });
    for (let x = -100; x <= 100; x += 40) {
      view.label([x, GAP_HALF + 4, DEPTH / 2], 'cp-strong', '+', { dy: 4, fill: '#fff' });
      view.label([x, -GAP_HALF - 4, DEPTH / 2], 'cp-strong', '−', { dy: 4, fill: '#fff' });
    }
    for (const x of [-95, -35, 85]) view.arrow([x, 54, -22], [x, -54, -22], COLORS.electric, 1.5, { opacity: 0.55 });
    view.label([-95, -30, -22], 'cp-strong', 'E', { dx: -9, dy: 4, fill: COLORS.electric });
    for (const x of [-65, 25, 95]) for (const y of [-38, 38]) view.arrow([x, y, 34], [x, y, -34], COLORS.field, 1.5, { opacity: 0.7 });
    view.label([95, 38, -34], 'cp-strong', 'B', { dx: 9, dy: 2, fill: COLORS.field });

    // entrance and exit walls with a slit at mid height
    for (const x of [-X_WALL, X_WALL]) {
      for (const side of [-1, 1]) view.box([x, side * 38, 0], [4, 62, DEPTH], '#94a3b8', { opacity: 0.35, bias: x < 0 ? -200 : 200 });
    }

    // path: straight when the forces cancel, otherwise bent toward the stronger force (sketch)
    const end = straight ? X_OUT : X_WALL - 2;
    const path: Vec3[] = [];
    for (let x = X_IN; x < end; x += 5) path.push([x, pathY(x, bend), 0]);
    path.push([end, pathY(end, bend), 0]);
    view.line(path, COLORS.path, 1.6, { opacity: 0.6, dash: '4 4' });

    // protons in flight; the first one carries its velocity and the two force arrows (to scale)
    const shift = -X_IN + time * PACE * values.speed;
    for (let i = 0; i < PROTONS; i += 1) {
      const x = X_IN + ((shift + (i * LAP) / PROTONS) % LAP);
      if (x > end) continue;
      const y = pathY(x, bend);
      view.ball([x, y, 0], i === 0 ? 7 : 5, COLORS.plus, { bias: 20 });
      if (i > 0) continue;
      const lenB = magneticKn * PX_PER_KN;
      const lenE = values.electric * PX_PER_KN;
      if (Math.abs(x) < X_WALL - 4) {
        view.arrow([x, y, 0], [x, y + lenB, 0], COLORS.magnetic, 4, { bias: 15 });
        view.arrow([x, y, 0], [x, y - lenE, 0], COLORS.electric, 4, { bias: 15 });
        view.label([x, Math.min(50, y + Math.max(lenB, 14)), 0], 'cp-strong', 'F magnet', { dx: -8, dy: 4, anchor: 'end', fill: COLORS.magnetic });
        view.label([x, Math.max(-50, y - Math.max(lenE, 14)), 0], 'cp-strong', 'F listrik', { dx: -8, dy: 4, anchor: 'end', fill: COLORS.electric });
      }
      view.arrow([x, y, 0], [x + 38, y, 0], COLORS.path, 3, { bias: 16 });
      view.label([x + 38, y, 0], 'cp-strong', 'v', { dx: 8, dy: 4, fill: COLORS.path });
    }
    view.paint(layer);

    addText(layer, 'cp-text', 200, 18, 'Penyaring kecepatan: E ke bawah, B menjauhi kita', 'middle');
    addText(layer, 'cp-muted', 200, 34, `Proton, E = ${formatNumber(values.electric, 0)} kV/m, B = 0,50 T (tetap), v = ${formatNumber(values.speed, 0)} km/s`, 'middle');
    const verdict = straight
      ? 'Lurus dan lolos celah: v = E/B'
      : netKn > 0
        ? 'Membelok ke atas: gaya magnet menang'
        : 'Membelok ke bawah: gaya listrik menang';
    addText(layer, 'cp-big', 200, 238, verdict, 'middle', straight ? COLORS.path : netKn > 0 ? COLORS.magnetic : COLORS.electric);
    addText(layer, 'cp-text', 200, 256, `Gaya bersih per muatan: vB − E = ${signed3(netKn)} kN/C`, 'middle');
    addText(layer, 'cp-text', 200, 272, `Laju yang lolos: v = E/B = ${sig3(passSpeedKm)} km/s`, 'middle');
    addText(layer, 'cp-muted', 200, 290, 'Panah gaya berskala, lengkungan hanya skema. Geser gambar untuk memutar.', 'middle');
  }

  return {
    update(values: SelectorValues) {
      current = values;
      const { passSpeedKm, netKn, magneticKn } = compute(values);
      draw();
      const straight = isZero(netKn);
      readout = {
        formulaHtml: `v<sub>lolos</sub> = E / B = ${formatNumber(values.electric, 0)} kV/m / 0,50 T = <b>${sig3(passSpeedKm)} km/s</b>; vB − E = ${sig3(magneticKn)} − ${formatNumber(values.electric, 0)} = <b>${signed3(netKn)} kN/C</b>`,
        items: [
          { label: 'Kuat medan listrik (E)', value: formatNumber(values.electric, 0), unit: 'kV/m' },
          { label: 'Kuat medan magnet (B, tetap)', value: '0,50', unit: 'T' },
          { label: 'Laju proton (v)', value: formatNumber(values.speed, 0), unit: 'km/s' },
          { label: 'Laju yang lolos lurus (E/B)', value: sig3(passSpeedKm), unit: 'km/s' },
          { label: 'Gaya listrik per muatan (E, ke bawah)', value: sig3(values.electric), unit: 'kN/C' },
          { label: 'Gaya magnet per muatan (vB, ke atas)', value: sig3(magneticKn), unit: 'kN/C' },
          { label: 'Gaya bersih per muatan (vB − E)', value: signed3(netKn), unit: 'kN/C' },
          { label: 'Lintasan', value: straight ? 'lurus, lolos celah' : netKn > 0 ? 'membelok ke atas, tertahan dinding' : 'membelok ke bawah, tertahan dinding' },
        ],
        note:
          'Medan listrik dan medan magnet dianggap seragam di antara pelat. Tanda + pada gaya bersih berarti gaya magnet (ke atas) lebih besar, tanda − berarti gaya listrik (ke bawah) lebih besar. Panah gaya digambar dengan skala yang sama (1 kN/C = 1 kV/m); lengkungan lintasan dan tempo gerak hanya skema (tempo sebanding dengan v). Laju yang lolos tidak bergantung pada massa dan muatan partikel.',
      };
      return readout;
    },
    tick(dt) {
      time += dt;
      draw();
      return readout;
    },
    reset() {
      time = 0;
      orbit.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
