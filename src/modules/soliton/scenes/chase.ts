// Dasar level: a solitary hump of water followed on horseback next to a low hump that spreads, and a race between two humps.
import { fullWidth, kappa, longWaveSpeed, solitary, spreading, spreadTime, waveSpeed } from '../../../core/physics/soliton';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type View3d } from '../../../core/view3d';
import { COLORS, graph, lane, LANE, legend, scaleBar, stage, texts } from './view';

interface Values {
  topic: 'chase' | 'race';
  depth: number; // m
  height: number; // cm
  front: number; // cm
}

const END = 10; // s on screen
const LOW = 0.1; // the ordinary hump is this much lower
const TALL = 60; // px per metre of wave height
const GAP = 10; // m, head start in the race
const RACE = 60; // s of water time in the race

const metres = (x: number) => (x >= 1000 ? `${formatNumber(x / 1000, 1)} km` : `${formatNumber(x, x < 1 ? 1 : 0)} m`);
const duration = (t: number) => (t >= 100 ? `${formatNumber(t / 60, 1)} menit` : `${formatNumber(t, 0)} detik`);

function rider(view: View3d, x: number, z: number, time: number): void {
  const swing = Math.sin(time * 9);
  view.box([x, 15, z], [20, 8, 7], '#92400e', { bias: 20 });
  view.box([x + 12, 22, z], [5, 11, 5], '#92400e', { bias: 21, turn: -0.5 });
  view.box([x + 17, 26, z], [8, 4, 4], '#92400e', { bias: 22 });
  for (const [dx, s] of [[-7, 1], [-4, -1], [5, -1], [8, 1]]) view.line([[x + dx, 12, z], [x + dx + 4 * s * swing, 1, z]], '#b45309', 2.4, { bias: 19 });
  view.box([x - 1, 25, z], [6, 12, 6], '#2563eb', { bias: 23 });
  view.ball([x - 1, 34, z], 3.4, '#fcd34d', { bias: 24 });
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.22, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Gundukan air di saluran: satu tetap bentuknya dan satu melebar, atau dua gundukan yang berlomba', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.2, 0.9] });
  let v: Values = { topic: 'chase', depth: 1, height: 30, front: 10 };
  let played: number | null = null;
  let fade: [number, number][] = [];

  const bank = (time: number) => {
    view.box([0, -14, -58], [LANE, 24, 26], '#3f6212', { bias: -500 });
    for (let k = 0; k < 6; k += 1) { const u = (((k / 6 - time * 0.11) % 1) + 1) % 1; view.box([(u - 0.5) * (LANE - 6), 5, -66], [3, 14, 3], '#cbd5e1', { bias: -60 }); }
  };

  const chase = (time: number): Readout => {
    const [h, a] = [v.depth, v.height / 100];
    const k = kappa(h, a);
    const total = 1.5 * spreadTime(h, k); // s of water time
    const t = (total * time) / END;
    const c = waveSpeed(h, a);
    const reach = 11 / k; // m, half of the drawn canal
    const place = 6 / k;
    const low = spreading(h, k, t, true);
    bank(time);
    rider(view, (place / reach) * (LANE / 2), -56, time);
    lane(view, (u) => TALL * solitary(a, k, u * reach - place), [-42, -8], COLORS.water, -200);
    lane(view, (u) => TALL * a * low(u * reach - place + (c - longWaveSpeed(h)) * t), [4, 38], COLORS.weak, 100);
    view.label([-LANE / 2 + 40, 24, -8], 'k-muted', `tinggi ${v.height} cm`, { fill: '#bae6fd' });
    view.label([-LANE / 2 + 40, -26, 38], 'k-muted', `tinggi ${formatNumber(v.height * LOW, 1)} cm`, { dy: 14, fill: '#ddd6fe' });
    scaleBar(view, 2 * reach, -34, 38, metres);
    view.paint(kit.layer);

    const { X, Y, curve } = graph(kit, [0, total], [0, 1], [[0, '0'], [total, formatNumber(total, 0)]], [[0, '0'], [0.5, '50'], [1, '100']], 'waktu (detik)', 'tinggi (% semula)');
    if (!fade.length) fade = Array.from({ length: 16 }, (_, i) => {
      const s = (total * i) / 15;
      const f = spreading(h, k, s, true);
      let top = 0;
      for (let x = -4; x <= 4; x += 0.2) top = Math.max(top, f(x / k));
      return [s, top] as [number, number];
    });
    kit.path(curve([[0, 1], [total, 1]]), COLORS.water, 2.4);
    kit.path(curve(fade), COLORS.weak, 2.4);
    const at = Math.min(14, Math.floor((time / END) * 15));
    const left = fade[at][1] + (fade[at + 1][1] - fade[at][1]) * ((time / END) * 15 - at);
    kit.circle(X(t), Y(1), 4, '#ffffff', '#0f172a');
    kit.circle(X(t), Y(left), 4, '#ffffff', '#0f172a');
    legend(kit, 0, 'biru: soliton', '#7dd3fc');
    legend(kit, 1, 'ungu: gundukan rendah', '#c4b5fd');

    const changed = left < 0.97;
    texts(kit, 'Mengejar gundukan air', `${formatNumber(c, 2)} m/s`, `sudah ${metres(c * t)}, dalam ${duration(t)}`, changed ? `Biru tetap utuh, ungu tinggal ${formatNumber(100 * left, 0)}% tingginya` : 'Keduanya baru berangkat dengan bentuk yang sama', 'Tinggi dilebihkan. Yang ungu digambar 10 kali lebih tinggi lagi.', changed ? COLORS.good : COLORS.idle);
    return {
      formulaHtml: `c = √(g h) (1 + a/2h) = <b>${formatNumber(c, 2)} m/s</b>`,
      items: [
        { label: 'Laju gundukan biru', value: formatNumber(c * 3.6, 1), unit: 'km/jam' },
        { label: 'Lebar di setengah tinggi', value: formatNumber(fullWidth(h, a), 1), unit: 'm' },
        { label: 'Tinggi gundukan ungu', value: formatNumber(100 * left, 0), unit: '% semula' },
      ],
      note: `Seluruh pengejaran berlangsung ${duration(total)}, ditayangkan dalam 10 detik. Kuda, tepi saluran, dan dasar air hanya gambaran. Gesekan diabaikan.`,
    };
  };

  const race = (time: number): Readout => {
    const [h, back, front] = [v.depth, v.height / 100, v.front / 100];
    const t = (RACE * time) / END;
    const [cb, cf] = [waveSpeed(h, back), waveSpeed(h, front)];
    const gain = cb - cf; // m/s
    const lead = gain * t - GAP; // rear wave ahead of the front one, m
    const reach = 26;
    const lanePair: [number, number, [number, number], string, number][] = [[back, lead / 2, [-42, -8], COLORS.tall, -200], [front, -lead / 2, [4, 38], COLORS.low, 100]];
    bank(time);
    for (const [a, centre, z, color, bias] of lanePair) {
      const k = kappa(h, a);
      lane(view, (u) => TALL * solitary(a, k, u * reach - centre), z, color, bias);
    }
    view.label([-LANE / 2 + 34, 26, -42], 'k-muted', `kuning ${v.height} cm`, { fill: COLORS.tall });
    view.label([-LANE / 2 + 34, -26, 38], 'k-muted', `hijau ${v.front} cm`, { dy: 14, fill: COLORS.low });
    scaleBar(view, 2 * reach, -34, 38, metres);
    view.paint(kit.layer);

    const low = gain < 0 ? -40 : -20;
    const { X, Y, curve } = graph(kit, [0, RACE], [low, 20], [[0, '0'], [30, '30'], [60, '60']], [[low, `−${-low}`], [0, '0'], [20, '20']], 'waktu (detik)', 'kuning di depan (m)');
    kit.line(X(0), Y(0), X(RACE), Y(0), '#64748b', 1, '3 3');
    kit.path(curve(Array.from({ length: 61 }, (_, i) => [i, gain * i - GAP] as [number, number])), COLORS.tall, 2.4);
    kit.circle(X(t), Y(lead), 4, '#ffffff', '#0f172a');
    legend(kit, 0, 'di bawah 0: tertinggal');

    const meet = gain > 1e-9 ? GAP / gain : Infinity;
    const status = Math.abs(gain) < 1e-9 ? 'Sama tinggi, sama cepat: jaraknya tetap 10 m' : gain < 0 ? 'Yang di belakang lebih rendah: makin tertinggal' : lead >= 0 ? 'Yang tinggi sudah menyusul' : meet <= RACE ? 'Yang tinggi mendekat, sebentar lagi menyusul' : 'Yang tinggi mendekat, tetapi butuh lebih dari 60 detik';
    texts(kit, 'Balapan dua gundukan', `${duration(t)}`, `kuning ${formatNumber(cb, 2)} m/s, hijau ${formatNumber(cf, 2)} m/s`, status, 'Dua saluran terpisah. Tinggi dilebihkan, kamera ikut berjalan.', gain > 1e-9 ? COLORS.good : COLORS.warn, COLORS.idle);
    return {
      formulaHtml: `waktu menyusul = 10 m ÷ selisih laju = ${gain > 1e-9 ? `10 ÷ ${formatNumber(gain, 3)} = <b>${duration(meet)}</b>` : '<b>tidak pernah</b>'}`,
      items: [
        { label: 'Laju kuning', value: formatNumber(cb, 2), unit: 'm/s' },
        { label: 'Laju hijau', value: formatNumber(cf, 2), unit: 'm/s' },
        { label: lead >= 0 ? 'Kuning di depan' : 'Kuning tertinggal', value: formatNumber(Math.abs(lead), 1), unit: 'm' },
      ],
      note: 'Yang kuning mulai 10 m di belakang. Enam puluh detik ditayangkan dalam 10 detik.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const time = played ?? (v.topic === 'chase' ? 6 : 2);
    return { ...(v.topic === 'chase' ? chase(time) : race(time)), done: played !== null && played >= END };
  };

  return {
    update(values) { v = values; played = null; fade = []; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
