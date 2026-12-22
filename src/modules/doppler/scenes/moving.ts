// Dasar level: a sound source and an observer move along the line joining them in still air. The observer receives
// f' = f (v + vo) / (v - vs) (positive vs: source moving toward the observer; positive vo: observer moving toward the source).
// Animated 3D view of the ground plane at a slant: the wavefronts are spheres, drawn where they cut that plane, so they look like
// ellipses; along the line of motion lengths are not foreshortened. The picture is schematic (not to scale): one front leaves
// the source every EMIT seconds and stays centred on its place of emission, so the spacing ratio ahead/behind equals
// (v - vs) / (v + vs) exactly, and the observer meets fronts at the rate f'/f relative to the source.
import { formatFixed, formatNumber } from '../../../core/format';
import { dopplerFrequency, wavelengthAhead } from '../../../core/physics/doppler';
import { arrowPoints, subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, SOUND_SPEED, SOUND_SPEED_TEXT, fmt, mountSvg, plain, signed } from './view';

const AXIS_Y = 118;
const SOURCE_X = 150; // at the start
const OBSERVER_X = 350;
const OBSERVER_X_LEAVING = 285; // starts closer when it moves away, so the run is long enough
const WAVE_PX = 48; // drawn speed of sound, px/s (schematic)
const EMIT = 1 / 3; // s between two drawn fronts
const REACH = 290; // px, largest drawn front
const TILT = 0.36; // vertical squeeze of the ground plane
const LONGEST = 9; // s
const FLASH = 0.16; // s, the observer lights up when a front arrives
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
  };
}

export function createScene(host: HTMLElement): Scene<MovingValues> {
  const { root, svg } = mountSvg(host, 'Muka gelombang bunyi dari sumber yang bergerak menuju atau menjauhi pengamat');
  svg.append(
    svgEl('text', { class: 'dp-muted', x: 10, y: 14 }, 'Satu garis lurus, udara diam'),
    svgEl('line', { class: 'dp-guide', x1: 20, x2: 384, y1: AXIS_Y, y2: AXIS_Y }),
  );

  // a nested viewport keeps the large fronts inside the picture area
  const field = svgEl('svg', { x: 0, y: 22, width: 400, height: 190, viewBox: '0 22 400 190' });
  svg.append(field);
  const sourceGroup = svgEl('g');
  const observerGroup = svgEl('g');
  const flash = svgEl('circle', { cx: 0, cy: AXIS_Y, r: 17, fill: '#facc15', opacity: 0 });
  sourceGroup.append(
    svgEl('ellipse', { cx: 0, cy: AXIS_Y + 9, rx: 11, ry: 3.5, fill: '#020617', opacity: 0.5 }),
    svgEl('circle', { cx: 0, cy: AXIS_Y, r: 8, fill: COLORS.source, stroke: '#7c2d12', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: -2.5, cy: AXIS_Y - 3, r: 2.6, fill: '#ffffff', opacity: 0.6 }),
    svgEl('text', { class: 'dp-text dp-halo', x: 0, y: AXIS_Y + 26, 'text-anchor': 'middle' }, 'Sumber'),
  );
  observerGroup.append(
    flash,
    svgEl('ellipse', { cx: 0, cy: AXIS_Y + 15, rx: 10, ry: 3, fill: '#020617', opacity: 0.5 }),
    svgEl('rect', { x: -6, y: AXIS_Y - 1, width: 12, height: 15, rx: 4, fill: COLORS.observer, stroke: '#0c4a6e', 'stroke-width': 1.2 }),
    svgEl('circle', { cx: 0, cy: AXIS_Y - 8, r: 6, fill: COLORS.observer, stroke: '#0c4a6e', 'stroke-width': 1.2 }),
    svgEl('text', { class: 'dp-text dp-halo', x: 0, y: AXIS_Y + 30, 'text-anchor': 'middle' }, 'Pengamat'),
  );

  const sourceArrow = svgEl('polygon', { fill: COLORS.source });
  const observerArrow = svgEl('polygon', { fill: COLORS.observer });
  svg.append(
    sourceArrow,
    observerArrow,
    sourceGroup,
    observerGroup,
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
    svgEl('text', { class: 'dp-muted', x: 200, y: 288, 'text-anchor': 'middle' }, 'Lingkaran: muka gelombang, skematis (tidak berskala), dilihat miring.'),
  );

  const counter = svgEl('text', { class: 'dp-muted', x: 390, y: 14, 'text-anchor': 'end' });
  svg.append(counter);

  let readout: Readout;
  let current: MovingValues;
  let time = 0;

  /** Drawn velocities (px/s) and the start of the observer. */
  function motion() {
    const source = (current.sourceSpeed / SOUND_SPEED) * WAVE_PX;
    const observer = (-current.observerSpeed / SOUND_SPEED) * WAVE_PX;
    return { source, observer, observerStart: observer > 0 ? OBSERVER_X_LEAVING : OBSERVER_X };
  }

  /** The run ends before the two meet or one of them leaves the picture. */
  function isOver(): boolean {
    const { source, observer, observerStart } = motion();
    const xs = SOURCE_X + source * time;
    const xo = observerStart + observer * time;
    return time >= LONGEST || xo - xs < 45 || xs < 22 || xo > 372;
  }

  function drawMotion(): void {
    const { source, observer, observerStart } = motion();
    const xs = SOURCE_X + source * time;
    const xo = observerStart + observer * time;
    field.replaceChildren();
    // fronts left at t = k EMIT, also before the start, so the wave already fills the picture
    for (let k = Math.floor(time / EMIT); (time - k * EMIT) * WAVE_PX <= REACH; k -= 1) {
      const age = time - k * EMIT;
      const center = SOURCE_X + source * k * EMIT;
      const radius = age * WAVE_PX;
      field.append(svgEl('ellipse', { class: 'dp-front', cx: fmt(center), cy: AXIS_Y, rx: fmt(radius), ry: fmt(radius * TILT), style: `opacity:${(0.9 - (0.65 * radius) / REACH).toFixed(2)}` }));
    }
    // number of the front now at the observer: emitted at te with SOURCE_X + source te + c (t - te) = observer place at t
    const heardFront = (at: number) => (SOURCE_X + WAVE_PX * at - (observerStart + observer * at)) / (WAVE_PX - source) / EMIT;
    const front = heardFront(time);
    const met = Math.floor(front) - Math.floor(heardFront(0));
    const sinceArrival = ((front - Math.floor(front)) * EMIT * (WAVE_PX - source)) / (WAVE_PX - observer);
    const lit = sinceArrival < FLASH;
    flash.setAttribute('opacity', lit && time > 0 ? '0.55' : '0');
    sourceGroup.setAttribute('transform', `translate(${fmt(xs)} 0)`);
    observerGroup.setAttribute('transform', `translate(${fmt(xo)} 0)`);
    setArrow(sourceArrow, xs, xs + current.sourceSpeed * ARROW_PX_PER_MS);
    setArrow(observerArrow, xo, xo - current.observerSpeed * ARROW_PX_PER_MS, ARROW_Y - 8);
    // the speed labels follow, kept on the stage and apart from each other
    const left = Math.min(330, Math.max(62, xs));
    sourceLabel.setAttribute('x', fmt(left));
    observerLabel.setAttribute('x', fmt(Math.min(338, Math.max(62, xo - 6))));
    observerLabel.setAttribute('y', xo - xs < 125 ? '66' : '83');
    counter.textContent = time > 0 ? `dipancarkan ${Math.floor(time / EMIT + 1e-9)}, diterima ${met}` : 'Muka gelombang bunyi';
  }

  function setSpeedLabel(label: SVGTextElement, speed: number) {
    // keep the "v" and its subscript tspan, replace the tail
    while (label.childNodes.length > 2) label.lastChild?.remove();
    const tail = speed === 0 ? '\u00a0= 0 m/s (diam)' : `\u00a0= ${plain(speed)} m/s`;
    label.append(svgEl('tspan', { dy: -3 }, tail));
  }

  function setArrow(arrow: SVGPolygonElement, x0: number, x1: number, y = ARROW_Y) {
    const points = arrowPoints(x0, y, x1, y, 5);
    arrow.setAttribute('points', points);
    arrow.setAttribute('visibility', points ? 'visible' : 'hidden');
  }

  function update(values: MovingValues): Readout {
    const { frequency, sourceSpeed, observerSpeed } = values;
    const { received, wavelengthRight, wavelengthLeft } = computeMoving(values);

    current = values;
    time = 0;
    drawMotion();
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
    tick(dt) {
      time += dt;
      drawMotion();
      return { ...readout, done: isOver() };
    },
    reset() {
      time = 0;
    },
    destroy() {
      root.remove();
    },
  };
}
