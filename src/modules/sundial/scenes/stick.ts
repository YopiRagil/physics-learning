// Dasar level: an upright stick on level ground. Its shadow turns and changes length while the Sun crosses the sky.
import { altitudeOf, shadowLength, sunVector } from '../../../core/physics/sundial';
import { solarDeclination } from '../../../core/physics/solar-system';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clockText, COLORS, ground, stage, toWorld } from './view';

interface Values {
  stick: number; // cm
  hour: number; // solar time
  place: string;
  date: string;
}

const PLAY = 10;
const REACH = 88;
const LATITUDE: Record<string, number> = { jakarta: -6.2, tokyo: 35.7, sydney: -33.9 };
const DAY: Record<string, number> = { mar: 80, jun: 172, des: 355 }; // 21 March, 21 June, 21 December
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 186, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Tongkat tegak di tanah dengan bayangannya, lintasan Matahari di langit, dan grafik panjang bayangan sepanjang hari', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { stick: 50, hour: 9, place: 'jakarta', date: 'mar' };
  let played: number | null = null;

  const draw = (): Readout => {
    const hour = played === null ? v.hour : 6 + (12 * played) / PLAY;
    const latitude = LATITUDE[v.place];
    const sunAt = (h: number) => sunVector(latitude, solarDeclination(DAY[v.date]), h);
    const sun = sunAt(hour);
    const altitude = altitudeOf(sun);
    const length = shadowLength(v.stick, sun);
    const up = altitude > 0.5;

    kit.clear();
    ground(view, REACH);
    const path = Array.from({ length: 73 }, (_, i) => sunAt(4 + (i * 16) / 72)).filter((s) => s.up >= 0);
    view.line(path.map((s) => toWorld(s, 92)), COLORS.sun, 1.2, { dash: '3 4', opacity: 0.7, bias: -100 });
    const tall = v.stick * 0.7; // px per cm, the same for the shadow
    // tips of the shadow at the whole hours, as marks on the ground
    for (let h = 6; h <= 18; h += 1) {
      const s = sunAt(h);
      const far = shadowLength(tall, s);
      if (far > REACH - 4) continue;
      view.ball([(-s.east / s.up) * tall, 0, (s.north / s.up) * tall], 2, h === 12 ? COLORS.good : '#e2e8f0', { bias: -150 });
    }
    if (up) {
      const flat = Math.hypot(sun.east, sun.north) || 1;
      const drawn = Math.min(shadowLength(tall, sun), REACH);
      const [dx, dz] = [-sun.east / flat, sun.north / flat];
      view.face([[-dz * 2.4, 0.2, dx * 2.4], [dx * drawn - dz * 2.4, 0.2, dz * drawn + dx * 2.4], [dx * drawn + dz * 2.4, 0.2, dz * drawn - dx * 2.4], [dz * 2.4, 0.2, -dx * 2.4]], COLORS.shadow, { bias: -120, opacity: 0.85 });
      view.line([[0, tall, 0], [dx * drawn, drawn < REACH ? 0 : tall * (1 - REACH / shadowLength(tall, sun)), dz * drawn]], COLORS.sun, 1, { dash: '2 3', opacity: 0.8 });
      view.ball(toWorld(sun, 92), 8, COLORS.sun, { bias: 50 });
    }
    view.cylinder([0, 0, 0], 2.6, tall, COLORS.stick);
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 12, 300, 'jam matahari', 'bayangan (cm)', false);
    for (const h of [6, 12, 18]) kit.text(X(h - 6), 210, String(h), 'k-muted', 'middle');
    let d = '';
    for (let i = 0; i <= 120; i += 1) {
      const far = shadowLength(v.stick, sunAt(6 + i / 10));
      if (far <= 300) d += `${d === '' || d.endsWith('|') ? 'M' : 'L'} ${X(i / 10).toFixed(1)} ${Y(far).toFixed(1)} `;
      else if (d !== '' && !d.endsWith('|')) d += '|';
    }
    kit.path(d.replaceAll('|', '') || `M ${X(0)} ${Y(300)}`, COLORS.line, 2.2);
    if (up && length <= 300) kit.circle(X(hour - 6), Y(length), 4.5, '#ffffff', '#0f172a');

    const side = Math.abs(sun.north) < 0.01 ? '' : sun.north > 0 ? 'utara' : 'selatan';
    kit.text(12, 18, up ? `Bayangan ${formatNumber(length, 1)} cm` : 'Matahari di bawah ufuk', 'k-strong', 'start', up ? COLORS.line : COLORS.warn);
    kit.text(388, 18, `pukul ${clockText(hour)}`, 'k-strong', 'end', COLORS.sun);
    kit.text(12, 34, up ? `tinggi Matahari ${formatFixed(altitude, 0)}°` : 'tidak ada bayangan', 'k-text');
    kit.text(200, 272, !up ? hour < 12 ? 'Matahari belum terbit' : 'Matahari sudah terbenam' : Math.abs(hour - 12) < 0.26 ? `Tengah hari: bayangan terpendek${side ? `, Matahari di ${side}` : ''}` : hour < 12 ? 'Pagi: bayangan jatuh ke arah barat' : 'Sore: bayangan jatuh ke arah timur', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Titik di tanah: ujung bayangan tiap jam. Hijau: pukul 12.', 'k-muted', 'middle');
    return {
      formulaHtml: up ? `panjang bayangan = tinggi tongkat / tan(tinggi Matahari) = ${formatNumber(v.stick, 0)} / tan ${formatFixed(altitude, 1)}° = <b>${formatNumber(length, 1)} cm</b>` : 'panjang bayangan = tinggi tongkat / tan(tinggi Matahari)',
      items: [
        { label: 'Tinggi Matahari', value: formatFixed(altitude, 1), unit: '°' },
        { label: 'Panjang bayangan', value: up ? formatNumber(length, 1) : 'tidak ada', unit: up ? 'cm' : '' },
        { label: 'Bayangan saat pukul 12', value: formatNumber(shadowLength(v.stick, sunAt(12)), 1), unit: 'cm' },
      ],
      note: 'Jam di sini adalah jam matahari: pukul 12 berarti Matahari tepat di titik tertingginya. Pembiasan udara diabaikan. Bayangan yang sangat panjang dipotong di tepi lapangan.',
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
