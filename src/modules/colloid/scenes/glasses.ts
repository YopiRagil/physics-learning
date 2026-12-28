// Dasar level: sugar water, diluted milk and muddy water. Shine a torch through them, or leave them standing.
import { MILK, milkShare, settleSpeed, SOIL, soilShare } from '../../../core/physics/colloid';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, digits, duration, frame, hash, percent, runner, span, stage, tremble } from './view';

interface Values { topic: 'light' | 'stand'; drops: number; grain: number; depth: number }

const R = 27;
const SPOTS = [-74, 0, 74];
const NAMES = ['air gula', 'air + susu', 'air + tanah'];
const FILM = 8; // s on screen

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 208, scale: 1, yaw: 0.22, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Tiga gelas: air gula, air dengan susu, dan air dengan tanah. Senter menyinari dari atas, atau gelas didiamkan', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.36, pitch: [0.1, 0.42] });

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const depth = v.depth / 100;
    const H = v.depth * 7.2; // px
    const speed = settleSpeed(v.grain * 1e-6, SOIL.density);
    const clearing = depth / speed; // s
    const light = v.topic === 'light';
    const share = light ? 0 : clamp((1.25 * t) / FILM, 0, 1.25); // time in units of the clearing time
    const cloud = clamp(1 - share); // height of the muddy water
    const scattered = [0, milkShare(v.drops, depth), soilShare(v.grain * 1e-6, depth)];

    view.box([0, -5, 0], [236, 8, 84], '#1e293b', { bias: -900 });
    SPOTS.forEach((x, k) => {
      const ring = (y: number): Vec3[] => span(0, 2 * Math.PI, 28).map((a) => [x + R * Math.cos(a), y, R * Math.sin(a)]);
      view.cylinder([x, 0, 0], R, H, COLORS.water, { opacity: 0.16, bias: -200 });
      if (k === 1) view.cylinder([x, 0, 0], R - 1, H, COLORS.milk, { opacity: 0.12 + 0.35 * scattered[1], bias: -150 });
      if (k === 2 && cloud > 0.01) view.cylinder([x, 0, 0], R - 1, H * cloud, COLORS.soil, { opacity: 0.15 + 0.4 * scattered[2], bias: -150 });
      if (k === 2 && share > 0) view.cylinder([x, 0, 0], R - 1, 1 + 5 * Math.min(1, share), '#92400e', { bias: -140 });
      view.line(ring(H + 14), COLORS.glass, 1.6, { bias: 60 });
      for (const side of [-1, 1]) view.line([[x + side * R * Math.cos(camera.yaw), 0, side * R * Math.sin(camera.yaw)], [x + side * R * Math.cos(camera.yaw), H + 14, side * R * Math.sin(camera.yaw)]], COLORS.glass, 1.4, { bias: 60 });
      // the particles, drawn far too large
      const count = k === 1 ? 8 + 3 * v.drops : 26;
      if (k > 0) for (let i = 0; i < count; i += 1) {
        const seed = 100 * k + i;
        const a = 2 * Math.PI * hash(seed);
        const r = 0.85 * R * Math.sqrt(hash(seed + 40));
        const home = 0.05 + 0.9 * hash(seed + 80);
        const y = k === 1 ? home * H + 3 * tremble(seed, t) : Math.max(3 + 3 * hash(seed + 9), (home - share) * H);
        view.ball([x + r * Math.cos(a) + (k === 1 ? 3 * tremble(seed + 5, t) : 0), y, r * Math.sin(a)], k === 1 ? 1.7 : 1.8 + v.grain / 25, k === 1 ? COLORS.milk : COLORS.soil, { bias: k === 1 ? 0 : 10 });
      }
      if (light) {
        const top = H + 34;
        view.cylinder([x, top, 0], 8, 16, '#475569', { bias: 90 });
        view.cylinder([x, top - 3, 0], 9, 3, COLORS.beam, { bias: 85 });
        const total = -Math.log(1 - scattered[k]);
        const parts = 10;
        for (let i = 0; i < parts; i += 1) { // light lost to the side in each slice makes the beam visible there
          const left = Math.exp((-total * i) / parts);
          const seen = left * (1 - Math.exp(-total / parts));
          if (seen > 0.004) view.line([[x, H * (1 - i / parts), 0], [x, H * (1 - (i + 1) / parts), 0]], COLORS.beam, 9, { opacity: clamp(0.25 + 4 * seen, 0, 0.95), bias: 40 });
        }
        view.line([[x, top - 3, 0], [x, 0, 0]], COLORS.beam, 1, { opacity: 0.35, dash: '2 5', bias: 30 });
        for (let i = 0; i < 5 * (k ? 1 : 0); i += 1) { // sparks leaving sideways
          const phase = (t * 0.6 + hash(i + 10 * k)) % 1;
          const a = 2 * Math.PI * hash(i + 31 * k);
          const y = H * (0.25 + 0.65 * hash(i + 57 * k));
          view.ball([x + (4 + 34 * phase) * Math.cos(a), y, (4 + 34 * phase) * Math.sin(a)], 1.6, COLORS.beam, { opacity: 1 - phase, bias: 70 });
        }
      }
      view.label([x, 0, 38], 'k-text', NAMES[k], { dy: 17, fill: k === 2 ? COLORS.warn : k === 1 ? COLORS.milk : '#7dd3fc' });
    });
    view.paint(kit.layer);

    if (light) {
      const { Y } = frame(kit, [0, 3], [0, 100], [], [[50, '50'], [100, '100']], '', 'cahaya tersebar (%)');
      const fills = ['#7dd3fc', COLORS.milk, COLORS.soil];
      scattered.forEach((s, k) => {
        const y = Y(100 * s);
        kit.rect(GRAPH_X(k), y, 22, Y(0) - y, fills[k], 'none', 1);
        kit.text(GRAPH_X(k) + 11, Y(0) + 14, ['gula', 'susu', 'tanah'][k], 'k-muted', 'middle');
      });
      kit.text(332, 226, 'gula: terlalu sedikit', 'k-muted', 'middle');
      kit.text(332, 239, 'untuk terlihat', 'k-muted', 'middle');
      kit.text(12, 18, 'Senter dari atas', 'k-strong');
      kit.text(388, 18, `susu: ${percent(scattered[1])} tersebar`, 'k-strong', 'end', COLORS.beam);
      kit.text(12, 34, `${v.drops} tetes susu, butir tanah ${v.grain} µm, air ${v.depth} cm`, 'k-text');
      kit.text(200, 272, 'Berkas terlihat di susu dan tanah, tidak di air gula', 'k-strong', 'middle', COLORS.good);
      kit.text(200, 288, 'Butir digambar jauh terlalu besar. Banyak cahaya adalah angka contoh.', 'k-muted', 'middle');
      return {
        formulaHtml: `cahaya tersebar + cahaya yang sampai ke dasar = 100%: susu <b>${percent(scattered[1])}</b> + ${percent(1 - scattered[1])}`,
        items: [
          { label: 'Tersebar di air susu', value: percent(scattered[1]) },
          { label: 'Tersebar di air tanah (baru diaduk)', value: percent(scattered[2]) },
        ],
        note: 'Contoh: air 200 mL. Tiap tetes susu dianggap menyebarkan bagian yang sama, dan tanahnya 0,05 gram.',
      };
    }

    const rise = Math.abs(settleSpeed(MILK.diameter, MILK.density)) * 86400 * 1000; // mm per day
    const now = share * clearing;
    const end = 1.25 * clearing;
    const unit: [number, string] = end >= 2 * 3600 ? [3600, 'jam'] : end >= 120 ? [60, 'menit'] : [1, 'detik'];
    const { X, Y } = frame(kit, [0, end], [0, v.depth], [[end / 2, digits(end / 2 / unit[0])], [end, digits(end / unit[0])]], [[v.depth / 2, digits(v.depth / 2)], [v.depth, String(v.depth)]], `waktu (${unit[1]})`, 'air yang keruh (cm)');
    kit.path(curve([[X(0), Y(v.depth) + 1], [X(end), Y(v.depth) + 1]]), COLORS.milk, 2);
    kit.path(curve([[X(0), Y(v.depth)], [X(clearing), Y(0)], [X(end), Y(0)]]), COLORS.warn, 2);
    kit.circle(X(now), Y(v.depth) + 1, 4, COLORS.milk, '#0f172a');
    kit.circle(X(now), Y(v.depth * cloud), 4, COLORS.warn, '#0f172a');
    kit.text(332, 240, 'putih: susu', 'k-muted', 'middle', COLORS.milk);
    kit.text(332, 254, 'jingga: tanah', 'k-muted', 'middle', COLORS.warn);
    const done = share >= 1;
    kit.text(12, 18, `Didiamkan ${share === 0 ? '0 detik' : duration(now)}`, 'k-strong');
    kit.text(388, 18, `tanah jernih: ${duration(clearing)}`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, `butir tanah ${v.grain} µm turun ${digits(speed * 1000)} mm tiap detik`, 'k-text');
    kit.text(200, 272, done ? 'Tanah sudah mengendap, susu tetap keruh' : 'Tanah sedang turun, susu dan gula tidak berubah', 'k-strong', 'middle', done ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Waktu di layar dipercepat ${digits(end / FILM)} kali. Butir digambar terlalu besar.`, 'k-muted', 'middle');
    return {
      formulaHtml: `waktu = tinggi air ÷ laju turun = ${digits(depth * 1000)} mm ÷ ${digits(speed * 1000)} mm/detik = <b>${duration(clearing)}</b>`,
      items: [
        { label: 'Laju turun butir tanah', value: digits(speed * 1000), unit: 'mm/detik' },
        { label: 'Laju naik butir lemak susu', value: digits(rise), unit: 'mm/hari' },
      ],
      note: 'Semua butir tanah dianggap bulat dan sama besar. Tanah sungguhan berisi butir besar dan kecil, jadi jernihnya bertahap.',
      done: t >= FILM,
    };
  };
  const GRAPH_X = (k: number) => 290 + 33 * k;

  const run = runner<Values>({ topic: 'light', drops: 3, grain: 20, depth: 10 }, (v) => (v.topic === 'stand' ? FILM * 0.35 : 1), draw, orbit.reset, kit.destroy);
  return run.scene;
}
