// Dasar level: a spoon stirs or a fist hits water, ketchup and a starch mix. The same mix is runny when moved slowly and stiff when hit.
import { apparent, blow, FIST, FLUIDS, spoon, SPOON } from '../../../core/physics/non-newtonian';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, fluidOf, GRAPH, oval, stage, track } from './view';

interface Values {
  fluid: string;
  action: string;
  stir: number; // cm/s
  hit: number; // m/s
}

const PLAY = 6; // s on screen for one second of the blow
const HALF = 62; // px, half width of the tank
const DEEP = 46; // px, half depth of the tank
const FLOOR = -56;
const TOP = 28; // px, level of the fluid
const PX = (TOP - FLOOR) / (FIST.floor * 100); // px per cm of depth

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 158, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Bak berisi cairan yang diaduk dengan sendok atau dipukul dengan kepalan tangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { fluid: 'starch', action: 'stir', stir: 5, hit: 2 };
  let turned = 0.6; // rad, place of the spoon
  let played: number | null = null;

  const tank = (color: string) => {
    const corner = (x: number, y: number, z: number): Vec3 => [x * HALF, y, z * DEEP];
    view.face([corner(-1, FLOOR, -1), corner(1, FLOOR, -1), corner(1, FLOOR, 1), corner(-1, FLOOR, 1)], shade(color, 0.35), { bias: -400 });
    view.box([0, (FLOOR + TOP) / 2, 0], [HALF * 2, TOP - FLOOR, DEEP * 2], color, { opacity: 0.5, bias: -200 });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) view.line([corner(x, FLOOR, z), corner(x, TOP + 14, z)], COLORS.glass, 1.4, { bias: z > 0 ? 210 : -300 });
    view.line([corner(-1, TOP + 14, -1), corner(1, TOP + 14, -1), corner(1, TOP + 14, 1), corner(-1, TOP + 14, 1), corner(-1, TOP + 14, -1)], COLORS.glass, 1.4, { bias: -290 });
  };

  const drawStir = (): Readout => {
    const f = fluidOf(v.fluid);
    const now = spoon(f, v.stir / 100);
    const times = now.viscosity / FLUIDS.water.k;
    const color = COLORS[v.fluid];
    const stiff = v.fluid === 'starch' && now.viscosity > 10;
    kit.clear();
    tank(color);
    const at = (a: number, r: number, y: number): Vec3 => [r * Math.cos(a), y, -r * Math.sin(a) * 0.72];
    // floating crumbs show how far the motion reaches
    for (let i = 0; i < 26; i += 1) {
      const r = 8 + ((i * 17) % 42);
      const dragged = Math.exp(-Math.abs(r - 32) / (v.fluid === 'water' ? 22 : 12));
      view.ball(at(i * 2.4 + turned * dragged * 0.6, r, TOP + 1), 1.5, shade2(color), { bias: 40 });
    }
    // wake behind the spoon; the starch mix cracks when it is moved fast
    if (stiff) {
      for (let i = 0; i < 9; i += 1) {
        const a = turned + 0.5 - i * 0.24;
        const wide = 9 + ((i * 5) % 7);
        view.line([at(a, 32 - wide, TOP + 1), at(a + 0.1, 31, TOP + 1), at(a - 0.07, 33 + wide * 0.4, TOP + 1), at(a + 0.05, 32 + wide, TOP + 1)], '#57534e', 1.5, { bias: 45 });
      }
    } else {
      const long = Math.min(2.2, 0.3 + v.stir / 16);
      for (const r of [27, 32, 37]) view.line(Array.from({ length: 14 }, (_, i) => at(turned - 0.15 - (long * i) / 13, r, TOP + 1)), shade(v.fluid === 'starch' ? '#a8a29e' : color, v.fluid === 'starch' ? 1 : 1.35), 1.3, { bias: 44 });
    }
    const low = at(turned, 32, -12);
    const high: Vec3 = [low[0] * 0.55 + 6, TOP + 66, low[2] * 0.55];
    const cut = (TOP - low[1]) / (high[1] - low[1]);
    const mid: Vec3 = [low[0] + cut * (high[0] - low[0]), TOP, low[2] + cut * (high[2] - low[2])];
    // the part below the surface is seen through the fluid
    view.line([low, mid], '#ffffff', 5, { bias: -260 });
    view.ball(low, 9, '#ffffff', { bias: -255 });
    view.line([mid, high], COLORS.metal, 5, { bias: 60 });
    const grip = at(turned, 32, TOP + 24);
    const back = at(turned - 0.9, 32, TOP + 24);
    const span = Math.hypot(back[0] - grip[0], back[2] - grip[2]);
    const long = 14 + 30 * Math.sqrt(Math.min(1, now.force / 5));
    const from: Vec3 = [grip[0] * 0.8, grip[1], grip[2] * 0.8];
    view.arrow(from, [from[0] + ((back[0] - grip[0]) / span) * long, from[1], from[2] + ((back[2] - grip[2]) / span) * long], COLORS.push, 4, { bias: 200 });
    view.paint(kit.layer);

    // thickness on a scale with equal steps for equal factors
    const X = (speed: number) => GRAPH.x + (speed / 50) * GRAPH.width;
    const Y = (ratio: number) => GRAPH.y + GRAPH.height * (1 - Math.log10(ratio) / 5);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 28, GRAPH.y - 12, 'kekentalan (kali air)', 'k-muted');
    for (const [mark, name] of [[1, '1'], [100, '100'], [10000, '10.000']] as const) kit.text(GRAPH.x - 4, Y(mark) + 3.5, name, 'k-muted', 'end');
    for (const mark of [25, 50]) kit.text(X(mark), 210, String(mark), 'k-muted', 'middle');
    kit.text(330, 224, 'laju sendok (cm/s)', 'k-muted', 'middle');
    for (const id of ['water', 'ketchup', 'starch']) kit.path(track(Array.from({ length: 50 }, (_, i) => [X(i + 1), Y(apparent(FLUIDS[id], (i + 1) / 100 / SPOON.layer) / FLUIDS.water.k)] as const)), COLORS[id], id === v.fluid ? 2.6 : 1.1);
    kit.text(X(38), Y(1) - 5, 'air', 'k-muted', 'middle', COLORS.water);
    kit.text(X(38), Y(1000) + 13, 'saus', 'k-muted', 'middle', '#fca5a5');
    kit.text(X(40), Y(20000) - 8, 'pati', 'k-muted', 'middle', COLORS.starch);
    kit.circle(X(v.stir), Y(times), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${f.name}, diaduk ${formatNumber(v.stir, 0)} cm/s`, 'k-strong');
    kit.text(388, 18, `${formatNumber(times, 0)} × air`, 'k-strong', 'end', stiff ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `gaya pada sendok ${force(now.force)}`, 'k-text');
    kit.text(200, 272, v.fluid === 'water' ? 'Air: kekentalannya sama pada laju berapa pun' : v.fluid === 'ketchup' ? 'Saus tomat: makin cepat diaduk, makin encer' : stiff ? 'Adonan pati: diaduk cepat, terasa keras dan retak' : 'Adonan pati: diaduk pelan, masih mengalir', 'k-strong', 'middle', stiff ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Panah jingga: tahanan pada sendok, panjangnya diringkas.', 'k-muted', 'middle');
    return {
      formulaHtml: `kekentalan ${f.name.toLowerCase()} pada ${formatNumber(v.stir, 0)} cm/s = <b>${formatNumber(times, 0)} kali air</b>`,
      items: [
        { label: 'Kekentalan', value: formatNumber(now.viscosity, now.viscosity < 0.1 ? 3 : 1), unit: 'Pa·s' },
        { label: 'Gaya pada sendok', value: force(now.force).split(' ')[0], unit: force(now.force).split(' ')[1] },
      ],
      note: 'Kekentalan dan gayanya contoh; resep sungguhan sangat berbeda-beda. Laju pukulan hanya dipakai pada pilihan "Dipukul".',
    };
  };

  const drawHit = (): Readout => {
    const f = fluidOf(v.fluid);
    const path = blow(f, v.hit);
    const share = played === null ? 1 : Math.min(1, played / (PLAY - 0.6));
    const index = Math.round(share * (path.length - 1));
    const now = path[index];
    const slowed = path.find((p) => p.speed < v.hit / 10 && p.depth < FIST.floor);
    const jams = v.fluid === 'starch' && v.hit >= FIST.threshold;
    const color = COLORS[v.fluid];
    kit.clear();
    tank(color);
    const y = TOP - now.depth * 100 * PX;
    if (now.solid > 0) {
      const reach = Math.min(TOP - FLOOR, now.solid * 100 * PX);
      const wide = Math.min(HALF - 2, 10 + reach * 0.75);
      const bowl = oval(0, y, 0, wide, reach, Math.PI, 2 * Math.PI).map(([a, b, c]): Vec3 => [a, Math.max(FLOOR + 1, b), c]);
      view.face(bowl, COLORS.solid, { bias: 50, opacity: 0.8 });
      for (let i = 0; i < 34; i += 1) {
        const a = Math.PI * (1.06 + 0.88 * ((i * 0.618) % 1));
        const r = Math.sqrt((i + 0.5) / 34) * 0.92;
        view.ball([wide * r * Math.cos(a), Math.max(FLOOR + 3, y + reach * r * Math.sin(a)), 0.5], 1.7, '#fff7db', { bias: 55 });
      }
      for (let i = 0; i < 6; i += 1) {
        const a = i * 1.05 + 0.3;
        view.line([[12 * Math.cos(a), TOP + 1, 9 * Math.sin(a)], [21 * Math.cos(a + 0.12), TOP + 1, 17 * Math.sin(a + 0.12)], [30 * Math.cos(a - 0.05), TOP + 1, 24 * Math.sin(a - 0.05)]], '#57534e', 1.5, { bias: 45 });
      }
    } else if (now.depth > 0) {
      const spread = 12 + Math.min(34, now.t * 60);
      view.line(Array.from({ length: 29 }, (_, i): Vec3 => [spread * Math.cos((i * Math.PI) / 14), TOP + 1, spread * 0.75 * Math.sin((i * Math.PI) / 14)]), shade2(color), 1.5, { bias: 42 });
      if (v.fluid === 'water' && v.hit >= 1 && now.t < 0.5) for (let i = 0; i < 12; i += 1) {
        const a = (i * Math.PI) / 6;
        const out = 12 + now.t * 70;
        view.ball([out * Math.cos(a), TOP + 40 * Math.max(0, now.t * 5 * v.hit * 0.4 - now.t * now.t * 12), out * 0.7 * Math.sin(a)], 2.2, '#bae6fd', { bias: 70 });
      }
    }
    // the fist and the arm
    view.cylinder([0, y + 16, 0], 6.5, 44, COLORS.skin, { bias: 100 });
    view.cylinder([0, y + 48, 0], 9, 30, COLORS.sleeve, { bias: 102 });
    view.box([0, y + 9, 0], [22, 18, 18], COLORS.skin, { bias: 104 });
    for (let i = 0; i < 4; i += 1) view.ball([-8.2 + i * 5.5, y + 2, 9], 3.4, COLORS.skin, { bias: 112 });
    if (now.speed > v.hit * 0.03) view.arrow([26, y + 22, 0], [26, y + 22 - 8 - 26 * (now.speed / 3), 0], COLORS.flow, 4, { bias: 160 });
    if (jams && now.solid > 0.1) view.label([0, y - 26, 0], 'k-text', 'memadat', { fill: '#fde68a' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 1, 40, 'waktu (s)', 'kedalaman (cm)');
    for (const id of ['water', 'ketchup', 'starch']) {
      const p = id === v.fluid ? path : blow(fluidOf(id), v.hit);
      kit.path(track(p.filter((_, i) => i % 20 === 0).map((q) => [X(q.t), Y(q.depth * 100)] as const)), COLORS[id], id === v.fluid ? 2.6 : 1.1);
    }
    kit.circle(X(now.t), Y(now.depth * 100), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'biru: air, merah: saus', 'k-muted', 'middle');

    const bottom = path.find((p) => p.depth >= FIST.floor);
    kit.text(12, 18, `${f.name}, dipukul ${formatNumber(v.hit, 1)} m/s`, 'k-strong');
    kit.text(388, 18, `masuk ${formatNumber(now.depth * 100, 1)} cm`, 'k-strong', 'end', jams ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `${formatNumber(now.t, 2)} s, laju ${formatNumber(now.speed, 2)} m/s`, 'k-text');
    kit.text(200, 272, jams ? 'Pukulan cepat memadatkan adonan: tangan tertahan' : v.fluid === 'starch' ? 'Terlalu pelan untuk memadat: tangan masuk begitu saja' : bottom ? 'Tangan menembus sampai dasar bak' : v.fluid === 'ketchup' ? 'Saus mengerem tangan, tetapi tidak memadat' : 'Air hampir tidak menahan tangan', 'k-strong', 'middle', jams ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Satu detik diperlambat menjadi ${formatNumber(PLAY - 0.6, 1)} detik.`, 'k-muted', 'middle');
    return {
      formulaHtml: jams && slowed ? `laju tinggal sepersepuluh di kedalaman <b>${formatNumber(slowed.depth * 100, 1)} cm</b>, setelah ${formatNumber(slowed.t, 2)} s` : `setelah ${formatNumber(now.t, 2)} s tangan masuk <b>${formatNumber(now.depth * 100, 1)} cm</b>`,
      items: [
        { label: 'Sampai ke dasar bak 40 cm', value: bottom ? formatNumber(bottom.t, 2) : 'tidak dalam 1 s', unit: bottom ? 's' : '' },
        { label: 'Kedalaman setelah 1 s', value: formatNumber(path[path.length - 1].depth * 100, 1), unit: 'cm' },
      ],
      note: 'Setelah menyentuh permukaan, tangan (2 kg) tidak didorong lagi. Pada adonan pati, bagian yang memadat dianggap merambat 12 kali lebih cepat daripada tangan; batas 0,5 m/s adalah contoh. Laju sendok hanya dipakai pada pilihan "Diaduk".',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => (v.action === 'hit' ? drawHit() : drawStir());

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      turned += (v.stir / 8) * dt; // the spoon runs in a circle of 8 cm radius at its real speed
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      turned = 0.6;
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}

/** Light or dark dots that stay visible on the fluid. */
const shade2 = (color: string) => (color === COLORS.starch ? '#78716c' : '#ffffff');

const force = (newton: number) => (newton < 0.01 ? `${formatNumber(newton * 1000, 2)} mN` : `${formatNumber(newton, 2)} N`);
