// Dasar level: a laser stops an atom kick by kick, and a laser tuned beside the atom's colour is felt only by atoms moving one way.
import { ATOMS, type AtomId, recoil, share, stopping, topRate } from '../../../core/physics/laser-cooling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { clamp, COLORS, digits3, duration, frame, GRAPH, hash, legend, roughly, runner, stage, texts } from './view';

interface Values {
  topic: 'stop' | 'colour';
  atom: AtomId;
  speed: number; // m/s
  tune: 'below' | 'exact' | 'above';
  slow: number; // m/s
}

const SHOW = 8; // s on screen for one stop
const HOLD = 2;
const OFFSET = 10e6; // Hz between the laser and the line, example
const length = (metres: number) => (metres >= 0.9995 ? `${digits3(metres)} m` : `${digits3(metres * 100)} cm`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.22, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Atom yang didorong foton laser sampai berhenti, dan tiga atom dengan arah gerak berbeda', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.1, 0.6] });

  const stop = (v: Values, t: number): Readout => {
    const atom = ATOMS[v.atom];
    const real = stopping(atom, v.speed);
    const u = clamp((t % (SHOW + HOLD)) / SHOW);
    const now = v.speed * (1 - u);
    const x = -88 + 116 * (2 * u - u * u);
    const light = COLORS[v.atom];
    view.box([0, -36, 0], [196, 8, 60], COLORS.slab, { bias: -300 });
    view.box([96, 0, 0], [26, 22, 22], COLORS.laser);
    view.label([92, 16, 0], 'k-muted', 'laser', { dy: -6 });
    // incoming photons: one every 0.16 s, gone when they reach the atom
    if (u < 1) for (let k = 0; k < 8; k += 1) {
      const place = 82 - ((t * 130 + k * 21) % 168);
      if (place > x + 13) view.ball([place, 4 * Math.sin(k * 2.4), 4 * Math.cos(k * 2.4)], 2.8, light, { bias: 20 });
    }
    // light sent out again flies off in every direction
    for (let k = Math.max(0, Math.ceil((t - 0.6) * 6)); k <= t * 6 && u < 1; k += 1) {
      const far = 13 + (t - k / 6) * 70;
      const [a, b] = [2 * Math.PI * hash(k), 2 * hash(k + 60) - 1];
      const flat = Math.sqrt(1 - b * b);
      view.ball([x + far * flat * Math.cos(a), far * b, far * flat * Math.sin(a)], 2.2, COLORS.out, { bias: 10, opacity: 0.8 });
    }
    view.ball([x, 0, 0], 11, COLORS.atom, { bias: 30 });
    if (now > 0.02 * v.speed) view.arrow([x, 24, 0], [x + 12 + 46 * (now / v.speed), 24, 0], COLORS.good, 4, { bias: 40 });
    if (u === 1) view.label([x, 24, 0], 'k-strong', 'berhenti', { fill: COLORS.good });
    view.paint(kit.layer);

    const top = duration(real.time);
    const { X, Y } = frame(kit, [0, 1], [0, 800], ['waktu', 'laju (m/s)'], [[0, '0'], [1, top]], [[0, '0'], [400, '400'], [800, '800']]);
    kit.line(X(0), Y(v.speed), X(1), Y(0), COLORS.line, 2.2);
    kit.circle(X(u), Y(now), 4.5, COLORS.mark);
    legend(kit, 0, 'hijau: laju atom');
    legend(kit, 1, 'ungu: cahaya dipancarkan lagi');
    const counted = Math.round(real.photons * u);
    texts(kit, `Atom ${atom.name}, ${formatNumber(now, 0)} m/s`, `${formatNumber(counted, 0)} foton`, `laju awal ${v.speed} m/s, melawan laser`,
      u === 1 ? `Berhenti setelah ${formatNumber(real.photons, 0)} dorongan foton` : `Tiap foton mengurangi laju ${digits3(recoil(atom) * 100)} cm/s`,
      `Diperlambat sekitar ${roughly(SHOW / real.time)} kali. Jumlah foton di gambar hanya contoh.`, u === 1 ? COLORS.good : COLORS.line);
    return {
      formulaHtml: `N = m v / (h/λ) = <b>${formatNumber(real.photons, 0)} foton</b>`,
      items: [
        { label: 'Waktu berhenti', value: top },
        { label: 'Jarak berhenti', value: length(real.distance) },
        { label: 'Foton tiap detik', value: `${formatNumber(topRate(atom) / 1e6, 0)} juta` },
      ],
      note: 'Dianggap laser sangat kuat dan warnanya terus disesuaikan selama atom melambat. Di laboratorium, itu dilakukan dengan medan magnet atau dengan menggeser warna laser.',
    };
  };

  const colour = (v: Values, t: number): Readout => {
    const atom = ATOMS[v.atom];
    const offset = v.tune === 'below' ? -OFFSET : v.tune === 'above' ? OFFSET : 0;
    const shift = v.slow / atom.wavelength;
    const lanes = [
      { name: 'mendekat', move: 1, take: share(atom, offset, shift) },
      { name: 'diam', move: 0, take: share(atom, offset, 0) },
      { name: 'menjauh', move: -1, take: share(atom, offset, -shift) },
    ];
    const light = COLORS[v.atom];
    lanes.forEach((lane, i) => {
      const y = 58 - 50 * i;
      view.box([0, y - 17, 0], [196, 5, 26], COLORS.slab, { bias: -200 });
      view.box([99, y, 0], [16, 16, 16], COLORS.laser, { bias: -10 });
      const place = (time: number) => (lane.move ? lane.move * (((time % 6) / 6) * 90 - 45) : 0) - 8;
      const x = place(t);
      let hit = false;
      for (let k = Math.max(0, Math.ceil((t - 1.7) / 0.28)); k <= t / 0.28; k += 1) {
        const at = 90 - 110 * (t - k * 0.28);
        const taken = hash(k * 3 + i * 101) < lane.take;
        if (taken && at < x + 9) { if (at > x - 26) hit = true; continue; }
        if (at > -96) view.ball([at, y, 0], 2.8, light, { bias: 20 });
      }
      view.ball([x, y, 0], 9, hit ? COLORS.glow : COLORS.atom, { bias: 30 });
      if (lane.move) view.arrow([x + 11 * lane.move, y, 0], [x + 32 * lane.move, y, 0], COLORS.good, 3.5, { bias: 40 });
      view.label([-97, y - 17, 13], 'k-text', lane.name, { dy: 15, anchor: 'start' });
    });
    view.paint(kit.layer);

    const { x: x0, y: y0, width, height } = GRAPH;
    kit.path(`M ${x0} ${y0} V ${y0 + height} H ${x0 + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x0 - 22, y0 - 11, 'serapan (%)', 'k-muted');
    kit.text(x0 - 5, y0 + 3.5, '100', 'k-muted', 'end');
    kit.text(x0 - 5, y0 + height / 2 + 3.5, '50', 'k-muted', 'end');
    lanes.forEach((lane, i) => {
      const bar = lane.take * height;
      kit.rect(x0 + 8 + 32 * i, y0 + height - bar, 22, bar, i === 0 ? COLORS.line : i === 1 ? COLORS.muted : COLORS.second, 'none', 1);
      const tall = lane.take > 0.88; // the number of a tall bar goes inside it
      kit.text(x0 + 19 + 32 * i, y0 + height - bar + (tall ? 13 : -4), formatNumber(lane.take * 100, 0), 'k-muted', 'middle', tall ? '#ffffff' : undefined);
      kit.text(x0 + 19 + 32 * i, y0 + height + 13, ['dekat', 'diam', 'jauh'][i], 'k-muted', 'middle');
    });
    legend(kit, 0, '100%: warna tepat cocok');
    legend(kit, 1, 'kuning: baru menyerap');
    const status = v.tune === 'below' ? 'Yang mendekat paling banyak menyerap: ia yang direm' : v.tune === 'above' ? 'Yang menjauh paling banyak menyerap: ia makin cepat' : 'Atom diam paling banyak menyerap: laser tidak memilih arah';
    const where = v.tune === 'below' ? 'sedikit di bawah' : v.tune === 'above' ? 'sedikit di atas' : 'tepat pada';
    texts(kit, 'Siapa yang merasakan laser?', `${v.slow} m/s`, `laser ${where} warna atom ${atom.name}`, status, 'Gerak atom dan foton hanya gambaran, tidak berskala.', v.tune === 'below' ? COLORS.good : v.tune === 'above' ? COLORS.bad : COLORS.warn);
    return {
      formulaHtml: `geseran frekuensi = v / λ = <b>${formatNumber(shift / 1e6, 1)} MHz</b>`,
      items: [
        { label: 'Serapan atom mendekat', value: formatNumber(lanes[0].take * 100, 0), unit: '%' },
        { label: 'Serapan atom diam', value: formatNumber(lanes[1].take * 100, 0), unit: '%' },
        { label: 'Serapan atom menjauh', value: formatNumber(lanes[2].take * 100, 0), unit: '%' },
      ],
      note: `Contoh: beda laser dari warna atom ${v.tune === 'exact' ? '0' : '10'} MHz. Lebar warna atom ${atom.name} ${formatNumber(atom.width / 1e6, 1)} MHz, sangat sempit dibandingkan frekuensi cahayanya.`,
    };
  };

  const run = runner<Values>(
    { topic: 'stop', atom: 'na', speed: 600, tune: 'below', slow: 6 },
    (v) => (v.topic === 'stop' ? 2.4 : 2),
    (v, t) => { kit.clear(); return v.topic === 'stop' ? stop(v, t) : colour(v, t); },
    orbit.reset,
    kit.destroy,
  );
  return run.scene;
}
