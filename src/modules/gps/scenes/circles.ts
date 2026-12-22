// Dasar level: a flat model map with three fixed satellites. Each signal travel time gives a distance, so the receiver lies on a
// circle around that satellite. One circle leaves every point on it, two circles leave two mirrored points (S1 and S2 have the same
// height), and three circles give one position, found with trilaterate() in core/physics/gps.ts. Animated: all satellites send at t = 0
// and the signals spread at c (slowed down); a ring that reaches the receiver stays as its circle. Before it is played the
// picture shows the finished circles.
import { trilaterate, type Point } from '../../../core/physics/gps';
import { svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';
import {
  COLORS,
  SATELLITES,
  clippedPanel,
  distanceTo,
  dot,
  fixed,
  line,
  mapProjection,
  mountSvg,
  rangeCircle,
  rich,
  satellite,
  toUnits,
  travelTime,
} from './view';

export interface CirclesValues {
  /** Receiver position, thousands of km. */
  x: number;
  y: number;
  satellites: string;
}

const PANEL = { x: 8, y: 24, width: 384, height: 242 };
/** Pixels per thousand km. */
const SCALE = 21.5;
/** Screen seconds per millisecond of signal travel. */
const SECONDS_PER_MS = 0.2;
const project = mapProjection(PANEL, SCALE, -3);

const pointText = (p: Point) => `(${fixed(p.x, 1)}; ${fixed(p.y, 1)})`;
const km = (metres: number) => fixed(metres / 1000, 0);
const ms = (metres: number) => fixed(travelTime(metres) * 1000, 2);

export function createScene(host: HTMLElement): Scene<CirclesValues> {
  const { root, svg } = mountSvg(host, 'Peta datar dengan satelit dan lingkaran jarak; penerima berada di titik potong lingkaran');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let values: CirclesValues;
  /** Seconds on screen since the signals left; null before the run: the picture shows the result. */
  let time: number | null = null;
  let end = 0; // s, when the last signal arrives

  function draw(): Readout {
      const count = Math.min(3, Math.max(1, Number(values.satellites) || 3));
      const receiver: Point = { x: values.x, y: values.y };
      const [s1, s2, s3] = SATELLITES;
      const used = SATELLITES.slice(0, count).map((s) => ({ ...s, metres: distanceTo(s, receiver) }));
      // the second meeting point of circles S1 and S2 is the mirror image across the line through both satellites
      const mirror: Point = { x: receiver.x, y: 2 * s1.y - receiver.y };
      layer.replaceChildren();

      const map = clippedPanel(layer, PANEL);
      const elapsedMs = time === null ? Infinity : time / SECONDS_PER_MS;
      end = Math.max(...used.map((s) => travelTime(s.metres) * 1000)) * SECONDS_PER_MS + 0.6;
      const running = elapsedMs * SECONDS_PER_MS < end - 0.6;
      for (const s of used) {
        const c = project(s);
        const arrival = travelTime(s.metres) * 1000;
        const radius = toUnits(s.metres) * SCALE;
        if (elapsedMs >= arrival) {
          rangeCircle(map, c, radius, s.color);
          continue;
        }
        // signal on its way: the front with two fainter rings behind it, and the straight path to the receiver
        const front = (radius * elapsedMs) / arrival;
        const target = project(receiver);
        line(map, c.x, c.y, target.x, target.y, s.color, 1, '2 4');
        [0, 7, 14].forEach((behind, i) => {
          if (front > behind) rangeCircle(map, c, front - behind, s.color, 2.5 - 0.8 * i);
        });
        const share = elapsedMs / arrival;
        dot(map, c.x + (target.x - c.x) * share, c.y + (target.y - c.y) * share, 3.5, s.color);
      }
      for (const s of used) {
        const c = project(s);
        satellite(map, c.x, c.y, s.color);
        rich(map, 'gp-strong', c.x, c.y - 9, s.name, 'middle', s.color);
      }

      const r = project(receiver);
      let result: string;
      let formula: string;
      const position: ReadoutItem[] = [];
      if (running) {
        dot(map, r.x, r.y, 5, COLORS.receiver);
        rich(map, 'gp-text', r.x, r.y + 18, 'penerima', 'middle', COLORS.receiver);
        result = `Sinyal merambat: t = ${fixed(elapsedMs, 1)} ms`;
        formula = '';
      } else if (count === 1) {
        dot(map, r.x, r.y, 5, 'none', COLORS.receiver);
        rich(map, 'gp-text', r.x, r.y + 18, 'letak sebenarnya', 'middle', COLORS.receiver);
        result = '1 lingkaran: penerima bisa di titik mana pun pada lingkaran';
        formula = 'Satu jarak → semua titik pada lingkaran mungkin';
        position.push({ label: 'Posisi hasil', value: 'belum tertentu' });
      } else if (count === 2) {
        const m = project(mirror);
        dot(map, r.x, r.y, 5, COLORS.receiver);
        dot(map, m.x, m.y, 5, COLORS.other);
        rich(map, 'gp-text', r.x, r.y + 18, 'kemungkinan 1', 'middle', COLORS.receiver);
        // on the right half the label goes to the left of the point, clear of satellite S2
        const left = mirror.x > 5.5;
        rich(map, 'gp-text', m.x + (left ? -9 : 9), m.y + (m.y < PANEL.y + 12 ? 8 : 4), 'kemungkinan 2', left ? 'end' : 'start', COLORS.other);
        result = `2 lingkaran: dua titik, ${pointText(receiver)} atau ${pointText(mirror)}`;
        formula = `Dua jarak → dua titik: <b>${pointText(receiver)}</b> atau <b>${pointText(mirror)}</b> ribu km`;
        position.push(
          { label: 'Kemungkinan 1 (x; y)', value: pointText(receiver), unit: 'ribu km' },
          { label: 'Kemungkinan 2 (x; y)', value: pointText(mirror), unit: 'ribu km' },
        );
      } else {
        const [d1, d2, d3] = used.map((s) => toUnits(s.metres));
        const found = trilaterate([s1, s2, s3], [d1, d2, d3]);
        const f = project(found);
        dot(map, f.x, f.y, 5, COLORS.receiver);
        rich(map, 'gp-text', f.x, f.y + 18, 'penerima', 'middle', COLORS.receiver);
        result = `3 lingkaran: satu titik, ${pointText(found)} ribu km`;
        formula = `Tiga jarak → satu titik: <b>(x; y) = ${pointText(found)} ribu km</b>`;
        position.push({ label: 'Posisi hasil (x; y)', value: pointText(found), unit: 'ribu km' });
      }

      rich(layer, 'gp-muted', 8, 16, 'Peta datar (model), satuan ribu km');
      const bar = { right: 384, y: 256 };
      line(layer, bar.right - 3 * SCALE, bar.y, bar.right, bar.y, '#e2e8f0', 2);
      rich(layer, 'gp-muted', bar.right, bar.y - 6, '3 ribu km', 'end');
      rich(layer, 'gp-strong', 200, 286, result, 'middle');

      return {
        formulaHtml:
          `r = c t; ${used.map((s, i) => `r<sub>${i + 1}</sub> = c × ${ms(s.metres)} ms = ${km(s.metres)} km`).join('; ')}` + `<br>${formula}`,
        items: [
          ...used.flatMap((s) => [
            { label: `Waktu tempuh sinyal ${s.name}`, value: ms(s.metres), unit: 'ms' },
            { label: `Jarak ke ${s.name}`, value: km(s.metres), unit: 'km' },
          ]),
          ...position,
        ],
        note: 'Peta ini model datar dengan satelit yang diam, bukan geometri GPS sebenarnya. Jam satelit dan jam penerima dianggap tepat; pengaruh atmosfer dan pantulan sinyal diabaikan. Saat Mulai ditekan, semua satelit mengirim sinyal bersamaan; gerak sinyalnya diperlambat 200 kali.',
      };
  }

  return {
    update(next: CirclesValues) {
      values = next;
      time = null;
      readout = draw();
      return readout;
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      draw();
      return { ...readout, done: time >= end };
    },
    reset() {
      time = null;
      if (values) draw();
    },
    destroy: () => root.remove(),
  };
}
