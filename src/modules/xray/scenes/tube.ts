// Menengah level: an X-ray tube and its spectrum, with the shortest wavelength set by the voltage.
import { TARGETS, type Target, wavelengthNm } from '../../../core/physics/xray';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { glassTube, rod } from './view';

const MAX_KEV = 150;
const X = (keV: number): number => 40 + (keV / MAX_KEV) * 340;
const BASE = 250;
const HEIGHT = 105;

/** Shape only: a falling continuous spectrum that ends at the tube voltage, with the soft part removed by the tube window. */
const continuous = (keV: number, voltage: number): number => (keV >= voltage ? 0 : ((voltage - keV) / MAX_KEV) * Math.exp(-((6 / keV) ** 2)));

export function createScene(host: HTMLElement): Scene<{ target: Target; voltage: number }> {
  const camera: Camera = { cx: 150, cy: 60, scale: 1, yaw: 0.14, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Tabung sinar-X dengan elektron yang menumbuk target, dan grafik spektrum sinar-X', camera);

  const scene = animatedScene(kit, { target: 'w' as Target, voltage: 100 }, ({ target, voltage }, time): Readout => {
    const metal = TARGETS[target];
    const lines = voltage > metal.edge;
    const shortest = wavelengthNm(voltage) * 1000;

    kit.clear();
    glassTube(view, -112, 112, 36, '#94a3b8');
    rod(view, -132, -104, 5, '#64748b', -60);
    view.box([-100, 0, 0], [12, 24, 24], '#f87171', { bias: -50 });
    // the target is cut at a slant, so the X-rays leave it downward
    rod(view, 72, 134, 6, '#94a3b8', -40);
    view.prism([[44, 22], [72, 22], [72, -22], [62, -22]], 0, 32, '#94a3b8', { bias: -30 });
    for (let i = 0; i < 9; i++) {
      // Constant force: the distance grows with the square of the time.
      const phase = (time * 0.7 + i / 9) % 1;
      view.ball([-92 + 143 * phase * phase, 6 - (i % 3) * 6, ((i % 3) - 1) * 6], 3, '#60a5fa', { bias: 60 });
    }
    for (let ray = 0; ray < 3; ray++) {
      const angle = (100 + ray * 14) * (Math.PI / 180);
      const path: Vec3[] = [];
      for (let s = 0; s <= 44; s += 1) {
        const side = 2.5 * Math.sin((s - time * 40) * 0.6);
        path.push([52 + s * Math.cos(angle) - side * Math.sin(angle), -4 - s * Math.sin(angle) - side * Math.cos(angle), 14]);
      }
      view.line(path, '#facc15', 1.5, { bias: 80 });
    }
    view.label([-100, 12, 0], 'k-text', 'katode (−)', { dx: -4, dy: -10 });
    view.label([90, 12, 0], 'k-text', 'anode (+)', { dy: -10 });
    view.label([44, -46, 14], 'k-text', 'sinar-X', { dx: 14, dy: 2, anchor: 'start' });
    view.paint(kit.layer);
    kit.text(306, 48, `${voltage} kV`, 'k-strong');
    kit.text(306, 64, 'target:', 'k-muted');
    kit.text(306, 78, metal.name, 'k-text');

    let d = '';
    for (let keV = 1; keV <= voltage; keV += 0.5) d += `${d ? 'L' : 'M'} ${X(keV).toFixed(1)} ${(BASE - HEIGHT * 0.7 * continuous(keV, voltage)).toFixed(1)} `;
    kit.line(40, BASE, 380, BASE, 'var(--c-stage-muted)', 1);
    kit.path(`${d} L ${X(voltage).toFixed(1)} ${BASE}`, '#60a5fa', 2.5);
    if (lines) {
      const strength = Math.min(1, (voltage - metal.edge) / metal.edge + 0.35);
      for (const [keV, height] of [[metal.alpha, 0.55], [metal.beta, 0.22]] as const) {
        const foot = BASE - HEIGHT * 0.7 * continuous(keV, voltage);
        kit.line(X(keV), foot, X(keV), Math.max(128, foot - HEIGHT * height * strength), '#fb923c', 2.5);
      }
    }
    for (const keV of [0, 25, 50, 75, 100, 125, 150]) kit.text(X(keV), BASE + 14, String(keV), 'k-muted', 'middle');
    kit.text(210, BASE + 27, 'energi foton (keV)', 'k-muted', 'middle');
    kit.text(38, 130, 'intensitas (bentuk saja)', 'k-muted');
    kit.text(200, 293, lines ? `Garis Kα dan Kβ muncul (oranye), energi terbesar ${voltage} keV` : `Tegangan belum cukup untuk garis K, energi terbesar ${voltage} keV`, 'k-strong', 'middle');
    return {
      formulaHtml: `λ<sub>min</sub> = hc / (eV) = <b>${formatFixed(shortest, 2)} pm</b>`,
      items: [
        { label: 'Energi kinetik elektron = energi foton terbesar', value: formatNumber(voltage, 0), unit: 'keV' },
        { label: 'Panjang gelombang terpendek', value: formatFixed(shortest, 2), unit: 'pm' },
        { label: 'Tegangan minimum untuk garis K', value: formatNumber(metal.edge, 2), unit: 'kV' },
        { label: 'Garis Kα', value: lines ? `${formatNumber(metal.alpha, 2)} keV (${formatNumber(wavelengthNm(metal.alpha) * 1000, 1)} pm)` : 'tidak muncul' },
        { label: 'Garis Kβ', value: lines ? `${formatNumber(metal.beta, 2)} keV (${formatNumber(wavelengthNm(metal.beta) * 1000, 1)} pm)` : 'tidak muncul' },
      ],
      note: 'Tinggi kurva dan garis hanya ilustrasi. Batas energi dan letak garis dihitung dari data. Garis Kα sebenarnya terdiri dari dua garis yang berdekatan; di sini hanya Kα₁.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => void scene.tick(0), { yaw: 0.35, pitch: [0.1, 0.4] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
