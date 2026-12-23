// Dasar level: a sound source and an observer move along the line joining them in still air. The observer receives
// f' = f (v + vo) / (v - vs) (positive vs: source moving toward the observer; positive vo: observer moving toward the source).
// 3D view: the wavefronts are spheres, drawn where they cut the level plane through the source and the observer. Two of them also show
// the half that rises above the plane. The picture is schematic (not to scale): one front leaves
// the source every EMIT seconds and stays centred on its place of emission, so the spacing ratio ahead/behind equals
// (v - vs) / (v + vs) exactly, and the observer meets fronts at the rate f'/f relative to the source.
import { formatFixed, formatNumber } from '../../../core/format';
import { dopplerFrequency, wavelengthAhead } from '../../../core/physics/doppler';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, SOUND_SPEED, SOUND_SPEED_TEXT, mountSvg, plain, signed } from './view';

const AXIS_Y = 118; // screen height of the line of motion
const PLANE = { x: 192, z: 96 }; // half sizes of the drawn part of the level plane, px
const SOURCE_X = 150; // at the start
const OBSERVER_X = 350;
const OBSERVER_X_LEAVING = 285; // starts closer when it moves away, so the run is long enough
const WAVE_PX = 48; // drawn speed of sound, px/s (schematic)
const EMIT = 1 / 3; // s between two drawn fronts
const REACH = 290; // px, largest drawn front
const LONGEST = 9; // s
const FLASH = 0.16; // s, the observer lights up when a front arrives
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
  );

  const leftLabel = svgEl('text', { class: 'dp-text', x: 10, y: 228 });
  const rightLabel = svgEl('text', { class: 'dp-text', x: 390, y: 228, 'text-anchor': 'end' });
  const heardLabel = svgEl('text', { class: 'dp-strong', x: 200, y: 250, 'text-anchor': 'middle' });
  svg.append(
    leftLabel,
    rightLabel,
    heardLabel,
    svgEl('text', { class: 'dp-muted', x: 200, y: 270, 'text-anchor': 'middle' }, `v = ${SOUND_SPEED_TEXT} m/s (udara 20 °C). Tanda +: bergerak menuju yang lain.`),
    svgEl('text', { class: 'dp-muted', x: 200, y: 288, 'text-anchor': 'middle' }, 'Lingkaran: muka gelombang, skematis (tidak berskala).'),
  );

  const counter = svgEl('text', { class: 'dp-muted', x: 390, y: 14, 'text-anchor': 'end' });
  svg.append(counter);

  const picture = createPicture3d(svg, { cx: 200, cy: AXIS_Y, scale: 1, yaw: 0, pitch: 0.5 }, (view) => {
    const { source, observer, observerStart } = motion();
    const xs = SOURCE_X + source * time - 200;
    const xo = observerStart + observer * time - 200;
    const { x: wide, z: deep } = PLANE;
    view.face([[-wide, 0, deep], [wide, 0, deep], [wide, 0, -deep], [-wide, 0, -deep]], '#1e293b', { opacity: 0.7, bias: BEHIND });
    view.line([[-wide, 0, 0], [wide, 0, 0]], '#94a3b8', 1, { dash: '3 3', bias: BEHIND / 2 });

    // fronts left at t = k EMIT, also before the start, so the wave already fills the picture
    for (let k = Math.floor(time / EMIT); (time - k * EMIT) * WAVE_PX <= REACH; k -= 1) {
      const center = SOURCE_X + source * k * EMIT - 200;
      const radius = (time - k * EMIT) * WAVE_PX;
      if (radius < 1) continue;
      const opacity = 0.9 - (0.65 * radius) / REACH;
      let piece: Vec3[] = [];
      const flush = () => {
        view.line(piece, COLORS.front, 1.5, { opacity, bias: BEHIND / 3 });
        piece = [];
      };
      for (let i = 0; i <= 96; i += 1) {
        const angle = (2 * Math.PI * i) / 96;
        const point: Vec3 = [center + radius * Math.cos(angle), 0, radius * Math.sin(angle)];
        if (Math.abs(point[0]) <= wide && Math.abs(point[2]) <= deep) piece.push(point);
        else flush();
      }
      flush();
      // the upper half of the small spheres: a see-through dome with its two main arcs
      if (radius > 42 || k % 2 !== 0) continue;
      const half = Array.from({ length: 17 }, (_, i) => (Math.PI * i) / 16);
      const { yaw, pitch } = picture.camera;
      const outline = half.map((a): Vec3 => [center + radius * Math.cos(a) * Math.cos(yaw), (radius * Math.sin(a)) / Math.cos(pitch), radius * Math.cos(a) * Math.sin(yaw)]);
      view.face(outline, COLORS.front, { opacity: 0.1 });
      view.line(half.map((a): Vec3 => [center + radius * Math.cos(a), radius * Math.sin(a), 0]), COLORS.front, 1, { opacity: opacity * 0.6 });
      view.line(half.map((a): Vec3 => [center, radius * Math.sin(a), radius * Math.cos(a)]), COLORS.front, 1, { opacity: opacity * 0.6 });
    }

    view.ball([xs, 0, 0], 9, COLORS.source, { bias: 100 });
    view.label([xs, 0, 0], 'dp-text', 'Sumber', { dy: 23 });
    if (heard().sinceArrival < FLASH && time > 0) view.ball([xo, 16, 0], 22, '#facc15', { opacity: 0.45, bias: 90 });
    view.cylinder([xo, 0, 0], 7, 22, COLORS.observer, { bias: 100 });
    view.ball([xo, 29, 0], 7, '#fcd9b6', { bias: 110 });
    view.label([xo, 0, 0], 'dp-text', 'Pengamat', { dy: 20 });
    view.arrow([xs, 18, 0], [xs + current.sourceSpeed * ARROW_PX_PER_MS, 18, 0], COLORS.source, 5, { bias: 200 });
    view.arrow([xo, 48, 0], [xo - current.observerSpeed * ARROW_PX_PER_MS, 48, 0], COLORS.observer, 5, { bias: 200 });
    const speedText = (speed: number) => (speed === 0 ? '0 m/s (diam)' : `${plain(speed)} m/s`);
    // close together, the label of the source moves to its left so it does not run into the observer
    view.label([xs, 18, 0], 'dp-strong', `v_s = ${speedText(current.sourceSpeed)}`, xo - xs < 130 ? { dx: 12, dy: -9, anchor: 'end' } : { dy: -9 });
    view.label([xo, 48, 0], 'dp-strong', `v_o = ${speedText(current.observerSpeed)}`, { dy: -9 });
  }, 'dp-halo', { yaw: 0.35, pitch: [0.3, 0.62] });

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

  /** Number of the front now at the observer, and the time since the last one arrived, s on screen. */
  function heard() {
    const { source, observer, observerStart } = motion();
    // emitted at te with SOURCE_X + source te + c (t - te) = observer place at t
    const heardFront = (at: number) => (SOURCE_X + WAVE_PX * at - (observerStart + observer * at)) / (WAVE_PX - source) / EMIT;
    const front = heardFront(time);
    return {
      met: Math.floor(front) - Math.floor(heardFront(0)),
      sinceArrival: ((front - Math.floor(front)) * EMIT * (WAVE_PX - source)) / (WAVE_PX - observer),
    };
  }

  function drawMotion(): void {
    picture.redraw();
    counter.textContent = time > 0 ? `dipancarkan ${Math.floor(time / EMIT + 1e-9)}, diterima ${heard().met}` : 'Muka gelombang bunyi';
  }

  function update(values: MovingValues): Readout {
    const { frequency, sourceSpeed, observerSpeed } = values;
    const { received, wavelengthRight, wavelengthLeft } = computeMoving(values);

    current = values;
    time = 0;
    drawMotion();
    leftLabel.textContent = `← kiri: λ = ${formatFixed(wavelengthLeft, 3)} m`;
    rightLabel.textContent = `ke arah pengamat: λ = ${formatFixed(wavelengthRight, 3)} m →`;

    const receivedText = formatFixed(received, 1);
    const shift = received - frequency;
    const pitch =
      Math.abs(shift) < 0.05 ? 'sama dengan' : shift > 0 ? 'lebih tinggi dari' : 'lebih rendah dari';
    heardLabel.textContent = `Terdengar f′ = ${receivedText} Hz (${pitch} f)`;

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
      picture.resetView();
      if (current) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
