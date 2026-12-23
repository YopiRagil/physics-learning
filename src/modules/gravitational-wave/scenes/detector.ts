// Lanjut level: an L-shaped laser detector compares the lengths of its arms. How much it feels depends on where the wave comes from.
import { antenna, PROTON } from '../../../core/physics/gravitational-wave';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  strain: number; // 1e-21
  arm: number; // km
  polar: number; // degrees from the zenith
  azimuth: number; // degrees from the first arm
}

const RATE = 0.5; // waves per second on screen
const SIGNAL = { x: 262, y: 70, width: 124, height: 70 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 84, cy: 196, scale: 1, yaw: -0.5, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Detektor berbentuk L dengan sinar laser, arah datang gelombang, dan sinyal beda panjang lengannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { strain: 1, arm: 4, polar: 0, azimuth: 0 };
  let time = 0;

  const draw = (): Readout => {
    const polar = (v.polar * Math.PI) / 180;
    const azimuth = (v.azimuth * Math.PI) / 180;
    const share = antenna(polar, azimuth);
    const most = Math.abs(share) * v.strain * 1e-21 * v.arm * 1000;
    const beat = Math.cos(2 * Math.PI * RATE * time);

    kit.clear();
    const length = 62 + 6 * v.arm;
    // each arm changes by half of the difference, with opposite signs
    const pull = 9 * share * beat * Math.min(1.4, 0.6 + 0.4 * v.strain);
    const ends = [length + pull, length - pull];
    view.box([0, -6, 0], [26, 4, 26], '#334155', { bias: -80 });
    const along = (arm: number, d: number, y = 0, side = 0): Vec3 => (arm === 0 ? [d, y, side] : [side, y, -d]);
    ends.forEach((end, arm) => {
      for (const side of [-5, 5]) view.line([along(arm, 12, 0, side), along(arm, end, 0, side)], '#64748b', 1.2, { opacity: 0.6, bias: -20 });
      view.line([along(arm, 0), along(arm, end)], COLORS.laser, 1.6);
      view.box(along(arm, end + 3), arm === 0 ? [5, 18, 18] : [18, 18, 5], '#cbd5e1');
      view.line([along(arm, length + 3, -16), along(arm, length + 3, 16)], COLORS.good, 1, { dash: '3 3', bias: 40 });
      // light packets run to the mirror and back
      for (let i = 0; i < 3; i += 1) {
        const s = (time * 0.6 + i / 3) % 1;
        view.ball(along(arm, end * (s < 0.5 ? 2 * s : 2 - 2 * s)), 2.6, '#fca5a5', { bias: 30 });
      }
    });
    view.line([[-46, 0, 0], [0, 0, 0]], COLORS.laser, 1.6);
    view.box([-54, 0, 0], [18, 11, 11], '#7f1d1d');
    view.box([0, 0, 0], [5, 14, 14], '#7dd3fc', { bias: 10, opacity: 0.8 });
    const bright = Math.min(1, Math.abs(pull) / 8);
    view.line([[0, 0, 0], [0, 0, 36]], COLORS.laser, 1.6, { opacity: 0.15 + 0.85 * bright });
    view.ball([0, 0, 42], 7, bright > 0.5 ? '#ef4444' : '#7f1d1d', { bias: 10 });
    // where the wave comes from: plane wave fronts
    const from: Vec3 = [Math.sin(polar) * Math.cos(azimuth), Math.cos(polar), -Math.sin(polar) * Math.sin(azimuth)];
    const p = (d: number): Vec3 => [from[0] * d, 8 + from[1] * d, from[2] * d];
    view.arrow(p(112), p(24), COLORS.ring, 5, { bias: 100 });
    view.label(along(0, length + 3), 'k-text', 'lengan 1', { dy: -20 });
    view.label(along(1, length + 3), 'k-text', 'lengan 2', { dy: -18 });
    view.label([0, 0, 42], 'k-text', 'detektor cahaya', { dy: 20 });
    view.paint(kit.layer);

    const mid = SIGNAL.y + SIGNAL.height / 2;
    kit.text(SIGNAL.x - 6, SIGNAL.y - 10, 'lengan 1 dikurangi lengan 2', 'k-muted');
    kit.line(SIGNAL.x, mid, SIGNAL.x + SIGNAL.width, mid, 'var(--c-stage-muted)', 1);
    kit.line(SIGNAL.x, SIGNAL.y, SIGNAL.x, SIGNAL.y + SIGNAL.height, 'var(--c-stage-muted)', 1);
    const high = (Math.min(1, v.strain / 5) * 0.8 + 0.2) * share * (SIGNAL.height / 2);
    const wave = Array.from({ length: 125 }, (_, i) => `${SIGNAL.x + i} ${(mid - high * Math.cos(2 * Math.PI * RATE * (time - 4 + (4 * i) / 124))).toFixed(1)}`);
    kit.path(`M ${wave.join(' L ')}`, COLORS.ring, 1.8);
    kit.circle(SIGNAL.x + 124, mid - high * beat, 4, '#ffffff', '#0f172a');
    kit.text(SIGNAL.x + SIGNAL.width / 2, SIGNAL.y + SIGNAL.height + 16, 'waktu', 'k-muted', 'middle');
    kit.text(SIGNAL.x - 6, 184, `kepekaan arah ${formatFixed(100 * Math.abs(share), 0)}%`, 'k-strong', 'start', Math.abs(share) > 0.3 ? COLORS.good : COLORS.warn);

    kit.text(12, 18, `Beda panjang ${most > 0 && Math.abs(share) > 1e-9 ? formatSci(most, 1) : '0'} m`, 'k-strong');
    kit.text(388, 18, `h = ${formatNumber(v.strain, 1)} × 10⁻²¹`, 'k-strong', 'end', COLORS.ring);
    const blind = Math.abs(share) < 0.01;
    kit.text(200, 272, blind ? 'Arah buta: kedua lengan berubah sama besar' : `Setara garis tengah proton dibagi ${formatNumber(Number((PROTON / most).toPrecision(2)), 0)}`, 'k-strong', 'middle', blind ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Panah kuning: arah gelombang. Gerak dilebihkan. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = ½ (1 + cos² θ) cos 2φ = <b>${formatFixed(share, 2)}</b>; ΔL = F h L`,
      items: [
        { label: 'Kepekaan arah (F)', value: formatFixed(share, 2), unit: '' },
        { label: 'Beda panjang terbesar kedua lengan', value: blind ? '0' : formatSci(most, 2), unit: 'm' },
        { label: 'Bila gelombang datang tegak lurus', value: formatSci(v.strain * 1e-21 * v.arm * 1000, 2), unit: 'm' },
      ],
      note: 'Berlaku untuk satu arah getar gelombang (polarisasi tambah, sejajar lengan bila datang dari atas) dan gelombang yang jauh lebih panjang daripada lengan. Detektor sungguhan memantulkan cahaya bolak-balik berkali-kali, dan beberapa detektor di tempat berbeda saling menutupi arah butanya.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
