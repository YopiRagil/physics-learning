// Lanjut level: energies and the angle of two tracks give the mass of a particle that already vanished.
import { decay, invariantMass, PARENTS } from '../../../core/physics/elementary-particles';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ring, scatter, stage } from './view';

interface Values {
  parent: string;
  momentum: number; // % of the mass (times c)
  blur: number; // %
  count: number;
}

const PLAY = 8;
const [LOW, HIGH, BINS] = [0.75, 1.25, 36];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 146, scale: 1, yaw: 0.5, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Dua jejak di dalam detektor dan grafik banyaknya peristiwa terhadap massa yang dihitung', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { parent: 'z', momentum: 30, blur: 2, count: 600 };
  let played: number | null = null;
  let known = '';
  let events: { mass: number; real: boolean }[] = [];

  const draw = (): Readout => {
    const time = played ?? 0;
    const parent = PARENTS[v.parent];
    const push = (v.momentum / 100) * parent.mass;
    const total = v.count;
    const done = played === null ? total : Math.max(1, Math.floor(total * Math.min(1, played / (PLAY - 0.5))));
    const key = `${v.parent} ${v.momentum} ${v.blur} ${v.count}`;
    if (key !== known) {
      known = key;
      const normal = (i: number, k: number) => Math.sqrt(-2 * Math.log(1 - scatter(i, k) * 0.9999)) * Math.cos(2 * Math.PI * scatter(i, k + 1));
      events = Array.from({ length: total }, (_, i) => {
        const real = scatter(i, 1) < parent.signal;
        if (!real) return { mass: parent.mass * (LOW - Math.log(1 - scatter(i, 2) * (1 - Math.exp(-(HIGH - LOW) * 2))) / 2), real };
        const wide = parent.width ? Math.max(-12, Math.min(12, (parent.width / 2) * Math.tan(Math.PI * (scatter(i, 3) - 0.5)))) : 0;
        const pair = decay(parent.mass + wide, push, Math.acos(2 * scatter(i, 4) - 1));
        const smear = (k: number) => Math.max(0.1, 1 + (v.blur / 100) * normal(i, k));
        return { mass: invariantMass(pair.one.e * smear(5), pair.two.e * smear(7), pair.angle), real };
      });
    }
    // the event on display
    const shownEvent = played === null ? 3 : Math.floor(time * 1.6) + 3;
    const turn = Math.acos(1.6 * scatter(shownEvent, 4) - 0.8);
    const event = decay(parent.mass, push, turn);

    kit.clear();
    for (const [r, color] of [[22, '#64748b'], [42, '#0ea5e9'], [62, '#475569']] as const) for (const x of [-52, 0, 52]) view.line(ring(x, 0, 0, r), color, 1.6, { opacity: 0.55, bias: -200 });
    view.line([[-98, 0, 0], [98, 0, 0]], '#334155', 2, { bias: -150 });
    const spin = scatter(shownEvent, 9) * 2 * Math.PI;
    const most = Math.max(event.one.e, event.two.e);
    [event.one, event.two].forEach((track, i) => {
      const long = Math.hypot(track.x, track.y);
      const reachTo = Math.min(62 / Math.max(0.35, Math.abs(track.y / long)), 92);
      const tip: Vec3 = [(track.x / long) * reachTo, (track.y / long) * reachTo * Math.cos(spin), (track.y / long) * reachTo * Math.sin(spin)];
      view.line([[0, 0, 0], tip], i ? COLORS.other : COLORS.product, 2.4, { dash: v.parent === 'higgs' ? '4 3' : '', bias: 40 });
      view.ball(tip, 3 + 5 * (track.e / most), i ? COLORS.other : COLORS.product, { bias: 50 });
      view.label(tip, 'k-text', `${formatNumber(track.e, track.e < 10 ? 1 : 0)} GeV`, { dy: tip[1] >= 0 ? -12 : 20 });
    });
    view.ball([0, 0, 0], 3.4, COLORS.photon, { bias: 60 });
    view.paint(kit.layer);

    // histogram of all masses so far
    const bins = Array.from({ length: BINS }, () => [0, 0]);
    const width = (parent.mass * (HIGH - LOW)) / BINS;
    for (const item of events.slice(0, done)) { const k = Math.floor((item.mass - parent.mass * LOW) / width); if (k >= 0 && k < BINS) bins[k][item.real ? 0 : 1] += 1; }
    const top = Math.max(5, ...bins.map(([a, b]) => a + b)) * 1.1;
    kit.text(256, 54, 'banyak peristiwa', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    bins.forEach(([a, b], k) => kit.rect(276.5 + (k * 108) / BINS, 196 - ((a + b) / top) * 130, 108 / BINS - 0.6, ((a + b) / top) * 130, '#a78bfa', 'none', 0));
    for (const part of [LOW, 1, HIGH]) kit.text(276 + ((part - LOW) / (HIGH - LOW)) * 108, 210, formatNumber(parent.mass * part, parent.mass < 10 ? 2 : 0), 'k-muted', 'middle');
    kit.text(330, 224, 'massa dihitung (GeV)', 'k-muted', 'middle');
    kit.text(330, 240, `${formatNumber(done, 0)} peristiwa`, 'k-muted', 'middle');

    const spread = Math.max(1.5 * width, (2 * parent.mass * (v.blur / 100)) / Math.SQRT2 + parent.width);
    const near = events.slice(0, done).filter((item) => Math.abs(item.mass - parent.mass) < spread);
    const signal = near.filter((item) => item.real).length;
    const back = Math.max(1, near.length - signal);
    const clearness = signal / Math.sqrt(back);
    const angle = (event.angle * 180) / Math.PI;
    kit.text(12, 18, `${parent.name} menjadi ${parent.into}`, 'k-strong');
    kit.text(388, 18, `puncak di ${formatNumber(parent.mass, parent.mass < 10 ? 2 : 1)} GeV`, 'k-strong', 'end', COLORS.product);
    kit.text(12, 34, `sudut kedua jejak ${formatNumber(angle, 0)}°`, 'k-text');
    kit.text(200, 272, clearness > 5 ? 'Puncaknya jelas: ada partikel dengan massa itu' : clearness > 3 ? 'Mulai tampak puncak, tetapi belum meyakinkan' : 'Belum terbedakan dari latar: kumpulkan lebih banyak', 'k-strong', 'middle', clearness > 5 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Partikel induknya hilang sebelum sampai ke detektor.', 'k-muted', 'middle');
    return {
      formulaHtml: `M = √[2 E<sub>1</sub> E<sub>2</sub> (1 − cos θ)] = √[2 × ${formatNumber(event.one.e, 1)} × ${formatNumber(event.two.e, 1)} × (1 − cos ${formatNumber(angle, 0)}°)] ≈ <b>${formatNumber(invariantMass(event.one.e, event.two.e, event.angle), parent.mass < 10 ? 2 : 1)} GeV</b>`,
      items: [
        { label: 'Kejelasan puncak, S / √B', value: formatNumber(clearness, 1), unit: '' },
        { label: 'Lebar karena ketelitian detektor', value: formatNumber((parent.mass * (v.blur / 100)) / Math.SQRT2, 2), unit: 'GeV' },
      ],
      note: 'Peristiwanya dibuat komputer, bukan data percobaan. Bagian sinyal dan bentuk latarnya contoh; dalam percobaan Higgs yang asli latarnya jauh lebih besar. Massa kedua hasil diabaikan.',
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
