// Dasar level: a sound source and an observer move along the line joining them in still air. The observer receives
// f' = f (v + vo) / (v - vs) (positive vs: source moving toward the observer; positive vo: observer moving toward the source).
// Static scene: it redraws when a slider changes. The wavefronts are schematic (not to scale): six circles emitted one drawing
// period apart, each centred where the source was when it was emitted, so the spacing ratio ahead/behind equals
// (v - vs) / (v + vs) exactly. The observer is drawn at a fixed place; only its velocity arrow shows its motion.
import { formatFixed, formatNumber } from '../../../core/format';
import { dopplerFrequency, wavelengthAhead } from '../../../core/physics/doppler';
import { arrowPoints, subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, SOUND_SPEED, SOUND_SPEED_TEXT, fmt, mountSvg, plain, signed } from './view';

const AXIS_Y = 118;
const SOURCE_X = 150;
const OBSERVER_X = 350;
const FRONT_COUNT = 6;
const FRONT_STEP_PX = 15; // drawn radius growth per emission period (schematic)
const ARROW_Y = 102;
const ARROW_PX_PER_MS = 0.4; // 100 m/s -> 40 px

export interface MovingValues {
  /** Hz, frequency emitted by the source */
  frequency: number;
  /** m/s, positive toward the observer */
  sourceSpeed: number;
  /** m/s, positive toward the source */
  observerSpeed: number;
}

/** Pure physics for this scene: frequencies in Hz, wavelengths in m. */
export function computeMoving({ frequency, sourceSpeed, observerSpeed }: MovingValues) {
  return {
    soundSpeed: SOUND_SPEED,
    received: dopplerFrequency(frequency, SOUND_SPEED, sourceSpeed, observerSpeed),
    // the observer is on the right: the source moves toward it when sourceSpeed > 0
    wavelengthRight: wavelengthAhead(frequency, SOUND_SPEED, sourceSpeed),
    wavelengthLeft: wavelengthAhead(frequency, SOUND_SPEED, -sourceSpeed),
    wavelengthStill: wavelengthAhead(frequency, SOUND_SPEED, 0),
  };
}

export function createScene(host: HTMLElement): Scene<MovingValues> {
  const { root, svg } = mountSvg(host, 'Muka gelombang bunyi dari sumber yang bergerak menuju atau menjauhi pengamat');
  svg.append(
    svgEl('text', { class: 'dp-muted', x: 10, y: 14 }, 'Sumber dan pengamat pada satu garis, udara diam'),
    svgEl('line', { class: 'dp-guide', x1: 20, x2: 384, y1: AXIS_Y, y2: AXIS_Y }),
  );

  const fronts: SVGCircleElement[] = [];
  for (let k = 1; k <= FRONT_COUNT; k += 1) {
    const circle = svgEl('circle', { class: 'dp-front', cy: AXIS_Y, r: k * FRONT_STEP_PX });
    fronts.push(circle);
    svg.append(circle);
  }

  const sourceArrow = svgEl('polygon', { fill: COLORS.source });
  const observerArrow = svgEl('polygon', { fill: COLORS.observer });
  svg.append(
    sourceArrow,
    observerArrow,
    svgEl('circle', { cx: SOURCE_X, cy: AXIS_Y, r: 8, fill: COLORS.source, stroke: '#7c2d12', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: OBSERVER_X, cy: AXIS_Y - 8, r: 6, fill: COLORS.observer, stroke: '#0c4a6e', 'stroke-width': 1.2 }),
    svgEl('rect', { x: OBSERVER_X - 6, y: AXIS_Y - 1, width: 12, height: 15, rx: 3, fill: COLORS.observer, stroke: '#0c4a6e', 'stroke-width': 1.2 }),
    svgEl('text', { class: 'dp-text dp-halo', x: SOURCE_X, y: AXIS_Y + 26, 'text-anchor': 'middle' }, 'Sumber'),
    svgEl('text', { class: 'dp-text dp-halo', x: OBSERVER_X, y: AXIS_Y + 30, 'text-anchor': 'middle' }, 'Pengamat'),
  );
  const sourceLabel = subLabel('v', 's', { class: 'dp-strong dp-halo', x: SOURCE_X, y: 83, 'text-anchor': 'middle' });
  const observerLabel = subLabel('v', 'o', { class: 'dp-strong dp-halo', x: OBSERVER_X - 6, y: 83, 'text-anchor': 'middle' });
  const leftLabel = svgEl('text', { class: 'dp-text', x: 10, y: 228 });
  const rightLabel = svgEl('text', { class: 'dp-text', x: 390, y: 228, 'text-anchor': 'end' });
  const heard = svgEl('text', { class: 'dp-strong', x: 200, y: 250, 'text-anchor': 'middle' });
  svg.append(
    sourceLabel,
    observerLabel,
    leftLabel,
    rightLabel,
    heard,
    svgEl('text', { class: 'dp-muted', x: 200, y: 270, 'text-anchor': 'middle' }, `v = ${SOUND_SPEED_TEXT} m/s (udara 20 °C). Tanda +: bergerak menuju yang lain.`),
    svgEl('text', { class: 'dp-muted', x: 200, y: 288, 'text-anchor': 'middle' }, 'Lingkaran: muka gelombang, digambar skematis (tidak berskala).'),
  );

  let readout: Readout;

  function setSpeedLabel(label: SVGTextElement, speed: number) {
    // keep the "v" and its subscript tspan, replace the tail
    while (label.childNodes.length > 2) label.lastChild?.remove();
    const tail = speed === 0 ? '\u00a0= 0 m/s (diam)' : `\u00a0= ${plain(speed)} m/s`;
    label.append(svgEl('tspan', { dy: -3 }, tail));
  }

  function setArrow(arrow: SVGPolygonElement, x0: number, x1: number) {
    const points = arrowPoints(x0, ARROW_Y, x1, ARROW_Y, 5);
    arrow.setAttribute('points', points);
    arrow.setAttribute('visibility', points ? 'visible' : 'hidden');
  }

  function update(values: MovingValues): Readout {
    const { frequency, sourceSpeed, observerSpeed } = values;
    const { received, wavelengthRight, wavelengthLeft } = computeMoving(values);

    const drift = sourceSpeed / SOUND_SPEED;
    fronts.forEach((circle, i) => {
      const k = i + 1;
      circle.setAttribute('cx', fmt(SOURCE_X - drift * k * FRONT_STEP_PX));
    });
    setArrow(sourceArrow, SOURCE_X, SOURCE_X + sourceSpeed * ARROW_PX_PER_MS);
    setArrow(observerArrow, OBSERVER_X, OBSERVER_X - observerSpeed * ARROW_PX_PER_MS);
    setSpeedLabel(sourceLabel, sourceSpeed);
    setSpeedLabel(observerLabel, observerSpeed);
    leftLabel.textContent = `← kiri: λ = ${formatFixed(wavelengthLeft, 3)} m`;
    rightLabel.textContent = `ke arah pengamat: λ = ${formatFixed(wavelengthRight, 3)} m →`;

    const receivedText = formatFixed(received, 1);
    const shift = received - frequency;
    const pitch =
      Math.abs(shift) < 0.05 ? 'sama dengan' : shift > 0 ? 'lebih tinggi dari' : 'lebih rendah dari';
    heard.textContent = `Terdengar f′ = ${receivedText} Hz (${pitch} f)`;

    readout = {
      formulaHtml:
        `f′ = f (v + v<sub>o</sub>) / (v − v<sub>s</sub>) = ${formatNumber(frequency, 0)} × (${SOUND_SPEED_TEXT} + ${signed(observerSpeed)}) / (${SOUND_SPEED_TEXT} − ${signed(sourceSpeed)}) = <b>${receivedText}</b> Hz<br>` +
        `λ ke arah pengamat = (v − v<sub>s</sub>) / f = (${SOUND_SPEED_TEXT} − ${signed(sourceSpeed)}) / ${formatNumber(frequency, 0)} = <b>${formatFixed(wavelengthRight, 3)}</b> m`,
      items: [
        { label: 'Frekuensi sumber (f)', value: formatNumber(frequency, 0), unit: 'Hz' },
        { label: 'Laju bunyi di udara 20 °C (v)', value: SOUND_SPEED_TEXT, unit: 'm/s' },
        { label: 'Kecepatan sumber (vₛ, + menuju pengamat)', value: plain(sourceSpeed), unit: 'm/s' },
        { label: 'Kecepatan pengamat (vₒ, + menuju sumber)', value: plain(observerSpeed), unit: 'm/s' },
        { label: 'λ ke arah pengamat', value: formatFixed(wavelengthRight, 3), unit: 'm' },
        { label: 'λ di sisi kiri sumber', value: formatFixed(wavelengthLeft, 3), unit: 'm' },
        { label: 'Frekuensi yang diterima (f′)', value: receivedText, unit: 'Hz' },
        { label: 'Selisih f′ − f', value: plain(shift, 1), unit: 'Hz' },
      ],
      note:
        'Sumber tetap memancarkan frekuensi f; yang berubah adalah frekuensi yang diterima pengamat. Laju bunyi v ditentukan oleh udara, bukan oleh gerak sumber. Gerak sumber merapatkan muka gelombang di depannya (λ lebih pendek), sedangkan gerak pengamat membuatnya menjumpai muka gelombang lebih sering tanpa mengubah λ. Karena itu rumusnya tidak simetris: sumber 30 m/s dan pengamat 30 m/s memberi f′ yang berbeda.',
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
