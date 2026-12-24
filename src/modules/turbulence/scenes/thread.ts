// Dasar level: a dye thread in a pipe, a water tap and incense smoke, each smooth or churning.
import { FLUIDS, type FluidKey, PIPE_LIMITS, regime, reynolds, speedAt, streamWidth, TAP, tapSpeed, type Regime } from '../../../core/physics/turbulence';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, hash, pipe, REGIME, stage, wobble, wrap } from './view';

interface Values {
  thing: 'pipe' | 'tap' | 'smoke';
  fluid: FluidKey;
  speed: number; // cm/s in the pipe
  tap: number; // litres per minute
}

const PIPE = 0.02; // m
const LENGTH = 8; // s
const HALF = 108;
const RADIUS = 27;
const BAR = { x: 316, y: 66, width: 20, height: 140 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 146, scale: 1, yaw: 0.3, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Benang tinta di dalam pipa, air keran, atau asap dupa yang tenang atau bergolak', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.08, 0.8] });
  let v: Values = { thing: 'pipe', fluid: 'water', speed: 8, tap: 1 };
  let played: number | null = null;

  /** How strongly the flow churns at place s: everywhere, nowhere, or in patches that drift along. */
  const churn = (kind: Regime, s: number, t: number, drift: number) =>
    kind === 'smooth' ? 0 : kind === 'churning' ? 1 : Math.exp(-(((wrap((s - drift * t) / 130) - 0.5) / 0.13) ** 2));

  const drawPipe = (kind: Regime, t: number): number => {
    const flow = 26 + 1.6 * v.speed; // drawn px/s
    const front = Math.min(2 * HALF - 14, flow * t);
    pipe(view, camera, -HALF, HALF, RADIUS);
    view.line([[-HALF - 14, 0, 0], [-HALF + 12, 0, 0]], '#e2e8f0', 3, { bias: 5 });
    const spot = (s: number, seed: number): Vec3 => {
      const grow = clamp((s - 12) / 60) * churn(kind, s, t, flow * 0.8);
      const r = RADIUS * 0.8 * grow;
      return [-HALF + 12 + s, r * wobble(s - flow * t, t, seed), r * wobble(s - flow * t, t, seed + 5)];
    };
    const count = Math.max(2, Math.ceil(front / 2));
    const path = Array.from({ length: count + 1 }, (_, i) => (front * i) / count);
    if (kind === 'churning') {
      // the thread survives only near the needle, then it is spread out
      view.line(path.filter((s) => s < 70).map((s) => spot(s, 1)), COLORS.dye, 2.2, { bias: 40 });
      for (let k = 0; k < 170; k += 1) {
        const s = wrap(hash(k) + (flow * t) / 200) * 200;
        if (s < 30 || s > front) continue;
        const wide = RADIUS * 0.92 * clamp((s - 20) / 70) * Math.sqrt(hash(k + 400));
        const a = 2 * Math.PI * hash(k + 900) + 1.5 * wobble(s, t, k);
        view.ball([-HALF + 12 + s, wide * Math.cos(a), wide * Math.sin(a)], 1.5, COLORS.dye, { opacity: 0.8, bias: 30 });
      }
    } else view.line(path.map((s) => spot(s, 1)), COLORS.dye, 2.4, { bias: 40 });
    view.label([-HALF, RADIUS, 0], 'k-text', 'jarum tinta', { dy: -14, anchor: 'start', fill: COLORS.dye });
    view.arrow([20, -RADIUS - 16, 0], [66, -RADIUS - 16, 0], COLORS.water, 3);
    view.label([43, -RADIUS - 16, 0], 'k-text', 'arah aliran', { dy: 17, fill: COLORS.water });
    return front / (2 * HALF - 14);
  };

  const drawTap = (kind: Regime, speed: number, t: number): number => {
    const top = 62;
    const drop = 128;
    const wide = 13;
    const fall = Math.min(1, t / 0.8);
    view.box([-34, top + 20, 0], [70, 14, 14], COLORS.metal);
    view.cylinder([0, top, 0], 15, 27, COLORS.metal, { bias: 10 });
    view.box([-20, top + 34, 0], [8, 14, 8], '#64748b');
    view.cylinder([0, top - drop - 8, 0], 52, 5, '#475569', { bias: -200 });
    if (fall === 1) view.cylinder([0, top - drop - 4, 0], 46, 3, '#0e7490', { bias: -150, opacity: 0.8 });
    const [cos, sin] = [Math.cos(camera.yaw), Math.sin(camera.yaw)];
    const steps = 40;
    // rough edge that runs down with the water
    const edge = (i: number, side: number): Vec3 => {
      const s = (drop * fall * i) / steps;
      const rough = churn(kind, s, t, 90) * clamp(s / 15);
      const r = wide * (streamWidth(speed, (0.1 * s) / drop) * (1 + 0.35 * rough) + 0.13 * rough * wobble(2.4 * (s - 110 * t), t * 2, side + 2));
      return [side * r * cos, top - s, side * r * sin];
    };
    const index = Array.from({ length: steps + 1 }, (_, i) => i);
    view.face([...index.map((i) => edge(i, 1)), ...index.reverse().map((i) => edge(i, -1))], COLORS.water, { opacity: 0.6, bias: 60, stroke: '#bae6fd' });
    if (kind === 'smooth') view.line(index.map((i): Vec3 => { const p = edge(i, -1); return [p[0] * 0.45, p[1], p[2] * 0.45]; }), '#f0f9ff', 1.6, { bias: 70 });
    else for (let k = 0; k < 46; k += 1) {
      const s = wrap(hash(k) + t * 0.8) * drop;
      if (s > drop * fall || churn(kind, s, t, 90) < 0.4) continue;
      const side = wide * streamWidth(speed, (0.1 * s) / drop) * 1.6 * (hash(k + 50) - 0.5) * 1.3;
      view.ball([side * cos, top - s, side * sin], 1.7, '#f0f9ff', { bias: 80 });
    }
    view.label([40, top + 20, 0], 'k-text', 'keran 12 mm', { dx: 4, anchor: 'start' });
    return fall;
  };

  const drawSmoke = (t: number): number => {
    const bottom = -72;
    const rise = 34; // drawn px/s
    const front = Math.min(168, rise * t * 1.3);
    view.cylinder([0, bottom - 34, 0], 22, 7, '#92400e', { bias: -50 });
    view.line([[0, bottom - 27, 0], [0, bottom, 0]], '#a16207', 3);
    view.ball([0, bottom, 0], 3, '#f97316', { bias: 5 });
    for (let k = 0; k < 7; k += 1) {
      const strand: Vec3[] = [];
      for (let s = 0; s <= front; s += 2) {
        const grow = clamp((s - 55) / 85) ** 1.4;
        const own = 0.8 + 5 * clamp((s - 40) / 60) + 12 * grow;
        const a = k * 0.9;
        const common = 24 * grow;
        strand.push([
          common * wobble(s - rise * t, t * 0.6, 1) + own * Math.cos(a) * (1 - grow) * 0.4 + own * grow * wobble(0.8 * (s - rise * t), t, k + 3),
          bottom + 3 + s,
          common * wobble(s - rise * t, t * 0.6, 8) + own * Math.sin(a) * (1 - grow) * 0.4 + own * grow * wobble(0.8 * (s - rise * t), t, k + 13),
        ]);
      }
      view.line(strand, COLORS.smoke, 1.6, { opacity: 0.6, bias: 20 });
    }
    view.label([24, bottom - 20, 0], 'k-text', 'dupa', { dx: 8, anchor: 'start' });
    return front / 168;
  };

  const zones = (now: number, low: number, high: number, max: number, unit: string) => {
    const Y = (value: number) => BAR.y + BAR.height * (1 - Math.min(max, value) / max);
    kit.text(388, BAR.y - 14, `batas untuk ${v.thing === 'tap' ? 'keran' : 'pipa'} ini`, 'k-muted', 'end');
    const zone = (from: number, to: number, kind: Regime) => {
      if (from >= max) return;
      kit.rect(BAR.x, Y(to), BAR.width, Y(from) - Y(to), REGIME[kind].color, 'none', 0);
      if (Y(from) - Y(to) > 8) kit.text(BAR.x + BAR.width + 6, (Y(from) + Y(to)) / 2 + 3.5, REGIME[kind].word, 'k-muted', 'start', REGIME[kind].color);
    };
    zone(0, low, 'smooth');
    zone(low, high, 'between');
    zone(high, max, 'churning');
    for (const mark of [0, max / 2, max]) kit.text(BAR.x - 12, Y(mark) + 3.5, formatNumber(mark, 1), 'k-muted', 'end');
    kit.path(`M ${BAR.x - 9} ${Y(now) - 5} L ${BAR.x} ${Y(now)} L ${BAR.x - 9} ${Y(now) + 5} Z`, '#ffffff', 1, '#ffffff');
    kit.text(BAR.x + 10, BAR.y + BAR.height + 16, unit, 'k-muted', 'middle');
  };

  const draw = (): Readout => {
    const t = played ?? LENGTH;
    const fluid = FLUIDS[v.thing === 'pipe' ? v.fluid : 'water'];
    const size = v.thing === 'tap' ? TAP : PIPE;
    const speed = v.thing === 'tap' ? tapSpeed(v.tap) : v.speed / 100;
    const re = reynolds(fluid, speed, size);
    const kind = regime(re);
    kit.clear();
    let status: string;
    let color = REGIME[kind].color;
    if (v.thing === 'smoke') {
      const done = drawSmoke(t);
      view.paint(kit.layer);
      color = done > 0.6 ? COLORS.churning : COLORS.smooth;
      status = done > 0.6 ? 'Lurus di bawah, bergolak di atas' : 'Asap mulai naik lurus';
      kit.text(12, 18, 'Asap dupa', 'k-strong');
      kit.text(388, 18, 'berubah di tengah jalan', 'k-strong', 'end', COLORS.churning);
      kit.text(12, 34, 'udara ruangan diam', 'k-text');
      for (const [y, word, tint] of [[96, 'atas: bergolak', COLORS.churning], [140, 'tengah: mulai meliuk', COLORS.between], [196, 'bawah: lurus', COLORS.smooth]] as const) kit.text(272, y, word, 'k-text', 'start', tint);
      kit.text(200, 288, 'Tinggi tempat berubahnya hanya contoh. Liukannya gambaran.', 'k-muted', 'middle');
    } else {
      const done = v.thing === 'pipe' ? drawPipe(kind, t) : drawTap(kind, speed, t);
      view.paint(kit.layer);
      const limits = [PIPE_LIMITS.low, PIPE_LIMITS.high].map((limit) => speedAt(fluid, limit, size));
      if (v.thing === 'pipe') zones(v.speed, limits[0] * 100, limits[1] * 100, 40, 'laju (cm/s)');
      else {
        const each = v.tap / speed;
        zones(v.tap, limits[0] * each, limits[1] * each, 6, 'liter per menit');
      }
      const ink = { smooth: 'Tinta tetap menjadi satu benang lurus', between: 'Kadang tenang, kadang meliuk: daerah peralihan', churning: 'Benang tinta pecah dan menyebar ke seluruh pipa' };
      const tap = { smooth: 'Air bening dan licin seperti kaca', between: 'Permukaan air kadang licin, kadang kasar', churning: 'Air kasar dan bergolak' };
      status = done < 0.6 ? (v.thing === 'pipe' ? 'Tinta mulai terbawa aliran' : 'Air mulai jatuh') : (v.thing === 'pipe' ? ink : tap)[kind];
      if (done < 0.6) color = COLORS.water;
      kit.text(12, 18, v.thing === 'pipe' ? `Pipa 2 cm berisi ${fluid.name}` : 'Air keran', 'k-strong');
      kit.text(388, 18, `aliran ${REGIME[kind].word}`, 'k-strong', 'end', REGIME[kind].color);
      kit.text(12, 34, v.thing === 'pipe' ? `laju ${formatNumber(v.speed, 0)} cm/s` : `${formatNumber(v.tap, 1)} liter per menit`, 'k-text');
      kit.text(200, 288, 'Liukan dan golakan hanya gambaran, bukan hitungan aliran.', 'k-muted', 'middle');
    }
    kit.text(200, 272, status, 'k-strong', 'middle', color);
    const smoke = v.thing === 'smoke';
    return {
      formulaHtml: smoke ? 'aliran tenang → meliuk → bergolak' : `cepat, lebar, encer → bergolak. Aliran sekarang: <b>${REGIME[kind].word}</b>`,
      items: smoke
        ? [{ label: 'Bagian bawah', value: 'tenang' }, { label: 'Bagian atas', value: 'bergolak' }]
        : [
            { label: 'Laju aliran', value: formatNumber(speed * 100, 1), unit: 'cm/s' },
            { label: 'Bilangan Reynolds', value: formatNumber(re, 0) },
          ],
      note: smoke
        ? 'Gambar asap tidak dihitung dari rumus. Tinggi tempat asap mulai bergolak bergantung pada panas ujung dupa dan gerak udara ruangan.'
        : 'Batasnya memakai bilangan Reynolds 2.300 dan 4.000 yang lazim untuk pipa bundar panjang. Pada keran batas ini hanya perkiraan kasar. Laju di gambar diringkas.',
      done: played !== null && played >= LENGTH,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LENGTH) played = 0;
      played = Math.min(LENGTH, played + dt);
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
