// Menengah level: total change of speed, divided by the speed on the first orbit, against the radius ratio r2/r1. Two curves: the
// two-burn Hohmann transfer and the three-burn bi-elliptic transfer with a very distant intermediate point. An inset enlarges the
// region where the curves cross. Beside the graphs, a 3D picture shows the Earth, both orbits and the transfer ellipse at the chosen
// ratio, to scale. Physics: core/physics/hohmann.ts (mu = 1 and r1 = 1 give the ratio directly, because v1 = 1).
import { EARTH_RADIUS, MU_EARTH, biEllipticTotal, hohmann } from '../../../core/physics/hohmann';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { lineAround, litBall } from '../../../core/globe3d';
import { COLORS, ORBIT_LIMITS, ORIGIN, dot, drawTransfer, fixed, km, kms, label, legend, mountSvg, orbitCamera, pathData, px, signedKms, type Point } from './view';

export interface RatioValues {
  /** Altitude of the first orbit, km. */
  r1: number;
  /** Radius ratio r2/r1, measured from the Earth's centre. */
  ratio: number;
}

/** Distance of the intermediate point in units of r1: far enough to stand for "infinitely far". */
const FAR = 1e9;
/** Ratio above which a bi-elliptic transfer with a far enough intermediate point needs less than Hohmann (found numerically). */
const THRESHOLD_FAR = 11.94;
/** Ratio above which every intermediate point beyond r2 needs less than Hohmann (found numerically). */
const THRESHOLD_ALL = 15.58;

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  qMin: number;
  qMax: number;
  vMin: number;
  vMax: number;
}

const MAIN: Box = { x0: 186, x1: 388, y0: 50, y1: 150, qMin: 1, qMax: 20, vMin: 0, vMax: 0.7 };
const INSET: Box = { x0: 186, x1: 388, y0: 188, y1: 288, qMin: 10, qMax: 20, vMin: 0.49, vMax: 0.57 };

/** Radius of the target orbit in the 3D picture, px. */
const PICTURE_RADIUS = 72;

const hohmannShare = (q: number): number => hohmann(1, 1, q).total;
const biEllipticShare = (q: number): number => biEllipticTotal(1, 1, q, FAR);

function place(box: Box, q: number, v: number): Point {
  return {
    x: box.x0 + ((q - box.qMin) / (box.qMax - box.qMin)) * (box.x1 - box.x0),
    y: box.y1 - ((v - box.vMin) / (box.vMax - box.vMin)) * (box.y1 - box.y0),
  };
}

function curve(layer: SVGElement, box: Box, f: (q: number) => number, color: string): void {
  const points: Point[] = [];
  for (let i = 0; i <= 240; i++) {
    const q = box.qMin + ((box.qMax - box.qMin) * i) / 240;
    if (q <= 1) continue; // both orbits equal: no transfer
    const v = f(q);
    if (v >= box.vMin && v <= box.vMax) points.push(place(box, q, v));
  }
  layer.append(svgEl('path', { class: 'hm-curve', d: pathData(points), stroke: color }));
}

function verticalLine(layer: SVGElement, x: number, y0: number, y1: number): void {
  layer.append(svgEl('line', { class: 'hm-guide', x1: px(x), x2: px(x), y1: px(y0), y2: px(y1) }));
}

export function createScene(host: HTMLElement): Scene<RatioValues> {
  const { root, svg } = mountSvg(
    host,
    'Orbit awal, elips transfer dan orbit tujuan mengelilingi Bumi, dengan grafik Δv total dibagi laju orbit awal terhadap rasio jari-jari, untuk transfer Hohmann dan transfer bi-elips',
  );
  const under = svgEl('g');
  const guides = svgEl('g');
  const insetLayer = svgEl('g');
  const markers = svgEl('g');
  svg.append(under, guides, insetLayer, markers);

  // ---- main graph
  label(under, 'hm-strong', 287, 13, 'Δv total / v₁ terhadap rasio r₂/r₁', 'middle');
  legend(under, 186, 28, COLORS.transfer, 'Hohmann');
  legend(under, 186, 41, COLORS.second, 'bi-elips, titik antara sangat jauh');
  for (let k = 0; k <= 6; k += 2) {
    const p = place(MAIN, 1, k / 10);
    under.append(svgEl('line', { class: 'hm-grid', x1: MAIN.x0, x2: MAIN.x1, y1: px(p.y), y2: px(p.y) }));
    label(under, 'hm-muted', MAIN.x0 - 5, p.y + 3.5, fixed(k / 10, 1), 'end');
  }
  for (const q of [1, 5, 10, 15, 20]) {
    const p = place(MAIN, q, 0);
    under.append(svgEl('line', { class: 'hm-axis', x1: px(p.x), x2: px(p.x), y1: MAIN.y1, y2: MAIN.y1 + 4 }));
    label(under, 'hm-muted', p.x, MAIN.y1 + 14, String(q), 'middle');
  }
  under.append(svgEl('path', { class: 'hm-axis', d: `M${MAIN.x0} ${MAIN.y0} V${MAIN.y1} H${MAIN.x1}` }));
  label(under, 'hm-muted', 287, 178, 'rasio jari-jari orbit r₂/r₁ (dari pusat Bumi)', 'middle');
  for (const [q, text] of [[THRESHOLD_FAR, '11,94'], [THRESHOLD_ALL, '15,58']] as const) {
    const p = place(MAIN, q, hohmannShare(q));
    verticalLine(under, p.x, MAIN.y0 + 13, p.y);
    label(under, 'hm-muted', p.x, MAIN.y0 + 9, text, 'middle');
  }
  curve(under, MAIN, biEllipticShare, COLORS.second);
  curve(under, MAIN, hohmannShare, COLORS.transfer);

  // ---- inset
  insetLayer.append(svgEl('rect', { class: 'hm-inset', x: INSET.x0, y: INSET.y0, width: INSET.x1 - INSET.x0, height: INSET.y1 - INSET.y0 }));
  for (const q of [THRESHOLD_FAR, THRESHOLD_ALL]) verticalLine(insetLayer, place(INSET, q, 0.5).x, INSET.y0 + 17, INSET.y1 - 15);
  curve(insetLayer, INSET, biEllipticShare, COLORS.second);
  curve(insetLayer, INSET, hohmannShare, COLORS.transfer);
  label(insetLayer, 'hm-muted', INSET.x0 + 5, INSET.y0 + 12, 'diperbesar: 10–20, tinggi 0,49–0,57');
  label(insetLayer, 'hm-muted', INSET.x0 + 5, INSET.y1 - 5, '10');
  label(insetLayer, 'hm-muted', INSET.x1 - 5, INSET.y1 - 5, '20', 'end');
  label(insetLayer, 'hm-muted', place(INSET, THRESHOLD_FAR, 0.5).x, INSET.y1 - 5, '11,94', 'middle');
  label(insetLayer, 'hm-muted', place(INSET, THRESHOLD_ALL, 0.5).x, INSET.y1 - 5, '15,58', 'middle');

  // ---- picture of the transfer
  label(under, 'hm-strong', 8, 13, 'Orbit pada rasio ini');
  legend(under, 8, 222, COLORS.orbit1, 'orbit awal (r₁)');
  legend(under, 8, 237, COLORS.transfer, 'elips transfer Hohmann');
  legend(under, 8, 252, COLORS.orbit2, 'orbit tujuan (r₂)');
  label(under, 'hm-muted', 8, 278, 'Skala jarak dan Bumi sesuai.');

  let values: RatioValues = { r1: 400, ratio: 6.2 };

  const camera = { ...orbitCamera(), cx: 82, cy: 112 };
  const picture = createPicture3d(svg, camera, (view) => {
    const r1 = EARTH_RADIUS + values.r1 * 1000;
    const r2 = r1 * values.ratio;
    const scale = PICTURE_RADIUS / r2;
    litBall(view, camera, ORIGIN, EARTH_RADIUS * scale, 'lamp', COLORS.earth);
    lineAround(view, ORIGIN, arc(ORIGIN, r1 * scale, 0, 2 * Math.PI, 'level'), COLORS.orbit1, 1.5);
    lineAround(view, ORIGIN, arc(ORIGIN, PICTURE_RADIUS, 0, 2 * Math.PI, 'level'), COLORS.orbit2, 1.5);
    drawTransfer(view, MU_EARTH, r1, r2, hohmann(MU_EARTH, r1, r2).time, scale);
  }, 'hm-halo', ORBIT_LIMITS);
  const ratioLabel = svgEl('text', { class: 'hm-text', x: 82, y: 203, 'text-anchor': 'middle' });
  svg.append(ratioLabel);

  function draw(): Readout {
    const q = values.ratio;
    const r1 = EARTH_RADIUS + values.r1 * 1000;
    const r2 = r1 * q;
    const orbit = hohmann(MU_EARTH, r1, r2);
    const share = hohmannShare(q);
    const far = biEllipticShare(q);

    picture.redraw();
    ratioLabel.textContent = `r₂/r₁ = ${fixed(q, 1)}`;
    guides.replaceChildren();
    markers.replaceChildren();
    const p = place(MAIN, q, share);
    verticalLine(guides, p.x, p.y, MAIN.y1);
    dot(markers, p, 5, COLORS.craft);
    if (q >= INSET.qMin) dot(markers, place(INSET, q, share), 4, COLORS.craft);
    // the free space is to the right of the rising part and below the flat part (below both curves after they cross)
    const right = p.x > 340;
    label(markers, 'hm-strong', p.x + (right ? -7 : 9), p.y + (q < 1.6 ? -6 : q > 11 ? 24 : 17), fixed(share, 4), right ? 'end' : 'start');

    const verdict =
      q < THRESHOLD_FAR
        ? 'Pada rasio ini transfer Hohmann membutuhkan Δv lebih kecil daripada transfer bi-elips mana pun.'
        : q < THRESHOLD_ALL
          ? 'Pada rasio ini transfer bi-elips membutuhkan Δv sedikit lebih kecil daripada Hohmann, tetapi hanya bila titik antaranya cukup jauh.'
          : 'Pada rasio ini transfer bi-elips membutuhkan Δv lebih kecil daripada Hohmann untuk semua titik antara yang lebih jauh dari r₂.';
    return {
      formulaHtml:
        `v = √(μ (2/r − 1/a)),  a = (r<sub>1</sub> + r<sub>2</sub>) / 2 = <b>${km(orbit.a)} km</b>` +
        `<br>Δv<sub>1</sub> = ${kms(orbit.vDepart)} − ${kms(orbit.v1)} = <b>${kms(orbit.dv1)} km/s</b>,  ` +
        `Δv<sub>2</sub> = ${kms(orbit.v2)} − ${kms(orbit.vArrive)} = <b>${kms(orbit.dv2)} km/s</b>` +
        `<br>Δv total / v<sub>1</sub> = ${kms(orbit.total)} / ${kms(orbit.v1)} = <b>${fixed(share, 4)}</b>`,
      items: [
        { label: 'Jari-jari orbit awal (r₁)', value: km(r1), unit: 'km' },
        { label: 'Jari-jari orbit tujuan (r₂)', value: km(r2), unit: 'km' },
        { label: 'Laju di orbit awal (v₁)', value: kms(orbit.v1), unit: 'km/s' },
        { label: 'Laju di perigee elips', value: kms(orbit.vDepart), unit: 'km/s' },
        { label: 'Laju di apogee elips', value: kms(orbit.vArrive), unit: 'km/s' },
        { label: 'Laju di orbit tujuan (v₂)', value: kms(orbit.v2), unit: 'km/s' },
        { label: 'Pembakaran 1 (Δv₁)', value: signedKms(orbit.dv1), unit: 'km/s' },
        { label: 'Pembakaran 2 (Δv₂)', value: signedKms(orbit.dv2), unit: 'km/s' },
        { label: 'Δv total Hohmann', value: kms(orbit.total), unit: 'km/s' },
        { label: 'Δv total / v₁ (Hohmann)', value: fixed(share, 4) },
        { label: 'Δv total / v₁ (bi-elips, titik antara sangat jauh)', value: fixed(far, 4) },
        { label: 'Lama transfer Hohmann', value: fixed(orbit.time / 3600, 3), unit: 'jam' },
      ],
      note:
        `${verdict} Batasnya sekitar rasio 11,94 (titik antara sangat jauh) dan 15,58 (semua titik antara). ` +
        'Harga transfer bi-elips adalah waktu tempuh yang jauh lebih lama. Pembakaran dianggap sesaat dan searah atau berlawanan arah gerak, orbit lingkaran sebidang.',
    };
  }

  return {
    update(next: RatioValues) {
      values = next;
      return draw();
    },
    tick() {
      return draw();
    },
    reset() {
      picture.resetView();
      draw();
    },
    destroy() {
      root.remove();
    },
  };
}
