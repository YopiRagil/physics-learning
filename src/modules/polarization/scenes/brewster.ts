// Lanjut level: unpolarised light in air hits a flat lossless dielectric (water, glass or diamond). Fresnel intensity
// reflectances R_s (vibration perpendicular to the plane of incidence) and R_p (in the plane) are shown with the refraction
// angle; at the Brewster angle tan(theta_B) = n2 / n1 the p reflection vanishes and the reflected light is fully s polarised.
// Light goes from air into a denser medium, so total internal reflection never occurs. Ray angles are drawn true to the
// computed values; marks on each ray show the s (dots) and p (ticks) amplitudes relative to each other. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import { brewsterAngle, fresnelReflectance } from '../../../core/physics/polarization';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg, reflectText } from './view';

const N1 = 1;
const HIT = { x: 105, y: 100 };
const RAY = 72; // px
const INFO_X = 215;
const GRAPH = { x0: 40, x1: 380, top: 198, base: 256 };
const MEDIUM: Record<string, string> = { '1.33': 'air', '1.50': 'kaca', '2.42': 'intan' };

const graphX = (deg: number): number => GRAPH.x0 + (deg / 90) * (GRAPH.x1 - GRAPH.x0);
const graphY = (fraction: number): number => GRAPH.base - fraction * (GRAPH.base - GRAPH.top);

export interface BrewsterValues {
  /** incidence angle, degrees */
  incidence: number;
  /** refractive index of the medium, as a string choice '1.33' | '1.50' | '2.42' */
  index: string;
}

/** Pure physics for this scene: angles in degrees, reflectances as fractions of the incident intensity. */
export function computeBrewster({ incidence, index }: BrewsterValues) {
  const n2 = Number(index);
  const reflect = fresnelReflectance(N1, n2, incidence);
  const brewster = brewsterAngle(N1, n2);
  const sum = reflect.s + reflect.p;
  return {
    n2,
    ...reflect,
    brewster,
    angleSum: incidence + reflect.refractionDeg,
    /** degree of polarisation of the reflected light, (R_s - R_p) / (R_s + R_p) */
    polarisation: sum > 0 ? (reflect.s - reflect.p) / sum : 0,
    nearBrewster: Math.abs(incidence - brewster) < 0.5,
  };
}

/** Polarisation marks along a ray from (x0, y0) to (x1, y1): dots for s, ticks across the ray for p, sizes ~ amplitude (0 to 1). */
function rayMarks(x0: number, y0: number, x1: number, y1: number, ampS: number, ampP: number): SVGGElement {
  const group = svgEl('g');
  const dx = x1 - x0;
  const dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  [0.34, 0.5, 0.66, 0.82].forEach((f, i) => {
    const x = x0 + dx * f;
    const y = y0 + dy * f;
    if (i % 2 === 0) {
      const radius = 3 * ampS;
      if (radius >= 0.4) group.append(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: radius.toFixed(2), fill: COLORS.s }));
    } else {
      const half = 7 * ampP;
      if (half >= 0.5) group.append(svgEl('line', { x1: (x + nx * half).toFixed(1), y1: (y + ny * half).toFixed(1), x2: (x - nx * half).toFixed(1), y2: (y - ny * half).toFixed(1), stroke: COLORS.p, 'stroke-width': 2 }));
    }
  });
  return group;
}

/** Amplitudes normalised so the larger of the two is 1 (both 0 when both are 0). */
function normalised(intensityS: number, intensityP: number): [number, number] {
  const a = Math.sqrt(intensityS);
  const b = Math.sqrt(intensityP);
  const max = Math.max(a, b);
  return max > 0 ? [a / max, b / max] : [0, 0];
}

export function createScene(host: HTMLElement): Scene<BrewsterValues> {
  const { root, svg } = mountSvg(host, 'Pantulan cahaya di permukaan bahan bening: reflektansi s dan p terhadap sudut datang, dengan sudut Brewster');

  svg.append(
    svgEl('rect', { x: 10, y: HIT.y, width: 190, height: 76, fill: 'rgba(56,189,248,0.14)' }),
    svgEl('line', { class: 'pl-axis', x1: 10, x2: 200, y1: HIT.y, y2: HIT.y }),
    svgEl('line', { class: 'pl-dash', x1: HIT.x, x2: HIT.x, y1: HIT.y - RAY - 2, y2: HIT.y + RAY + 2 }),
    svgEl('text', { class: 'pl-muted', x: 10, y: 16 }, 'udara (n₁ = 1,00)'),
  );
  const mediumLabel = svgEl('text', { class: 'pl-muted', x: 14, y: HIT.y + 18 });
  const arcs = svgEl('g');
  const rays = svgEl('g');
  svg.append(mediumLabel, arcs, rays);

  const infoLines = Array.from({ length: 7 }, (_, i) => svgEl('text', { class: i === 0 ? 'pl-strong' : 'pl-text', x: INFO_X, y: 30 + i * 15 }));
  svg.append(
    ...infoLines,
    svgEl('text', { class: 'pl-muted', x: INFO_X, y: 146, style: `fill:${COLORS.s}` }, 'titik: getar s (tegak lurus bidang)'),
    svgEl('text', { class: 'pl-muted', x: INFO_X, y: 160, style: `fill:${COLORS.p}` }, 'garis: getar p (di bidang gambar)'),
  );

  // graph of R_s and R_p against the incidence angle for the chosen medium
  const axes = svgEl('g');
  axes.append(
    svgEl('text', { class: 'pl-muted', x: 10, y: 188 }, 'Pantulan (%) terhadap sudut datang (°)'),
    svgEl('text', { class: 'pl-muted', x: 300, y: 188, style: `fill:${COLORS.s}` }, '— Rs'),
    svgEl('text', { class: 'pl-muted', x: 340, y: 188, style: `fill:${COLORS.p}` }, '— Rp'),
    svgEl('line', { class: 'pl-axis', x1: GRAPH.x0, x2: GRAPH.x1, y1: GRAPH.base, y2: GRAPH.base }),
    svgEl('line', { class: 'pl-axis', x1: GRAPH.x0, x2: GRAPH.x0, y1: GRAPH.top, y2: GRAPH.base }),
    svgEl('text', { class: 'pl-muted', x: GRAPH.x0 - 4, y: GRAPH.top + 4, 'text-anchor': 'end' }, '100'),
    svgEl('text', { class: 'pl-muted', x: GRAPH.x0 - 4, y: GRAPH.base + 3, 'text-anchor': 'end' }, '0'),
  );
  for (const deg of [0, 30, 60, 90]) {
    const x = graphX(deg);
    axes.append(
      svgEl('line', { class: 'pl-axis', x1: x, x2: x, y1: GRAPH.base, y2: GRAPH.base + 4 }),
      svgEl('text', { class: 'pl-muted', x, y: GRAPH.base + 14, 'text-anchor': deg === 90 ? 'end' : 'middle' }, formatNumber(deg, 0)),
    );
  }
  const brewsterLine = svgEl('line', { class: 'pl-dash', y1: GRAPH.top, y2: GRAPH.base });
  const brewsterText = svgEl('text', { class: 'pl-muted', y: GRAPH.top + 9, 'text-anchor': 'end' }, 'θB');
  const curveS = svgEl('polyline', { class: 'pl-curve', stroke: COLORS.s });
  const curveP = svgEl('polyline', { class: 'pl-curve', stroke: COLORS.p });
  const marker = svgEl('line', { y1: GRAPH.top, y2: GRAPH.base, stroke: '#f8fafc', 'stroke-width': 1 });
  const dotS = svgEl('circle', { r: 3.5, fill: COLORS.s, stroke: '#f8fafc', 'stroke-width': 1 });
  const dotP = svgEl('circle', { r: 3.5, fill: COLORS.p, stroke: '#f8fafc', 'stroke-width': 1 });
  svg.append(axes, brewsterLine, brewsterText, curveS, curveP, marker, dotS, dotP);
  svg.append(
    svgEl('text', { class: 'pl-muted', x: 10, y: 284 }, 'Bahan bening tanpa serapan; cahaya dari udara ke bahan lebih rapat,'),
    svgEl('text', { class: 'pl-muted', x: 10, y: 297 }, 'jadi tidak ada pantulan total. Sudut sinar digambar sesuai hitungan.'),
  );

  let readout: Readout;
  let curveIndex = '';

  function update(values: BrewsterValues): Readout {
    const { incidence, index } = values;
    const r = computeBrewster(values);
    const nText = formatFixed(r.n2, 2);

    mediumLabel.textContent = `${MEDIUM[index] ?? 'bahan'} (n₂ = ${nText})`;

    // rays: incident, reflected, refracted (angles from the normal, true to the computed values)
    const rad = Math.PI / 180;
    const si = Math.sin(incidence * rad);
    const ci = Math.cos(incidence * rad);
    const st = Math.sin(r.refractionDeg * rad);
    const ct = Math.cos(r.refractionDeg * rad);
    const start = [HIT.x - RAY * si, HIT.y - RAY * ci];
    const reflEnd = [HIT.x + RAY * si, HIT.y - RAY * ci];
    const refrEnd = [HIT.x + RAY * st, HIT.y + RAY * ct];
    const line = (a: number[], b: number[], width: number, opacity: number): SVGLineElement =>
      svgEl('line', { x1: a[0].toFixed(1), y1: a[1].toFixed(1), x2: b[0].toFixed(1), y2: b[1].toFixed(1), stroke: COLORS.beam, 'stroke-width': width.toFixed(2), opacity });
    const head = (a: number[], b: number[]): SVGPolygonElement => {
      // arrowhead at 25 % of the way from a to b, pointing from a to b
      const ux = (b[0] - a[0]) / RAY;
      const uy = (b[1] - a[1]) / RAY;
      const tx = a[0] + (b[0] - a[0]) * 0.25;
      const ty = a[1] + (b[1] - a[1]) * 0.25;
      const pts = [[tx + ux * 5, ty + uy * 5], [tx - ux * 3 - uy * 4, ty - uy * 3 + ux * 4], [tx - ux * 3 + uy * 4, ty - uy * 3 - ux * 4]];
      return svgEl('polygon', { points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill: COLORS.beam });
    };
    // stroke widths scale with the intensity share: incident = RAY_WIDTH, reflected ~ R, refracted ~ 1 - R
    const RAY_WIDTH = 4;
    const [reflS, reflP] = normalised(r.s, r.p);
    const [tranS, tranP] = normalised(1 - r.s, 1 - r.p);
    rays.replaceChildren(
      line(start, [HIT.x, HIT.y], RAY_WIDTH, 0.9),
      line([HIT.x, HIT.y], reflEnd, Math.max(0.8, RAY_WIDTH * r.unpolarised), 0.9),
      line([HIT.x, HIT.y], refrEnd, Math.max(0.8, RAY_WIDTH * (1 - r.unpolarised)), 0.75),
      head(start, [HIT.x, HIT.y]),
      head([HIT.x, HIT.y], reflEnd),
      head([HIT.x, HIT.y], refrEnd),
      rayMarks(HIT.x, HIT.y, start[0], start[1], 1, 1),
      rayMarks(HIT.x, HIT.y, reflEnd[0], reflEnd[1], reflS, reflP),
      rayMarks(HIT.x, HIT.y, refrEnd[0], refrEnd[1], tranS, tranP),
    );
    const arc = (radius: number, fromDeg: number, toDeg: number, below: boolean): SVGPathElement => {
      // arc around the hit point between two angles measured from the normal (up, or down when `below`), x to the left for negative
      const point = (deg: number): string => {
        const x = HIT.x + radius * Math.sin(deg * rad);
        const y = below ? HIT.y + radius * Math.cos(deg * rad) : HIT.y - radius * Math.cos(deg * rad);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      };
      const sweep = below ? 0 : 1;
      return svgEl('path', { d: `M ${point(fromDeg)} A ${radius} ${radius} 0 0 ${sweep} ${point(toDeg)}`, fill: 'none', stroke: '#f8fafc', 'stroke-width': 1, opacity: 0.7 });
    };
    arcs.replaceChildren(...(incidence >= 3 ? [arc(18, -incidence, 0, false), arc(18, 0, r.refractionDeg, true)] : []));

    const info = [
      `Sudut Brewster θB = ${formatFixed(r.brewster, 2)}°`,
      `Sudut datang θ = ${formatNumber(incidence, 0)}°`,
      `Sudut bias = ${formatFixed(r.refractionDeg, 2)}°`,
      `θ + sudut bias = ${formatFixed(r.angleSum, 2)}°`,
      `Pantulan s (Rs) = ${reflectText(r.s)} %`,
      `Pantulan p (Rp) = ${reflectText(r.p)} %`,
      `Tak terpolarisasi (R) = ${reflectText(r.unpolarised)} %`,
    ];
    infoLines.forEach((el, i) => { el.textContent = info[i]; });

    if (curveIndex !== index) {
      curveIndex = index;
      const ptsS: string[] = [];
      const ptsP: string[] = [];
      for (let deg = 0; deg <= 89.5; deg += 0.5) {
        const f = fresnelReflectance(N1, r.n2, deg);
        ptsS.push(`${graphX(deg).toFixed(1)},${graphY(f.s).toFixed(1)}`);
        ptsP.push(`${graphX(deg).toFixed(1)},${graphY(f.p).toFixed(1)}`);
      }
      curveS.setAttribute('points', ptsS.join(' '));
      curveP.setAttribute('points', ptsP.join(' '));
      const bx = graphX(r.brewster).toFixed(1);
      brewsterLine.setAttribute('x1', bx);
      brewsterLine.setAttribute('x2', bx);
      brewsterText.setAttribute('x', (graphX(r.brewster) - 3).toFixed(1));
    }
    const mx = graphX(incidence).toFixed(1);
    marker.setAttribute('x1', mx);
    marker.setAttribute('x2', mx);
    dotS.setAttribute('cx', mx);
    dotS.setAttribute('cy', graphY(r.s).toFixed(1));
    dotP.setAttribute('cx', mx);
    dotP.setAttribute('cy', graphY(r.p).toFixed(1));

    // never show a rounded 100,00 % while R_p is not exactly zero
    const polText = r.polarisation < 1 && r.polarisation * 100 >= 99.995 ? '> 99,99' : formatFixed(r.polarisation * 100, 2);
    readout = {
      formulaHtml:
        'n<sub>1</sub> sin θ = n<sub>2</sub> sin θ<sub>t</sub>,   tan θ<sub>B</sub> = n<sub>2</sub> / n<sub>1</sub>,   ' +
        'R<sub>s</sub> = ((n<sub>1</sub> cos θ − n<sub>2</sub> cos θ<sub>t</sub>) / (n<sub>1</sub> cos θ + n<sub>2</sub> cos θ<sub>t</sub>))²,   ' +
        'R<sub>p</sub> = ((n<sub>2</sub> cos θ − n<sub>1</sub> cos θ<sub>t</sub>) / (n<sub>2</sub> cos θ + n<sub>1</sub> cos θ<sub>t</sub>))²<br>' +
        `θ<sub>B</sub> = arctan(${nText} / 1,00) = <b>${formatFixed(r.brewster, 2)}°</b>;   θ = ${formatNumber(incidence, 0)}°: ` +
        `θ<sub>t</sub> = ${formatFixed(r.refractionDeg, 2)}°, R<sub>s</sub> = <b>${reflectText(r.s)} %</b>, R<sub>p</sub> = <b>${reflectText(r.p)} %</b>`,
      items: [
        { label: 'Sudut datang (θ)', value: formatNumber(incidence, 0), unit: '°' },
        { label: 'Indeks bias bahan (n₂)', value: nText },
        { label: 'Sudut bias (θt)', value: formatFixed(r.refractionDeg, 2), unit: '°' },
        { label: 'Sudut Brewster (θB)', value: formatFixed(r.brewster, 2), unit: '°' },
        { label: 'Pantulan getar s (Rs)', value: reflectText(r.s), unit: '%' },
        { label: 'Pantulan getar p (Rp)', value: reflectText(r.p), unit: '%' },
        { label: 'Pantulan cahaya tak terpolarisasi (R)', value: reflectText(r.unpolarised), unit: '%' },
        { label: 'Derajat polarisasi cahaya pantul', value: polText, unit: '%' },
        { label: 'Sudut datang + sudut bias', value: formatFixed(r.angleSum, 2), unit: '°' },
      ],
      note:
        (incidence === 0
          ? 'Pada datang tegak lurus, getar s dan p dipantulkan sama kuat, jadi cahaya pantul tidak terpolarisasi. '
          : r.nearBrewster
            ? `Sudut datang hampir sama dengan sudut Brewster (${formatFixed(r.brewster, 2)}°): pantulan p hampir nol, jadi cahaya pantul hampir seluruhnya bergetar s (sejajar permukaan). Sinar pantul dan sinar bias hampir tegak lurus. Pada sudut bilangan bulat ini Rp kecil tetapi tidak persis nol. `
            : `Getar s selalu dipantulkan lebih kuat daripada getar p, jadi cahaya pantul sebagian terpolarisasi. Rp tepat nol pada sudut Brewster ${formatFixed(r.brewster, 2)}°. `) +
        'Model: permukaan rata, bahan bening tanpa serapan, cahaya datang dari udara. Karena cahaya masuk ke bahan yang lebih rapat, pantulan total tidak terjadi.',
      done: true,
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
