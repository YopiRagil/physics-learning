// Menengah level: the forces on sail and keel with the speed where push and water drag balance, and how far the boat heels.
import { bestTrim, BOAT, FILL, heel, leeway, sailForces, startUp, steadySpeed, waterDrag } from '../../../core/physics/sailing';
import { formatNumber } from '../../../core/format';
import { niceMax } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { axesOf, boat, COLORS, frame, place, sea, spread, stage, strokes } from './view';

interface Values {
  topic: 'forces' | 'heel';
  course: number;
  wind: number;
  boom: number;
  reef: 'full' | 'reefed';
}

const LENGTH = 74;
const PER_METRE = LENGTH / 6.5;
const FILM = 10; // s on screen
const FAST = 3; // the start-up film runs this much faster
const STEP = 0.1; // s
const GUST = 5; // s in which the wind grows in the heel film
const LIMIT = 25; // deg, example of "too much"
const n0 = (x: number) => formatNumber(x, 0).replace('-', '−');
const n2 = (x: number) => (x < -0.005 ? `(−${formatNumber(-x, 2)})` : formatNumber(x, 2));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.15, pitch: 0.85 };
  const { kit, view: above, svg } = stage(host, 'Perahu layar dengan panah gaya angkat, hambat, dorong, dan samping, lunas yang menahan ke samping, serta kemiringan perahu', camera);
  const low: Camera = { ...camera };
  const behind = createView3d(low, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill));
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.6, 1.25] });
  let v: Values = { topic: 'forces', course: 60, wind: 5, boom: 22, reef: 'full' };
  let played: number | null = null;
  let area = BOAT.sail;
  let final = 0;
  let best = { boom: 22, speed: 0 };
  let speeds: number[] = [0];
  let curve: number[] = []; // heel at each whole m/s of wind, for the graph

  const tilt = (wind: number) => (wind <= 0 ? 0 : heel(sailForces(wind, v.course, v.boom, steadySpeed(wind, v.course, v.boom, area), area).side));

  const forces = (): Readout => {
    const t = played ?? 0;
    const speed = played === null ? final : t >= FILM ? final : speeds[Math.min(speeds.length - 1, Math.round((t * FAST) / STEP))];
    const f = sailForces(v.wind, v.course, v.boom, speed, area);
    const water = waterDrag(speed);
    const axes = axesOf(v.course);
    const travel = speeds.slice(0, Math.min(speeds.length, Math.round((t * FAST) / STEP))).reduce((sum, s) => sum + s * STEP, 0) * PER_METRE;
    const flapping = f.attack <= FILL;
    sea(above, 104, 84, 84, 0.8);
    strokes(above, 18, 104, 84, 0, [-axes.ahead[0] * travel, -axes.ahead[2] * travel], [1, 0], 9, '#38bdf8', 0.4);
    boat(above, [0, 0, 0], { size: LENGTH, course: v.course, boom: flapping ? Math.max(2, f.apparent.angle) : v.boom, flap: flapping ? t * 14 : undefined, keel: true, reef: v.reef === 'full' ? 1 : 0.75 });
    // wind felt on board, straight at the mast
    const mast = 0.12 * LENGTH;
    const a = (f.apparent.angle * Math.PI) / 180;
    const from = place([0, 0, 0], axes, mast + 88 * Math.cos(a), -88 * Math.sin(a), 30);
    const to = place([0, 0, 0], axes, mast + 58 * Math.cos(a), -58 * Math.sin(a), 30);
    above.arrow(from, to, COLORS.wind, 4, { bias: 300 });
    above.label(from, 'k-text', `angin terasa ${formatNumber(f.apparent.speed, 1)} m/s`, { dy: -6, fill: COLORS.wind });
    // arrows share one scale, set by the largest force of the final state
    const scale = 62 / Math.max(120, Math.abs(f.lift), Math.abs(f.side), Math.abs(f.thrust), f.drag);
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const start = (lift: number): Vec3 => place([0, 0, 0], axes, mast - 0.2 * LENGTH * Math.cos((v.boom * Math.PI) / 180), 0.2 * LENGTH * Math.sin((v.boom * Math.PI) / 180), lift);
    const push = (origin: Vec3, along: number, across: number, color: string) => {
      const end = place(origin, axes, along * scale, across * scale);
      if (Math.hypot(along, across) * scale < 10) above.line([origin, end], color, 3.5, { bias: 320 });
      else above.arrow(origin, end, color, 4, { bias: 320 });
    };
    const centre = start(34);
    push(centre, f.lift * s, f.lift * c, COLORS.lift);
    push(centre, -f.drag * c, f.drag * s, COLORS.drag);
    push(centre, f.thrust, 0, COLORS.push);
    push(centre, 0, f.side, COLORS.side);
    push(place([0, 0, 0], axes, 0, 0, -8), 0, speed > 0.05 ? -f.side : 0, COLORS.keel);
    push(place([0, 0, 0], axes, -0.46 * LENGTH, 0, 2), -water, 0, COLORS.water);
    above.paint(kit.layer);

    const top = niceMax(Math.max(100, 1.1 * sailForces(v.wind, v.course, v.boom, 0, area).thrust, 1.4 * waterDrag(final), sailForces(v.wind, v.course, v.boom, final, area).thrust * 1.2));
    const map = frame(kit, [0, 4], [0, top], [[2, '2'], [4, '4']], [[top / 2, n0(top / 2)], [top, n0(top)]], 'laju perahu (m/s)', 'gaya (N)');
    map.plot(spread(0, 4, 40), (x) => sailForces(v.wind, v.course, v.boom, x, area).thrust, COLORS.push);
    map.plot(spread(0, 4, 40), waterDrag, COLORS.water);
    map.dot(speed, f.thrust);
    kit.text(330, 240, 'hijau: dorongan angin', 'k-muted', 'middle', COLORS.push);
    kit.text(330, 253, 'merah: hambatan air', 'k-muted', 'middle', COLORS.water);

    const apart = Math.abs(f.thrust - water);
    const running = played !== null && t < FILM && apart > 0.05 * Math.max(20, water);
    const [status, tone] = final <= 0
      ? best.speed <= 0 ? ['Terlalu dekat ke arah angin: tidak ada dorongan', COLORS.bad] : ['Layar terlalu keluar: hanya mengepak, tarik ke dalam', COLORS.bad]
      : running ? ['Dorongan lebih besar daripada hambatan: makin laju', COLORS.push]
        : final >= 0.97 * best.speed ? ['Dorongan = hambatan, dan layar sudah disetel baik', COLORS.good]
          : v.boom > best.boom ? ['Layar terlalu keluar: tarik ke dalam supaya lebih laju', COLORS.warn]
            : ['Layar terlalu ke dalam: ulur supaya lebih laju', COLORS.warn];
    kit.text(12, 18, `Laju ${formatNumber(speed, 2)} m/s`, 'k-strong');
    kit.text(388, 18, `dorong ${n0(f.thrust)} N`, 'k-strong', 'end', f.thrust > 0 ? COLORS.push : COLORS.bad);
    kit.text(12, 34, `arah ${v.course}° dari angin ${v.wind} m/s, layar ${v.boom}°`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Biru: angkat. Jingga: hambat. Kuning: samping. Ungu: lunas. 3 kali lebih cepat.', 'k-muted', 'middle');
    return {
      formulaHtml: `dorong = L sin β − D cos β = ${n0(f.lift)} × ${formatNumber(s, 2)} − ${n0(f.drag)} × ${n2(c)} = <b>${n0(f.thrust)} N</b>`,
      items: [
        { label: 'Gaya samping, ditahan lunas', value: n0(f.side), unit: 'N' },
        { label: 'Arah angin terasa dari haluan (β)', value: n0(f.apparent.angle), unit: '°' },
        { label: 'Sudut angin terhadap layar', value: n0(f.attack), unit: '°' },
        { label: 'Hanyut ke samping', value: speed > 0.3 ? formatNumber(Math.abs(leeway(f.side, speed)), 1) : 'besar, karena masih pelan', unit: speed > 0.3 ? '°' : '' },
        { label: 'Laju terbaik pada arah ini', value: formatNumber(best.speed, 2), unit: 'm/s' },
      ],
      note: 'Perahu contoh 6,5 m, 1.000 kg, layar 15 m². Koefisien layar dan hambatan air adalah contoh, bukan data satu perahu. Pengaruh kemiringan pada laju tidak dihitung.',
      done: played !== null && t >= FILM,
    };
  };

  const lean = (): Readout => {
    const t = played ?? 0;
    const wind = played === null ? v.wind : v.wind * Math.min(1, t / GUST);
    const angle = tilt(wind);
    const speed = steadySpeed(wind, v.course, v.boom, area);
    const f = sailForces(wind, v.course, v.boom, speed, area);
    const at: Vec3 = [0, -28, 0];
    Object.assign(low, camera, { pitch: camera.pitch - 0.55 });
    // seen from behind: the wind now comes from the left
    behind.face([[-104, -28, 60], [104, -28, 60], [104, -28, -60], [-104, -28, -60]], '#0e4a6e', { opacity: 0.5, bias: -300 });
    boat(behind, at, { size: 86, course: 0, boom: v.boom, heel: angle, keel: true, reef: v.reef === 'full' ? 1 : 0.75 });
    const r = (angle * Math.PI) / 180;
    const up = (c: number): Vec3 => [at[0] + c * Math.sin(r), at[1] + c * Math.cos(r), 0];
    const size = Math.min(70, f.side / 20);
    const tip = (from: Vec3, dx: number, color: string) => (Math.abs(dx) < 10 ? behind.line([from, [from[0] + dx, from[1], 0]], color, 4, { bias: 320 }) : behind.arrow(from, [from[0] + dx, from[1], 0], color, 4.5, { bias: 320 }));
    tip(up(46), size, COLORS.side);
    tip(up(-20), -size, COLORS.keel);
    behind.line([[at[0], at[1], 0], [at[0], at[1] + 108, 0]], COLORS.dim, 1, { dash: '3 3', bias: 300 });
    for (const y of [70, 45, 20]) behind.arrow([-104, at[1] + y + 20, 0], [-104 + 8 + 2.4 * wind, at[1] + y + 20, 0], COLORS.wind, 3, { bias: 200 });
    behind.paint(kit.layer);

    const map = frame(kit, [0, 12], [0, 50], [[6, '6'], [12, '12']], [[LIMIT, `${LIMIT}`], [50, '50']], 'laju angin (m/s)', 'miring (°)');
    kit.line(276, map.Y(LIMIT), 384, map.Y(LIMIT), COLORS.bad, 1.2, '4 3');
    map.plot(curve.map((_, i) => i / 2), (x) => curve[Math.round(x * 2)], COLORS.good);
    map.dot(wind, angle);
    kit.text(330, 240, 'merah: batas contoh', 'k-muted', 'middle', COLORS.bad);
    const [status, tone] = angle > LIMIT ? ['Terlalu miring: gulung sebagian layar atau ubah arah', COLORS.bad]
      : angle > 12 ? ['Miring, tetapi lunas berat menahannya', COLORS.warn]
        : angle >= 3 ? ['Miring sedikit: seimbang', COLORS.good] : ['Hampir tegak: gaya sampingnya kecil', COLORS.good];
    kit.text(12, 18, `Miring ${formatNumber(angle, 1)}°`, 'k-strong');
    kit.text(388, 18, `gaya samping ${n0(Math.abs(f.side))} N`, 'k-strong', 'end', COLORS.side);
    kit.text(12, 34, `angin ${formatNumber(wind, 1)} m/s, arah ${v.course}°, layar ${formatNumber(area, 0)} m²`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Dilihat dari belakang. Kuning: angin pada layar. Ungu: air pada lunas.', 'k-muted', 'middle');
    return {
      formulaHtml: `tan(miring) = F h / (m g GM) = ${n0(Math.abs(f.side))} × 3,5 / 10.791 → <b>${formatNumber(angle, 1)}°</b>`,
      items: [
        { label: 'Laju perahu', value: formatNumber(speed, 2), unit: 'm/s' },
        { label: 'Torsi yang memiringkan', value: n0(Math.abs(f.side) * BOAT.arm * Math.cos(r)), unit: 'N·m' },
        { label: 'Torsi yang menegakkan', value: n0(BOAT.mass * 9.81 * BOAT.metacentre * Math.sin(r)), unit: 'N·m' },
      ],
      note: 'Contoh: m = 1.000 kg, GM = 1,1 m, jarak gaya layar ke gaya lunas h = 3,5 m. Batas 25° hanya contoh. Gelombang, hentakan angin, dan berat awak tidak dihitung.',
      done: played !== null && t >= GUST + 2,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'forces' ? forces() : lean();
  };
  let finished = false;

  return {
    update(values) {
      v = values;
      played = null;
      finished = false;
      area = v.reef === 'full' ? BOAT.sail : BOAT.sail * 0.6;
      final = steadySpeed(v.wind, v.course, v.boom, area);
      best = bestTrim(v.wind, v.course, area);
      speeds = v.topic === 'forces' ? startUp(v.wind, v.course, v.boom, area, FILM * FAST, STEP) : [0];
      curve = v.topic === 'heel' ? spread(0, 12, 24).map(tilt) : [];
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
