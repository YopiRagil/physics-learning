// Dasar level: a charge moving across a uniform magnetic field that points into the page. The magnetic force |q| v B
// is perpendicular to the velocity, so the speed stays constant and the path is a circle of radius r = m v / (|q| B),
// with a period T = 2 pi m / (|q| B) that does not depend on the speed. Real periods are nanoseconds, so the motion is slowed
// by a fixed factor shown on screen. The circle is drawn to scale (5 px per mm).
import { ELECTRON_MASS, ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { cyclotronMotion } from '../../../core/physics/magnetism';
import { formatFixed, formatSci } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fieldCrosses, mountSvg } from './view';

interface Particle {
  name: string;
  charge: number;
}

const PARTICLES: Record<string, Particle> = {
  elektron: { name: 'Elektron', charge: -ELEMENTARY_CHARGE },
  positron: { name: 'Positron', charge: ELEMENTARY_CHARGE }, // twin of the electron: same mass, opposite charge
};

const CX = 200;
const CY = 150;
const PX_PER_MM = 5;
const SLOWDOWN = 2e8; // screen seconds per physical second
const ARROW_V = 36;
const ARROW_F = 28;

export interface LorentzValues {
  particle: string;
  speed: number;
  field: number;
}

export type LorentzResult = ReturnType<typeof cyclotronMotion> & { kind: Particle };

/** Pure physics for this scene. particle is 'elektron' or 'positron'; speed in 1e6 m/s and field in mT (slider units). */
export function computeLorentz({ particle, speed, field }: LorentzValues): LorentzResult {
  const kind = PARTICLES[particle];
  if (!kind) throw new RangeError(`unknown particle "${particle}"`);
  return { kind, ...cyclotronMotion({ charge: kind.charge, mass: ELECTRON_MASS, speed: speed * 1e6, field: field * 1e-3 }) };
}

export function createScene(host: HTMLElement): Scene<LorentzValues> {
  const { root, svg } = mountSvg(host, 'Partikel bermuatan bergerak melingkar dalam medan magnet yang menembus bidang gambar');

  const orbit = svgEl('circle', { class: 'mg-dim', cx: CX, cy: CY });
  const radiusLine = svgEl('line', { class: 'mg-dim' });
  const radiusLabel = svgEl('text', { class: 'mg-strong', x: 20, y: 264 }); // fixed spot, so it never sits on the arrows
  const particle = svgEl('circle', { r: 6.5, stroke: '#0b1220', 'stroke-width': 1.2 });
  const velocityArrow = svgEl('polygon', { fill: COLORS.velocity });
  const forceArrow = svgEl('polygon', { fill: COLORS.force });
  const velocityLabel = svgEl('text', { fill: COLORS.velocity, 'font-weight': 700, 'font-size': 12, 'text-anchor': 'middle', class: 'mg-halo' }, 'v');
  const forceLabel = svgEl('text', { fill: COLORS.force, 'font-weight': 700, 'font-size': 12, 'text-anchor': 'middle', class: 'mg-halo' }, 'F');
  const timeLabel = svgEl('text', { class: 'mg-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'mg-muted', x: 390, y: 33, 'text-anchor': 'end' });

  svg.append(
    svgEl('text', { class: 'mg-muted', x: 10, y: 18 }, 'Medan magnet B masuk ke bidang (×)'),
    timeLabel,
    slowLabel,
    fieldCrosses([30, 70, 110, 150, 190, 230, 270, 310, 350, 385], [50, 90, 130, 170, 210, 250]),
    orbit,
    svgEl('circle', { cx: CX, cy: CY, r: 2.5, fill: 'var(--c-stage-muted)' }),
    radiusLine,
    radiusLabel,
    velocityArrow, forceArrow, velocityLabel, forceLabel,
    particle,
    svgEl('line', { x1: 20, y1: 284, x2: 20 + 10 * PX_PER_MM, y2: 284, stroke: 'var(--c-stage-text)', 'stroke-width': 2 }),
    svgEl('text', { class: 'mg-muted', x: 20 + 5 * PX_PER_MM, y: 280, 'text-anchor': 'middle' }, '10 mm'),
    svgEl('text', { class: 'mg-muted', x: 390, y: 290, 'text-anchor': 'end' }, 'panah v dan F tidak sebanding dengan nilainya'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: LorentzValues;
  let calc!: LorentzResult;
  let t = 0; // screen seconds

  function draw(): void {
    const radiusPx = calc.radius * 1e3 * PX_PER_MM;
    // Angle of the particle (math convention, y up): starts at the bottom of the circle and turns by `rotation`.
    const alpha = -Math.PI / 2 + (calc.rotation * calc.angularFrequency * t) / SLOWDOWN;
    const x = CX + radiusPx * Math.cos(alpha);
    const y = CY - radiusPx * Math.sin(alpha);
    orbit.setAttribute('r', radiusPx.toFixed(1));
    particle.setAttribute('cx', x.toFixed(1));
    particle.setAttribute('cy', y.toFixed(1));
    particle.setAttribute('fill', calc.rotation > 0 ? COLORS.positive : COLORS.negative);

    // Velocity is tangent (direction of travel); force points to the center. Screen y is flipped.
    const vx = -calc.rotation * Math.sin(alpha);
    const vy = -calc.rotation * Math.cos(alpha);
    velocityArrow.setAttribute('points', arrowPoints(x, y, x + vx * ARROW_V, y + vy * ARROW_V, 4));
    velocityLabel.setAttribute('x', (x + vx * (ARROW_V + 12)).toFixed(1));
    velocityLabel.setAttribute('y', (y + vy * (ARROW_V + 12) + 4).toFixed(1));
    const fx = -Math.cos(alpha);
    const fy = Math.sin(alpha);
    // The force arrow stops short of the center on small orbits, so it never points past the center.
    const forceLength = Math.min(ARROW_F, radiusPx - 4);
    forceArrow.setAttribute('points', forceLength < 6 ? '' : arrowPoints(x, y, x + fx * forceLength, y + fy * forceLength, 4));
    forceLabel.style.display = forceLength < 14 ? 'none' : '';
    forceLabel.setAttribute('x', (x + fx * (forceLength + 10)).toFixed(1));
    forceLabel.setAttribute('y', (y + fy * (forceLength + 10) + 4).toFixed(1));

    radiusLine.setAttribute('x1', String(CX));
    radiusLine.setAttribute('y1', String(CY));
    radiusLine.setAttribute('x2', x.toFixed(1));
    radiusLine.setAttribute('y2', y.toFixed(1));
    radiusLabel.textContent = `r = ${formatFixed(calc.radius * 1e3, 1)} mm`;

    timeLabel.textContent = `t = ${formatFixed((t / SLOWDOWN) * 1e9, 1)} ns`;
    slowLabel.textContent = `t = waktu sebenarnya, gerak diperlambat ${formatSci(SLOWDOWN, 0)} kali`;
  }

  function readout(): Readout {
    const turning = calc.rotation > 0 ? 'berlawanan arah jarum jam' : 'searah jarum jam';
    return {
      formulaHtml:
        'F = |q| v B = m v² / r → r = m v / (|q| B),   T = 2π m / (|q| B)<br>' +
        `r = (${formatSci(ELECTRON_MASS, 3)} · ${formatSci(values.speed * 1e6, 1)}) / (${formatSci(ELEMENTARY_CHARGE, 3)} · ${formatSci(values.field * 1e-3, 1)}) = <b>${formatFixed(calc.radius * 1e3, 2)}</b> mm,  T = <b>${formatFixed(calc.period * 1e9, 1)}</b> ns`,
      items: [
        { label: 'Partikel', value: calc.kind.name, unit: '' },
        { label: 'Kecepatan (v)', value: formatFixed(values.speed, 1), unit: '× 10⁶ m/s' },
        { label: 'Medan magnet (B)', value: formatFixed(values.field, 1), unit: 'mT' },
        { label: 'Gaya magnet (F = |q| v B)', value: formatSci(calc.force, 2), unit: 'N' },
        { label: 'Jari-jari lintasan (r = m v / |q| B)', value: formatFixed(calc.radius * 1e3, 2), unit: 'mm' },
        { label: 'Periode (T = 2π m / |q| B)', value: formatFixed(calc.period * 1e9, 2), unit: 'ns' },
        { label: 'Frekuensi putar (f = 1 / T)', value: formatFixed(calc.frequency / 1e6, 1), unit: 'MHz' },
        { label: 'Frekuensi sudut (ω = |q| B / m)', value: formatSci(calc.angularFrequency, 2), unit: 'rad/s' },
        { label: 'Energi kinetik (tetap)', value: formatFixed(calc.kineticEnergy / ELEMENTARY_CHARGE, 1), unit: 'eV' },
        { label: 'Arah putar', value: turning, unit: '' },
      ],
      note: `Gaya magnet selalu tegak lurus kecepatan, jadi ia hanya membelokkan dan tidak melakukan kerja: laju dan energi kinetik tetap, hanya arahnya yang berubah. ${calc.kind.name} ${calc.rotation > 0 ? 'bermuatan positif' : 'bermuatan negatif'}, sehingga berputar ${turning}. Coba ubah kecepatan: jari-jari berubah, tetapi periode tidak.`,
    };
  }

  return {
    update(next: LorentzValues) {
      const previous: LorentzResult | undefined = calc;
      values = next;
      calc = computeLorentz(values);
      // Keep the particle where it is when the field changes (phase = omega t / SLOWDOWN stays the same); a change of
      // particle mirrors the orbit, so that restarts.
      if (previous && previous.rotation === calc.rotation) t = (t * previous.angularFrequency) / calc.angularFrequency;
      else t = 0;
      draw();
      return readout();
    },
    tick(dt: number) {
      t += dt;
      draw();
      return readout();
    },
    reset() {
      t = 0;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
