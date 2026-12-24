// Dasar level: the echo delay gives the distance, and a short pulse separates two targets.
import { echoTime, resolution } from '../../../core/physics/radar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade } from '../../../core/view3d';
import { axes, COLORS, plane, ring, stage } from './view';

interface Values {
  distance: number; // km
  gap: number; // km
  pulse: number; // µs
}

const PLAY = 7;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 160, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Radar memancarkan pulsa ke dua pesawat, dan pulsa itu memantul kembali', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { distance: 60, gap: 1, pulse: 2 };
  let played: number | null = null;

  const draw = (): Readout => {
    const wait = echoTime(v.distance * 1000) * 1e6; // µs
    const apart = echoTime(v.gap * 1000) * 1e6;
    const finest = resolution(v.pulse * 1e-6); // m
    const two = v.gap * 1000 > finest;
    const part = played === null ? 1 : played / PLAY;
    const clock = part * (wait + apart);

    // parabolic dish that looks along +x
    const bowl = (x: number, y: number, radius: number, deep: number, bias: number) => {
      for (let k = 0; k < 4; k += 1) {
        const [a, b] = [k / 4, (k + 1) / 4];
        const inner = ring(x + deep * a * a, y, 0, radius * a, 16);
        const outer = ring(x + deep * b * b, y, 0, radius * b, 16);
        for (let i = 0; i < 16; i += 1) view.face([inner[i], inner[i + 1], outer[i + 1], outer[i]], shade(COLORS.dish, 0.55 + 0.35 * b * (0.6 + 0.4 * Math.cos((i * Math.PI) / 8))), { bias });
      }
    };

    kit.clear();
    view.face([[-98, -44, -46], [98, -44, -46], [98, -44, 46], [-98, -44, 46]], COLORS.ground, { bias: -500 });
    view.cylinder([-82, -44, 0], 6, 26, COLORS.mast, { bias: -20 });
    bowl(-86, -8, 17, 8, 0);
    const from = -70;
    const x1 = from + (v.distance / 100) * 138;
    const rise = (x: number) => -8 + ((x - from) / 138) * 44;
    const shift = Math.min(26, 8 + v.gap * 6);
    plane(view, [x1, rise(x1), 0], 13, COLORS.plane, 60);
    plane(view, [x1 + shift, rise(x1) + 7, -18], 13, '#93c5fd', 50);
    // pulse as short arcs; it travels out, and an echo comes back from each aircraft
    const wavefront = (x: number, color: string, opacity: number) => {
      const r = 5 + (x - from) * 0.13;
      const thick = 1 + v.pulse * 0.7;
      for (let k = 0; k < 3; k += 1) {
        const at = x - (k * thick) / 2;
        if (at > from) view.line(ring(at, rise(at), 0, r, 20), color, 2.2, { opacity, bias: 80 });
      }
    };
    if (played !== null) {
      const half = clock / wait;
      if (half < 0.5) wavefront(from + (x1 - from) * half * 2, COLORS.wave, 1);
      else {
        if (half < 1) wavefront(x1 - (x1 - from) * (half - 0.5) * 2, COLORS.echo, 0.9);
        const late = (clock - apart) / wait;
        if (late >= 0.5 && late < 1) wavefront(Math.min(94, x1 + shift - (x1 + shift - from) * (late - 0.5) * 2), '#93c5fd', 0.8);
      }
    }
    view.label([x1, rise(x1), 0], 'k-text', `${formatNumber(v.distance, 0)} km`, { dy: 24 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 40, 2, 'µs sejak gema pertama', 'kuat gema');
    const heard = Math.max(0, played === null ? 40 : clock - wait);
    const level = (t: number) => (t >= 0 && t < v.pulse ? 1 : 0) + (t >= apart && t < apart + v.pulse ? 0.8 : 0);
    const shown = Array.from({ length: 401 }, (_, i) => i / 10).filter((t) => t <= heard || played === null || played >= PLAY);
    if (shown.length > 1) kit.path(`M ${shown.map((t) => `${X(t).toFixed(1)} ${Y(level(t)).toFixed(1)}`).join(' L ')}`, COLORS.echo, 2);
    kit.text(326, 240, two ? 'dua gema terpisah' : 'gemanya menyatu', 'k-text', 'middle', two ? COLORS.good : COLORS.warn);

    kit.text(12, 18, `${formatNumber(Math.min(clock, wait), 0)} µs`, 'k-strong', 'start', COLORS.wave);
    kit.text(388, 18, `jarak ${formatNumber(v.distance, 0)} km`, 'k-strong', 'end');
    kit.text(12, 34, `pulsa ${formatNumber(v.pulse, 1)} µs, selisih pesawat ${formatNumber(v.gap, 1)} km`, 'k-text');
    kit.text(200, 272, two ? 'Pulsanya cukup pendek: kedua pesawat bisa dibedakan' : 'Pulsanya terlalu panjang: tampak seperti satu pesawat', 'k-strong', 'middle', two ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Gerak pulsa diperlambat lebih dari sepuluh ribu kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `R = c t / 2 = 299.792 km/s × ${formatNumber(wait, 1)} µs / 2 = <b>${formatNumber(v.distance, 0)} km</b>`,
      items: [
        { label: 'Gema pertama tiba setelah', value: formatNumber(wait, 1), unit: 'µs' },
        { label: 'Beda waktu kedua gema', value: formatNumber(apart, 2), unit: 'µs' },
        { label: 'Jarak terdekat yang bisa dibedakan', value: formatNumber(finest, 0), unit: 'm' },
      ],
      note: 'Kedua pesawat searah dari radar. Jarak di antara keduanya dan panjang pulsa digambar lebih besar daripada skalanya. Radar modern memakai pulsa bersandi sehingga bisa membedakan lebih halus.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
