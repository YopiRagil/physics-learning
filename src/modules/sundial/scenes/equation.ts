// Lanjut level: the Sun at one clock time through the year. Its figure eight and the longitude explain why a sundial and a clock differ.
import { altitudeOf, equationOfTime, longitudeLag, PLACES, solarTimeOf, sunVector } from '../../../core/physics/sundial';
import { dateOfDay, solarDeclination } from '../../../core/physics/solar-system';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clockText, COLORS, ground, stage, toWorld } from './view';

interface Values {
  place: string;
  day: number;
  clock: number;
}

const PLAY = 12;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 200, scale: 1, yaw: 0.85, pitch: 0.7 };
  const { kit, view, svg } = stage(host, 'Matahari pada jam yang sama sepanjang tahun membentuk angka delapan di langit, dan grafik selisih arloji dengan jam matahari', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { place: 'jakarta', day: 42, clock: 12 };
  let played: number | null = null;

  const draw = (): Readout => {
    const day = played === null ? v.day : 1 + (364 * played) / PLAY;
    const place = PLACES[v.place];
    const sunOn = (d: number) => sunVector(place.latitude, solarDeclination(d), solarTimeOf(v.clock, d, place.meridian, place.longitude));
    const sun = sunOn(day);
    const equation = equationOfTime(day);
    const lag = longitudeLag(place.meridian, place.longitude);
    const total = lag - equation;
    const noon = 12 + total / 60;

    kit.clear();
    ground(view, 72);
    const sky = 138;
    const tall = 46;
    const tip = (s: typeof sun): Vec3 => [(-s.east / s.up) * tall, 0.3, (s.north / s.up) * tall];
    const year = Array.from({ length: 74 }, (_, i) => sunOn(1 + (i % 73) * 5));
    view.line(year.map((s) => toWorld(s, sky)), COLORS.sun, 1.4, { opacity: 0.55, bias: -50 });
    view.line(year.map(tip), '#e2e8f0', 1.4, { bias: -200 });
    for (let i = 0; i < 12; i += 1) view.ball(toWorld(sunOn(1 + i * 30.4), sky), 2, COLORS.sun, { opacity: 0.8, bias: -49 });
    const end = tip(sun);
    const width = Math.hypot(end[0], end[2]) || 1;
    const [nx, nz] = [(-end[2] / width) * 2, (end[0] / width) * 2];
    view.face([[nx, 0.2, nz], [end[0] + nx, 0.2, end[2] + nz], [end[0] - nx, 0.2, end[2] - nz], [-nx, 0.2, -nz]], COLORS.shadow, { bias: -150 });
    view.line([toWorld(sun, sky), end], COLORS.sun, 1, { dash: '2 3', opacity: 0.7 });
    view.cylinder([0, 0, 0], 2.2, tall, COLORS.stick);
    view.ball(toWorld(sun, sky), 8, COLORS.sun, { bias: 60 });
    view.paint(kit.layer);

    const X = (d: number) => 284 + ((d - 1) / 364) * 100;
    const Y = (minutes: number) => 131 - (minutes / 60) * 65;
    kit.path('M 284 66 V 196 M 284 131 H 384', 'var(--c-stage-muted)', 1);
    kit.text(262, 54, 'arloji − bayangan (menit)', 'k-muted');
    for (const m of [-60, -30, 0, 30, 60]) kit.text(279, Y(m) + 3.5, String(m).replace('-', '−'), 'k-muted', 'end');
    for (const [name, d] of [['Jan', 8], ['Jul', 190], ['Des', 350]] as const) kit.text(X(d), 210, name, 'k-muted', 'middle');
    const curve = (shift: number) => `M ${Array.from({ length: 74 }, (_, i) => 1 + (i * 364) / 73).map((d) => `${X(d).toFixed(1)} ${Y(shift - equationOfTime(d)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve(0), COLORS.muted, 1.4);
    kit.path(curve(lag), COLORS.line, 2.2);
    kit.circle(X(day), Y(total), 4.5, '#ffffff', '#0f172a');

    const date = dateOfDay(day);
    const rounded = Math.round(total);
    kit.text(12, 18, `${date.day} ${date.month}, ${place.label}`, 'k-strong');
    kit.text(388, 18, `Tengah hari ${clockText(noon)} ${place.zone}`, 'k-strong', 'end', COLORS.sun);
    kit.text(12, 34, `gambar pada pukul ${clockText(v.clock)} ${place.zone}`, 'k-text');
    kit.text(334, 226, 'abu-abu: tanpa bujur', 'k-muted', 'middle');
    kit.text(200, 272, rounded === 0 ? 'Jam matahari dan arloji hampir sama' : `Jam matahari ${rounded > 0 ? 'terlambat' : 'lebih cepat'} ${formatNumber(Math.abs(rounded), 0)} menit dari arloji`, 'k-strong', 'middle', Math.abs(rounded) < 5 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Angka delapan: letak Matahari pada jam arloji yang sama.', 'k-muted', 'middle');
    return {
      formulaHtml: `selisih = 4 × (${place.meridian}° − ${formatNumber(place.longitude, 2)}°) − E = ${formatFixed(lag, 1)} − (${formatFixed(equation, 1)}) = <b>${formatFixed(total, 1)} menit</b>`,
      items: [
        { label: 'Persamaan waktu E', value: formatFixed(equation, 1), unit: 'menit' },
        { label: 'Pengaruh bujur', value: formatFixed(lag, 1), unit: 'menit' },
        { label: 'Matahari tertinggi pada', value: clockText(noon), unit: place.zone },
        { label: 'Tinggi Matahari di gambar', value: formatFixed(altitudeOf(sun), 0), unit: '°' },
      ],
      note: 'Persamaan waktu dihitung dengan rumus pendekatan untuk tahun 2026, dengan selisih sampai sekitar satu menit. Letak kota dibulatkan.',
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
