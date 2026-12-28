// Menengah level: gravity pulls the particles down, Brownian motion spreads them. A tube 1 cm high shows who wins.
import { diffusion, heightOf, MATERIALS, scaleHeight, settling, settleSpeed, TUBE, upperShare, type Material, type Settling } from '../../../core/physics/colloid';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, digits, duration, frame, GRAPH, hash, metres, percent, runner, span, stage, tremble } from './view';

interface Values { topic: 'profile' | 'race'; material: Material; size: number; pull: string }

const TALL = 150; // px for the 1 cm tube
const FILM = 8;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 222, scale: 1, yaw: 0.25, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Tabung berisi partikel koloid yang turun karena gravitasi dan menyebar karena gerak Brown, dengan grafik', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.8, pitch: [0.05, 0.45] });
  let cache: { key: string; film: Settling } | null = null;

  const tube = (x: number, radius: number, color: string) => {
    const ring = (y: number): Vec3[] => span(0, 2 * Math.PI, 32).map((a) => [x + radius * Math.cos(a), y, radius * Math.sin(a)]);
    view.cylinder([x, 0, 0], radius, TALL, color, { opacity: 0.12, bias: -300 });
    view.line(ring(TALL + 10), COLORS.glass, 1.6, { bias: 80 });
    for (const side of [-1, 1]) view.line([[x + side * radius * Math.cos(camera.yaw), 0, side * radius * Math.sin(camera.yaw)], [x + side * radius * Math.cos(camera.yaw), TALL + 10, side * radius * Math.sin(camera.yaw)]], COLORS.glass, 1.4, { bias: 80 });
  };

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const { name, density } = MATERIALS[v.material];
    const d = v.size * 1e-9;
    const pull = Number(v.pull);
    const l = scaleHeight(d, density, pull);
    const speed = settleSpeed(d, density, pull);
    const D = diffusion(d);
    const color = COLORS[v.material];
    const size = 2.4 + v.size / 400;
    const force = pull === 1 ? 'gravitasi biasa' : `pemusing ${formatNumber(pull, 0)} g`;
    view.box([0, -5, 0], [210, 8, 90], '#1e293b', { bias: -900 });
    kit.text(12, 34, `${name} ${formatNumber(v.size, 0)} nm, ${force}`, 'k-text');

    if (v.topic === 'profile') {
      const key = `${v.material}${v.size}${v.pull}`;
      if (cache?.key !== key) cache = { key, film: settling(d, density, pull) };
      const { frames, total } = cache.film;
      const at = clamp(t / FILM) * (frames.length - 1);
      const sums = frames[Math.round(at)];
      tube(0, 44, COLORS.water);
      for (let i = 0; i < 110; i += 1) {
        const a = 2 * Math.PI * hash(i);
        const r = 40 * Math.sqrt(hash(i + 200));
        const y = clamp(heightOf(sums, (i + 0.5) / 110) * TALL + 2 * tremble(i, t), 2, TALL - 2);
        view.ball([r * Math.cos(a) + 2 * tremble(i + 50, t), y, r * Math.sin(a)], size, color);
      }
      if (l < TUBE && l > 0.02 * TUBE) {
        const y = (l / TUBE) * TALL;
        const mark = 62;
        view.line([[mark, 0, 0], [mark, y, 0]], '#fde047', 2, { bias: 200 });
        for (const h of [0, y]) view.line([[mark - 5, h, 0], [mark + 5, h, 0]], '#fde047', 2, { bias: 200 });
        view.label([mark, Math.max(y / 2, 8), 0], 'k-text', 'ℓ', { dx: 9, dy: 4, anchor: 'start', fill: '#fde047' });
      }
      view.label([-44 * Math.cos(camera.yaw), TALL, -44 * Math.sin(camera.yaw)], 'k-muted', '1 cm', { dx: -8, dy: 4, anchor: 'end' });
      view.paint(kit.layer);

      const { X, Y } = frame(kit, [0, 100], [0, 10], [[50, '50'], [100, '100']], [[5, '5'], [10, '10']], 'banyak partikel', 'tinggi (mm)');
      const cells = sums.length - 1;
      const dense = (i: number) => sums[i + 1] - sums[i];
      const top = Math.max(...Array.from({ length: cells }, (_, i) => dense(i)));
      kit.path(curve(span(0, 10, 80).map((h) => [X(100 * Math.exp((-h / 1000) / l)), Y(h)])), COLORS.calm, 1.6);
      kit.path(curve(Array.from({ length: cells }, (_, i) => [X((100 * dense(i)) / top), Y((10 * (i + 0.5)) / cells)] as [number, number])), color, 2.2);
      kit.text(GRAPH.x + 48, 240, 'warna: sekarang', 'k-muted', 'middle', color);
      kit.text(GRAPH.x + 48, 254, 'putih: setimbang', 'k-muted', 'middle', COLORS.calm);
      const half = upperShare(l);
      const ratio = TUBE / l;
      kit.text(12, 18, `Panjang skala ℓ = ${metres(l)}`, 'k-strong', 'start', '#fde047');
      kit.text(388, 18, t >= FILM ? 'setimbang' : `setelah ${duration(Math.max(1e-9, clamp(t / FILM)) * total)}`, 'k-strong', 'end');
      const [text, tone] = ratio < 0.2 ? ['Gerak Brown menang: partikel tersebar hampir rata', COLORS.good] : ratio < 20 ? ['Seimbang: makin ke atas makin jarang', '#fde047'] : ['Tarikan menang: hampir semua berkumpul di dasar', COLORS.warn];
      kit.text(200, 272, text, 'k-strong', 'middle', tone);
      kit.text(200, 288, `Seluruh proses (${duration(total)}) ditayangkan ${FILM} detik. Partikel digambar terlalu besar.`, 'k-muted', 'middle');
      return {
        formulaHtml: `ℓ = kT / (Δm g) = <b>${metres(l)}</b>`,
        items: [
          { label: 'Panjang skala ℓ', value: metres(l) },
          { label: 'Partikel di separuh atas tabung', value: percent(half) },
          { label: 'Laju turun', value: `${metres(speed * 86400)}/hari` },
        ],
        note: 'Suhu 25 °C dan air tenang. Partikel dianggap sangat encer sehingga tidak saling mengganggu.',
        done: t >= FILM,
      };
    }

    // race over 1 cm: falling only against wandering only
    const fall = TUBE / speed;
    const wander = TUBE ** 2 / (2 * D);
    const first = Math.min(fall, wander);
    const now = 1.15 * clamp(t / FILM) * first;
    const drop = Math.min(1, now / fall);
    const spread = Math.sqrt(Math.min(1, now / wander));
    tube(-46, 32, COLORS.warn);
    tube(46, 32, COLORS.water);
    for (let i = 0; i < 40; i += 1) {
      const a = 2 * Math.PI * hash(i);
      const r = 28 * Math.sqrt(hash(i + 200));
      const [x, z] = [r * Math.cos(a), r * Math.sin(a)];
      view.ball([-46 + x, TALL - 3 - (TALL - 6) * drop, z], size, COLORS.warn);
      // half-Gaussian cloud from the surface downward; its typical distance is `spread` of the tube
      const u = (i + 0.5) / 40;
      const reach = Math.abs(Math.sqrt(-2 * Math.log(1 - 0.98 * u)) * Math.cos(2 * Math.PI * hash(i + 300)));
      view.ball([46 + x + 1.5 * tremble(i, t), TALL - 3 - (TALL - 6) * fold(spread * reach), z], size, COLORS.water);
    }
    view.label([-46, TALL + 10, 0], 'k-text', 'turun saja', { dy: -14, fill: COLORS.warn });
    view.label([46, TALL + 10, 0], 'k-text', 'menyebar saja', { dy: -14, fill: COLORS.water });
    view.paint(kit.layer);

    const lx = (nm: number) => Math.log10(nm);
    const { X, Y } = frame(kit, [lx(20), 3], [-1, 10], [[lx(20), '20'], [2, '100'], [3, '1.000']], [[0, 'detik'], [Math.log10(3600), 'jam'], [Math.log10(86400), 'hari'], [Math.log10(31557600), 'tahun']], 'diameter (nm)', 'waktu untuk 1 cm');
    const clip = (value: number) => clamp(Math.log10(value), -1, 10);
    const sizes = span(lx(20), 3, 40);
    kit.path(curve(sizes.map((s) => [X(s), Y(clip(TUBE / settleSpeed(10 ** s * 1e-9, density, pull)))])), COLORS.warn, 2);
    kit.path(curve(sizes.map((s) => [X(s), Y(clip(TUBE ** 2 / (2 * diffusion(10 ** s * 1e-9))))])), COLORS.water, 2);
    kit.circle(X(lx(v.size)), Y(clip(fall)), 4, COLORS.warn, '#0f172a');
    kit.circle(X(lx(v.size)), Y(clip(wander)), 4, COLORS.water, '#0f172a');
    kit.text(GRAPH.x + 48, 240, 'jingga: turun', 'k-muted', 'middle', COLORS.warn);
    kit.text(GRAPH.x + 48, 254, 'biru: menyebar', 'k-muted', 'middle', COLORS.water);
    const quick = fall < wander;
    kit.text(12, 18, `Turun 1 cm: ${duration(fall)}`, 'k-strong', 'start', COLORS.warn);
    kit.text(388, 18, `menyebar: ${duration(wander)}`, 'k-strong', 'end', COLORS.water);
    kit.text(200, 272, quick ? 'Turun lebih cepat: partikel cenderung mengendap' : 'Menyebar lebih cepat: partikel cenderung tetap melayang', 'k-strong', 'middle', quick ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Waktu ${speedUp((1.15 * first) / FILM)} kali. Partikel digambar terlalu besar.`, 'k-muted', 'middle');
    return {
      formulaHtml: `t<sub>turun</sub> = h/v = ${duration(fall)}; t<sub>sebar</sub> = h²/(2D) = <b>${duration(wander)}</b>`,
      items: [
        { label: 'Laju turun v', value: `${metres(speed)}/s` },
        { label: 'Koefisien difusi D', value: digits(D * 1e12), unit: 'µm²/s' },
        { label: 'Laju turun', value: `${metres(speed * 86400)}/hari` },
      ],
      note: 'Jarak menyebar adalah simpangan rata-rata kuadrat ke satu arah. Kedua gerak sebenarnya terjadi bersamaan.',
      done: t >= FILM,
    };
  };
  /** Reflects a distance at the bottom and at the surface. */
  const fold = (x: number) => 1 - Math.abs((x % 2) - 1);
  const speedUp = (k: number) => (k < 1 ? `diperlambat ${digits(1 / k)}` : `dipercepat ${k >= 1e6 ? `${digits(k / 1e6)} juta` : digits(Number(k.toPrecision(3)))}`);

  const run = runner<Values>({ topic: 'profile', material: 'plastic', size: 200, pull: '1' }, (v) => (v.topic === 'profile' ? FILM - 0.01 : FILM * 0.6), draw, orbit.reset, kit.destroy);
  return run.scene;
}
