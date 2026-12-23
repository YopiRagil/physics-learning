// Menengah level: a parachute jump. Close-up of the jumper with weight and drag, an altitude gauge and the speed against time.
import { CANOPY_CD, DIVER_DRAG_AREA, GRAVITY, skydive, terminalSpeed } from '../../../core/physics/air-drag';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  mass: number;
  start: number;
  openAt: number;
  canopy: number;
}

/** Playback: free fall and opening at this speed, the long glide in about GLIDE seconds. */
const FAST = 6;
const GLIDE = 8;
const AFTER_OPENING = 6;
const GAUGE = { x: 46, y: 52, height: 180, top: 4000 };
const GRAPH = { x: 270, y: 62, width: 116, height: 142 };
const ARROW = 34;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 152, cy: 178, scale: 1, yaw: 0.5, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Penerjun dengan panah berat dan hambatan udara, parasut yang mengembang, pengukur ketinggian, dan grafik kelajuan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mass: 80, start: 3000, openAt: 1000, canopy: 25 };
  let jump = skydive(80, 3000, 1000, 25);
  let time: number | null = null; // s of real motion; null: shown while the canopy is open

  const total = () => jump.samples[jump.samples.length - 1].time;
  const slowUntil = () => Math.min(total(), jump.openTime + AFTER_OPENING);
  const glidePace = () => Math.max(1, Math.ceil((total() - slowUntil()) / GLIDE));

  const draw = (): Readout => {
    const { samples, openTime } = jump;
    const shown = time ?? slowUntil();
    const now = samples[Math.min(samples.length - 1, Math.round(shown * 10))];
    const drag = now.braking + 1; // in units of the weight
    const fastest = Math.max(...samples.map((s) => s.speed));
    const jolt = Math.max(...samples.map((s) => s.braking));
    const landing = samples[samples.length - 1].speed;

    kit.clear();
    // streaks of air passing upward: longer when falling faster
    for (let i = 0; i < 16; i += 1) {
      const x = ((i * 0.618034) % 1) * 150 - 75;
      const z = ((i * 0.754878) % 1) * 90 - 45;
      const y = ((((i * 0.56984) % 1) + shown * 0.9) % 1) * 210 - 60;
      view.line([[x, y, z], [x, y + 3 + now.speed * 0.45, z]], '#64748b', 1, { opacity: 0.7, bias: -200 });
    }
    // body: flat while falling freely, upright under the canopy
    const upright = now.open;
    const spine = (s: number): Vec3 => [s * 24 * (1 - upright), s * 22 * upright, 0];
    view.line([spine(-1), spine(0.55)], '#0f766e', 9);
    for (const side of [-1, 1]) {
      view.line([spine(0.4), [spine(0.4)[0] + 4, spine(0.4)[1] + 8 + 12 * upright, side * (17 - 9 * upright)]], '#0f766e', 5);
      view.line([spine(-0.9), [spine(-1.8)[0], spine(-1.8)[1] + 6 * (1 - upright), side * (11 - 7 * upright)]], '#1d4ed8', 5);
    }
    view.ball(spine(1), 7, '#fbbf24', { bias: 3 });
    if (now.open > 0) {
      const wide = (16 + 5.4 * Math.sqrt(v.canopy)) * Math.sqrt(now.open);
      const base = 92;
      const point = (ring: number, turn: number): Vec3 => {
        const polar = (ring / 3) * (Math.PI / 2);
        return [wide * Math.sin(polar) * Math.cos(turn), base + 0.62 * wide * Math.cos(polar), wide * Math.sin(polar) * Math.sin(turn)];
      };
      const parts = 12;
      for (let i = 0; i < parts; i += 1) {
        const [a, b] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
        for (let ring = 0; ring < 3; ring += 1) {
          view.face([point(ring, a), point(ring, b), point(ring + 1, b), point(ring + 1, a)], shade(i % 2 ? COLORS.canopy : '#f1f5f9', 1 - 0.15 * ring));
        }
        if (i % 2 === 0) view.line([point(3, a), [0, 24, 0]], '#94a3b8', 0.8);
      }
    }
    const dragLength = Math.min(ARROW * 2.6, ARROW * drag);
    view.arrow([0, 0, 0], [0, -ARROW, 0], COLORS.weight, 4, { bias: 200 });
    view.label([0, -ARROW, 0], 'k-strong', 'berat', { dy: 13, fill: COLORS.weight });
    if (dragLength > 3) {
      view.arrow([0, 0, 0], [0, dragLength, 0], COLORS.drag, 4, { bias: 200 });
      view.label([0, dragLength, 0], 'k-strong', `hambatan ${formatFixed(drag, 1)}×`, { dx: 8, dy: 4, anchor: 'start', fill: COLORS.drag });
    }
    view.paint(kit.layer);

    const level = (height: number) => GAUGE.y + GAUGE.height * (1 - height / GAUGE.top);
    kit.line(GAUGE.x, level(GAUGE.top), GAUGE.x, level(0), 'var(--c-stage-muted)', 2);
    for (const mark of [0, 1000, 2000, 3000, 4000]) {
      kit.line(GAUGE.x - 4, level(mark), GAUGE.x, level(mark), 'var(--c-stage-muted)', 1);
      kit.text(GAUGE.x - 7, level(mark) + 3.5, formatNumber(mark, 0), 'k-muted', 'end');
    }
    kit.text(GAUGE.x - 36, GAUGE.y - 14, 'tinggi (m)', 'k-muted');
    kit.line(GAUGE.x - 5, level(v.openAt), GAUGE.x + 9, level(v.openAt), COLORS.canopy, 2);
    kit.circle(GAUGE.x, level(now.height), 5, COLORS.vacuum, '#0f172a');

    const { X, Y } = axes(kit, GRAPH, niceMax(total()), niceMax(fastest), 'waktu (s)', 'kelajuan (m/s)');
    const curve = samples.slice(0, Math.round(shown * 10) + 1).filter((_, i, all) => i % 3 === 0 || i === all.length - 1);
    if (curve.length > 1) kit.path(`M ${curve.map((s) => `${X(s.time).toFixed(1)} ${Y(s.speed).toFixed(1)}`).join(' L ')}`, COLORS.air, 2);
    kit.circle(X(now.time), Y(now.speed), 3.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${formatNumber(now.height, 0)} m, ${formatFixed(now.speed, 1)} m/s`, 'k-strong');
    const pace = shown < slowUntil() ? FAST : glidePace();
    kit.text(388, 18, `t = ${formatFixed(now.time, 0)} s (dipercepat ${pace}×)`, 'k-text', 'end');
    const state = now.height <= 0 ? `Mendarat dengan ${formatFixed(landing, 1)} m/s`
      : now.open >= 1 ? 'Parasut terbuka penuh'
        : now.open > 0 ? 'Parasut mengembang: hambatan lebih besar dari berat'
          : drag > 0.97 ? 'Hambatan hampir sama dengan berat: kelajuan hampir tetap' : 'Jatuh bebas: berat lebih besar dari hambatan';
    kit.text(200, 272, state, 'k-strong', 'middle');
    kit.text(200, 288, 'Panah hambatan digambar paling panjang 2,6×. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `m a = m g − ½ ρ C<sub>d</sub> A v²; dengan parasut di dekat tanah v<sub>t</sub> = <b>${formatFixed(terminalSpeed(v.mass, DIVER_DRAG_AREA + CANOPY_CD * v.canopy), 2)} m/s</b>`,
      items: [
        { label: 'Berat', value: formatNumber(v.mass * GRAVITY, 0), unit: 'N' },
        { label: 'Kelajuan terbesar', value: formatFixed(fastest, 1), unit: 'm/s' },
        { label: 'Parasut dibuka setelah', value: formatFixed(openTime, 1), unit: 's' },
        { label: 'Perlambatan terbesar', value: formatFixed(jolt, 1), unit: 'g' },
        { label: 'Kelajuan mendarat', value: formatFixed(landing, 2), unit: 'm/s' },
        { label: 'Lama seluruhnya', value: formatNumber(total(), 0), unit: 's' },
      ],
      note: 'Nilai contoh: penerjun telungkup dengan koefisien hambat × luas = 0,45 m², parasut bulat dengan koefisien hambat 1,5 yang mengembang merata selama 3 s. Udara makin tipis di atas (atmosfer standar). Tanpa angin. Ini model fisika, bukan panduan terjun payung.',
      done: time !== null && time >= total(),
    };
  };

  return {
    update(values) {
      v = values;
      jump = skydive(v.mass, v.start, v.openAt, v.canopy);
      time = null;
      return draw();
    },
    tick(dt) {
      if (time === null || time >= total()) time = 0;
      time = Math.min(total(), time + dt * (time < slowUntil() ? FAST : glidePace()));
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
