// Lanjut level: wavelength, frequency, photon energy and the approximate colour.
import { frequencyHz, photonEnergyEv, wavelengthRgb } from '../../../core/physics/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

const WAVE = { y: 95, height: 45, half: 14 }; // px, half = half the width of the ribbon
const BAR = { bottom: 0, top: 26, half: 13 };
const FIRST = 380;
const LAST = 700;
const barX = (nm: number) => -180 + ((nm - FIRST) / (LAST - FIRST)) * 360;

export function createScene(host: HTMLElement): Scene<{ wavelength: number }> {
  const camera: Camera = { cx: 200, cy: 226, scale: 1, yaw: 0.12, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Gelombang cahaya dengan panjang gelombang terpilih di atas pita spektrum tampak', camera);
  const scene = animatedScene(kit, { wavelength: 550 }, ({ wavelength }, time) => {
    const color = `rgb(${wavelengthRgb(wavelength).join(',')})`;
    kit.clear();
    // the wave as a ribbon: its edges and its surface keep the exact colour
    const wave: [number, number][] = [];
    for (let x = 0; x <= 360; x += 4) wave.push([x - 180, WAVE.y + WAVE.height * Math.sin((2 * Math.PI * x) / (wavelength / 9) - time * 5)]);
    for (let i = 0; i + 1 < wave.length; i += 1) {
      const [[x0, y0], [x1, y1]] = [wave[i], wave[i + 1]];
      view.face([[x0, y0, -WAVE.half], [x1, y1, -WAVE.half], [x1, y1, WAVE.half], [x0, y0, WAVE.half]], color, { opacity: 0.45, stroke: 'none' });
    }
    for (const z of [-WAVE.half, WAVE.half]) view.line(wave.map(([x, y]): Vec3 => [x, y, z]), color, z > 0 ? 2.6 : 1.4, { bias: z > 0 ? 60 : -60 });
    // the visible spectrum as a solid bar
    const near = Math.cos(camera.yaw) > 0 ? BAR.half : -BAR.half;
    const { bottom, top, half } = BAR;
    for (let nm = FIRST; nm < LAST; nm += 5) {
      const [x0, x1] = [barX(nm), barX(nm + 5)];
      view.face([[x0, bottom, near], [x1, bottom, near], [x1, top, near], [x0, top, near]], `rgb(${wavelengthRgb(nm + 2.5).join(',')})`, { bias: 100 });
    }
    for (let nm = FIRST; nm < LAST; nm += 10) {
      const [x0, x1] = [barX(nm), barX(nm + 10)];
      view.face([[x0, top, -half], [x1, top, -half], [x1, top, half], [x0, top, half]], `rgb(${wavelengthRgb(nm + 5).join(',')})`, { bias: 100 });
    }
    const end = Math.sin(camera.yaw) > 0 ? FIRST : LAST;
    view.face([[barX(end), bottom, -half], [barX(end), bottom, half], [barX(end), top, half], [barX(end), top, -half]], `rgb(${wavelengthRgb(end).join(',')})`, { bias: 100 });
    view.line([[barX(FIRST), top, near], [barX(LAST), top, near]], '#0f172a', 1, { bias: 200 });
    const x = barX(wavelength);
    view.line([[x, bottom - 6, near], [x, top, near], [x, top, -near], [x, top + 8, -near]], '#f8fafc', 2, { bias: 300 });
    view.label([barX(FIRST), bottom, near], 'k-muted', '380 nm', { dy: 16, anchor: 'start' });
    view.label([barX(LAST), bottom, near], 'k-muted', '700 nm', { dy: 16, anchor: 'end' });
    view.paint(kit.layer);
    const f = frequencyHz(wavelength) / 1e12;
    const e = photonEnergyEv(wavelength);
    kit.text(200, 285, `${wavelength} nm, ${formatNumber(f, 0)} THz, ${formatFixed(e, 2)} eV`, 'k-strong', 'middle');
    return {
      formulaHtml: `f = c/λ = <b>${formatNumber(f, 0)} THz</b><br>E = h f = <b>${formatFixed(e, 2)} eV</b>`,
      items: [
        { label: 'Panjang gelombang (λ)', value: wavelength, unit: 'nm' },
        { label: 'Frekuensi (f)', value: formatNumber(f, 0), unit: 'THz' },
        { label: 'Energi foton (E)', value: formatFixed(e, 2), unit: 'eV' },
      ],
      note: 'Warna layar hanya perkiraan; layar tidak bisa menampilkan warna spektrum murni.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.5, pitch: [0.1, 0.6] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
