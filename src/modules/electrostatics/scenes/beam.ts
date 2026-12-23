// Lanjut level: a charged particle (electron or proton) is accelerated from rest by a potential difference V, then
// deflected by two parallel plates (a simple cathode-ray tube). Positions follow closed-form motion (x = a t^2 / 2 in the
// accelerating gap, constant horizontal speed afterwards, y = a_y t^2 / 2 between the plates, then a straight line).
// Real times are nanoseconds, so the animation is slowed down by a factor shown on screen.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, PROTON_MASS, SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { beamDeflection, energyGain, joulesToElectronvolts, type BeamResult } from '../../../core/physics/electric';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

// Fixed tube geometry, in m (stated on the page).
const GUN_GAP = 0.02;
const PLATE_LENGTH = 0.04;
const PLATE_GAP = 0.02;
const SCREEN_DISTANCE = 0.1;

type ParticleId = 'elektron' | 'proton';
interface ParticleKind {
  id: ParticleId;
  name: string;
  charge: number;
  mass: number;
}

/** Slider values of this level (keys are the slider ids in the manifest; particle is a choice slider). */
export interface BeamValues {
  particle: string;
  accelVoltage: number;
  deflectVoltage: number;
}

const PARTICLES: Record<ParticleId, ParticleKind> = {
  elektron: { id: 'elektron', name: 'Elektron', charge: -ELEMENTARY_CHARGE, mass: ELECTRON_MASS },
  proton: { id: 'proton', name: 'Proton', charge: ELEMENTARY_CHARGE, mass: PROTON_MASS },
};

// Drawing geometry in world px, x from the middle of the stage and y up from the axis of the tube. One scale for both axes, so
// the picture is to scale.
const PX_PER_M = 2100;
const X_CATHODE = -170;
const X_ANODE = X_CATHODE + GUN_GAP * PX_PER_M;
const X_PLATE_END = X_ANODE + PLATE_LENGTH * PX_PER_M;
const X_SCREEN = X_PLATE_END + SCREEN_DISTANCE * PX_PER_M;
const X_PLATE_CENTER = (X_ANODE + X_PLATE_END) / 2;
const HALF_GAP_PX = (PLATE_GAP * PX_PER_M) / 2;
const DURATION = 4; // s of real (screen) time for one run

const pxX = (xMeters: number): number => X_CATHODE + xMeters * PX_PER_M;
const DEPTH = 22; // px, half the depth of the plates
const SCREEN = { half: 109, depth: 30, thickness: 5 }; // px
const point = ({ x, y }: { x: number; y: number }): Vec3 => [pxX(x), y * PX_PER_M, 0];

/** Result of computeBeam: the particle kind, everything beamDeflection returns, plus energies and the slow-down factor. */
export interface BeamCalc extends BeamResult {
  kind: ParticleKind;
  energy: number;
  energyEv: number;
  slowdown: number;
}

/** Pure physics for this scene. particle is 'elektron' or 'proton'; accelVoltage and deflectVoltage in V. */
export function computeBeam({ particle, accelVoltage, deflectVoltage }: BeamValues): BeamCalc {
  const kind = (PARTICLES as Record<string, ParticleKind | undefined>)[particle];
  if (!kind) throw new RangeError(`unknown particle "${particle}"`);
  const beam = beamDeflection({
    charge: kind.charge,
    mass: kind.mass,
    accelVoltage,
    deflectVoltage,
    plateLength: PLATE_LENGTH,
    plateGap: PLATE_GAP,
    screenDistance: SCREEN_DISTANCE,
    gunGap: GUN_GAP,
  });
  const energy = energyGain(kind.charge, accelVoltage);
  return { kind, ...beam, energy, energyEv: joulesToElectronvolts(energy), slowdown: DURATION / beam.totalTime };
}

/** Position (m, from the cathode; y up) and phase of the particle after real time tau (s), tau clamped to the flight. */
export function positionAt(calc: BeamCalc, tau: number): { x: number; y: number; phase: 'gun' | 'plates' | 'drift' } {
  const time = Math.min(Math.max(tau, 0), calc.totalTime);
  if (time <= calc.gunTime) {
    // Uniform acceleration from rest over GUN_GAP: reaches speed v after gunTime, so x = (v / gunTime) t^2 / 2.
    return { x: 0.5 * (calc.speed / calc.gunTime) * time * time, y: 0, phase: 'gun' };
  }
  if (time <= calc.gunTime + calc.timeInPlates) {
    const s = time - calc.gunTime;
    return { x: GUN_GAP + calc.speed * s, y: 0.5 * calc.acceleration * s * s, phase: 'plates' };
  }
  const s = time - calc.gunTime - calc.timeInPlates;
  return {
    x: GUN_GAP + PLATE_LENGTH + calc.speed * s,
    y: calc.exitDeflection + calc.exitVerticalSpeed * s,
    phase: 'drift',
  };
}

const signedFixed = (value: number, digits: number): string => `${value > 0 ? '+' : ''}${formatFixed(value, digits)}`;
const polarityColor = (sign: number): string => (sign > 0 ? COLORS.positive : sign < 0 ? COLORS.negative : COLORS.neutral);
const polarityText = (sign: number): string => (sign > 0 ? '+' : sign < 0 ? '−' : '0');

export function createScene(host: HTMLElement): Scene<BeamValues> {
  const { root, svg } = mountSvg(host, 'Partikel bermuatan dipercepat lalu dibelokkan dua pelat sejajar menuju layar');

  const timeLabel = svgEl('text', { class: 'es-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'es-muted', x: 390, y: 31, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'es-muted', x: 10, y: 18 }, 'Dipercepat lalu dibelokkan (berskala)'),
    timeLabel,
    slowLabel,
    svgEl('text', { class: 'es-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Garis putus: arah keluar pelat, diperpanjang ke tengah pelat'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: BeamValues;
  let calc!: BeamCalc;
  let t = 0; // screen time, 0..DURATION
  let done = false;

  const tauNow = () => (Math.min(t, DURATION) / DURATION) * calc.totalTime;

  const picture = createPicture3d(svg, { cx: 200, cy: 156, scale: 1, yaw: 0.24, pitch: 0.14 }, (view) => {
    const gunSign = -Math.sign(calc.kind.charge); // left electrode: negative for an electron, positive for a proton
    const topSign = Math.sign(values.deflectVoltage);
    const sign = (at: Vec3, polarity: number, dy: number) => view.label(at, 'es-strong', polarityText(polarity), { dy, fill: polarityColor(polarity) });
    // the gun: a full plate and a plate with a slit
    view.box([X_CATHODE - 2, 0, 0], [4, 56, 2 * DEPTH], polarityColor(gunSign));
    for (const side of [1, -1]) view.box([X_ANODE - 2, side * 16.5, 0], [4, 23, 2 * DEPTH], polarityColor(-gunSign), { bias: side * -0.1 });
    sign([X_CATHODE, 28, 0], gunSign, -9);
    sign([X_ANODE, 28, 0], -gunSign, -9);
    view.label([(X_CATHODE + X_ANODE) / 2, -28, DEPTH], 'es-muted', `V = ${formatNumber(values.accelVoltage, 0)} V`, { dy: 16 });
    // the two plates
    for (const side of [1, -1]) view.box([X_PLATE_CENTER + 2, side * (HALF_GAP_PX + 2), 0], [X_PLATE_END - X_ANODE - 4, 4, 2 * DEPTH], polarityColor(side * topSign));
    sign([X_PLATE_CENTER, HALF_GAP_PX + 4, -DEPTH], topSign, -7);
    sign([X_PLATE_CENTER, -HALF_GAP_PX - 4, DEPTH], -topSign, 14);
    view.label([X_PLATE_CENTER, -HALF_GAP_PX - 4, DEPTH], 'es-muted', `V_d = ${values.deflectVoltage > 0 ? '+' : ''}${formatNumber(values.deflectVoltage, 0)} V`, { dy: 42 });

    // the screen with its scale in cm on the near edge
    view.box([X_SCREEN + SCREEN.thickness / 2, 0, 0], [SCREEN.thickness, 2 * SCREEN.half, 2 * SCREEN.depth], '#475569', { bias: -300 });
    for (let n = -5; n <= 5; n += 1) {
      const y = n * 0.01 * PX_PER_M;
      view.line([[X_SCREEN, y, SCREEN.depth], [X_SCREEN, y, SCREEN.depth - (n % 2 === 0 ? 2 * SCREEN.depth : 14)]], '#cbd5e1', n % 2 === 0 ? 0.7 : 1, { bias: -200, opacity: 0.7 });
      if (n % 2 === 0) view.label([X_SCREEN, y, -SCREEN.depth], 'es-muted', n > 0 ? `+${n}` : String(n), { dx: -4, dy: 3.5, anchor: 'end' });
    }
    view.label([X_SCREEN, -SCREEN.half, 0], 'es-muted', 'layar (cm)', { dy: 15 });

    view.line([[X_CATHODE, 0, 0], [X_SCREEN, 0, 0]], 'var(--c-stage-muted)', 1, { dash: '3 3', bias: 50 });
    const impact = point({ x: GUN_GAP + PLATE_LENGTH + SCREEN_DISTANCE, y: calc.screenDeflection });
    if (Math.abs(calc.screenDeflection) >= 1e-9) view.line([[X_PLATE_CENTER, 0, 0], impact], 'var(--c-stage-muted)', 1, { dash: '2 3', bias: 50 });

    const tau = tauNow();
    const steps = 80;
    view.line(Array.from({ length: steps + 1 }, (_, i) => point(positionAt(calc, (tau * i) / steps))), 'var(--c-trail)', 2.2, { bias: 60 });
    view.ball(point(positionAt(calc, tau)), 5, COLORS.total, { bias: 70 });
    // Placed left of the screen's tick labels so it never covers them.
    if (t >= DURATION) view.label(impact, 'es-strong', `Y = ${signedFixed(calc.screenDeflection * 1000, 1)} mm`, { dx: -42, dy: calc.screenDeflection >= 0 ? -10 : 18, anchor: 'end' });
  }, 'es-halo', { yaw: 0.34, pitch: [0.04, 0.18] });

  function draw(): void {
    picture.redraw();
    slowLabel.textContent = `τ = waktu sebenarnya, gerak diperlambat ≈ ${formatSci(calc.slowdown, 1)} kali`;
    timeLabel.textContent = `τ = ${formatFixed(tauNow() * 1e9, 1)} ns`;
  }

  function readout(): Readout {
    const tau = tauNow();
    const phase = positionAt(calc, tau).phase;
    done = t >= DURATION;
    const name = calc.kind.name.toLowerCase();
    let note: string;
    if (done) note = `${calc.kind.name} sampai di layar. `;
    else if (t === 0) note = 'Tekan Mulai untuk melepas partikel. ';
    else note = { gun: `${calc.kind.name} dipercepat di celah antara dua elektroda. `, plates: `${calc.kind.name} sedang melewati pelat dan dibelokkan. `, drift: `${calc.kind.name} meluncur lurus ke layar dengan kecepatan konstan. ` }[phase];
    const direction = values.deflectVoltage === 0
      ? 'Tegangan pelat nol: tidak ada medan di antara pelat, jadi lintasan lurus. '
      : `Pelat ${values.deflectVoltage > 0 ? 'atas' : 'bawah'} bermuatan positif, jadi ${name} dibelokkan ${calc.screenDeflection > 0 ? 'ke atas' : 'ke bawah'} (${calc.kind.charge < 0 ? 'muatan negatif ditarik ke pelat positif' : 'muatan positif ditarik ke pelat negatif'}). `;
    const f = (n: number, d = 2): string => formatFixed(n, d);
    return {
      formulaHtml:
        '|Y| = |V<sub>d</sub>| · ℓ · (ℓ/2 + L) / (2 d V)<br>' +
        `|Y| = (${formatNumber(Math.abs(values.deflectVoltage), 0)} V · ${f(PLATE_LENGTH, 3)} m · ${f(PLATE_LENGTH / 2 + SCREEN_DISTANCE, 3)} m) / (2 · ${f(PLATE_GAP, 3)} m · ${formatNumber(values.accelVoltage, 0)} V) = <b>${f(Math.abs(calc.screenDeflection) * 1000, 1)}</b> mm`,
      items: [
        { label: 'Partikel', value: calc.kind.name, unit: '' },
        { label: 'Energi kinetik sesudah dipercepat (|q| V)', value: formatNumber(calc.energyEv, 0), unit: 'eV' },
        { label: '…dalam joule', value: formatSci(calc.energy, 2), unit: 'J' },
        { label: 'Kecepatan (v = √(2 |q| V / m))', value: formatSci(calc.speed, 2), unit: 'm/s' },
        { label: 'Kecepatan terhadap cahaya (v / c)', value: f(calc.speed / SPEED_OF_LIGHT, 4), unit: '' },
        { label: 'Medan antar pelat (E = V_d / d)', value: formatNumber(Math.abs(calc.field), 0), unit: calc.field === 0 ? 'V/m' : `V/m, ke arah ${calc.field > 0 ? 'bawah' : 'atas'}` },
        { label: 'Percepatan di pelat (|q| E / m)', value: calc.acceleration === 0 ? '0' : formatSci(Math.abs(calc.acceleration), 2), unit: 'm/s²' },
        { label: 'Lama di dalam pelat (ℓ / v)', value: f(calc.timeInPlates * 1e9, 2), unit: 'ns' },
        { label: 'Simpangan keluar pelat (y)', value: signedFixed(calc.exitDeflection * 1000, 2), unit: 'mm' },
        { label: 'Simpangan di layar (Y)', value: signedFixed(calc.screenDeflection * 1000, 2), unit: 'mm' },
      ],
      note: `${note}${direction}Simpangan Y tidak bergantung pada massa maupun besar muatan, hanya pada V_d / V dan ukuran tabung. Gerak diperlambat sekitar ${formatSci(calc.slowdown, 1)} kali agar terlihat; waktu sebenarnya hanya sekitar ${formatFixed(calc.totalTime * 1e9, 1)} ns.`,
      done,
    };
  }

  return {
    update(next: BeamValues): Readout {
      values = next;
      calc = computeBeam(values);
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      if (!done) {
        t = Math.min(DURATION, t + dt);
        draw();
      }
      return readout();
    },
    reset(): void {
      t = 0;
      done = false;
      picture.resetView();
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
