// Dasar level: water through a pipe that narrows. Continuity: A1 v1 = A2 v2.
// Dots move at the real speed v = Q / A(x); the clock runs in real time.
import { circleArea, flowRate, velocityFromFlow } from '../../../core/physics/flow.js';
import { formatFixed, formatNumber } from '../../../core/format.js';
import { arrowPoints, subLabel, svgEl } from '../../../core/svg.js';
import { PIPE, SECTION_X, createPipe, xPx } from './pipe.js';
import { liquidColor, mountSvg } from './view.js';

const CY = 150;
const ARROW_PX_PER_MS = 8.8; // arrow length per m/s of speed (12.5 m/s, the fastest case, is 110 px)
const ARROW_MAX = 110;

/** Pure physics for this scene: v1 in m/s, d2 (narrow diameter) in cm. Areas in m^2, flow in m^3/s. */
export function computeContinuity({ v1, d2 }) {
  const a1 = circleArea(PIPE.wideDiameter / 100);
  const a2 = circleArea(d2 / 100);
  const flow = flowRate(a1, v1);
  return { a1, a2, flow, v1, v2: velocityFromFlow(flow, a2) };
}

const cm2 = (area) => formatNumber(area * 1e4, 1);

export function createScene(host) {
  const { root, svg } = mountSvg(host, 'Pipa yang menyempit dengan titik air yang bergerak lebih cepat di bagian sempit');
  const pipe = createPipe(svg, { cy: CY });

  const sections = ['wide', 'narrow'].map((name) => {
    const x = xPx(SECTION_X[name]);
    const index = name === 'wide' ? '1' : '2';
    const speedArrow = svgEl('polygon', { class: 'fd-arrow' });
    const speedLabel = subLabel('v', index, { class: 'fd-strong', x, y: CY - 62, 'text-anchor': 'middle' }, ' = ');
    const valueSpan = svgEl('tspan', {});
    speedLabel.append(valueSpan);
    const areaLabel = subLabel('A', index, { class: 'fd-text', x, y: CY + 44, 'text-anchor': 'middle' }, ' = ');
    const areaValue = svgEl('tspan', {});
    areaLabel.append(areaValue);
    const diameterLabel = svgEl('text', { class: 'fd-muted', x, y: CY + 58, 'text-anchor': 'middle' });
    const dim = svgEl('line', { class: 'fd-dim', x1: x, x2: x, y1: CY - 54, y2: CY + 34 });
    svg.append(dim, speedArrow, speedLabel, areaLabel, diameterLabel);
    return { name, x, speedArrow, valueSpan, areaValue, diameterLabel };
  });

  svg.append(
    svgEl('text', { class: 'fd-muted', x: PIPE.x0, y: 22 }, 'Air tawar mengalir ke kanan'),
    svgEl('text', { class: 'fd-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Pipa 8 m; diameter diperbesar. Titik = kecepatan nyata.'),
  );

  let values = null;
  let calc = null;

  function draw() {
    pipe.setGeometry({ narrow: values.d2, flow: calc.flow, color: liquidColor('air') });
    for (const section of sections) {
      const speed = section.name === 'wide' ? calc.v1 : calc.v2;
      const length = Math.min(ARROW_MAX, speed * ARROW_PX_PER_MS);
      section.speedArrow.setAttribute('points', arrowPoints(section.x - length / 2, CY - 44, section.x + length / 2, CY - 44, 5));
      section.valueSpan.textContent = `${formatFixed(speed, 2)} m/s`;
      section.areaValue.textContent = `${cm2(section.name === 'wide' ? calc.a1 : calc.a2)} cm²`;
      section.diameterLabel.textContent = `d = ${formatNumber(section.name === 'wide' ? PIPE.wideDiameter : values.d2, 0)} cm`;
    }
  }

  function readout() {
    return {
      formulaHtml:
        'A<sub>1</sub> · v<sub>1</sub> = A<sub>2</sub> · v<sub>2</sub><br>' +
        `${cm2(calc.a1)} cm² · ${formatFixed(calc.v1, 2)} m/s = ${cm2(calc.a2)} cm² · <b>${formatFixed(calc.v2, 2)}</b> m/s`,
      items: [
        { label: 'Debit (Q = A · v)', value: formatFixed(calc.flow * 1000, 2), unit: 'L/s' },
        { label: 'Luas bagian lebar (A₁)', value: cm2(calc.a1), unit: 'cm²' },
        { label: 'Luas bagian sempit (A₂)', value: cm2(calc.a2), unit: 'cm²' },
        { label: 'Kecepatan di bagian lebar (v₁)', value: formatFixed(calc.v1, 2), unit: 'm/s' },
        { label: 'Kecepatan di bagian sempit (v₂)', value: formatFixed(calc.v2, 2), unit: 'm/s' },
        { label: 'Perbandingan v₂ / v₁', value: formatFixed(calc.v2 / calc.v1, 2), unit: '' },
      ],
      note: 'Air tidak bisa menumpuk atau hilang di dalam pipa, jadi volume yang lewat tiap detik sama di semua bagian. Bagian yang lebih sempit dilewati lebih cepat. Tekan Mulai untuk melihat aliran (1 detik di layar = 1 detik sebenarnya).',
    };
  }

  return {
    update(next) {
      values = next;
      calc = computeContinuity(values);
      draw();
      return readout();
    },
    tick(dt) {
      pipe.tick(dt);
      return readout();
    },
    reset() {
      pipe.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
