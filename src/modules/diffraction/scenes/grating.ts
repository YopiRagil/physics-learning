// Menengah level: a diffraction grating with N lines per millimetre lit by monochromatic light at normal incidence. Every
// bright order m (d sin theta = m lambda, only m lambda < d exists) is drawn as a ray at its true angle to a schematic curved
// screen; distances are not to scale. Positive orders go up, negative orders (mirror images) go down. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import { gratingAngle, gratingSpacing, maxGratingOrder } from '../../../core/physics/diffraction';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { colorName, lightCss, mountSvg } from './view';

const CENTER = { x: 34, y: 146 }; // stage px in the first view
const PIVOT_X = 92; // the picture turns around this place between the grating and the screen
const DEPTH = 22; // px, half the width of the screen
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

  const picture = createPicture3d(svg, { cx: PIVOT_X, cy: CENTER.y, scale: 1, yaw: 0.24, pitch: 0.18 }, (view) => {
    const r = computeGrating(values);
    const color = lightCss(values.wavelength);
    const middle = CENTER.x - PIVOT_X;
    const at = (radius: number, theta: number, z = 0): Vec3 => [middle + radius * Math.cos(theta), radius * Math.sin(theta), z];

    // curved screen: a see-through strip with its two edges
    const angles = Array.from({ length: 19 }, (_, i) => (-Math.PI * 85) / 180 + (i * Math.PI * 170) / 180 / 18);
    for (let i = 0; i + 1 < angles.length; i += 1) {
      view.face([at(RADIUS, angles[i], -DEPTH), at(RADIUS, angles[i + 1], -DEPTH), at(RADIUS, angles[i + 1], DEPTH), at(RADIUS, angles[i], DEPTH)], '#94a3b8', { opacity: 0.16, bias: -300, stroke: 'none' });
    }
    for (const z of [-DEPTH, DEPTH]) view.line(angles.map((a) => at(RADIUS, a, z)), 'var(--c-stage-muted)', 1, { dash: '3 3', bias: -290 });

    for (const order of r.orders) {
      for (const sign of order.m === 0 ? [1] : [1, -1]) {
        const theta = sign * order.theta;
        view.line([at(0, 0), at(RADIUS, theta)], color, order.m === 0 ? 2 : 1.3, { opacity: 0.75, bias: 10 });
        view.line([at(RADIUS, theta, -14), at(RADIUS, theta, 14)], color, 4, { bias: 20 });
      }
    }

    // glass plate whose grooves run along z
    view.line([at(-34, 0), at(-3, 0)], color, 4, { bias: 5 });
    view.box(at(0, 0), [5, 48, 2 * DEPTH], '#7dd3fc', { opacity: 0.45, bias: 30 });
    const face = view.at([0, 0, 1]).x > view.at([0, 0, 0]).x ? -2.7 : 2.7; // the side that is seen
    for (let y = -20; y <= 20; y += 4) view.line([[middle + face, y, -DEPTH + 3], [middle + face, y, DEPTH - 3]], '#e0f2fe', 0.8, { bias: 40 });
    view.label([middle, -24, 0], 'df-muted', 'kisi', { dy: 16 });

    // labels for positive orders, kept apart; the highest order is always labelled
    const labelY = (theta: number): number => -LABEL_RADIUS * Math.sin(theta);
    const picked: number[] = [];
    for (const order of r.orders) {
      const y = labelY(order.theta);
      const last = picked[picked.length - 1];
      if (last === undefined || labelY(r.orders[last].theta) - y >= LABEL_GAP) picked.push(order.m);
      else if (order.m === r.maxOrder) picked[picked.length - 1] = order.m;
    }
    while (picked.length > 1 && labelY(r.orders[picked[picked.length - 2]].theta) - labelY(r.orders[picked[picked.length - 1]].theta) < LABEL_GAP) picked.splice(picked.length - 2, 1);
    for (const m of picked) view.label(at(LABEL_RADIUS, r.orders[m].theta), 'df-muted', `m = ${m}`, { dx: 5, dy: 3.5, anchor: 'start' });
  }, 'df-halo', { yaw: 0.3, pitch: [0.05, 0.32] });

  const infoLines = Array.from({ length: 11 }, (_, i) => svgEl('text', { class: 'df-text', x: INFO_X, y: 34 + i * 16 }));
  svg.append(...infoLines);
  svg.append(
    svgEl('text', { class: 'df-muted', x: 10, y: 280 }, 'Garis putus-putus: layar skematis. Orde negatif (ke bawah)'),
    svgEl('text', { class: 'df-muted', x: 10, y: 294 }, 'adalah cermin orde positif. Warna hanya perkiraan.'),
  );

  let readout: Readout;
  let values: GratingValues;

  function describe(): Readout {
    const { wavelength, lines } = values;
    const r = computeGrating(values);
    const name = colorName(wavelength);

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
    return {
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
  }

  return {
    update(next) {
      values = next;
      readout = describe();
      picture.redraw();
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
