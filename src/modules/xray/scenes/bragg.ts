// Lanjut level: Bragg reflection from crystal planes, with the path difference and the intensity against the angle.
// The waves are drawn with the wavelength and the plane spacing on one scale; played, they run along the rays and the two reflected
// waves are added beside the crystal.
import { TARGETS, braggAngles, pathDifference, planesIntensity, wavelengthNm } from '../../../core/physics/xray';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

interface Values {
  source: 'cu' | 'mo';
  spacing: number;
  angle: number;
}

const DEG = Math.PI / 180;
const PLANES = 20;
const MAX_ANGLE = 85;
/** Pixels per nanometre in the crystal drawing. */
const SCALE = 120;
const A = { x: 120, y: 95 };
const REACH = 82; // px of each ray before and after the crystal
const PACE = 0.8; // wavelengths per s on screen
const SUM = { x: 248, y: 170, width: 138, waves: 4, unit: 8 };
const X = (deg: number): number => 40 + (deg / MAX_ANGLE) * 340;

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createKit(host, 'Sinar-X dipantulkan bidang-bidang atom kristal, dengan grafik intensitas terhadap sudut');
  let v: Values = { source: 'cu', spacing: 0.282, angle: 15.85 };
  let time = 0; // s since Mulai

  const draw = (): Readout => {
    const wavelength = wavelengthNm(TARGETS[v.source].alpha);
    const angle = v.angle * DEG;
    const difference = pathDifference(v.spacing, angle);
    const waves = difference / wavelength;
    const intensity = planesIntensity(v.spacing, wavelength, angle, PLANES);
    const orders = braggAngles(v.spacing, wavelength);
    const strong = intensity > 0.5;
    const gap = v.spacing * SCALE;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];

    kit.clear();
    for (let y = A.y; y <= 185; y += gap) {
      kit.line(15, y, 228, y, '#334155', 1);
      for (let x = 24; x <= 220; x += 24) kit.circle(x, y, 3.5, '#93c5fd');
    }
    const period = wavelength * SCALE;
    /** Wave along a straight ray from (x0, y0) in the direction (ux, uy); `before` px of its way are already behind it. */
    const wave = (x0: number, y0: number, ux: number, uy: number, before: number) => {
      kit.line(x0, y0, x0 + ux * REACH, y0 + uy * REACH, 'rgba(248,113,113,0.35)', 1);
      let points = '';
      for (let s = 0; s <= REACH; s += 1) {
        const a = 4 * Math.sin(2 * Math.PI * ((before + s) / period - time * PACE));
        points += `${s ? 'L' : 'M'} ${(x0 + ux * s - uy * a).toFixed(1)} ${(y0 + uy * s + ux * a).toFixed(1)} `;
      }
      kit.path(points, '#f87171', 1.5);
    };
    // the lower ray has gone gap * sin(theta) farther when it meets its plane
    [0, 1].forEach((plane) => {
      const y = A.y + plane * gap;
      const before = plane * gap * sin;
      wave(A.x - REACH * cos, y - REACH * sin, cos, sin, before);
      wave(A.x, y, cos, -sin, before + REACH);
    });
    const extra = gap * sin;
    kit.line(A.x - extra * cos, A.y + gap - extra * sin, A.x, A.y + gap, '#facc15', 4);
    kit.line(A.x, A.y + gap, A.x + extra * cos, A.y + gap - extra * sin, '#facc15', 4);
    kit.text(246, 34, `λ = ${formatFixed(wavelength, 5)} nm`, 'k-text');
    kit.text(246, 52, `d = ${formatFixed(v.spacing, 3)} nm`, 'k-text');
    kit.text(246, 70, `θ = ${formatFixed(v.angle, 2)}°`, 'k-text');
    kit.text(246, 94, 'beda lintasan (kuning)', 'k-text', 'start', '#facc15');
    kit.text(246, 110, `2d sin θ = ${formatFixed(waves, 3)} λ`, 'k-strong');
    kit.text(246, 134, strong ? 'Saling menguatkan' : 'Saling melemahkan', 'k-strong', 'start', strong ? '#4ade80' : '#f87171');

    // the two reflected waves and their sum
    const trace = (value: (s: number) => number) => {
      let points = '';
      for (let i = 0; i <= SUM.width; i += 2) points += `${i ? 'L' : 'M'} ${SUM.x + i} ${(SUM.y - SUM.unit * value((i * SUM.waves) / SUM.width)).toFixed(1)} `;
      return points;
    };
    const first = (s: number) => Math.sin(2 * Math.PI * (s - time * PACE));
    const second = (s: number) => Math.sin(2 * Math.PI * (s + waves - time * PACE));
    kit.path(trace(first), 'rgba(248,113,113,0.7)', 1);
    kit.path(trace(second), 'rgba(147,197,253,0.8)', 1);
    kit.path(trace((s) => first(s) + second(s)), '#facc15', 2.2);
    kit.text(246, 200, 'kuning: jumlah dua pantulan', 'k-muted');

    let d = '';
    for (let deg = 2; deg <= MAX_ANGLE; deg += 0.1) {
      const value = planesIntensity(v.spacing, wavelength, deg * DEG, PLANES);
      d += `${d ? 'L' : 'M'} ${X(deg).toFixed(1)} ${(262 - 50 * value).toFixed(1)} `;
    }
    kit.line(40, 262, 380, 262, 'var(--c-stage-muted)', 1);
    kit.path(d, '#4ade80', 1.8);
    kit.line(X(v.angle), 206, X(v.angle), 262, '#facc15', 1.5, '4 3');
    kit.circle(X(v.angle), 262 - 50 * intensity, 4, '#facc15', '#0f172a');
    for (const deg of [0, 20, 40, 60, 80]) kit.text(X(deg), 276, `${deg}°`, 'k-muted', 'middle');
    kit.text(210, 291, 'sudut θ diukur dari bidang kristal', 'k-muted', 'middle');
    return {
      formulaHtml: `nλ = 2d sin θ, 2d sin θ = <b>${formatFixed(difference, 4)} nm</b> = <b>${formatFixed(waves, 3)} λ</b>`,
      items: [
        { label: 'Beda lintasan (2d sin θ)', value: formatFixed(difference, 4), unit: 'nm' },
        { label: 'Beda lintasan dalam λ', value: formatFixed(waves, 3) },
        { label: `Intensitas relatif (${PLANES} bidang)`, value: formatFixed(intensity * 100, 1), unit: '%' },
        { label: 'Sudut Bragg', value: orders.map((o, i) => `n = ${i + 1}: ${formatFixed(o / DEG, 2)}°`).join('; ') },
        { label: 'Orde tertinggi', value: formatNumber(orders.length, 0) },
      ],
      note: 'Semua orde digambar sama kuat dan pelemahan di dalam kristal diabaikan. Pada kristal nyata sebagian orde lemah atau hilang, tergantung susunan atomnya. Gelombang di gambar memakai skala yang sama dengan jarak bidang; geraknya diperlambat sangat jauh.',
    };
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
