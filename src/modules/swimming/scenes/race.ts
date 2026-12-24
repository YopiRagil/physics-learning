// Menengah level: thrust against drag. Two swimmers push equally hard; one lets the legs hang.
import { dragFactor, frontArea, start, steadySpeed, timeFor } from '../../../core/physics/swimming';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, drawPool, drawSwimmer, niceMax, stage } from './view';

interface Values {
  thrust: number; // N
  tilt: number; // degrees
  area: number; // m^2
}

const G = { x: 276, y: 66, width: 108, height: 130 };
const PLAY = 9;
const POOL = 25; // m
const TOP_SPEED = 3; // m/s on the graph

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 128, scale: 1, yaw: -0.3, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Dua perenang di dua lintasan: badan lurus dan badan dengan kaki turun, serta grafik gaya terhadap laju', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { thrust: 50, tilt: 10, area: 0.09 };
  let played: number | null = null;

  const draw = (): Readout => {
    const total = timeFor(POOL, v.thrust, 0, v.area);
    const clock = (played === null ? 1 : played / PLAY) * total;
    const mine = start(v.thrust, v.tilt, v.area, clock);
    const level = start(v.thrust, 0, v.area, clock);
    const steady = steadySpeed(v.thrust, v.tilt, v.area);
    const best = steadySpeed(v.thrust, 0, v.area);
    const power = v.thrust * steady;
    const time = played ?? 0;

    kit.clear();
    drawPool(view, -58, 0, time, true);
    const place = (distance: number) => -30 + (Math.min(POOL, distance) / POOL) * 112;
    const lane = (distance: number, tilt: number, z: number, shift: number) => {
      const a = time * 6.5 + shift;
      const wrap = (x: number) => ((x + Math.PI) % (2 * Math.PI)) - Math.PI;
      const arms: [number, number] = played === null ? [0, -Math.PI] : [-wrap(a), -wrap(a + Math.PI)];
      return drawSwimmer(view, { origin: [place(distance), -3, z], at: 0, tilt, scale: 36, arms, kick: 0.1 * Math.sin(time * 15 + shift) });
    };
    lane(level.distance, 0, -22, 0);
    const body = lane(mine.distance, v.tilt, 22, 1);
    const drag = dragFactor(v.tilt, 1000, v.area) * mine.speed ** 2;
    const size = (force: number) => 34 * Math.sqrt(force / 150);
    const hip = body.on(0.8);
    if (drag > 0.2) view.arrow([hip[0] - 8, hip[1] - 9, 22], [hip[0] - 8 - size(drag), hip[1] - 9, 22], COLORS.drag, 4, { bias: 300 });
    view.arrow([hip[0] - 4, hip[1] - 9, 22], [hip[0] - 4 + size(v.thrust), hip[1] - 9, 22], COLORS.push, 4, { bias: 300 });
    view.label([-94, 9, -22], 'k-muted', 'lurus', {});
    view.label([-94, 3, 30], 'k-muted', 'kamu', {});
    view.paint(kit.layer);

    const top = niceMax(v.thrust * 1.6);
    const { X, Y } = axes(kit, G, TOP_SPEED, top, 'laju (m/s)', 'gaya (N)');
    const curve = (tilt: number) => `M ${Array.from({ length: 61 }, (_, i) => i / 20).map((s) => [s, dragFactor(tilt, 1000, v.area) * s * s]).filter(([, f]) => f <= top).map(([s, f]) => `${X(s).toFixed(1)} ${Y(f).toFixed(1)}`).join(' L ')}`;
    if (v.tilt > 0) kit.path(curve(0), COLORS.muted, 1.6);
    kit.path(curve(v.tilt), COLORS.drag, 2);
    kit.line(G.x, Y(v.thrust), G.x + G.width, Y(v.thrust), COLORS.push, 1.6, '4 3');
    kit.circle(X(steady), Y(v.thrust), 4, 'none', COLORS.push);
    kit.circle(X(mine.speed), Y(drag), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, v.tilt > 0 ? 'hijau: dorong, abu-abu: lurus' : 'hijau: dorong, jingga: hambat', 'k-muted', 'middle');

    const near = mine.speed > 0.97 * steady;
    kit.text(12, 18, `Laju ${formatNumber(mine.speed, 2)} m/s`, 'k-strong');
    kit.text(388, 18, `tetap di ${formatNumber(steady, 2)} m/s`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `${formatNumber(mine.distance, 1)} m dari 25 m dalam ${formatNumber(clock, 1)} s`, 'k-text');
    kit.text(200, 272, !near ? 'Dorongan masih lebih besar daripada hambatan: makin cepat' : v.tilt === 0 ? 'Hambatan sudah sebesar dorongan: lajunya tetap' : `Dorongan sama, tetapi laju hanya ${formatNumber((100 * steady) / best, 0)}% dari badan lurus`, 'k-strong', 'middle', near && v.tilt > 0 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Hijau: dorongan. Jingga: hambatan. Kolam digambar lebih pendek.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = √[2F / (ρ C<sub>d</sub> A)] = <b>${formatNumber(steady, 2)} m/s</b>, P = F v = <b>${formatNumber(power, 0)} W</b>`,
      items: [
        { label: 'Luas badan dari depan', value: formatNumber(frontArea(v.tilt, v.area), 3), unit: 'm²' },
        { label: 'Daya melawan air', value: formatNumber(power, 0), unit: 'W' },
        { label: 'Waktu 50 m pada laju tetap', value: formatNumber(50 / steady, 1), unit: 's' },
      ],
      note: 'Dorongan dirata-rata, jadi lajunya tidak naik turun tiap kayuhan. Koefisien hambat 0,6 adalah nilai contoh dan dianggap tetap. Gelombang di permukaan tidak dihitung terpisah.',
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
