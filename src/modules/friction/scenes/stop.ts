// Dasar level: a bicycle brakes. The way while thinking and the way while braking add up.
import { ride, type RoadKey, ROADS, stopping } from '../../../core/physics/friction';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { bike } from '../../../core/figures3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  road: RoadKey;
  speed: number; // km/h
  reaction: number; // s
}

const PLAY = 7;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 176, scale: 1, yaw: 0.2, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Sepeda yang mengerem di jalan dengan jarak berpikir dan jarak pengereman, serta grafik laju terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { road: 'dry', speed: 20, reaction: 1 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const road = ROADS[v.road];
    const speed = v.speed / 3.6;
    const way = stopping(speed, v.reaction, road.mu);
    const all = way.think + way.brake;
    const seconds = played === null ? 0 : (way.time * played) / PLAY;
    const now = ride(speed, v.reaction, road.mu, seconds);

    kit.clear();
    const start = -62;
    const k = 150 / all; // px per m
    view.face([[-108, 0, -34], [108, 0, -34], [108, 0, 34], [-108, 0, 34]], road.color, { bias: -300 });
    view.face([[start, 0.3, -30], [start + way.think * k, 0.3, -30], [start + way.think * k, 0.3, 30], [start, 0.3, 30]], COLORS.force, { bias: -240, opacity: 0.5 });
    view.face([[start + way.think * k, 0.3, -30], [start + all * k, 0.3, -30], [start + all * k, 0.3, 30], [start + way.think * k, 0.3, 30]], COLORS.bad, { bias: -240, opacity: 0.5 });
    if (v.road === 'sand') for (let i = 0; i < 40; i += 1) view.ball([-104 + ((i * 0.618) % 1) * 208, 0.5, -30 + ((i * 0.755) % 1) * 60], 1.2, '#e7c98f', { bias: -200 });
    if (v.road === 'wet') for (let i = 0; i < 6; i += 1) view.line([[-95 + i * 34, 0.5, -24 + ((i * 0.755) % 1) * 48], [-78 + i * 34, 0.5, -24 + ((i * 0.755) % 1) * 48]], '#93c5fd', 2.4, { bias: -200, opacity: 0.7 });
    const x = start + now.x * k;
    const braking = seconds > v.reaction && now.v > 0.01;
    bike(view, [x - 20, 0, 0], 8, now.x / 0.34, Math.min(now.x, way.think) / 0.9, 0, 50);
    if (braking) {
      view.arrow([x - 8, 7, 14], [x - 34, 7, 14], COLORS.rub, 5, { bias: 200 });
      for (let i = 0; i < 4; i += 1) view.ball([x - 36 - ((time * 40 + i * 6) % 24), 2 + ((time * 14 + i * 3) % 9), 0], 1.8, '#cbd5e1', { bias: 100, opacity: 0.6 });
    }
    view.box([start + all * k + 5, 12, 0], [3, 24, 40], '#dc2626', { bias: 10 });
    view.label([start + (way.think * k) / 2, 0, 34], 'k-text', 'berpikir', { dy: 16, fill: COLORS.force });
    view.label([start + (way.think + way.brake / 2) * k, 0, 34], 'k-text', 'mengerem', { dy: 32, fill: COLORS.bad });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, niceMax(all), niceMax(v.speed), 'jarak (m)', 'laju (km/jam)');
    kit.path(`M ${Array.from({ length: 81 }, (_, i) => i / 80).map((q) => ride(speed, v.reaction, road.mu, q * way.time)).map((p) => `${X(p.x).toFixed(1)} ${Y(p.v * 3.6).toFixed(1)}`).join(' L ')}`, COLORS.force, 2.2);
    kit.circle(X(now.x), Y(now.v * 3.6), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Berhenti setelah ${formatFixed(all, 1)} m`, 'k-strong', 'start', COLORS.force);
    kit.text(388, 18, road.name, 'k-strong', 'end');
    kit.text(12, 34, `${formatFixed(seconds, 1)} detik: laju ${formatFixed(now.v * 3.6, 0)} km/jam`, 'k-text');
    kit.text(200, 272, played === null ? 'Tekan Mulai untuk melihat sepeda mengerem' : seconds < v.reaction ? 'Masih berpikir: sepeda belum melambat' : braking ? 'Rem menahan roda dan gesekan jalan memperlambat sepeda' : 'Sepeda berhenti', 'k-strong', 'middle', braking ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Jingga: gaya gesek jalan pada ban, berlawanan arah gerak.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak rem = v² / (2 μ g) = ${formatFixed(speed, 2)}² / (2 × ${formatNumber(road.mu, 2)} × 9,81) = <b>${formatFixed(way.brake, 1)} m</b>`,
      items: [
        { label: 'Jarak saat berpikir', value: formatFixed(way.think, 1), unit: 'm' },
        { label: 'Jarak saat mengerem', value: formatFixed(way.brake, 1), unit: 'm' },
        { label: 'Jarak seluruhnya', value: formatFixed(all, 1), unit: 'm' },
        { label: 'Waktu sampai berhenti', value: formatFixed(way.time, 1), unit: 's' },
      ],
      note: 'Koefisien gesek adalah contoh, dan ban dianggap memakai seluruh gesekan itu tanpa sepeda terguling. Ukuran sepeda tidak sesuai skala jarak.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
