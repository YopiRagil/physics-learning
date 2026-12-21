// Menengah level: a bead on a frictionless radial rod that turns counter-clockwise at a constant angular speed omega, seen from
// above. A thread along the rod is paid out so the bead moves outward at a constant speed u relative to the rod. In the rotating
// frame (riding on the rod) the bead feels two fictitious forces, the centrifugal force m omega^2 r (outward) and the Coriolis
// force 2 m omega u (perpendicular to u, to the right of the motion), balanced by the real forces: the thread tension T and the
// normal force N of the rod. Seen from outside (inertial frame) the same real forces give the centripetal acceleration
// omega^2 r and the tangential acceleration 2 omega u. Numbers come from core/physics/coriolis.ts. Static scene.
import { centrifugalForce, coriolisForce } from '../../../core/physics/coriolis';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, arrow, fixed, mountSvg, px, rich, sig } from './view';

export interface ForcesValues {
  /** Angular speed of the rod, rad/s (counter-clockwise). */
  omega: number;
  /** Speed of the bead along the rod, m/s. */
  speed: number;
  /** Distance of the bead from the axis, m. */
  radius: number;
  /** Mass of the bead, kg. */
  mass: number;
}

const PIVOT = { x: 50, y: 100 };
const SCALE = 120; // px per metre along the rod
const ROD_LENGTH = 2.25; // m, drawn
const ARROW_MAX = 55; // px for the larger force pair
const ARROW_MIN = 6; // px, so a small non-zero force stays visible
const U_SCALE = 10; // px per m/s for the velocity arrow

/** A fictitious force: dashed outline arrow, so it looks different from the real forces. */
function dashedArrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string): void {
  const points = arrowPoints(x0, y0, x1, y1, 4);
  if (points) layer.append(svgEl('polygon', { points, fill: color, 'fill-opacity': 0.15, stroke: color, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }));
}

export function createScene(host: HTMLElement): Scene<ForcesValues> {
  const { root, svg } = mountSvg(
    host,
    'Batang yang berputar dilihat dari atas dengan manik yang bergerak keluar, panah gaya sentrifugal, gaya Coriolis, gaya normal batang, dan tegangan tali, serta tabel perbandingan kerangka berputar dan kerangka diam',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: ForcesValues) {
      const { omega, speed: u, radius: r, mass: m } = values;
      const fcf = centrifugalForce(m, omega, r);
      const fcor = coriolisForce(m, omega, u);
      const tension = fcf; // the thread holds the bead against the centrifugal force (u constant)
      const normal = fcor; // the rod pushes the bead sideways against the Coriolis force
      const aCentripetal = fcf / m;
      const aTangential = fcor / m;
      const biggest = Math.max(fcf, fcor);
      const len = (f: number) => (f <= 0 ? 0 : Math.max(ARROW_MIN, (ARROW_MAX * f) / biggest));
      layer.replaceChildren();

      // ---- rod seen from above, with the rotation arrow around the axis
      const bx = PIVOT.x + r * SCALE;
      const by = PIVOT.y;
      rich(layer, 'co-muted', 8, 14, 'Batang berputar dilihat dari atas (berlawanan arah jarum jam)');
      layer.append(svgEl('line', { x1: PIVOT.x, y1: PIVOT.y, x2: px(PIVOT.x + ROD_LENGTH * SCALE), y2: PIVOT.y, stroke: COLORS.rod, 'stroke-width': 4, 'stroke-linecap': 'round' }));
      layer.append(svgEl('line', { x1: PIVOT.x, y1: PIVOT.y, x2: px(bx), y2: by, stroke: COLORS.tension, 'stroke-width': 1, 'stroke-dasharray': '2 2' }));
      layer.append(svgEl('circle', { cx: PIVOT.x, cy: PIVOT.y, r: 5, fill: '#0f172a', stroke: COLORS.rod, 'stroke-width': 2 }));
      const arcR = 24;
      const pts: string[] = [];
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI * 0.7 + (Math.PI * 0.9 * i) / 16; // from upper left round the left side to below
        pts.push(`${px(PIVOT.x + arcR * Math.cos(a))},${px(PIVOT.y - arcR * Math.sin(a))}`);
      }
      layer.append(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: COLORS.rotation, 'stroke-width': 2 }));
      const aEnd = Math.PI * 1.6;
      const ex = PIVOT.x + arcR * Math.cos(aEnd);
      const ey = PIVOT.y - arcR * Math.sin(aEnd);
      arrow(layer, ex - 7, ey + 2, ex + 4, ey - 1, COLORS.rotation, 2);
      rich(layer, 'co-text', PIVOT.x - 30, PIVOT.y + 4, 'ω', 'end', COLORS.rotation);
      rich(layer, 'co-small', PIVOT.x, PIVOT.y + 40, `ω = ${fixed(omega, 1)} rad/s`, 'middle', COLORS.rotation);
      rich(layer, 'co-small', (PIVOT.x + bx) / 2, by + 14, `r = ${fixed(r, 1)} m`, 'middle');

      // ---- forces on the bead (rotating frame): real forces solid, fictitious forces dashed
      const lT = Math.min(len(tension), bx - PIVOT.x - 14);
      const lCf = len(fcf);
      const lN = len(normal);
      const lCor = len(fcor);
      arrow(layer, bx, by, bx - lT, by, COLORS.tension, 4);
      dashedArrow(layer, bx, by, bx + lCf, by, COLORS.centrifugal);
      arrow(layer, bx, by, bx, by - lN, COLORS.normal, 4);
      dashedArrow(layer, bx, by, bx, by + lCor, COLORS.coriolis);
      layer.append(svgEl('circle', { cx: px(bx), cy: by, r: 6, fill: COLORS.ball, stroke: '#0f172a', 'stroke-width': 1.2 }));
      if (lT > 0) rich(layer, 'co-text', bx - lT - 4, by + 4, 'T', 'end', COLORS.tension);
      if (lCf > 0) rich(layer, 'co-text', bx + lCf + 4, by + 4, 'F_{sf}', 'start', COLORS.centrifugal);
      if (lN > 0) rich(layer, 'co-text', bx, by - lN - 5, 'N', 'middle', COLORS.normal);
      if (lCor > 0) rich(layer, 'co-text', bx, by + lCor + 13, 'F_{Cor}', 'middle', COLORS.coriolis);
      if (u > 0) {
        arrow(layer, bx + 10, by - 18, bx + 10 + u * U_SCALE, by - 18, COLORS.velocity, 2);
        rich(layer, 'co-small', bx + 14 + u * U_SCALE, by - 15, 'u', 'start', COLORS.velocity);
      } else {
        rich(layer, 'co-small', bx + 10, by - 15, 'u = 0', 'start', COLORS.velocity);
      }

      // ---- comparison of the two frames
      const top = 186;
      layer.append(svgEl('line', { x1: 200, y1: top - 10, x2: 200, y2: 288, stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }));
      rich(layer, 'co-strong', 8, top, 'Kerangka berputar (ikut batang)');
      rich(layer, 'co-muted', 8, top + 16, `F_{sf} = mω²r = ${sig(fcf)} N, ke luar`, 'start', COLORS.centrifugal);
      rich(layer, 'co-muted', 8, top + 31, `F_{Cor} = 2mωu = ${sig(fcor)} N`, 'start', COLORS.coriolis);
      rich(layer, 'co-muted', 8, top + 46, `T = ${sig(tension)} N,  N = ${sig(normal)} N`);
      rich(layer, 'co-small', 8, top + 61, 'gaya semu + gaya nyata = 0:');
      rich(layer, 'co-small', 8, top + 73, 'manik bergerak lurus di batang, u tetap');
      rich(layer, 'co-strong', 208, top, 'Kerangka diam (dari luar)');
      rich(layer, 'co-muted', 208, top + 16, `a_{pusat} = ω²r = ${sig(aCentripetal)} m/s²`);
      rich(layer, 'co-muted', 208, top + 31, `a_{singgung} = 2ωu = ${sig(aTangential)} m/s²`);
      rich(layer, 'co-muted', 208, top + 46, `T = m a_{pusat} = ${sig(tension)} N`, 'start', COLORS.tension);
      rich(layer, 'co-muted', 208, top + 61, `N = m a_{singgung} = ${sig(normal)} N`, 'start', COLORS.normal);
      rich(layer, 'co-small', 208, top + 73, 'tanpa gaya semu, hanya T dan N');
      rich(layer, 'co-small', 200, 297, 'Panah putus-putus: gaya semu. Panah penuh: gaya nyata.', 'middle');

      readout = {
        formulaHtml:
          `F<sub>sentrifugal</sub> = m ω² r = ${fixed(m, 1)} × ${fixed(omega, 1)}² × ${fixed(r, 1)} = <b>${sig(fcf)} N</b> (ke luar)` +
          `<br>F<sub>Coriolis</sub> = 2 m ω u = 2 × ${fixed(m, 1)} × ${fixed(omega, 1)} × ${fixed(u, 1)} = <b>${sig(fcor)} N</b>` +
          `<br>dari luar: a<sub>pusat</sub> = ω² r = <b>${sig(aCentripetal)} m/s²</b>,  a<sub>singgung</sub> = 2 ω u = <b>${sig(aTangential)} m/s²</b>`,
        items: [
          { label: 'Laju sudut batang (ω)', value: fixed(omega, 1), unit: 'rad/s' },
          { label: 'Laju manik terhadap batang (u)', value: fixed(u, 1), unit: 'm/s' },
          { label: 'Jarak manik dari sumbu (r)', value: fixed(r, 1), unit: 'm' },
          { label: 'Massa manik (m)', value: fixed(m, 1), unit: 'kg' },
          { label: 'Gaya sentrifugal, semu (m ω² r)', value: sig(fcf), unit: 'N' },
          { label: 'Gaya Coriolis, semu (2 m ω u)', value: sig(fcor), unit: 'N' },
          { label: 'Tegangan tali (T)', value: sig(tension), unit: 'N' },
          { label: 'Gaya normal batang (N)', value: sig(normal), unit: 'N' },
          { label: 'Percepatan ke pusat dilihat dari luar (ω² r)', value: sig(aCentripetal), unit: 'm/s²' },
          { label: 'Percepatan menyinggung dilihat dari luar (2 ω u)', value: sig(aTangential), unit: 'm/s²' },
        ],
        note:
          (u === 0
            ? 'Manik diam terhadap batang (u = 0): tidak ada gaya Coriolis dan batang tidak perlu mendorong ke samping (N = 0); hanya gaya sentrifugal yang diimbangi tegangan tali. '
            : 'Gaya Coriolis tegak lurus u, ke kanan arah gerak manik karena batang berputar berlawanan arah jarum jam; batang mendorong manik ke arah putaran dengan N yang sama besar. ') +
          'Tali di sepanjang batang diulur dengan laju tetap u, jadi pada saat yang digambar manik bergerak keluar dengan u tetap. Batang licin, jadi hanya mendorong tegak lurus batang. Gaya berat diimbangi dorongan tegak batang; N di layar hanya bagian mendatar. Gaya sentrifugal dan gaya Coriolis hanya muncul bila kita memilih ikut berputar; dari luar, T dan N sendiri memberi percepatan ke pusat dan percepatan menyinggung. Panjang panah sebanding besar gaya, dengan panjang paling kecil 6 px supaya gaya kecil tetap terlihat; panah u digambar terpisah.',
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
