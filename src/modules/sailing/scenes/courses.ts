// Dasar level: which way can a sailing boat go, and zigzagging to a buoy straight upwind.
import { beatTime, bestTrim } from '../../../core/physics/sailing';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axesOf, boat, COLORS, frame, sea, spread, stage, strokes } from './view';

interface Values {
  topic: 'course' | 'zigzag';
  course: number; // deg from the wind
  angle: number; // deg from the wind, on both tacks
  turns: number;
}

const WIND = 5; // m/s
const LENGTH = 60; // drawn boat
const PER_METRE = LENGTH / 6.5;
const DISTANCE = 300; // m to the buoy
const LOSS = 6; // s per turn, example
const FAST = 40; // the zigzag film runs this much faster
const DEEP = 82; // half depth of the drawn water
const NO_GO = (() => {
  let edge = 0;
  while (bestTrim(WIND, edge).speed <= 0) edge += 1;
  return edge;
})();

const speedOn = (course: number) => bestTrim(WIND, course).speed;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 152, scale: 1, yaw: 0.15, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Perahu layar di laut dengan angin dari belakang gambar: arah yang bisa dan tidak bisa ditempuh, dan zigzag ke pelampung', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.5, 1.2] });
  let v: Values = { topic: 'course', course: 90, angle: 45, turns: 3 };
  let played: number | null = null;
  let finished = false;

  const windArrows = () => {
    for (const x of [-70, 0, 70]) view.arrow([x, 14, -DEEP - 24], [x, 14, -DEEP + 2], COLORS.wind, 4, { bias: 200 });
    view.label([0, 14, -DEEP - 24], 'k-text', 'angin 5 m/s', { dy: -5, fill: COLORS.wind });
  };

  const choose = (t: number): Readout => {
    const { boom, speed } = bestTrim(WIND, v.course);
    const { ahead } = axesOf(v.course);
    const run = speed * PER_METRE * t;
    sea(view, 104, DEEP, DEEP);
    strokes(view, 22, 104, DEEP, 0, [-ahead[0] * run, -ahead[2] * run], [1, 0], 9, '#38bdf8', 0.45);
    strokes(view, 9, 100, DEEP, 46, [0, WIND * PER_METRE * t], [0, 1], 15, COLORS.wind, 0.6, 90);
    const fan = spread(-NO_GO, NO_GO, 8).map((c): Vec3 => [80 * Math.sin((c * Math.PI) / 180), 0.5, -80 * Math.cos((c * Math.PI) / 180)]);
    view.face([[0, 0.5, 0], ...fan], COLORS.bad, { opacity: 0.4, bias: -250, stroke: 'none' });
    view.label([0, 0, -58], 'k-muted', 'tidak bisa', { fill: '#fca5a5' });
    if (speed > 0) {
      const wake = 14 + 14 * speed;
      for (const s of [-1, 1]) view.line([[-ahead[0] * 26, 0.5, -ahead[2] * 26], [-ahead[0] * (26 + wake) + s * ahead[2] * wake * 0.25, 0.5, -ahead[2] * (26 + wake) - s * ahead[0] * wake * 0.25]], '#e0f2fe', 1.5, { opacity: 0.7, bias: -200 });
    }
    boat(view, [0, 0, 0], { size: LENGTH, course: v.course, boom: speed > 0 ? boom : 2, flap: speed > 0 ? undefined : t * 14 });
    windArrows();
    view.paint(kit.layer);
    const status = speed <= 0 ? 'Layar hanya mengepak: perahu tidak bisa maju'
      : v.course < 40 ? 'Terlalu dekat ke arah angin: perahu hanya merayap'
        : v.course < 70 ? 'Maju miring melawan angin'
          : v.course <= 110 ? 'Angin dari samping: inilah arah yang cepat'
            : v.course < 160 ? 'Angin dari samping belakang: tetap laju' : 'Didorong dari belakang: justru tidak paling cepat';
    const map = frame(kit, [0, 180], [0, 3], [[0, '0'], [90, '90'], [180, '180']], [[1, '1'], [2, '2'], [3, '3']], 'arah dari angin (°)', 'laju perahu (m/s)');
    map.plot(spread(0, 180, 36), speedOn, COLORS.good);
    map.dot(v.course, speed);
    kit.text(12, 18, `Arah ${v.course}° dari angin`, 'k-strong');
    kit.text(388, 18, speed > 0 ? `laju ${formatNumber(speed, 1)} m/s` : 'tidak maju', 'k-strong', 'end', speed > 0 ? COLORS.good : COLORS.bad);
    kit.text(12, 34, v.course === 0 ? 'tepat ke arah datangnya angin' : v.course === 180 ? 'searah dengan angin' : v.course === 90 ? 'angin tepat dari samping' : v.course < 90 ? 'haluan menyongsong angin' : 'haluan menjauhi angin', 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', speed <= 0 ? COLORS.bad : v.course < 40 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Layar disetel otomatis. Waktu nyata. Merah: arah yang mustahil.', 'k-muted', 'middle');
    return {
      formulaHtml: speed > 0 ? `laju = <b>${formatNumber(speed, 1)} m/s</b> = ${formatNumber(speed * 3.6, 1)} km/jam` : 'laju = <b>0 m/s</b>',
      items: [
        { label: 'Laju angin', value: '5', unit: 'm/s' },
        { label: 'Arah mustahil', value: `kurang dari ${NO_GO}`, unit: '° dari angin' },
      ],
      note: 'Perahu contoh sepanjang 6,5 m dengan layar 15 m². Perahu lain punya angka lain. Laut dianggap tanpa ombak dan arus.',
      done: false,
    };
  };

  const zigzag = (t: number): Readout => {
    const { boom, speed } = bestTrim(WIND, v.angle);
    const total = beatTime(DISTANCE, v.angle, speed, v.turns, LOSS);
    const climb = speed * Math.cos((v.angle * Math.PI) / 180);
    const now = played === null ? 0 : Math.min(total, t * FAST);
    // corners of the path: half a leg, whole legs, half a leg
    const rise = DISTANCE / v.turns;
    const slope = Math.tan((v.angle * Math.PI) / 180);
    const wide = (rise / 2) * slope;
    const scale = Math.min(140 / DISTANCE, v.turns === 1 ? 170 / wide : 88 / wide);
    const left = v.turns === 1 ? -wide / 2 : 0;
    const at = (x: number, up: number): Vec3 => [(x + left) * scale, 0.5, (DISTANCE / 2 - up) * scale];
    const corners: [number, number][] = [[0, 0]];
    for (let k = 0; k < v.turns; k += 1) corners.push([(k % 2 ? -1 : 1) * wide, rise * (k + 0.5)]);
    corners.push([0, DISTANCE]);
    // walk along the path; every corner costs LOSS seconds
    let rest = now;
    let leg = 0;
    let spot = corners[0];
    let turning = false;
    for (; leg <= v.turns; leg += 1) {
      const [a, b] = [corners[leg], corners[leg + 1]];
      const need = (b[1] - a[1]) / climb;
      if (rest <= need || leg === v.turns) {
        const u = Math.min(1, rest / need);
        spot = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        break;
      }
      rest -= need;
      if (rest < LOSS) {
        spot = b;
        turning = true;
        break;
      }
      rest -= LOSS;
    }
    const tack: 1 | -1 = leg % 2 ? -1 : 1;
    sea(view, 104, DEEP, DEEP);
    strokes(view, 16, 104, DEEP, 0, [0, 0], [1, 0], 8, '#38bdf8', 0.35);
    strokes(view, 9, 100, DEEP, 30, [0, 46 * t], [0, 1], 15, COLORS.wind, 0.6, 90);
    view.line(corners.map(([x, up]) => at(x, up)), '#94a3b8', 1.2, { dash: '3 3', bias: -200 });
    if (now > 0) view.line([...corners.slice(0, leg + 1).map(([x, up]) => at(x, up)), at(...spot)], COLORS.felt, 2, { bias: -190 });
    const mark = at(0, DISTANCE);
    view.cylinder([mark[0], 0, mark[2]], 4, 9, '#f97316', { bias: 5 });
    view.label(mark, 'k-text', 'pelampung', { dx: 10, dy: 4, anchor: 'start', fill: COLORS.warn });
    boat(view, at(...spot), { size: 24, course: turning ? 0 : v.angle, tack, boom: turning ? 2 : boom, flap: turning ? t * 14 : undefined });
    windArrows();
    view.paint(kit.layer);
    const seconds = (s: number) => `${formatNumber(s, 0)} detik`;
    const arrived = played !== null && now >= total;
    const status = arrived ? `Sampai di pelampung dalam ${seconds(total)}` : turning ? 'Berbelok: haluan melewati arah angin'
      : now > 0 ? `Tinggal ${formatNumber(DISTANCE - spot[1], 0)} m lagi ke hulu angin` : 'Pelampung tepat di arah angin: harus zigzag';
    const map = frame(kit, [30, 70], [0, 420], [[30, '30'], [50, '50'], [70, '70']], [[200, '200'], [400, '400']], 'arah dari angin (°)', 'waktu (detik)');
    map.plot(spread(30, 70, 20), (c) => beatTime(DISTANCE, c, speedOn(c), v.turns, LOSS), COLORS.good);
    map.dot(v.angle, total);
    kit.text(12, 18, `Zigzag ${v.angle}°, ${v.turns} kali belok`, 'k-strong');
    kit.text(388, 18, seconds(total), 'k-strong', 'end', COLORS.felt);
    kit.text(12, 34, `laju ${formatNumber(speed, 1)} m/s, lintasan ${formatNumber(DISTANCE / Math.cos((v.angle * Math.PI) / 180), 0)} m`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', arrived ? COLORS.good : turning ? COLORS.warn : COLORS.felt);
    kit.text(200, 288, 'Dipercepat 40 kali. Perahu dan pelampung digambar terlalu besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `waktu = ${formatNumber(DISTANCE / Math.cos((v.angle * Math.PI) / 180), 0)} m ÷ ${formatNumber(speed, 2)} m/s + ${v.turns} × ${LOSS} s ≈ <b>${seconds(total)}</b>`,
      items: [
        { label: 'Jarak lurus ke pelampung', value: '300', unit: 'm' },
        { label: 'Mendekat ke hulu angin', value: formatNumber(climb, 2), unit: 'm/s' },
      ],
      note: 'Tiap belokan dianggap menghabiskan 6 detik. Ini nilai contoh.',
      done: arrived,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const t = played ?? 0;
    return v.topic === 'course' ? choose(t) : zigzag(t);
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
