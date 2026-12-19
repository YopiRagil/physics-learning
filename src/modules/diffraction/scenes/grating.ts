// Menengah level: a diffraction grating with N lines per millimetre lit by monochromatic light at normal incidence. Every
// bright order m (d sin theta = m lambda, only m lambda < d exists) is drawn as a ray at its true angle to a schematic curved
// screen; distances are not to scale. Positive orders go up, negative orders (mirror images) go down. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import { gratingAngle, gratingSpacing, maxGratingOrder } from '../../../core/physics/diffraction';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { colorName, lightCss, mountSvg } from './view';

const CENTER = { x: 34, y: 146 };
const RADIUS = 116; // px, schematic screen arc
const LABEL_RADIUS = 124;
const LABEL_GAP = 11; // px, smallest vertical gap between order labels
const INFO_X = 205;

export interface GratingValues {
  /** wavelength, nm */
  wavelength: number;
  /** lines per millimetre */
  lines: number;
}

/** Pure physics for this scene: angles in rad and degrees, lengths in m. */
export function computeGrating({ wavelength, lines }: GratingValues) {
  const lambda = wavelength * 1e-9;
  const d = gratingSpacing(lines);
  const maxOrder = maxGratingOrder(lambda, d);
  const orders = Array.from({ length: maxOrder + 1 }, (_, m) => {
    const theta = gratingAngle(lambda, d, m);
    return { m, theta, deg: (theta * 180) / Math.PI };
  });
  return { lambda, d, maxOrder, orders, nextPath: (maxOrder + 1) * lambda };
}

export function createScene(host: HTMLElement): Scene<GratingValues> {
  const { root, svg } = mountSvg(host, 'Kisi difraksi: berkas cahaya terpecah menjadi beberapa orde terang pada sudut tertentu');
  svg.append(svgEl('text', { class: 'df-muted', x: 10, y: 14 }, 'Sudut digambar sesuai; jarak tidak berskala'));

  const arc = svgEl('path', { class: 'df-dash', d: `M ${CENTER.x} ${CENTER.y - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER.x} ${CENTER.y + RADIUS}` });
  const beam = svgEl('polygon');
  const grating = svgEl('g');
  grating.append(svgEl('line', { class: 'df-axis', x1: CENTER.x, x2: CENTER.x, y1: CENTER.y - 22, y2: CENTER.y + 22, 'stroke-width': 2 }));
  for (let y = CENTER.y - 20; y <= CENTER.y + 20; y += 4) grating.append(svgEl('line', { class: 'df-axis', x1: CENTER.x - 3, x2: CENTER.x + 3, y1: y, y2: y }));
  const rays = svgEl('g');
  const labels = svgEl('g');
  svg.append(arc, rays, beam, grating, labels);
  svg.append(svgEl('text', { class: 'df-muted df-halo', x: CENTER.x, y: CENTER.y + 36, 'text-anchor': 'middle' }, 'kisi'));

  const infoLines = Array.from({ length: 11 }, (_, i) => svgEl('text', { class: 'df-text', x: INFO_X, y: 34 + i * 16 }));
  svg.append(...infoLines);
  svg.append(
    svgEl('text', { class: 'df-muted', x: 10, y: 280 }, 'Garis putus-putus: layar skematis. Orde negatif (ke bawah)'),
    svgEl('text', { class: 'df-muted', x: 10, y: 294 }, 'adalah cermin orde positif. Warna hanya perkiraan.'),
  );

  let readout: Readout;

  function update(values: GratingValues): Readout {
    const { wavelength, lines } = values;
    const r = computeGrating(values);
    const color = lightCss(wavelength);
    const name = colorName(wavelength);

    beam.setAttribute('points', arrowPoints(2, CENTER.y, CENTER.x - 4, CENTER.y, 4));
    beam.setAttribute('fill', color);
    rays.replaceChildren();
    for (const order of r.orders) {
      for (const sign of order.m === 0 ? [1] : [1, -1]) {
        const x = CENTER.x + RADIUS * Math.cos(order.theta);
        const y = CENTER.y - sign * RADIUS * Math.sin(order.theta);
        rays.append(
          svgEl('line', { x1: CENTER.x, y1: CENTER.y, x2: x.toFixed(1), y2: y.toFixed(1), stroke: color, 'stroke-width': order.m === 0 ? 2 : 1.2, opacity: 0.75 }),
          svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.2, fill: color }),
        );
      }
    }

    // labels for positive orders, kept apart; the highest order is always labelled
    const labelY = (theta: number): number => CENTER.y - LABEL_RADIUS * Math.sin(theta);
    const picked: number[] = [];
    for (const order of r.orders) {
      const y = labelY(order.theta);
      const last = picked[picked.length - 1];
      if (last === undefined || labelY(r.orders[last].theta) - y >= LABEL_GAP) picked.push(order.m);
      else if (order.m === r.maxOrder) picked[picked.length - 1] = order.m;
    }
    while (picked.length > 1 && labelY(r.orders[picked[picked.length - 2]].theta) - labelY(r.orders[picked[picked.length - 1]].theta) < LABEL_GAP) picked.splice(picked.length - 2, 1);
    labels.replaceChildren(...picked.map((m) => {
      const theta = r.orders[m].theta;
      return svgEl('text', { class: 'df-muted df-halo', x: (CENTER.x + LABEL_RADIUS * Math.cos(theta)).toFixed(1), y: (labelY(theta) + 3.5).toFixed(1) }, `m = ${m}`);
    }));

    const angleLine = (m: number): string => `m = ${m}: θ = ${formatFixed(r.orders[m].deg, 2)}°`;
    const listed = r.maxOrder <= 4 ? r.orders.slice(1).map((o) => angleLine(o.m)) : [angleLine(1), angleLine(2), angleLine(3), '⋮', angleLine(r.maxOrder)];
    const info = [
      `λ = ${formatNumber(wavelength, 0)} nm (${name})`,
      `N = ${formatNumber(lines, 0)} garis/mm`,
      `d = 1 / N = ${formatFixed(r.d * 1e6, 3)} μm`,
      'd sin θ = m λ',
      ...listed,
      `Orde tertinggi: m = ${r.maxOrder}`,
      `${r.maxOrder + 1}λ = ${formatFixed(r.nextPath * 1e6, 3)} μm ≥ d`,
    ];
    infoLines.forEach((line, i) => {
      line.textContent = info[i] ?? '';
      line.setAttribute('class', i === info.length - 2 ? 'df-strong' : i === info.length - 1 ? 'df-muted' : 'df-text');
    });

    const angleText = (m: number): string => (m <= r.maxOrder ? formatFixed(r.orders[m].deg, 2) : '–');
    readout = {
      formulaHtml:
        'd = 1 / N,   d sin θ = m λ,   orde ada bila m λ &lt; d<br>' +
        `d = 1 / ${formatNumber(lines, 0)} mm = ${formatFixed(r.d * 1e6, 3)} μm → sin θ<sub>1</sub> = ${formatNumber(wavelength, 0)} nm / ${formatFixed(r.d * 1e6, 3)} μm = ${formatFixed(Math.sin(r.orders[1].theta), 4)} → θ<sub>1</sub> = <b>${formatFixed(r.orders[1].deg, 2)}</b>°; ` +
        `m<sub>maks</sub> = <b>${r.maxOrder}</b> karena ${r.maxOrder + 1}λ = ${formatFixed(r.nextPath * 1e6, 3)} μm ≥ d`,
      items: [
        { label: 'Panjang gelombang (λ)', value: formatNumber(wavelength, 0), unit: 'nm' },
        { label: 'Garis per milimeter (N)', value: formatNumber(lines, 0), unit: 'garis/mm' },
        { label: 'Jarak antarcelah (d)', value: formatFixed(r.d * 1e6, 3), unit: 'μm' },
        { label: 'Sudut orde 1', value: angleText(1), unit: angleText(1) === '–' ? '' : '°' },
        { label: 'Sudut orde 2', value: angleText(2), unit: angleText(2) === '–' ? '' : '°' },
        { label: 'Sudut orde 3', value: angleText(3), unit: angleText(3) === '–' ? '' : '°' },
        { label: 'Orde tertinggi (m maks)', value: formatNumber(r.maxOrder, 0) },
        { label: 'Sudut orde tertinggi', value: formatFixed(r.orders[r.maxOrder].deg, 2), unit: '°' },
        { label: 'Jumlah garis terang (2 m maks + 1)', value: formatNumber(2 * r.maxOrder + 1, 0) },
        { label: 'Warna (perkiraan)', value: name },
      ],
      note:
        `Kisi ${formatNumber(lines, 0)} garis/mm punya jarak antarcelah ${formatFixed(r.d * 1e6, 3)} μm. Cahaya dari semua celah saling menguatkan hanya pada sudut d sin θ = m λ, ` +
        `jadi tampak ${2 * r.maxOrder + 1} garis terang (orde −${r.maxOrder} sampai ${r.maxOrder}). Orde ${r.maxOrder + 1} tidak ada karena sin θ akan mencapai 1 atau lebih (θ = 90° berarti sejajar kisi, tidak sampai ke layar). ` +
        'Model: cahaya satu warna datang tegak lurus, layar jauh, kisi sangat banyak celah sehingga garisnya tajam.',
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
