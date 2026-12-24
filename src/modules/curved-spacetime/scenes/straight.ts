// Dasar level: a closed room on Earth against one in a rocket, and two travellers who go straight north on a globe.
import { EARTH_G, fallTime, GLOBE, heightAt, place, QUARTER, DROP, travellersGap } from '../../../core/physics/curved-spacetime';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { axes, COLORS, globe, inFront, lift, meridian, niceMax, onGlobe, parallel, stage } from './view';

interface Values {
  topic: 'room' | 'globe';
  push: number; // m/s^2
  gap: number; // degrees of longitude
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const WINDOW = 1.2; // s of real time in the rooms
const END = { room: 6, globe: 7 };
const FLOOR = -44;
const METRE = 30;
const BEND = 1.5; // drawn drop of the light beam per m/s^2; the real one is far too small to see

function room(view: View3d, x: number, g: number, share: number, clock: number, rocket: boolean): void {
  const [w, h, d] = [84, 78, 46];
  const [l, r, b, t, k] = [x - w / 2, x + w / 2, FLOOR, FLOOR + h, -d / 2];
  view.face([[l, b, k], [r, b, k], [r, t, k], [l, t, k]], '#334155', { bias: -300 });
  view.face([[l, b, k], [l, b, -k], [l, t, -k], [l, t, k]], '#293548', { bias: -290, opacity: 0.8 });
  view.face([[r, b, k], [r, b, -k], [r, t, -k], [r, t, k]], '#293548', { bias: -290, opacity: 0.8 });
  view.box([x, b - 3, 0], [w, 6, d], COLORS.wall, { bias: -280 });
  view.box([x, t + 2, 0], [w, 4, d], COLORS.wall, { bias: -280 });
  if (rocket) {
    const tip: Vec3 = [x, t + 34, 0];
    const top: Vec3[] = [[l, t + 4, -k], [r, t + 4, -k], [r, t + 4, k], [l, t + 4, k]];
    top.forEach((p, i) => view.face([p, top[(i + 1) % 4], tip], i % 2 ? '#7f1d1d' : '#b91c1c', { bias: i === 2 ? -320 : -200 }));
    for (const side of [-24, 24]) {
      view.box([x + side, b - 11, 0], [16, 10, 16], '#64748b', { bias: -285 });
      const flame = g * (1.2 + 0.2 * Math.sin(clock * 21 + side));
      if (g > 0) view.face([[x + side - 6, b - 16, 0], [x + side + 6, b - 16, 0], [x + side, b - 16 - flame, 0]], '#fb923c', { bias: -270 });
    }
  } else view.box([x, b - 14, 0], [w + 14, 16, d + 14], COLORS.earth, { bias: -400 });

  // a person, the ball and the beam
  view.line([[x + 22, b, 0], [x + 22, b + 30, 0]], '#94a3b8', 6, { bias: 10 });
  view.ball([x + 22, b + 38, 0], 7, '#fcd34d', { bias: 12 });
  view.line([[x + 22, b + 26, 0], [x + 4, b + DROP * METRE + 1, 0]], '#94a3b8', 3, { bias: 9 });
  view.ball([x, b + 5 + heightAt(g, share * WINDOW) * METRE * 0.92, 0], 5, rocket ? COLORS.first : COLORS.second, { bias: 40 });
  const beam = (s: number): Vec3 => [l + 1 + s * (w - 2), t - 10 - BEND * g * s * s, k + 6];
  view.line(Array.from({ length: 17 }, (_, i) => beam(i / 16)), COLORS.light, 2, { bias: 4, opacity: 0.55 });
  if (share < 1) view.ball(beam((share * 3) % 1), 3.2, '#ffffff', { bias: 6 });
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 136, scale: 1, yaw: 0.25, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Ruang tertutup di roket dan di Bumi, atau dua orang yang berjalan lurus di bola dunia', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.05, 0.6] });
  let v: Values = { topic: 'room', push: EARTH_G, gap: 40 };
  let played: number | null = null;

  const drawRoom = (share: number): Omit<Readout, 'done'> => {
    const time = share * WINDOW;
    const equal = Math.abs(v.push - EARTH_G) < 0.05;
    kit.clear();
    room(view, -58, v.push, share, played ?? 0, true);
    room(view, 58, EARTH_G, share, played ?? 0, false);
    view.paint(kit.layer);
    kit.text(Math.max(62, view.at([-58, 0, 0]).x), 254, 'roket di antariksa', 'k-text', 'middle');
    kit.text(view.at([58, 0, 0]).x, 254, 'diam di Bumi', 'k-text', 'middle');

    const { X, Y } = axes(kit, GRAPH, WINDOW, DROP, 'waktu (s)', 'tinggi bola (m)');
    const curve = (g: number, part: number) => `M ${Array.from({ length: 41 }, (_, i) => (i / 40) * part * WINDOW).map((t) => `${X(t).toFixed(1)} ${Y(heightAt(g, t)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve(EARTH_G, share), COLORS.second, 4);
    kit.path(curve(v.push, share), COLORS.first, 1.8);
    kit.circle(X(time), Y(heightAt(v.push, time)), 3.5, COLORS.first);
    kit.text(326, 240, 'jingga: roket', 'k-muted', 'middle', COLORS.first);
    kit.text(326, 253, 'biru: Bumi', 'k-muted', 'middle', COLORS.second);

    kit.text(12, 18, 'Roket atau Bumi?', 'k-strong');
    kit.text(388, 18, `roket ${formatNumber(v.push, 1)} m/s²`, 'k-strong', 'end', COLORS.first);
    kit.text(12, 34, `Bumi ${formatNumber(EARTH_G, 1)} m/s², waktu ${formatFixed(time, 2)} s`, 'k-text');
    const status = equal ? 'Dari dalam ruang, keduanya tidak bisa dibedakan'
      : v.push === 0 ? 'Mesin mati: bola melayang dan cahaya lurus'
      : v.push < EARTH_G ? 'Percepatan roket lebih kecil: bola jatuh lebih lambat' : 'Percepatan roket lebih besar: bola jatuh lebih cepat';
    kit.text(200, 272, status, 'k-strong', 'middle', equal ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kuning: cahaya senter, lengkungnya sangat dilebihkan.', 'k-muted', 'middle');
    const landing = fallTime(v.push);
    return {
      formulaHtml: v.push > 0 ? `t = √(2h/a) = √(2 × ${DROP} / ${formatNumber(v.push, 1)}) = <b>${formatNumber(landing, 2)} s</b>` : 'a = 0, jadi bola <b>tidak pernah</b> sampai ke lantai',
      items: [
        { label: 'Bola sampai lantai, di roket', value: Number.isFinite(landing) ? formatNumber(landing, 2) : 'tidak jatuh', unit: Number.isFinite(landing) ? 's' : undefined },
        { label: 'Bola sampai lantai, di Bumi', value: formatNumber(fallTime(EARTH_G), 2), unit: 's' },
        { label: 'Tinggi awal bola', value: String(DROP), unit: 'm' },
      ],
      note: 'Gerak diperlambat 5 kali. Lengkung cahaya yang asli di ruang selebar 3 m jauh lebih kecil daripada sebuah atom, jadi di gambar sengaja dibesar-besarkan. Titik putih hanya menunjukkan arah cahaya.',
    };
  };

  const drawGlobe = (share: number): Omit<Readout, 'done'> => {
    const km = share * QUARTER;
    const latitude = share * 90;
    const [west, east] = [-v.gap / 2, v.gap / 2];
    const apart = travellersGap(v.gap, km);
    const start = travellersGap(v.gap, 0);
    kit.clear();
    globe(view, camera);
    onGlobe(view, camera, parallel(0, west, east, 16), '#ffffff', 1.6);
    onGlobe(view, camera, meridian(west, 0, latitude), COLORS.first, 3);
    onGlobe(view, camera, meridian(east, 0, latitude), COLORS.second, 3);
    for (const [l, color] of [[west, COLORS.first], [east, COLORS.second]] as const) {
      const p = lift(place(latitude, l));
      if (inFront(camera, p)) view.ball(p, 5, color, { bias: 500 });
    }
    if (inFront(camera, [0, 1, 0])) view.label(lift([0, 1, 0]), 'k-text', 'kutub utara', { dy: -10 });
    view.paint(kit.layer);

    const yMax = niceMax(start / 1000);
    const { X, Y } = axes(kit, GRAPH, 10, yMax, 'sudah berjalan (ribu km)', 'jarak keduanya (ribu km)');
    kit.line(X(0), Y(start / 1000), X(10), Y(start / 1000), '#94a3b8', 1.2, '4 3');
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => (i / 40) * km).map((s) => `${X(s / 1000).toFixed(1)} ${Y(travellersGap(v.gap, s) / 1000).toFixed(1)}`).join(' L ')}`, COLORS.path, 2.2);
    kit.circle(X(km / 1000), Y(apart / 1000), 4, COLORS.path);
    kit.text(326, 240, 'hijau: di bola', 'k-muted', 'middle', COLORS.path);
    kit.text(326, 253, 'putus-putus: di tanah datar', 'k-muted', 'middle');

    kit.text(12, 18, 'Dua orang berjalan lurus', 'k-strong');
    kit.text(388, 18, `jarak ${formatNumber(apart, 0)} km`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `masing-masing sudah ${formatNumber(km, 0)} km ke utara`, 'k-text');
    const status = share >= 1 ? 'Bertemu di kutub, padahal tidak ada yang berbelok'
      : share < 0.03 ? 'Berangkat sejajar, sama-sama tepat ke utara' : 'Tidak ada yang berbelok, tetapi jaraknya mengecil';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Seret gambar untuk memutar bola dunia.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak awal = ${formatNumber(v.gap, 0)}/360 × keliling Bumi = <b>${formatNumber(start, 0)} km</b>`,
      items: [
        { label: 'Jarak awal keduanya', value: formatNumber(start, 0), unit: 'km' },
        { label: 'Jarak sekarang', value: formatNumber(apart, 0), unit: 'km' },
        { label: 'Garis lintang sekarang', value: formatNumber(latitude, 0), unit: '°' },
      ],
      note: `Bumi dianggap bola sempurna berjari-jari ${formatNumber(GLOBE, 0)} km. Laut dan gunung diabaikan. Jarak dihitung lewat jalan terpendek di permukaan.`,
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const share = (played ?? end) / end;
    camera.cy = v.topic === 'room' ? 136 : 156;
    return { ...(v.topic === 'room' ? drawRoom(share) : drawGlobe(share)), done: played !== null && played >= end };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const end = END[v.topic];
      if (played === null || played >= end) played = 0;
      played = Math.min(end, played + dt);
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
