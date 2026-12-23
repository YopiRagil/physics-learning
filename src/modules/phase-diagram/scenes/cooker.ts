// Dasar level: higher pressure means a higher boiling point, so food is done sooner; on a mountain it is the other way round.
import { airPressure, boiling, cookFactor } from '../../../core/physics/phase-diagram';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  gauge: number; // kPa above the air outside
  altitude: number; // m
  minutes: number; // cooking time at 100 C
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 214, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Panci di atas api dengan makanan yang makin matang, dan grafik lama memasak terhadap tekanan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gauge: 100, altitude: 0, minutes: 40 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const outside = airPressure(v.altitude);
    const at = (gauge: number) => boiling(outside + gauge * 1000);
    const celsius = at(v.gauge);
    const need = v.minutes * cookFactor(celsius);
    const share = played === null ? 0.6 : played / PLAY;
    const closed = v.gauge > 0;

    kit.clear();
    view.box([0, -6, 0], [180, 8, 90], '#1e293b', { bias: -500 });
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      const up = 11 + 3 * Math.sin(time * 9 + i * 2);
      view.face([[34 * Math.cos(a) - 4, 0, 34 * Math.sin(a)], [34 * Math.cos(a) + 4, 0, 34 * Math.sin(a)], [32 * Math.cos(a), up, 32 * Math.sin(a)]], COLORS.fire, { opacity: 0.9, bias: -50 });
    }
    view.cylinder([0, 14, 0], 40, 56, COLORS.water, { bias: 0 });
    for (let i = 0; i < 9; i += 1) {
      const a = i * 2.4;
      const mix = Math.round(60 + 120 * (1 - share)).toString(16).padStart(2, '0');
      view.ball([24 * Math.cos(a) * ((i % 3) / 2.4 + 0.25), 26 + 9 * (i % 3), 24 * Math.sin(a) * ((i % 3) / 2.4 + 0.25)], 6.5, `#b4${mix}3c`, { bias: 60 });
    }
    for (let i = 0; i < 16; i += 1) {
      const part = (i * 0.618 + time * 0.8) % 1;
      view.ball([32 * (((i * 0.7549) % 1) - 0.5) * 2, 16 + 52 * part, 20 * (((i * 0.5698) % 1) - 0.5)], 1.4 + 1.6 * part, '#f0f9ff', { opacity: 0.8, bias: 70 });
    }
    view.cylinder([0, 12, 0], 43, 70, COLORS.steel, { opacity: 0.3, bias: 120 });
    for (const side of [-1, 1]) view.box([side * 52, 66, 0], [18, 6, 10], '#334155', { bias: 130 });
    if (closed) {
      view.cylinder([0, 82, 0], 45, 7, COLORS.lid, { bias: 140 });
      view.cylinder([0, 89, 0], 5, 9 + 1.5 * Math.sin(time * 14), '#475569', { bias: 160 });
    }
    for (let i = 0; i < (closed ? 9 : 16); i += 1) {
      const part = (i * 0.618 + time * (closed ? 1.1 : 0.45)) % 1;
      const x = closed ? 9 * part * Math.sin(i * 2.3) : 34 * (((i * 0.7549) % 1) - 0.5) * 2;
      view.ball([x, (closed ? 99 : 84) + 32 * part, 0], (closed ? 2 : 3) + 4 * part, COLORS.steam, { opacity: 0.5 * (1 - part) + 0.05, bias: 170 });
    }
    view.paint(kit.layer);

    const top = niceMax(v.minutes * cookFactor(at(0)));
    const { X, Y } = axes(kit, GRAPH, 100, top, 'tekanan tambahan (kPa)', 'lama masak (menit)');
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => i * 2.5).map((g) => `${X(g).toFixed(1)} ${Y(v.minutes * cookFactor(at(g))).toFixed(1)}`).join(' L ')}`, COLORS.fire, 2.2);
    kit.line(X(0), Y(v.minutes), X(100), Y(v.minutes), COLORS.muted, 1, '3 3');
    kit.circle(X(v.gauge), Y(need), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: di 100 °C', 'k-muted', 'middle');

    kit.text(12, 18, `Mendidih pada ${formatFixed(celsius, 1)} °C`, 'k-strong', 'start', COLORS.fire);
    kit.text(388, 18, `matang dalam ${formatNumber(need, 0)} menit`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `${closed ? 'Panci presto' : 'Panci terbuka'}, menit ke-${formatNumber(need * share, 0)}`, 'k-text');
    kit.text(200, 272, celsius > 100.5 ? 'Lebih panas dari 100 °C: makanan cepat empuk' : celsius < 99 ? 'Udara tipis: air mendidih, tetapi kurang panas' : 'Air mendidih pada 100 °C dan tidak bisa lebih panas', 'k-strong', 'middle', celsius < 99 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Lama masak: dihitung sejak air mendidih.', 'k-muted', 'middle');
    return {
      formulaHtml: `lama = ${formatNumber(v.minutes, 0)} × 2<sup>(100 − ${formatFixed(celsius, 1)}) / 10</sup> = <b>${formatNumber(need, 1)} menit</b>`,
      items: [
        { label: 'Tekanan udara luar', value: formatNumber(outside / 1000, 1), unit: 'kPa' },
        { label: 'Tekanan di dalam panci', value: formatNumber(outside / 1000 + v.gauge, 1), unit: 'kPa' },
        { label: 'Dengan panci terbuka di sini', value: formatNumber(v.minutes * cookFactor(at(0)), 0), unit: 'menit' },
      ],
      note: 'Aturan "dua kali lebih cepat setiap naik 10 °C" adalah pendekatan yang cocok dengan tabel panci presto. Tiap bahan makanan sedikit berbeda. Panci dianggap sudah bebas dari udara.',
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
