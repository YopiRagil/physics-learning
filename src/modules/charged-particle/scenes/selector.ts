// Dasar level: a velocity selector. Two parallel plates make a uniform electric field E pointing down; a uniform magnetic field
// B = 0.50 T (fixed) points into the page. A proton moving to the right feels an electric force qE down and a magnetic force
// qvB up. The net force per unit charge vB - E (core/physics/charged-particle.ts) decides the path: straight through the exit
// slit when v = E/B, bent up when the magnetic force wins, bent down when the electric force wins. Force arrows are drawn to
// scale (2.5 px per kN/C); the bend of the path is only a sketch whose size grows with |vB - E|.
import { formatNumber } from '../../../core/format';
import { selectorNetForcePerCharge, selectorSpeed } from '../../../core/physics/charged-particle';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addArrow, addFieldGrid, addText, isZero, mountSvg, sig3, signed3 } from './view';

export interface SelectorValues {
  electric: number; // kV/m
  speed: number; // km/s
}

/** Fixed magnetic field of the selector, T. */
export const SELECTOR_FIELD = 0.5;

const PLATE_TOP = 70;
const PLATE_BOTTOM = 210;
const LINE_Y = 140;
const X_IN = 40;
const X_OUT = 360;
const PARTICLE_X = 200;
/** Force arrow length, px per kN/C (20 kN/C -> 50 px). */
const PX_PER_KN = 2.5;
/** Largest net force per charge on the sliders, kN/C, and the sketched exit offsets. */
const NET_MAX = 18;
const BEND_MIN = 10;
const BEND_MAX = 55;

function pathY(x: number, bend: number): number {
  const t = (x - X_IN) / (X_OUT - X_IN);
  return LINE_Y - bend * t * t;
}

export function createScene(host: HTMLElement): Scene<SelectorValues> {
  const { root, svg } = mountSvg(host, 'Penyaring kecepatan: pelat bermuatan, medan magnet masuk bidang, gaya listrik dan gaya magnet pada proton, dan lintasannya');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function draw(values: SelectorValues, passSpeedKm: number, netKn: number, magneticKn: number): void {
    layer.replaceChildren();
    const electricKn = values.electric; // 1 kV/m = 1 kN/C

    // plates: + on top, - at the bottom; E points down from + to -
    layer.append(
      svgEl('rect', { x: X_IN, y: PLATE_TOP - 8, width: X_OUT - X_IN, height: 8, rx: 2, fill: COLORS.plus, 'fill-opacity': 0.85 }),
      svgEl('rect', { x: X_IN, y: PLATE_BOTTOM, width: X_OUT - X_IN, height: 8, rx: 2, fill: COLORS.minus, 'fill-opacity': 0.85 }),
    );
    for (let x = 60; x <= 340; x += 40) {
      addText(layer, 'cp-strong', x, PLATE_TOP - 1, '+', 'middle', '#fff');
      addText(layer, 'cp-strong', x, PLATE_BOTTOM + 8, '−', 'middle', '#fff');
    }
    addFieldGrid(layer, 60, 90, 340, 190, 40, false);
    addArrow(layer, 80, 76, 80, 100, COLORS.electric, 2.5);
    addText(layer, 'cp-strong', 87, 98, 'E', 'start', COLORS.electric);
    addText(layer, 'cp-strong', 113, 84, 'B ⊗', 'start', COLORS.field);

    // entrance and exit walls with slits on the centre line
    for (const x of [X_IN - 10, X_OUT + 10]) {
      layer.append(
        svgEl('line', { x1: x, y1: PLATE_TOP - 8, x2: x, y2: LINE_Y - 6, stroke: '#94a3b8', 'stroke-width': 3 }),
        svgEl('line', { x1: x, y1: LINE_Y + 6, x2: x, y2: PLATE_BOTTOM + 8, stroke: '#94a3b8', 'stroke-width': 3 }),
      );
    }

    // path: straight when the forces cancel, otherwise bent toward the stronger force (sketch)
    const straight = isZero(netKn);
    const bend = straight ? 0 : Math.sign(netKn) * (BEND_MIN + ((BEND_MAX - BEND_MIN) * (Math.abs(netKn) - 1)) / (NET_MAX - 1));
    const points: string[] = [`${X_IN - 30},${LINE_Y}`];
    for (let x = X_IN; x <= X_OUT; x += 10) points.push(`${x},${pathY(x, bend).toFixed(1)}`);
    if (straight) points.push(`${X_OUT + 30},${LINE_Y}`);
    layer.append(svgEl('polyline', { class: 'cp-path', points: points.join(' ') }));
    if (!straight) {
      const yEnd = pathY(X_OUT, bend);
      layer.append(svgEl('circle', { cx: X_OUT, cy: yEnd, r: 3, fill: 'none', stroke: COLORS.path, 'stroke-width': 1.5 }));
    }

    // proton with its velocity and the two force arrows (to scale)
    const py = pathY(PARTICLE_X, bend);
    const lenB = magneticKn * PX_PER_KN;
    const lenE = electricKn * PX_PER_KN;
    addArrow(layer, PARTICLE_X, py, PARTICLE_X, py - lenB, COLORS.magnetic, 4);
    addArrow(layer, PARTICLE_X, py, PARTICLE_X, py + lenE, COLORS.electric, 4);
    addArrow(layer, PARTICLE_X + 7, py, PARTICLE_X + 36, py, COLORS.path, 3);
    layer.append(svgEl('circle', { cx: PARTICLE_X, cy: py, r: 6, fill: COLORS.plus, stroke: '#fff', 'stroke-width': 1 }));
    addText(layer, 'cp-strong', PARTICLE_X, py + 3.5, '+', 'middle', '#fff');
    addText(layer, 'cp-strong', PARTICLE_X + 40, py + 4, 'v', 'start', COLORS.path);
    // each force label goes on the side of the arrow that the bent path does not cross
    const magRight = bend < 0;
    const elecRight = bend > 0;
    addText(layer, 'cp-strong', PARTICLE_X + (magRight ? 8 : -8), Math.min(py - lenB, py - 15) + 4, 'F magnet', magRight ? 'start' : 'end', COLORS.magnetic);
    addText(layer, 'cp-strong', PARTICLE_X + (elecRight ? 8 : -8), Math.max(py + lenE, py + 16) + 4, 'F listrik', elecRight ? 'start' : 'end', COLORS.electric);

    addText(layer, 'cp-text', 200, 18, 'Penyaring kecepatan: E ke bawah, B masuk bidang (⊗)', 'middle');
    addText(layer, 'cp-muted', 200, 34, `Proton, E = ${formatNumber(values.electric, 0)} kV/m, B = 0,50 T (tetap), v = ${formatNumber(values.speed, 0)} km/s`, 'middle');
    const verdict = straight
      ? 'Lurus dan lolos celah: v = E/B'
      : netKn > 0
        ? 'Membelok ke atas: gaya magnet menang'
        : 'Membelok ke bawah: gaya listrik menang';
    addText(layer, 'cp-big', 200, 238, verdict, 'middle', straight ? COLORS.path : netKn > 0 ? COLORS.magnetic : COLORS.electric);
    addText(layer, 'cp-text', 200, 256, `Gaya bersih per muatan: vB − E = ${signed3(netKn)} kN/C`, 'middle');
    addText(layer, 'cp-text', 200, 272, `Laju yang lolos: v = E/B = ${sig3(passSpeedKm)} km/s`, 'middle');
    addText(layer, 'cp-muted', 200, 290, 'Panjang panah gaya berskala; lengkungan lintasan hanya skema.', 'middle');
  }

  return {
    update(values: SelectorValues) {
      const electric = values.electric * 1e3; // V/m
      const speed = values.speed * 1e3; // m/s
      const passSpeedKm = selectorSpeed(electric, SELECTOR_FIELD) / 1e3;
      const netKn = selectorNetForcePerCharge(speed, electric, SELECTOR_FIELD) / 1e3;
      const magneticKn = netKn + values.electric; // vB in kN/C
      draw(values, passSpeedKm, netKn, magneticKn);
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
          'Medan listrik dan medan magnet dianggap seragam di antara pelat. Tanda + pada gaya bersih berarti gaya magnet (ke atas) lebih besar, tanda − berarti gaya listrik (ke bawah) lebih besar. Panah gaya digambar dengan skala yang sama (1 kN/C = 1 kV/m); lengkungan lintasan hanya skema. Laju yang lolos tidak bergantung pada massa dan muatan partikel.',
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
