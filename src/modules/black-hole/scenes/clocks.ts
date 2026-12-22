// Menengah level: a clock held at rest at r = x r_s next to a clock far away. One animation second is one unit of far time; the
// near clock advances by the factor sqrt(1 - r_s/r). Both readings follow directly from the elapsed time (no integration).
import { formatFixed } from '../../../core/format';
import { timeDilation } from '../../../core/physics/blackhole';
import { animatedScene } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';
import { COLORS, createStage } from './view';

const HOLE_X = 45;
const HOLE_Y = 62;
const RS_PX = 30; // px per Schwarzschild radius
const CLOCK_Y = 180;
const CLOCK_R = 42;
const UNITS_PER_TURN = 12;

export function createScene(host: HTMLElement): Scene<{ x: number }> {
  const stage = createStage(host, 'Lubang hitam dengan jam diam di dekatnya, dan perbandingan jam dekat dengan jam jauh');

  function clock(cx: number, title: string, reading: number, color: string): void {
    stage.label(cx, CLOCK_Y - CLOCK_R - 10, title, 'bh-strong', 'middle', color);
    stage.circle(cx, CLOCK_Y, CLOCK_R, '#0f172a', color);
    for (let i = 0; i < UNITS_PER_TURN; i++) {
      const a = (2 * Math.PI * i) / UNITS_PER_TURN;
      const inner = i % 3 === 0 ? CLOCK_R - 9 : CLOCK_R - 5;
      stage.line(cx + inner * Math.sin(a), CLOCK_Y - inner * Math.cos(a), cx + (CLOCK_R - 1) * Math.sin(a), CLOCK_Y - (CLOCK_R - 1) * Math.cos(a), '#94a3b8', 1.5);
    }
    const angle = (2 * Math.PI * reading) / UNITS_PER_TURN;
    stage.line(cx, CLOCK_Y, cx + (CLOCK_R - 12) * Math.sin(angle), CLOCK_Y - (CLOCK_R - 12) * Math.cos(angle), color, 3);
    stage.circle(cx, CLOCK_Y, 3, color);
    stage.label(cx, CLOCK_Y + CLOCK_R + 18, `${formatFixed(reading, 2)} satuan`, 'bh-strong', 'middle');
  }

  return animatedScene(stage, { x: 2 }, ({ x }, time) => {
    const factor = timeDilation(x);
    const near = time * factor;
    const dotX = HOLE_X + x * RS_PX;
    const f = formatFixed(factor, 4);
    const distance = formatFixed(x, 2);

    stage.clear();
    stage.line(HOLE_X, HOLE_Y, 372, HOLE_Y, '#475569', 1, '2 3');
    for (const tick of [2, 4, 6, 8, 10]) {
      stage.line(HOLE_X + tick * RS_PX, HOLE_Y - 3, HOLE_X + tick * RS_PX, HOLE_Y + 3, '#94a3b8', 1);
      stage.label(HOLE_X + tick * RS_PX, HOLE_Y + 18, `${tick} r_{s}`, 'bh-muted', 'middle');
    }
    stage.circle(HOLE_X, HOLE_Y, RS_PX, COLORS.hole, COLORS.horizon);
    stage.label(HOLE_X, HOLE_Y + RS_PX + 13, 'cakrawala', 'bh-muted', 'middle', COLORS.horizon);
    stage.line(dotX, 30, dotX, HOLE_Y, COLORS.near, 1);
    stage.circle(dotX, HOLE_Y, 5, COLORS.near, '#0f172a');
    stage.label(Math.max(dotX, 60), 22, `jam dekat: r = ${distance} r_{s}`, 'bh-text', dotX > 300 ? 'end' : dotX < 120 ? 'start' : 'middle', COLORS.near);
    stage.label(390, HOLE_Y + RS_PX + 13, 'jam jauh: jauh di luar gambar →', 'bh-muted', 'end', COLORS.far);

    clock(110, 'Jam dekat', near, COLORS.near);
    clock(290, 'Jam jauh', time, COLORS.far);
    stage.label(200, 264, `Laju jam dekat = ${f} × laju jam jauh`, 'bh-text', 'middle');
    stage.label(200, 284, 'Satu putaran jarum = 12 satuan waktu', 'bh-muted', 'middle');

    const hint = time === 0 ? 'Tekan Mulai untuk menjalankan kedua jam. ' : '';
    return {
      formulaHtml:
        'Δt<sub>dekat</sub> = Δt<sub>jauh</sub> √(1 − r<sub>s</sub>/r)<br>' +
        `√(1 − 1/${distance}) = <b>${f}</b>`,
      items: [
        { label: 'Jarak jam dekat (r / rₛ)', value: distance },
        { label: 'Faktor waktu', value: f },
        { label: 'Jam jauh', value: formatFixed(time, 2), unit: 'satuan' },
        { label: 'Jam dekat', value: formatFixed(near, 2), unit: 'satuan' },
        { label: 'Selisih kedua jam', value: formatFixed(time - near, 2), unit: 'satuan' },
        { label: 'Waktu jauh untuk 1 satuan jam dekat', value: formatFixed(1 / factor, 3), unit: 'satuan' },
      ],
      note: `${hint}Satu detik animasi = satu satuan waktu jam jauh. Berlaku untuk jam yang ditahan diam, bukan yang jatuh bebas atau mengorbit.`,
    };
  });
}
