// Dasar level: a glowing body and how its radiation is shared between infrared, visible light and ultraviolet.
import { glowRgb, peakWavelength, shares, totalPower } from '../../../core/physics/blackbody';
import { formatFixed, formatNumber } from '../../../core/format';
import { floor } from '../../../core/picture3d';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { glowBall } from './view';

const RADIUS = 46;
/** Directions of the drawn waves, spread evenly around the ball; none runs into the stand. */
const WAVES: { out: Vec3; side: Vec3 }[] = Array.from({ length: 13 }, (_, i) => {
  const up = 0.9 - (1.45 * i) / 12;
  const turn = i * 2.4;
  const flat = Math.sqrt(1 - up * up);
  return { out: [flat * Math.cos(turn), up, flat * Math.sin(turn)], side: [-up * Math.cos(turn), flat, -up * Math.sin(turn)] };
});
/** Below roughly this temperature a body does not glow visibly (Draper point, about 798 K). */
const VISIBLE_GLOW = 800;

const percent = (share: number): string => (share < 0.0001 ? '< 0,01' : formatFixed(share * 100, share < 0.01 ? 2 : 1));

export function createScene(host: HTMLElement): Scene<{ temperature: number }> {
  const camera: Camera = { cx: 200, cy: 112, scale: 1, yaw: 0, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Bola panas yang berpijar dan memancarkan gelombang ke segala arah, dengan bar pembagian inframerah, cahaya tampak, dan ultraungu', camera);

  const scene = animatedScene(kit, { temperature: 2700 }, ({ temperature: t }, time): Readout => {
    const share = shares(t);
    const peak = peakWavelength(t);
    const [r, g, b] = glowRgb(t);
    const brightness = Math.min(1, Math.max(0, (t - VISIBLE_GLOW) / 1200)) * 0.75 + (t >= VISIBLE_GLOW ? 0.25 : 0);
    const mix = (channel: number, dark: number) => Math.round(dark + (channel - dark) * brightness);
    const body = `rgb(${mix(r, 51)}, ${mix(g, 45)}, ${mix(b, 45)})`;
    const region = peak > 780e-9 ? 'inframerah' : peak < 380e-9 ? 'ultraungu' : 'cahaya tampak';
    const wave = region === 'inframerah' ? '#f87171' : region === 'ultraungu' ? '#a78bfa' : '#fde68a';
    // Shorter waves on screen for a hotter body; the drawn length is not to scale.
    const drawn = 9 + 14 * Math.min(1, Math.max(0, Math.log10(peak / 2.9e-7) / 1.3));

    kit.clear();
    floor(view, -120, 120, -76, 90, '#334155');
    view.cylinder([0, -76, 0], 22, 6, '#64748b', { bias: -900 });
    view.cylinder([0, -70, 0], 6, 30, '#64748b', { bias: -800 });
    for (const { out, side } of WAVES) {
      const path: Vec3[] = [];
      for (let s = 0; s <= 50; s += 2) {
        const along = RADIUS + 6 + s;
        const sway = 4 * Math.sin(((s - time * 30) / drawn) * 2 * Math.PI);
        path.push([out[0] * along + side[0] * sway, out[1] * along + side[1] * sway, out[2] * along + side[2] * sway]);
      }
      view.line(path, wave, 1.5);
    }
    glowBall(view, camera, [0, 0, 0], RADIUS, body);
    view.paint(kit.layer);
    kit.text(12, 18, `${formatNumber(t, 0)} K`, 'k-strong');
    kit.text(12, 33, `(${formatNumber(t - 273.15, 0)} °C)`, 'k-muted');

    const left = 20;
    const width = 360;
    const infrared = share.infrared * width;
    const visible = share.visible * width;
    kit.rect(left, 232, infrared, 20, '#b91c1c', 'none', 0);
    kit.rect(left + infrared, 232, visible, 20, '#fde68a', 'none', 0);
    kit.rect(left + infrared + visible, 232, share.ultraviolet * width, 20, '#7c3aed', 'none', 0);
    kit.text(20, 224, `inframerah ${percent(share.infrared)}%`, 'k-text');
    kit.text(200, 224, `tampak ${percent(share.visible)}%`, 'k-text', 'middle');
    kit.text(380, 224, `ultraungu ${percent(share.ultraviolet)}%`, 'k-text', 'end');
    kit.text(200, 272, t < VISIBLE_GLOW ? 'Belum tampak berpijar, tetapi sudah memancarkan inframerah' : `Puncak pancaran di ${region}`, 'k-strong', 'middle');
    kit.text(200, 290, 'Warna dan panjang gelombang di gambar hanya perkiraan.', 'k-muted', 'middle');
    return {
      formulaHtml: `λ<sub>maks</sub> = b / T = <b>${formatNumber(peak * 1e9, 0)} nm</b>`,
      items: [
        { label: 'Panjang gelombang puncak', value: formatNumber(peak * 1e9, 0), unit: 'nm' },
        { label: 'Inframerah (> 780 nm)', value: percent(share.infrared), unit: '%' },
        { label: 'Cahaya tampak (380–780 nm)', value: percent(share.visible), unit: '%' },
        { label: 'Ultraungu (< 380 nm)', value: percent(share.ultraviolet), unit: '%' },
        { label: 'Daya tiap m² permukaan', value: formatNumber(totalPower(t) / 1000, 1), unit: 'kW/m²' },
      ],
      note: 'Berlaku untuk benda hitam ideal. Benda nyata memancar lebih sedikit dan pembagiannya bisa berbeda.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => void scene.tick(0), { pitch: [0.1, 0.5] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
