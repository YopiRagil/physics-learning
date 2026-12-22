// Menengah level: a mass spectrometer. A particle (proton, deuteron or alpha) starts from rest at the source, is accelerated
// upward through the gap with voltage V (v = sqrt(2qV/m)), enters a uniform magnetic field B pointing out of the page through
// the slit and bends to the right on a semicircle of radius r = mv/(qB) (core/physics/charged-particle.ts), landing on the
// detector plate at a distance 2r from the slit. The semicircle and the detector distances are drawn to scale; the scale
// (10, 20 or 40 px per cm) is the largest one that fits the deuteron, so a ruler in cm is drawn along the detector. The landing
// points of all three particles are marked faintly so the near-overlap of deuteron and alpha (almost equal m/q) is visible.
import { formatFixed } from '../../../core/format';
import { PARTICLES, orbitRadius, speedFromVoltage } from '../../../core/physics/charged-particle';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, addArrow, addFieldGrid, addText, chargeLabel, mountSvg, sig3 } from './view';

export interface SpectrometerValues {
  particle: string; // 'proton' | 'deuteron' | 'alpha'
  voltage: number; // V
  field: number; // T
}

const SLIT_X = 60;
const PLATE_Y = 215;
/** Widest detector distance that may be drawn, px. */
const MAX_SPAN_PX = 310;
const SCALES = [40, 20, 10]; // px per cm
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
  let readout: Readout;

  function draw(values: SpectrometerValues, all: Landing[], scale: number): void {
    layer.replaceChildren();
    const chosen = all.find((l) => l.id === values.particle) as Landing;
    const color = COLOR[chosen.id];

    // field region above the detector plate, B out of the page
    addFieldGrid(layer, 80, 70, 380, 190, 30, true, 0.35);
    addText(layer, 'cp-strong', 392, 62, 'B ⊙', 'end', COLORS.field);

    // detector plate with the entrance slit, and a ruler in cm from the slit
    layer.append(
      svgEl('line', { x1: 20, y1: PLATE_Y, x2: SLIT_X - 4, y2: PLATE_Y, stroke: '#94a3b8', 'stroke-width': 3 }),
      svgEl('line', { x1: SLIT_X + 4, y1: PLATE_Y, x2: 392, y2: PLATE_Y, stroke: '#94a3b8', 'stroke-width': 3 }),
    );
    const major = scale >= 40 ? 1 : 5;
    for (let cm = 1; SLIT_X + cm * scale <= 392; cm += 1) {
      const x = SLIT_X + cm * scale;
      const isMajor = cm % major === 0;
      layer.append(svgEl('line', { class: 'cp-tick', x1: x, y1: PLATE_Y + 2, x2: x, y2: PLATE_Y + (isMajor ? 8 : 5) }));
      if (isMajor) addText(layer, 'cp-small', x, PLATE_Y + 32, `${cm} cm`, 'middle');
    }
    addText(layer, 'cp-small', 20, PLATE_Y + 14, 'detektor', 'start');

    // landing markers of all three particles (faint), labels below the plate; near-equal positions share one label
    const marks = all.map((l) => ({ id: l.id, x: SLIT_X + 2 * l.radius * 100 * scale }));
    for (const m of marks) {
      const active = m.id === chosen.id;
      layer.append(svgEl('line', { x1: m.x, y1: PLATE_Y - 7, x2: m.x, y2: PLATE_Y + 7, stroke: COLOR[m.id], 'stroke-width': active ? 3 : 2, opacity: active ? 1 : 0.5 }));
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
      const x = anchor === 'end' ? g.x + 2 : anchor === 'start' ? g.x - 2 : g.x;
      addText(layer, active ? 'cp-strong' : 'cp-text', x, PLATE_Y + 20, label, anchor, active ? color : '#94a3b8');
    });

    // accelerating gap below the slit: source, +V plate and 0 V plate, both with a slit for the particle
    layer.append(
      svgEl('rect', { x: SLIT_X - 22, y: 262, width: 18, height: 5, fill: COLORS.plus, 'fill-opacity': 0.85 }),
      svgEl('rect', { x: SLIT_X + 4, y: 262, width: 18, height: 5, fill: COLORS.plus, 'fill-opacity': 0.85 }),
      svgEl('rect', { x: SLIT_X - 22, y: 238, width: 18, height: 5, fill: COLORS.minus, 'fill-opacity': 0.85 }),
      svgEl('rect', { x: SLIT_X + 4, y: 238, width: 18, height: 5, fill: COLORS.minus, 'fill-opacity': 0.85 }),
      svgEl('circle', { cx: SLIT_X, cy: 280, r: 4, fill: color }),
    );
    addText(layer, 'cp-small', SLIT_X - 26, 267, '+V', 'end');
    addText(layer, 'cp-small', SLIT_X - 26, 243, '0 V', 'end');
    addText(layer, 'cp-small', SLIT_X + 10, 290, 'sumber', 'start');
    addArrow(layer, SLIT_X, 276, SLIT_X, 250, color, 2.5);
    layer.append(svgEl('line', { x1: SLIT_X, y1: 250, x2: SLIT_X, y2: PLATE_Y, stroke: color, 'stroke-width': 2.5 }));

    // semicircle of radius r to scale, bending to the right (positive charge, B out of the page)
    const rPx = chosen.radius * 100 * scale;
    const cx = SLIT_X + rPx;
    layer.append(svgEl('path', { class: 'cp-path', d: `M${SLIT_X} ${PLATE_Y} A${rPx.toFixed(2)} ${rPx.toFixed(2)} 0 0 1 ${(SLIT_X + 2 * rPx).toFixed(2)} ${PLATE_Y}`, style: `stroke:${color}` }));
    layer.append(svgEl('line', { class: 'cp-guide', x1: cx, y1: PLATE_Y, x2: cx, y2: PLATE_Y - rPx }));
    addText(layer, 'cp-strong', cx + 5, PLATE_Y - rPx / 2 + 4, 'r', 'start', color);
    // velocity arrow at the top of the semicircle
    addArrow(layer, cx - 2, PLATE_Y - rPx, cx + Math.min(26, rPx * 0.6), PLATE_Y - rPx, color, 2.5);

    addText(layer, 'cp-text', 200, 18, `Spektrometer massa: ${NAME[chosen.id]}, V = ${values.voltage.toFixed(0)} V, B = ${formatFixed(values.field, 2)} T`, 'middle');
    addText(layer, 'cp-muted', 200, 34, `v = ${sig3(chosen.speed / 1e3)} km/s,  r = ${sig3(chosen.radius * 100)} cm,  jarak detektor 2r = ${sig3(2 * chosen.radius * 100)} cm`, 'middle');
    addText(layer, 'cp-small', 20, 50, `Skala: 1 cm = ${scale} px pada gambar`, 'start');
  }

  return {
    update(values: SpectrometerValues) {
      if (!PARTICLES[values.particle]) throw new RangeError(`unknown particle "${values.particle}"`);
      const all = landings(values.voltage, values.field);
      const widest = Math.max(...all.map((l) => 2 * l.radius * 100)); // cm
      const scale = SCALES.find((s) => widest * s <= MAX_SPAN_PX) ?? SCALES[SCALES.length - 1];
      draw(values, all, scale);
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
          'Partikel mulai dari diam, medan magnet dianggap seragam, dan rumus yang dipakai non-relativistik (lajunya jauh di bawah laju cahaya). Lintasan dan jarak detektor digambar dengan skala; skala gambar berubah (10, 20, atau 40 px per cm) supaya ketiga titik jatuh muat di panggung, jadi bacalah penggaris cm. Garis tipis di detektor menandai titik jatuh proton (p), deuteron (d), dan alfa (α) pada V dan B yang sama.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
