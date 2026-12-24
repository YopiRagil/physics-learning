// Dasar level: stars move too fast for the visible matter alone; with a halo of dark matter they stay in orbit.
import { DISC_SIZE, escapeSpeed, EXAMPLE, haloInside, KLY, totalSpeed, track, visibleInside } from '../../../core/physics/dark-matter';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, disc, halo, ring, stage } from './view';

interface Values {
  pull: string;
  distance: number; // thousand light-years
  speed: number; // km/s
}

const PLAY = 10;
const RATE = 100; // million years per second
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const PX = 3.1; // px per kpc
const EDGE = 38; // kpc, stars farther out leave the picture
const TOP = 200; // thousand light-years on the graph
const STARS = 44;
const BARE = { ...EXAMPLE, halo: 0 };

/** Neighbour stars, all started at the speed that the full galaxy needs. */
const crowd = (dark: boolean) =>
  Array.from({ length: STARS }, (_, i) => {
    const r = 2.5 + (26 * i) / (STARS - 1);
    return { turn: i * 2.39996, path: track(dark ? EXAMPLE : BARE, r, totalSpeed(EXAMPLE, r), PLAY * RATE) };
  });

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 156, scale: 1, yaw: 0.35, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Bintang mengelilingi galaksi dengan atau tanpa halo materi gelap, serta grafik jarak bintang dari pusat', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  const crowds: Record<string, ReturnType<typeof crowd>> = {};
  let v: Values = { pull: 'visible', distance: 60, speed: 210 };
  let paths: Record<string, [number, number][]> = {};
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const step = Math.min(PLAY * RATE, Math.round(time * RATE));
    const dark = v.pull === 'dark';
    const r0 = v.distance * KLY;
    const limit = escapeSpeed(EXAMPLE, r0);
    const lost = !dark && v.speed >= limit;
    const share = visibleInside(EXAMPLE, r0) / (visibleInside(EXAMPLE, r0) + haloInside(EXAMPLE, r0));
    const spot = ([x, y]: [number, number], turn = 0): Vec3 => [PX * (x * Math.cos(turn) - y * Math.sin(turn)), 0, -PX * (x * Math.sin(turn) + y * Math.cos(turn))];
    const near = ([x, y]: [number, number]) => Math.hypot(x, y) < EDGE;

    kit.clear();
    if (dark) halo(view, 30 * PX, 130);
    disc(view, 5 * DISC_SIZE * PX);
    crowds[v.pull] ??= crowd(dark);
    for (const { turn, path } of crowds[v.pull]) if (near(path[step])) view.ball(spot(path[step], turn), 1.8, '#fde68a', { bias: 20 });
    view.line(ring(r0 * PX), COLORS.muted, 1, { dash: '3 4', bias: -300 });
    const path = paths[v.pull];
    const trail = path.slice(0, step + 1).filter((p, i) => near(p) && (i % 8 === 0 || i === step)).map((p) => spot(p));
    view.line(trail, COLORS.star, 1.8, { bias: 100 });
    const here = path[step];
    if (near(here)) {
      view.ball(spot(here), 5, COLORS.star, { bias: 300 });
      if (step === 0) view.arrow(spot(here), [r0 * PX, 0, -v.speed * 0.16], COLORS.star, 4, { bias: 290 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, PLAY * RATE, TOP, 'waktu (juta tahun)', 'jarak (ribu th cahaya)');
    for (const [key, color] of [['visible', COLORS.visible], ['dark', COLORS.halo]]) {
      const pts: string[] = [];
      for (let i = 0; i <= PLAY * RATE; i += 10) {
        const d = Math.hypot(...paths[key][i]) / KLY;
        if (d > TOP) break;
        pts.push(`${X(i).toFixed(1)} ${Y(d).toFixed(1)}`);
      }
      kit.path(`M ${pts.join(' L ')}`, color, key === v.pull ? 2.4 : 1.2);
    }
    const far = Math.hypot(...path[PLAY * RATE]) > 1.6 * r0;
    const now = Math.hypot(...here) / KLY;
    if (now <= TOP) kit.circle(X(step), Y(now), 4.5, '#ffffff', '#0f172a');
    kit.text(330, 240, 'kuning: tanpa materi gelap', 'k-muted', 'middle');
    kit.text(330, 254, 'ungu: dengan materi gelap', 'k-muted', 'middle');

    kit.text(12, 18, `Jarak ${formatNumber(now, 0)} ribu tahun cahaya`, 'k-strong');
    kit.text(388, 18, lost ? 'bintang lepas' : 'bintang tertahan', 'k-strong', 'end', lost ? COLORS.warn : COLORS.good);
    kit.text(12, 34, dark ? `materi tampak ${formatNumber(share * 100, 0)}% massa di dalam orbitnya` : `batas lepas ${formatNumber(limit, 0)} km/s, bintang ${formatNumber(v.speed, 0)} km/s`, 'k-text');
    kit.text(200, 272, dark ? 'Materi gelap ikut menarik, bintang tetap mengorbit' : lost ? 'Tarikan materi tampak kurang: bintang ini pergi' : far ? 'Belum lepas, tetapi terlempar jauh sebelum kembali' : 'Materi tampak saja cukup untuk menahan bintang ini', 'k-strong', 'middle', lost || (!dark && far) ? COLORS.warn : COLORS.good);
    kit.text(200, 288, dark ? 'Titik ungu hanya gambaran; materi gelap tidak terlihat.' : 'Bintang digambar jauh lebih besar dan lebih jarang.', 'k-muted', 'middle');
    return {
      formulaHtml: `Laju bintang <b>${formatNumber(v.speed, 0)} km/s</b>; batas lepas tanpa materi gelap <b>${formatNumber(limit, 0)} km/s</b>`,
      items: [
        { label: 'Materi tampak di dalam orbit', value: formatNumber(visibleInside(EXAMPLE, r0) / 1e10, 1), unit: '× 10¹⁰ massa Matahari' },
        { label: 'Materi gelap di dalam orbit', value: dark ? formatNumber(haloInside(EXAMPLE, r0) / 1e10, 1) : '0', unit: '× 10¹⁰ massa Matahari' },
        { label: 'Laju orbit melingkar bila ada materi gelap', value: formatNumber(totalSpeed(EXAMPLE, r0), 0), unit: 'km/s' },
      ],
      note: 'Galaksi contoh seukuran Bima Sakti. Bintang lain memakai laju orbit melingkar pada galaksi yang lengkap. Tarikan antarbintang satu per satu tidak dihitung.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      const run = (g: typeof EXAMPLE) => track(g, v.distance * KLY, v.speed, PLAY * RATE);
      paths = { visible: run(BARE), dark: run(EXAMPLE) };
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
