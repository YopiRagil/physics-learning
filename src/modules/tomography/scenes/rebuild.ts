// Lanjut level: plain and filtered back projection of a made-up stone, with few or many views and few or many photons.
import { bestScale, difference, ENOUGH, FIELD, middle, picture, ramp, rebuild, SAMPLES, sinogram, smear, STONE, viewAngle } from '../../../core/physics/tomography';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, panel, photo, place, stage } from './view';

interface Values {
  method: string;
  views: number;
  power: number; // photons per ray, power of ten
}

const PLAY = 8;
const N = SAMPLES;
const K = 9.5; // px per cm
const FAR = 78;
const STONE_MU = 0.2;
const BRIGHT = 0.5; // 1/cm shown as white
const PICTURE = { x: 270, y: 54, width: 112, height: 112 };
const SINOGRAM = { x: 270, y: 188, width: 112, height: 44 };
const STEP = (2 * FIELD) / N;
const TRUTH = picture(STONE, FIELD, N);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 150, scale: 1, yaw: 0.35, pitch: 0.7 };
  const { kit, view, svg } = stage(host, 'Batu contoh yang disinari dari banyak arah, profil yang disapukan balik, sinogram, dan irisan hasil hitungan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.9, pitch: [0.35, 1.25] });
  let v: Values = { method: 'filtered', views: 75, power: 6 };
  let played: number | null = null;
  let profiles: number[][] = [];
  let ready: number[][] = []; // profiles as they are smeared back
  let final: number[] = [];
  let noisy = false;
  let error = 0;
  // running image while playing
  let running: number[] = [];
  let used = 0;

  const fit = (image: number[]) => {
    const scale = v.method === 'filtered' ? 1 : bestScale(image, TRUTH);
    return image.map((value) => value * scale);
  };

  const prepare = () => {
    const filtered = v.method === 'filtered';
    profiles = sinogram(v.views, 10 ** v.power);
    ready = profiles.map((p) => (filtered ? ramp(p, STEP) : p));
    final = fit(rebuild(profiles, filtered));
    error = difference(final, TRUTH, N);
    noisy = error > 1.4 * difference(fit(rebuild(sinogram(v.views, Infinity), filtered)), TRUTH, N);
    running = new Array<number>(N * N).fill(0);
    used = 0;
  };
  prepare();

  const draw = (): Readout => {
    const filtered = v.method === 'filtered';
    const playing = played !== null && played < PLAY;
    const count = playing ? Math.min(v.views, 1 + Math.floor(((played ?? 0) / (PLAY - 1)) * v.views)) : v.views;
    if (playing) {
      if (used > count) {
        running.fill(0);
        used = 0;
      }
      for (; used < count; used += 1) smear(running, N, FIELD, ready[used], viewAngle(used, v.views), Math.PI / v.views);
    }
    const whole = count === v.views;
    const now = playing && !whole ? count - 1 : Math.floor(v.views * 0.3);
    const angle = viewAngle(now, v.views);

    kit.clear();
    view.box([0, -9, 0], [112, 6, 112], COLORS.plate, { bias: -300 });
    STONE.forEach((s, i) => {
      const tall = i === 0 ? 0 : 1.5;
      const rim = Array.from({ length: 30 }, (_, j): Vec3 => {
        const [c, d] = [s.a * Math.cos((j * Math.PI) / 15), s.b * Math.sin((j * Math.PI) / 15)];
        return [K * (s.x + c * Math.cos(s.turn) - d * Math.sin(s.turn)), tall, K * (s.y + c * Math.sin(s.turn) + d * Math.cos(s.turn))];
      });
      view.face(rim, i === 0 ? '#78716c' : s.mu < 0 ? '#1c1917' : '#e7e5e4', { bias: i === 0 ? -160 : -60 });
    });
    const half = FIELD * K;
    // the profile of this view: smeared back over the plane and standing up as a curve at the detector
    const profile = ready[now];
    const tallest = Math.max(...profile.map(Math.abs)) || 1;
    for (let i = 0; i < N; i += 2) {
      const value = (profile[i] + profile[i + 1]) / 2 / tallest;
      if (Math.abs(value) < 0.04) continue;
      const [a, b] = [-half + (i / N) * 2 * half, -half + ((i + 2) / N) * 2 * half];
      view.face([place(angle, -FAR, a, 3), place(angle, FAR, a, 3), place(angle, FAR, b, 3), place(angle, -FAR, b, 3)], value > 0 ? COLORS.beam : '#6366f1', { opacity: 0.4 * Math.abs(value), bias: -50 });
    }
    panel(view, angle, -FAR, half, -5, 5, [COLORS.source]);
    panel(view, angle, FAR, half, -5, 5, ['#1e40af'], 40);
    view.line(profile.map((value, i) => place(angle, FAR, middle(i, N, FIELD) * K, 7 + (value / tallest) * 30)), filtered ? COLORS.accent : COLORS.good, 2, { bias: 60 });
    view.label(place(angle, -FAR, 0, 5), 'k-muted', 'sumber', { dy: -8 });
    view.label(place(angle, FAR, 0, -5), 'k-muted', 'detektor', { dy: 14 });
    view.paint(kit.layer);
    kit.text(12, 238, filtered ? 'ungu: profil sesudah disaring' : 'hijau: profil apa adanya', 'k-muted');

    const image = playing && !whole ? fit(running) : final;
    const white = filtered ? BRIGHT : Math.max(...image, 0.01) * 1.05; // the blurred picture is stretched so that it can be seen
    photo(kit, PICTURE, image.map((value) => value / white), N);
    kit.text(388, 48, 'irisan hasil hitungan', 'k-muted', 'end');
    const rows = Array.from({ length: v.views }, (_, k) => (k < count ? profiles[k].map((p) => p / 2.3) : new Array<number>(N).fill(0))).flat();
    photo(kit, SINOGRAM, rows, N);
    kit.text(326, 182, 'sinogram', 'k-muted', 'middle');
    kit.text(326, 246, 'tiap baris: satu arah', 'k-muted', 'middle');

    const percent = (error / STONE_MU) * 100;
    const enough = v.views >= ENOUGH;
    const [status, tint] = !whole ? [`Arah ke-${count} dari ${v.views} sedang disapukan balik`, COLORS.detector]
      : !filtered ? ['Tanpa saringan, semua tepi menjadi kabur', COLORS.warn]
      : noisy ? ['Foton terlalu sedikit: gambarnya berbintik', COLORS.warn]
      : enough ? ['Arahnya cukup: irisannya mendekati aslinya', COLORS.good]
      : v.views >= 36 ? ['Hampir cukup: garis-garis samar masih tersisa', COLORS.good]
      : ['Arah terlalu sedikit: muncul garis-garis palsu', COLORS.warn];
    kit.text(12, 18, `${count} arah × ${N} sinar`, 'k-strong');
    if (whole) kit.text(388, 18, `selisih ${formatNumber(percent, 1)}%`, 'k-strong', 'end', tint);
    kit.text(12, 34, `${formatNumber(10 ** v.power, 0)} foton tiap sinar`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tint);
    kit.text(200, 288, 'Batunya contoh buatan. Selisih dibandingkan dengan μ batu, 0,2 per cm.', 'k-muted', 'middle');
    return {
      formulaHtml: filtered ? 'f(x, y) = (π / M) Σ [p ∗ h](s), <b>dengan saringan</b>' : 'f(x, y) ∝ (π / M) Σ p(s), <b>tanpa saringan</b>',
      items: [
        { label: 'Selisih rata-rata dari aslinya', value: whole ? formatNumber(percent, 1) : '…', unit: whole ? '% dari μ batu' : '' },
        { label: 'Arah yang disarankan', value: String(ENOUGH), unit: `untuk ${N} sinar` },
        { label: 'Ketidakpastian hitungan tanpa benda, 1/√N', value: formatNumber(100 / Math.sqrt(10 ** v.power), 2), unit: '%' },
      ],
      note: filtered ? 'Selisih adalah akar rata-rata kuadrat di dalam lingkaran pandang.' : 'Hasil tanpa saringan dikalikan satu angka agar sedekat mungkin dengan aslinya, supaya yang dibandingkan hanya bentuknya.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      prepare();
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
