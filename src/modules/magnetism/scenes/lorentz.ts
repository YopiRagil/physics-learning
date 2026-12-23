// Dasar level: a charge moving across a uniform magnetic field that points away from the viewer (3D picture). The magnetic force |q| v B
// is perpendicular to the velocity, so the speed stays constant and the path is a circle of radius r = m v / (|q| B),
// with a period T = 2 pi m / (|q| B) that does not depend on the speed. Real periods are nanoseconds, so the motion is slowed
// by a fixed factor shown on screen. The circle is drawn to scale (5 px per mm).
import { ELECTRON_MASS, ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { cyclotronMotion } from '../../../core/physics/magnetism';
import { formatFixed, formatSci } from '../../../core/format';
import { arc, BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

interface Particle {
  name: string;
  charge: number;
}

const PARTICLES: Record<string, Particle> = {
  elektron: { name: 'Elektron', charge: -ELEMENTARY_CHARGE },
  positron: { name: 'Positron', charge: ELEMENTARY_CHARGE }, // twin of the electron: same mass, opposite charge
};

const POLE = { width: 320, height: 184, z: 44 }; // px, pole plates in front of and behind the orbit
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
  const { root, svg } = mountSvg(host, 'Partikel bermuatan bergerak melingkar dalam medan magnet yang menjauhi pengamat');

  const radiusLabel = svgEl('text', { class: 'mg-strong', x: 20, y: 290 }); // fixed spot, so it never sits on the arrows
  const timeLabel = svgEl('text', { class: 'mg-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'mg-muted', x: 390, y: 33, 'text-anchor': 'end' });

  svg.append(
    svgEl('text', { class: 'mg-muted', x: 10, y: 18 }, 'Medan magnet B menjauhi kita, dari N ke S'),
    timeLabel,
    slowLabel,
    radiusLabel,
    svgEl('text', { class: 'mg-muted', x: 390, y: 290, 'text-anchor': 'end' }, 'panah v dan F tidak sebanding dengan nilainya'),
  );

  // The orbit lies in the plane z = 0 (x to the right, y up) and B points along -z, away from the viewer.
  const picture = createPicture3d(svg, { cx: 200, cy: 145, scale: 1, yaw: 0.25, pitch: 0.2 }, (view) => {
    const [w, h] = [POLE.width / 2, POLE.height / 2];
    view.box([0, 0, -POLE.z - 5], [POLE.width, POLE.height, 10], '#1e3a5f', { bias: BEHIND });
    view.line([[-w, -h, POLE.z], [w, -h, POLE.z], [w, h, POLE.z], [-w, h, POLE.z], [-w, -h, POLE.z]], '#ef4444', 1, { dash: '4 4', opacity: 0.6, bias: 400 });
    view.label([w, -h, -POLE.z], 'mg-strong', 'S', { dx: -10, dy: -6, fill: '#93c5fd' });
    view.label([w, -h, POLE.z], 'mg-strong', 'N (di depan, hanya tepinya)', { dx: -4, dy: -5, anchor: 'end', fill: '#fca5a5' });
    for (const x of [-128, -64, 0, 64, 128]) for (const y of [-70, 0, 70]) view.arrow([x, y, POLE.z], [x, y, 2 - POLE.z], COLORS.field, 1.2, { opacity: 0.6 });
    view.label([-128, 70, POLE.z], 'mg-strong', 'B', { dx: -10, dy: 4, fill: '#cbd5e1' });

    const radiusPx = calc.radius * 1e3 * PX_PER_MM;
    // Angle of the particle (counter-clockwise from +x): starts at the bottom of the circle and turns by `rotation`.
    const alpha = -Math.PI / 2 + (calc.rotation * calc.angularFrequency * t) / SLOWDOWN;
    const at: Vec3 = [radiusPx * Math.cos(alpha), radiusPx * Math.sin(alpha), 0];
    const color = calc.rotation > 0 ? COLORS.positive : COLORS.negative;
    view.line(arc([0, 0, 0], radiusPx), '#e2e8f0', 1.2, { dash: '3 3' });
    view.line([[0, 0, 0], at], '#94a3b8', 1, { dash: '3 3' });
    view.ball([0, 0, 0], 2.5, '#94a3b8');
    view.ball(at, 7, color, { bias: 100 });
    // Velocity is tangent (direction of travel); force q v x B points to the center.
    const along = (length: number): Vec3 => [at[0] - calc.rotation * Math.sin(alpha) * length, at[1] + calc.rotation * Math.cos(alpha) * length, 0];
    const inward = (length: number): Vec3 => [at[0] - Math.cos(alpha) * length, at[1] - Math.sin(alpha) * length, 0];
    view.arrow(at, along(ARROW_V), COLORS.velocity, 4, { bias: 90 });
    view.label(along(ARROW_V + 12), 'mg-strong', 'v', { dy: 4, fill: COLORS.velocity });
    // The force arrow stops short of the center on small orbits, so it never points past the center.
    const forceLength = Math.min(ARROW_F, radiusPx - 4);
    if (forceLength >= 6) view.arrow(at, inward(forceLength), COLORS.force, 4, { bias: 90 });
    if (forceLength >= 14) view.label(inward(forceLength + 10), 'mg-strong', 'F', { dy: 4, fill: COLORS.force });
    // scale of the orbit plane
    view.line([[-160, -108, 0], [-160 + 10 * PX_PER_MM, -108, 0]], '#e2e8f0', 2, { bias: 400 });
    view.label([-160 + 5 * PX_PER_MM, -108, 0], 'mg-muted', '10 mm', { dy: 13 });
  }, 'mg-halo', { yaw: 0.55, pitch: [0.1, 0.35] });

  // Assigned by the first update(), before anything is drawn.
  let values!: LorentzValues;
  let calc!: LorentzResult;
  let t = 0; // screen seconds

  function draw(): void {
    picture.redraw();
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
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
