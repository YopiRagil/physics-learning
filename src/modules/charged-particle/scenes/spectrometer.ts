// Menengah level: a mass spectrometer. A particle (proton, deuteron or alpha) starts from rest at the source, is accelerated
// upward through the gap with voltage V (v = sqrt(2qV/m)), enters a uniform magnetic field B pointing out of the page through
// the slit and bends to the right on a semicircle of radius r = mv/(qB) (core/physics/charged-particle.ts), landing on the
// detector plate at a distance 2r from the slit. The path lies in a vertical plane between two magnet poles
// (animated 3D view, B toward the viewer); it is drawn to scale with a ruler in cm along the detector, in the largest scale (10,
// 20 or 40 units per cm) that fits the deuteron. The flight in the field runs 10 million times slower than reality; the short
// acceleration in the gap is a sketch. The landing
// points of all three particles are marked faintly so the near-overlap of deuteron and alpha (almost equal m/q) is visible.
import { formatFixed } from '../../../core/format';
import { PARTICLES, orbitRadius, speedFromVoltage } from '../../../core/physics/charged-particle';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, addText, chargeLabel, mountSvg, sig3 } from './view';

export interface SpectrometerValues {
  particle: string; // 'proton' | 'deuteron' | 'alpha'
  voltage: number; // V
  field: number; // T
}

/** The world origin is the entrance slit; x runs along the detector, y up. */
const PLATE_LENGTH = 332;
const POLE_Z = 34;
const SOURCE_Y = -66;
/** Seconds on screen for one second in the field. */
const SLOWDOWN = 1e7;
/** Duration of the sketched acceleration and the pause after landing, s on screen. */
const LAUNCH = 0.8;
const REST = 0.9;
/** Widest detector distance that may be drawn, px. */
const MAX_SPAN_PX = 310;
const SCALES = [40, 20, 10]; // units per cm
const ORDER = ['proton', 'deuteron', 'alpha'] as const;
/** Marks closer than this (px) get their labels pushed apart. */
const LABEL_GAP = 34;
const SHORT: Record<string, string> = { proton: 'p', deuteron: 'd', alpha: 'α' };
const NAME: Record<string, string> = { proton: 'proton', deuteron: 'deuteron', alpha: 'alfa' };
const COLOR: Record<string, string> = { proton: COLORS.proton, deuteron: COLORS.deuteron, alpha: COLORS.alpha };

interface Landing {
  id: string;
  speed: number; // m/s
  radius: number; // m
}

function landings(voltage: number, field: number): Landing[] {
  return ORDER.map((id) => {
    const p = PARTICLES[id];
    const speed = speedFromVoltage(p.charge, p.mass, voltage);
    return { id, speed, radius: orbitRadius(p.mass, speed, p.charge, field) };
  });
}

export function createScene(host: HTMLElement): Scene<SpectrometerValues> {
  const { root, svg } = mountSvg(host, 'Spektrometer massa: celah pemercepat, lintasan setengah lingkaran dalam medan magnet, dan posisi jatuh partikel di detektor');
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 70, cy: 214, scale: 0.95, yaw: 0.3, pitch: 0.25 };
  const view = createView3d(camera, addText);
  let current: SpectrometerValues;
  let all: Landing[] = [];
  let scale = SCALES[0];
  let readout: Readout;
  let time = 0;
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): void {
    const values = current;
    layer.replaceChildren();
    const chosen = all.find((l) => l.id === values.particle) as Landing;
    const color = COLOR[chosen.id];

    // magnet poles behind and in front of the path, B from the back pole toward the viewer
    view.face([[8, 0, -POLE_Z], [PLATE_LENGTH, 0, -POLE_Z], [PLATE_LENGTH, 166, -POLE_Z], [8, 166, -POLE_Z]], '#1e3a5f', { opacity: 0.6, bias: -400 });
    view.line([[8, 0, POLE_Z], [PLATE_LENGTH, 0, POLE_Z], [PLATE_LENGTH, 166, POLE_Z], [8, 166, POLE_Z], [8, 0, POLE_Z]], COLORS.field, 1, { opacity: 0.45, dash: '3 3', bias: 300 });
    for (let x = 50; x <= 310; x += 65) for (const y of [40, 88, 136]) view.arrow([x, y, -POLE_Z], [x, y, POLE_Z - 6], COLORS.field, 1.4, { opacity: 0.5 });
    view.label([PLATE_LENGTH, 166, POLE_Z], 'cp-strong', 'B', { dx: -4, dy: -4, fill: COLORS.field });

    // detector plate with the entrance slit, and a ruler in cm from the slit
    view.box([-24, -3, 0], [36, 6, 30], '#94a3b8', { bias: -100 });
    view.box([(PLATE_LENGTH + 6) / 2, -3, 0], [PLATE_LENGTH - 6, 6, 30], '#94a3b8', { bias: -100 });
    const major = scale >= 40 ? 1 : 5;
    for (let cm = 1; cm * scale <= PLATE_LENGTH; cm += 1) {
      const x = cm * scale;
      const isMajor = cm % major === 0;
      view.line([[x, -6, 15], [x, isMajor ? 0 : -3, 15]], '#0f172a', 1);
      if (isMajor) view.label([x, -6, 15], 'cp-small', `${cm} cm`, { dy: 26 });
    }

    // landing markers of all three particles (faint), labels below the plate; near-equal positions share one label
    const marks = all.map((l) => ({ id: l.id, x: 2 * l.radius * 100 * scale }));
    for (const m of marks) {
      const active = m.id === chosen.id;
      view.line([[m.x, 1, -15], [m.x, 1, 15]], COLOR[m.id], active ? 4 : 2.5, { opacity: active ? 1 : 0.6, bias: -50 });
    }
    const groups: { x: number; ids: string[] }[] = [];
    for (const m of [...marks].sort((a, b) => a.x - b.x)) {
      const last = groups[groups.length - 1];
      if (last && m.x - last.x < 18) last.ids.push(m.id);
      else groups.push({ x: m.x, ids: [m.id] });
    }
    groups.forEach((g, i) => {
      const label = [...g.ids].sort((a, b) => ORDER.indexOf(a as (typeof ORDER)[number]) - ORDER.indexOf(b as (typeof ORDER)[number])).map((id) => SHORT[id]).join(' ≈ ');
      const active = g.ids.includes(chosen.id);
      // two groups closer than a label width: push their labels apart (left one ends at its mark, right one starts there)
      const nearNext = i < groups.length - 1 && groups[i + 1].x - g.x < LABEL_GAP;
      const nearPrev = i > 0 && g.x - groups[i - 1].x < LABEL_GAP;
      const anchor = nearNext ? 'end' : nearPrev ? 'start' : 'middle';
      view.label([g.x, -6, 15], active ? 'cp-strong' : 'cp-text', label, { dx: anchor === 'end' ? 2 : anchor === 'start' ? -2 : 0, dy: 13, anchor, fill: active ? color : '#94a3b8' });
    });

    // accelerating gap below the slit: source, +V plate and 0 V plate, both with a slit for the particle
    for (const side of [-1, 1]) {
      view.box([side * 14, -26, 0], [20, 4, 24], COLORS.minus, { bias: -120 });
      view.box([side * 14, -50, 0], [20, 4, 24], COLORS.plus, { bias: -140 });
    }
    view.label([-24, -50, 0], 'cp-small', '+V', { dx: -4, dy: 3, anchor: 'end' });
    view.label([-24, -26, 0], 'cp-small', '0 V', { dx: -4, dy: 3, anchor: 'end' });
    view.label([0, SOURCE_Y, 0], 'cp-small', 'sumber', { dx: 10, dy: 6, anchor: 'start' });

    // semicircle of radius r to scale, bending to the right (positive charge, B toward the viewer)
    const r = chosen.radius * 100 * scale;
    const onArc = (angle: number): Vec3 => [r * (1 - Math.cos(angle)), r * Math.sin(angle), 0];
    const arc = (to: number): Vec3[] => Array.from({ length: 41 }, (_, i) => onArc((to * i) / 40));
    view.line(arc(Math.PI), color, 1.6, { dash: '4 4', opacity: 0.7 });
    view.line([[r, 0, 0], [r, r, 0]], '#94a3b8', 1, { dash: '3 3' });
    view.label([r, r / 2, 0], 'cp-strong', 'r', { dx: 8, dy: 4, fill: color });

    // the particle: sketched acceleration in the gap, then uniform circular motion in the field, a short rest, and again
    const flight = (Math.PI * chosen.radius) / chosen.speed; // s, half a turn
    const inField = flight * SLOWDOWN;
    const now = time % (LAUNCH + inField + REST);
    let position: Vec3;
    let elapsed = 0;
    if (now < LAUNCH) {
      position = [0, SOURCE_Y * (1 - (now / LAUNCH) ** 2), 0];
    } else {
      const angle = Math.PI * Math.min(1, (now - LAUNCH) / inField);
      elapsed = (flight * angle) / Math.PI;
      position = onArc(angle);
      view.line([[0, SOURCE_Y, 0], [0, 0, 0], ...arc(angle)], color, 3, { bias: 5 });
      if (angle < Math.PI) {
        const [x, y] = position;
        view.arrow(position, [x + 30 * Math.sin(angle), y + 30 * Math.cos(angle), 0], color, 3, { bias: 10 });
        const pull = Math.min(30, r * 0.7);
        view.arrow(position, [x + pull * Math.cos(angle), y - pull * Math.sin(angle), 0], COLORS.magnetic, 3, { bias: 10 });
        view.label([x + pull * Math.cos(angle), y - pull * Math.sin(angle), 0], 'cp-strong', 'F', { dx: 8, dy: 10, fill: COLORS.magnetic });
      }
    }
    view.ball(position, 6, color, { bias: 20 });
    view.paint(layer);

    addText(layer, 'cp-text', 200, 18, `Spektrometer massa: ${NAME[chosen.id]}, V = ${values.voltage.toFixed(0)} V, B = ${formatFixed(values.field, 2)} T`, 'middle');
    addText(layer, 'cp-muted', 200, 34, `v = ${sig3(chosen.speed / 1e3)} km/s,  r = ${sig3(chosen.radius * 100)} cm,  jarak detektor 2r = ${sig3(2 * chosen.radius * 100)} cm`, 'middle');
    addText(layer, 'cp-small', 200, 49, `Di medan: ${sig3(elapsed * 1e6)} dari ${sig3(flight * 1e6)} µs (diperlambat 10 juta kali)`, 'middle');
    addText(layer, 'cp-small', 392, 292, 'Geser gambar untuk memutar.', 'end');
  }

  return {
    update(values: SpectrometerValues) {
      if (!PARTICLES[values.particle]) throw new RangeError(`unknown particle "${values.particle}"`);
      current = values;
      all = landings(values.voltage, values.field);
      const widest = Math.max(...all.map((l) => 2 * l.radius * 100)); // cm
      scale = SCALES.find((s) => widest * s <= MAX_SPAN_PX) ?? SCALES[SCALES.length - 1];
      draw();
      const chosen = all.find((l) => l.id === values.particle) as Landing;
      const byId = (id: string) => all.find((l) => l.id === id) as Landing;
      const p = PARTICLES[values.particle];
      const gapMm = (2 * byId('deuteron').radius - 2 * byId('alpha').radius) * 1000;
      readout = {
        formulaHtml: `v = √(2qV/m) = <b>${sig3(chosen.speed / 1e3)} km/s</b>; r = mv/(qB) = <b>${sig3(chosen.radius * 100)} cm</b>; 2r = <b>${sig3(2 * chosen.radius * 100)} cm</b>`,
        items: [
          { label: 'Partikel', value: `${p.name} (q = ${chargeLabel(p.charge)})` },
          { label: 'Tegangan pemercepat (V)', value: values.voltage.toFixed(0), unit: 'V' },
          { label: 'Kuat medan magnet (B)', value: formatFixed(values.field, 2), unit: 'T' },
          { label: 'Laju setelah dipercepat (v)', value: sig3(chosen.speed / 1e3), unit: 'km/s' },
          { label: 'Jari-jari lintasan (r)', value: sig3(chosen.radius * 100), unit: 'cm' },
          { label: 'Jarak detektor dari celah (2r)', value: sig3(2 * chosen.radius * 100), unit: 'cm' },
          { label: 'Jarak detektor proton', value: sig3(2 * byId('proton').radius * 100), unit: 'cm' },
          { label: 'Jarak detektor deuteron', value: sig3(2 * byId('deuteron').radius * 100), unit: 'cm' },
          { label: 'Jarak detektor alfa', value: sig3(2 * byId('alpha').radius * 100), unit: 'cm' },
          { label: 'Selisih deuteron − alfa', value: sig3(gapMm), unit: 'mm' },
        ],
        note:
          'Partikel mulai dari diam, medan magnet dianggap seragam, dan rumus yang dipakai non-relativistik (lajunya jauh di bawah laju cahaya). Lintasan dan jarak detektor digambar dengan skala; skala gambar berubah supaya ketiga titik jatuh muat di panggung, jadi bacalah penggaris cm. Gerak di medan diperlambat 10 juta kali; percepatan di celah hanya skema. Garis tipis di detektor menandai titik jatuh proton (p), deuteron (d), dan alfa (α) pada V dan B yang sama.',
      };
      return readout;
    },
    tick(dt) {
      time += dt;
      draw();
      return readout;
    },
    reset() {
      time = 0;
      orbit.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
