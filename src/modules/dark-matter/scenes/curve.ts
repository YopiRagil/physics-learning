// Menengah level: the rotation curve of a galaxy tells how much mass lies inside each orbit.
import { DISC_SIZE, haloInside, KMS, massFromSpeed, mondSpeed, orbitSpeed, totalSpeed, visibleInside, type Galaxy } from '../../../core/physics/dark-matter';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, disc, halo, ring, stage } from './view';

interface Values {
  radius: number; // kpc
  visible: number; // 10^10 solar masses
  halo: number; // km/s
  core: number; // kpc
}

const PLAY = 10;
const RATE = 60; // million years per second
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const FAR = 40; // kpc
const PX = 2.45;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 156, scale: 1, yaw: 0.35, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Galaksi yang berputar di dalam halo materi gelap dengan bola khayal di dalam orbit bintang, serta kurva rotasi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { radius: 20, visible: 6, halo: 200, core: 3 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = (played ?? 0) * RATE;
    const g: Galaxy = { visible: v.visible * 1e10, halo: v.halo, core: v.core };
    const r = v.radius;
    const seen = visibleInside(g, r);
    const speed = totalSpeed(g, r);
    const mass = massFromSpeed(speed, r);
    const own = orbitSpeed(seen, r);
    const angle = (at: number, first: number) => first + (totalSpeed(g, at) * KMS * time) / at;
    const spot = (at: number, a: number): Vec3 => [PX * at * Math.cos(a), 0, -PX * at * Math.sin(a)];

    kit.clear();
    if (v.halo > 0) halo(view, FAR * PX, Math.round(30 + v.halo * 0.5), r * PX);
    disc(view, 5 * DISC_SIZE * PX);
    for (let i = 0; i < 46; i += 1) {
      const at = 2 + (36 * i) / 45;
      view.ball(spot(at, angle(at, i * 2.39996)), at <= 15 ? 1.9 : 1.3, '#fde68a', { bias: 20 });
    }
    // imaginary ball around everything inside the orbit
    const R = r * PX;
    for (let k = 0; k < 3; k += 1) {
      const a = (k * Math.PI) / 3;
      view.line(ring(R).map(([x, , z]): Vec3 => [x * Math.cos(a), z, x * Math.sin(a)]), '#e2e8f0', 0.8, { opacity: 0.45 });
    }
    view.line(ring(R), COLORS.star, 1.6, { bias: 60 });
    const a = angle(r, 5.4);
    const star = spot(r, a);
    const long = speed * 0.16;
    view.arrow(star, [star[0] - long * Math.sin(a), 0, star[2] - long * Math.cos(a)], COLORS.star, 4, { bias: 290 });
    view.ball(star, 5, COLORS.star, { bias: 300 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, FAR, 320, 'jarak (kpc)', 'laju orbit (km/s)');
    const plot = (find: (at: number) => number, color: string, width: number) =>
      kit.path(`M ${Array.from({ length: 80 }, (_, i) => (i + 1) / 2).map((at) => `${X(at).toFixed(1)} ${Y(find(at)).toFixed(1)}`).join(' L ')}`, color, width);
    plot((at) => orbitSpeed(visibleInside(g, at), at), COLORS.visible, 1.8);
    if (v.halo > 0) plot((at) => orbitSpeed(haloInside(g, at), at), COLORS.halo, 1.8);
    plot((at) => totalSpeed(g, at), '#f8fafc', 2.4);
    kit.circle(X(r), Y(speed), 4.5, COLORS.star, '#0f172a');
    kit.text(330, 240, 'kuning tampak, ungu halo', 'k-muted', 'middle');
    kit.text(330, 254, 'putih: gabungan', 'k-muted', 'middle');

    const flat = totalSpeed(g, FAR) / totalSpeed(g, 15);
    kit.text(12, 18, `Laju ${formatNumber(speed, 0)} km/s di ${formatNumber(r, 0)} kpc`, 'k-strong');
    kit.text(388, 18, `massa ${formatNumber(mass / 1e10, 1)} × 10¹⁰ M☉`, 'k-strong', 'end', COLORS.star);
    kit.text(12, 34, `materi tampak ${formatNumber((seen / mass) * 100, 0)}% dari massa itu`, 'k-text');
    kit.text(200, 272, v.halo === 0 ? 'Tanpa halo, laju turun makin jauh dari pusat' : flat > 1.05 ? 'Laju di tepi masih naik: halo menguasai galaksi ini' : flat > 0.9 ? 'Kurvanya mendatar: massa terus bertambah ke luar' : 'Halo ini terlalu ringan untuk membuat kurva mendatar', 'k-strong', 'middle', v.halo > 0 && flat > 0.9 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jaring putih: bola khayal di dalam orbit. M☉ = massa Matahari.', 'k-muted', 'middle');
    return {
      formulaHtml: `M(r) = v² r / G = <b>${formatNumber(mass / 1e10, 1)} × 10¹⁰ M<sub>☉</sub></b>`,
      items: [
        { label: 'Laju dari materi tampak saja', value: formatNumber(own, 0), unit: 'km/s' },
        { label: 'Laju dari halo saja', value: formatNumber(orbitSpeed(haloInside(g, r), r), 0), unit: 'km/s' },
        { label: 'Sekali putaran', value: formatNumber((2 * Math.PI * r) / (speed * KMS), 0), unit: 'juta tahun' },
        { label: 'Laju mendatar menurut MOND', value: formatNumber(mondSpeed(g.visible), 0), unit: 'km/s' },
      ],
      note: 'Cakram dihitung seolah massanya tersebar dalam bola; untuk cakram pipih lajunya sedikit berbeda. Bentuk halo adalah contoh, bukan hasil pengukuran satu galaksi.',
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
