// Lanjut level: wind felt on board as a vector difference, the polar curve of a boat with fixed drag angles, and the best way upwind.
import { bestDownwind, bestUpwind, speedRatio, topSpeed, upwindRatio } from '../../../core/physics/sailing';
import { formatNumber } from '../../../core/format';
import { niceMax } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axesOf, boat, COLORS, frame, place, sea, spread, stage, strokes } from './view';

interface Values {
  topic: 'felt' | 'polar' | 'upwind';
  course: number;
  wind: number;
  air: number; // deg, drag angle of the sail
  water: number; // deg, drag angle of the hull and keel
}

const RAD = Math.PI / 180;
const FILM = 6;
const n1 = (x: number) => formatNumber(x, 1);
const n2 = (x: number) => formatNumber(x, 2);
const far = 160; // deg, the model is not used closer to dead downwind

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 152, scale: 1, yaw: 0.1, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Perahu layar dengan panah angin sejati, angin akibat gerak perahu, dan angin semu, serta kurva laju ke segala arah', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.55, 1.25] });
  let v: Values = { topic: 'felt', course: 90, wind: 5, air: 14, water: 20 };
  let played: number | null = null;
  let finished = false;

  const head = (title: string, right: string, line: string, status: string, tone: string, caption: string, rightTone: string) => {
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, right, 'k-strong', 'end', rightTone);
    kit.text(12, 34, line, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, caption, 'k-muted', 'middle');
  };
  const windArrows = (z: number) => {
    for (const x of [-70, 0, 70]) view.arrow([x, 14, -z - 24], [x, 14, -z + 2], COLORS.wind, 4, { bias: 200 });
    view.label([0, 14, -z - 24], 'k-text', `angin ${n1(v.wind)} m/s`, { dy: -5, fill: COLORS.wind });
  };

  const felt = (beta: number, ratio: number): Readout => {
    const t = played ?? 0;
    const speed = ratio * v.wind;
    const axes = axesOf(v.course);
    const angle = ratio > 0 ? beta : v.course;
    const strength = ratio > 0 ? (v.wind * Math.sin(v.course * RAD)) / Math.sin(beta * RAD) : v.wind;
    const flow = place([0, 0, 0], axes, -Math.cos(angle * RAD), Math.sin(angle * RAD));
    sea(view, 104, 84, 84);
    strokes(view, 18, 104, 84, 0, [-axes.ahead[0] * speed * 7 * t, -axes.ahead[2] * speed * 7 * t], [1, 0], 9, '#38bdf8', 0.4);
    strokes(view, 12, 100, 80, 40, [flow[0] * strength * 7 * t, flow[2] * strength * 7 * t], [flow[0], flow[2]], 16, COLORS.felt, 0.45, 90);
    boat(view, [0, 0, 0], { size: 52, course: v.course, boom: ratio > 0 ? Math.min(85, Math.max(3, beta - 18)) : 2, flap: ratio > 0 ? undefined : t * 14 });
    // tip to tail: true wind, then the wind of the boat's own motion; the sum ends at the mast
    const scale = 88 / Math.max(v.wind, speed, strength);
    const end: Vec3 = place([0, 0, 0], axes, 6, 0, 46);
    const first: Vec3 = [end[0] - flow[0] * strength * scale, end[1], end[2] - flow[2] * strength * scale];
    const middle: Vec3 = [first[0], end[1], first[2] + v.wind * scale];
    // slide the triangle so that it stays on the picture
    const xs = [end[0], first[0], middle[0]];
    const zs = [end[2], first[2], middle[2]];
    const fit = (list: number[], limit: number) => Math.max(0, -limit - Math.min(...list)) - Math.max(0, Math.max(...list) - limit);
    const [dx, dz] = [fit(xs, 98), fit(zs, 92)];
    const move = (p: Vec3): Vec3 => [p[0] + dx, p[1], p[2] + dz];
    view.arrow(move(first), move(middle), COLORS.wind, 4.5, { bias: 320 });
    if (speed > 0) view.arrow(move(middle), move(end), COLORS.own, 4.5, { bias: 330 });
    view.arrow(move(first), move(end), COLORS.felt, 4.5, { bias: 340 });
    view.paint(kit.layer);
    const best = topSpeed(beta);
    const top = niceMax(Math.max(1.2, best.course <= far ? best.ratio : speedRatio(far, beta)));
    const map = frame(kit, [0, 180], [0, top], [[90, '90'], [180, '180']], [[top / 2, n1(top / 2)], [top, n1(top)]], 'arah dari angin (°)', 'laju / laju angin');
    kit.line(276, map.Y(1), 384, map.Y(1), COLORS.wind, 1.2, '3 3');
    map.plot(spread(0, far, 40), (c) => speedRatio(c, beta), COLORS.good);
    map.dot(v.course, ratio);
    kit.text(330, 240, 'biru: selaju angin', 'k-muted', 'middle', COLORS.wind);
    const fast = ratio > 1.005;
    head(`Laju ${n1(speed)} m/s`, ratio > 0 ? `${n2(ratio)} kali angin` : 'tidak maju', `arah ${v.course}° dari angin, angin ${n1(v.wind)} m/s`,
      ratio <= 0 ? `Lebih dekat ke angin daripada β = ${beta}°: tidak maju` : fast ? 'Lebih cepat daripada angin yang mendorongnya' : ratio > 0.995 ? 'Tepat selaju angin' : 'Lebih pelan daripada anginnya',
      ratio <= 0 ? COLORS.bad : fast ? COLORS.good : COLORS.warn, 'Biru: angin sejati. Ungu: akibat gerak perahu. Kuning: angin semu.', ratio > 0 ? COLORS.good : COLORS.bad);
    return {
      formulaHtml: ratio > 0 ? `v / angin = sin(γ − β) / sin β = sin ${v.course - beta}° / sin ${beta}° = <b>${n2(ratio)}</b>` : `γ = ${v.course}° tidak lebih besar daripada β = ${beta}° → <b>tidak maju</b>`,
      items: [
        { label: 'Laju angin semu', value: n1(strength), unit: 'm/s' },
        { label: 'Arah angin semu dari haluan', value: formatNumber(angle, 0), unit: '°' },
        { label: 'β = sudut seret layar + lambung', value: `${v.air} + ${v.water} = ${beta}`, unit: '°' },
      ],
      note: 'Kedua sudut seret dianggap tetap pada semua arah dan laju. Pada kapal berat, sudut seret lambung membesar saat laju naik, jadi laju sebenarnya lebih kecil.',
      done: false,
    };
  };

  const polar = (beta: number, ratio: number): Readout => {
    const u = played === null ? 1 : Math.min(1, played / FILM);
    const courses = spread(0, far, 32);
    const reach = Math.max(1.12, ...courses.map((c) => speedRatio(c, beta) * Math.sin(c * RAD)), ...courses.map((c) => Math.abs(upwindRatio(c, beta)) * 0.8));
    const scale = 92 / reach;
    const at = (c: number, r: number, tack: 1 | -1, y = 0.5): Vec3 => [tack * Math.sin(c * RAD) * r * scale, y, -Math.cos(c * RAD) * r * scale];
    sea(view, 104, 84, 84);
    windArrows(82);
    const ring = spread(0, 360, 48).map((c) => at(c, 1, 1));
    view.line(ring, COLORS.wind, 1.2, { dash: '3 3', bias: -200 });
    for (const tack of [1, -1] as const) {
      view.line(courses.filter((c) => speedRatio(c, beta) > 0).map((c) => at(c, speedRatio(c, beta), tack)), COLORS.good, 2, { bias: -190 });
      for (let c = 10; c <= far; c += 10) {
        const r = speedRatio(c, beta);
        if (r > 0 && !(c === v.course && tack === 1)) view.ball(at(c, r * u, tack, 2), 2.4, '#e2e8f0');
      }
    }
    view.line([[0, 0.5, 0], at(v.course, ratio, 1)], COLORS.felt, 1.5, { bias: -180 });
    boat(view, at(v.course, ratio * u, 1), { size: 26, course: v.course, boom: ratio > 0 ? Math.min(85, Math.max(3, beta - 18)) : 2 });
    view.paint(kit.layer);
    const best = topSpeed(beta);
    const map = frame(kit, [0, 70], [0, 10], [[35, '35'], [70, '70']], [[5, '5'], [10, '10']], 'β (°)', 'laju puncak / angin');
    map.plot(spread(5.75, 70, 60), (b) => topSpeed(b).ratio, COLORS.good);
    map.dot(beta, best.ratio);
    head(`Puncak ${n2(best.ratio)} kali angin`, `β = ${beta}°`, `arah ${v.course}°: ${ratio > 0 ? `${n2(ratio)} kali angin` : 'tidak maju'}`,
      played !== null && u < 1 ? 'Semua perahu berangkat bersama dari tengah' : `Tercepat di arah ${best.course}°, angin dari samping belakang`, COLORS.good,
      'Hijau: letak semua perahu sesudah waktu sama. Biru: selaju angin.', COLORS.felt);
    return {
      formulaHtml: `laju puncak = angin / sin β = ${n1(v.wind)} / sin ${beta}° = <b>${n1(v.wind * best.ratio)} m/s</b>`,
      items: [
        { label: 'Arah laju puncak (90° + β)', value: `${best.course}`, unit: '°' },
        { label: `Laju pada arah ${v.course}°`, value: n1(ratio * v.wind), unit: 'm/s' },
        { label: 'Arah mustahil', value: `kurang dari ${beta}`, unit: '°' },
      ],
      note: 'Kurva berhenti di 160° karena anggapan sudut seret tetap tidak berlaku tepat searah angin. Di sana laju perahu tidak bisa melewati laju angin.',
      done: played !== null && u >= 1,
    };
  };

  const upwind = (beta: number, ratio: number): Readout => {
    const best = bestUpwind(beta);
    const own = upwindRatio(v.course, beta);
    const u = played === null ? 0 : Math.min(1, played / FILM);
    sea(view, 104, 84, 84);
    windArrows(82);
    for (let k = 0; k <= 5; k += 1) view.line([[-100, 0.5, 70 - 28 * k], [100, 0.5, 70 - 28 * k]], '#38bdf8', 1, { opacity: 0.45, bias: -200 });
    // the green boat climbs from the first to the last rung; both sail for the same time
    const time = 140 / best.ratio;
    const track = (course: number, r: number, x: number, tack: 1 | -1, color: string) => {
      const [across, up] = [tack * Math.sin(course * RAD) * r * time * u, Math.cos(course * RAD) * r * time * u];
      // the boats tack at the side lines, so the drawn way folds back
      const wide = 88;
      const points: Vec3[] = [];
      const many = 60;
      let side = tack;
      for (let i = 0; i <= many; i += 1) {
        const raw = (Math.abs(across) * i) / many;
        const phase = raw % (2 * wide);
        const fold = phase <= wide ? phase : 2 * wide - phase;
        side = phase <= wide ? tack : tack === 1 ? -1 : 1;
        points.push([x + tack * fold, 0.6, Math.min(82, 70 - (up * i) / many)]);
      }
      if (u > 0) view.line(points, color, 1.8, { bias: -150 });
      boat(view, points[many], { size: 28, course, tack: side, boom: r > 0 ? Math.min(85, Math.max(3, beta - 18)) : 2, hull: color });
    };
    track(best.course, speedRatio(best.course, beta), -96, 1, '#4ade80');
    track(v.course, ratio, 96, -1, COLORS.felt);
    view.paint(kit.layer);
    const top = niceMax(best.ratio * 1.05);
    const map = frame(kit, [0, 90], [0, top], [[45, '45'], [90, '90']], [[top / 2, n2(top / 2)], [top, n2(top)]], 'arah dari angin (°)', 'maju ke hulu / angin');
    map.plot(spread(0, 90, 45), (c) => (c < beta ? NaN : upwindRatio(c, beta)), COLORS.good);
    if (v.course <= 90) map.dot(v.course, own, COLORS.felt);
    map.dot(best.course, best.ratio, '#4ade80');
    const share = own / best.ratio;
    const [status, tone] = ratio <= 0 ? [`Lebih dekat ke angin daripada β = ${beta}°: tidak maju`, COLORS.bad]
      : v.course >= 90 ? ['Tidak mendekat ke hulu angin sama sekali', COLORS.bad]
        : share >= 0.99 ? ['Hampir persis arah terbaik ke hulu angin', COLORS.good]
          : v.course < best.course ? ['Terlalu dekat ke angin: jalannya pendek, tetapi pelan', COLORS.warn] : ['Terlalu lebar: laju, tetapi jalannya jauh', COLORS.warn];
    head(own < 0 ? `Menjauh ${n2(-own * v.wind)} m/s` : `Ke hulu ${n2(own * v.wind)} m/s`, `terbaik ${n2(best.ratio * v.wind)} m/s`, `arah ${v.course}°, laju ${n2(ratio * v.wind)} m/s`, status, tone,
      'Kuning: arahmu. Hijau: arah terbaik. Waktu berlayarnya sama.', COLORS.good);
    const down = bestDownwind(beta);
    return {
      formulaHtml: `v<sub>hulu</sub> = v cos γ = ${n2(ratio * v.wind)} × cos ${v.course}° = <b>${n2(own * v.wind).replace('-', '−')} m/s</b>`,
      items: [
        { label: 'Arah terbaik ke hulu (45° + β/2)', value: n1(best.course), unit: '°' },
        { label: 'Arah terbaik ke hilir (135° + β/2)', value: n1(down.course), unit: '°' },
        { label: 'Maju ke hilir di arah itu', value: n2(down.ratio), unit: 'kali angin' },
      ],
      note: 'Kedua sudut seret dianggap tetap. Belokan dianggap tidak memakan waktu.',
      done: played !== null && u >= 1,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const beta = v.air + v.water;
    const ratio = speedRatio(v.course, beta);
    return v.topic === 'felt' ? felt(beta, ratio) : v.topic === 'polar' ? polar(beta, ratio) : upwind(beta, ratio);
  };

  return {
    update(values) {
      v = values;
      played = null;
      finished = false;
      return draw();
    },
    tick(dt) {
      played = finished ? 0 : (played ?? 0) + dt;
      const readout = draw();
      finished = readout.done === true;
      return readout;
    },
    reset() {
      played = null;
      finished = false;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
