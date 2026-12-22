// Lanjut level: a charged particle (electron or proton) is accelerated from rest by a potential difference V, then
// deflected by two parallel plates (a simple cathode-ray tube). Positions follow closed-form motion (x = a t^2 / 2 in the
// accelerating gap, constant horizontal speed afterwards, y = a_y t^2 / 2 between the plates, then a straight line).
// Real times are nanoseconds, so the animation is slowed down by a factor shown on screen.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, PROTON_MASS, SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { beamDeflection, energyGain, joulesToElectronvolts, type BeamResult } from '../../../core/physics/electric';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { setSvgText, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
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

// Drawing geometry (viewBox 0 0 400 300). One scale for both axes, so the picture is to scale.
const PX_PER_M = 2100;
const CY = 150;
const X_CATHODE = 30;
const X_ANODE = X_CATHODE + GUN_GAP * PX_PER_M;
const X_PLATE_END = X_ANODE + PLATE_LENGTH * PX_PER_M;
const X_SCREEN = X_PLATE_END + SCREEN_DISTANCE * PX_PER_M;
const X_PLATE_CENTER = (X_ANODE + X_PLATE_END) / 2;
const HALF_GAP_PX = (PLATE_GAP * PX_PER_M) / 2;
const DURATION = 4; // s of real (screen) time for one run

const pxX = (xMeters: number): number => X_CATHODE + xMeters * PX_PER_M;
const pxY = (yMeters: number): number => CY - yMeters * PX_PER_M;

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

  const cathode = svgEl('rect', { x: X_CATHODE - 2, y: CY - 28, width: 4, height: 56 });
  const anodeTop = svgEl('rect', { x: X_ANODE - 2, y: CY - 28, width: 4, height: 23 });
  const anodeBottom = svgEl('rect', { x: X_ANODE - 2, y: CY + 5, width: 4, height: 23 });
  const cathodeSign = svgEl('text', { class: 'es-strong', x: X_CATHODE, y: CY - 34, 'text-anchor': 'middle' });
  const anodeSign = svgEl('text', { class: 'es-strong', x: X_ANODE, y: CY - 34, 'text-anchor': 'middle' });
  const plateTop = svgEl('rect', { x: X_ANODE, y: CY - HALF_GAP_PX - 4, width: X_PLATE_END - X_ANODE, height: 4 });
  const plateBottom = svgEl('rect', { x: X_ANODE, y: CY + HALF_GAP_PX, width: X_PLATE_END - X_ANODE, height: 4 });
  const plateTopSign = svgEl('text', { class: 'es-strong', x: X_PLATE_CENTER, y: CY - HALF_GAP_PX - 9, 'text-anchor': 'middle' });
  const plateBottomSign = svgEl('text', { class: 'es-strong', x: X_PLATE_CENTER, y: CY + HALF_GAP_PX + 17, 'text-anchor': 'middle' });
  const accelLabel = svgEl('text', { class: 'es-muted', x: (X_CATHODE + X_ANODE) / 2, y: CY + 46, 'text-anchor': 'middle' });
  const deflectLabel = svgEl('text', { class: 'es-muted', x: X_PLATE_CENTER, y: CY + 62, 'text-anchor': 'middle' });
  const timeLabel = svgEl('text', { class: 'es-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'es-muted', x: 390, y: 31, 'text-anchor': 'end' });
  const axisLine = svgEl('line', { class: 'es-dim', x1: X_CATHODE, y1: CY, x2: X_SCREEN, y2: CY });
  const apparent = svgEl('line', { stroke: 'var(--c-stage-muted)', 'stroke-width': 1, 'stroke-dasharray': '2 3' });
  const trail = svgEl('polyline', { fill: 'none', stroke: 'var(--c-trail)', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  const particleDot = svgEl('circle', { r: 4.5, fill: COLORS.total, stroke: '#78350f', 'stroke-width': 1.2 });
  // Placed left of the screen's tick labels so it never covers them.
  const impactLabel = svgEl('text', { class: 'es-strong es-halo', x: X_SCREEN - 40, 'text-anchor': 'end' });

  const screen = svgEl('g');
  screen.append(svgEl('rect', { x: X_SCREEN, y: 36, width: 4, height: 228, fill: '#475569' }));
  for (let n = -5; n <= 5; n += 1) {
    const y = CY - n * 0.01 * PX_PER_M;
    screen.append(svgEl('line', { class: 'es-tick', x1: X_SCREEN - (n % 2 === 0 ? 7 : 4), y1: y, x2: X_SCREEN, y2: y }));
    if (n % 2 === 0) screen.append(svgEl('text', { class: 'es-muted', x: X_SCREEN - 10, y: y + 3.5, 'text-anchor': 'end' }, n > 0 ? `+${n}` : String(n)));
  }
  screen.append(svgEl('text', { class: 'es-muted', x: X_SCREEN + 4, y: 280, 'text-anchor': 'end' }, 'layar (cm)'));

  svg.append(
    svgEl('text', { class: 'es-muted', x: 10, y: 18 }, 'Dipercepat lalu dibelokkan (berskala)'),
    timeLabel,
    slowLabel,
    axisLine,
    cathode, anodeTop, anodeBottom, cathodeSign, anodeSign,
    plateTop, plateBottom, plateTopSign, plateBottomSign,
    accelLabel, deflectLabel,
    screen,
    apparent,
    trail,
    particleDot,
    impactLabel,
    svgEl('text', { class: 'es-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Garis putus: arah keluar pelat, diperpanjang ke tengah pelat'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: BeamValues;
  let calc!: BeamCalc;
  let t = 0; // screen time, 0..DURATION
  let done = false;

  const tauNow = () => (Math.min(t, DURATION) / DURATION) * calc.totalTime;

  function drawStatic(): void {
    const gunSign = -Math.sign(calc.kind.charge); // left electrode: negative for an electron, positive for a proton
    cathode.setAttribute('fill', polarityColor(gunSign));
    anodeTop.setAttribute('fill', polarityColor(-gunSign));
    anodeBottom.setAttribute('fill', polarityColor(-gunSign));
    cathodeSign.textContent = polarityText(gunSign);
    cathodeSign.style.fill = polarityColor(gunSign); // inline style: the es-strong class would override a fill attribute
    anodeSign.textContent = polarityText(-gunSign);
    anodeSign.style.fill = polarityColor(-gunSign); // inline style: the es-strong class would override a fill attribute
    const topSign = Math.sign(values.deflectVoltage);
    plateTop.setAttribute('fill', polarityColor(topSign));
    plateBottom.setAttribute('fill', polarityColor(-topSign));
    plateTopSign.textContent = polarityText(topSign);
    plateBottomSign.textContent = polarityText(-topSign);
    plateTopSign.style.fill = polarityColor(topSign); // inline style: the es-strong class would override a fill attribute
    plateBottomSign.style.fill = polarityColor(-topSign); // inline style: the es-strong class would override a fill attribute
    accelLabel.textContent = `V = ${formatNumber(values.accelVoltage, 0)} V`;
    setSvgText(deflectLabel, `V_d = ${values.deflectVoltage > 0 ? '+' : ''}${formatNumber(values.deflectVoltage, 0)} V`);
    slowLabel.textContent = `τ = waktu sebenarnya, gerak diperlambat ≈ ${formatSci(calc.slowdown, 1)} kali`;

    const impactY = pxY(calc.screenDeflection);
    apparent.setAttribute('x1', String(X_PLATE_CENTER));
    apparent.setAttribute('y1', String(CY));
    apparent.setAttribute('x2', String(X_SCREEN));
    apparent.setAttribute('y2', impactY.toFixed(1));
    apparent.style.display = Math.abs(calc.screenDeflection) < 1e-9 ? 'none' : '';
  }

  function drawMotion(): void {
    const tau = tauNow();
    const steps = 80;
    const points: string[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const p = positionAt(calc, (tau * i) / steps);
      points.push(`${pxX(p.x).toFixed(1)},${pxY(p.y).toFixed(1)}`);
    }
    trail.setAttribute('points', points.join(' '));
    const now = positionAt(calc, tau);
    particleDot.setAttribute('cx', pxX(now.x).toFixed(1));
    particleDot.setAttribute('cy', pxY(now.y).toFixed(1));
    timeLabel.textContent = `τ = ${formatFixed(tau * 1e9, 1)} ns`;

    const reached = t >= DURATION;
    impactLabel.style.display = reached ? '' : 'none';
    if (reached) {
      impactLabel.textContent = `Y = ${signedFixed(calc.screenDeflection * 1000, 1)} mm`;
      const y = pxY(calc.screenDeflection);
      impactLabel.setAttribute('y', Math.min(272, Math.max(52, y + 4)).toFixed(1));
    }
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
      drawStatic();
      drawMotion();
      return readout();
    },
    tick(dt: number): Readout {
      if (!done) {
        t = Math.min(DURATION, t + dt);
        drawMotion();
      }
      return readout();
    },
    reset(): void {
      t = 0;
      done = false;
      if (calc) drawMotion();
    },
    destroy(): void {
      root.remove();
    },
  };
}
