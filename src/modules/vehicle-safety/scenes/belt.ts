// Dasar level: the car stops, but the passenger keeps going until something stops them.
import { CRASH, crash, dashSpeed, fallHeight, G } from '../../../core/physics/vehicle-safety';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, crashCar, METRE, niceMax, passenger, stage, WALL } from './view';

interface Values {
  speed: number; // km/h
  belt: string;
}

const PLAY = 10;
const SPAN = 3.2; // m of undisturbed travel shown
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 196, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Mobil menabrak tembok dengan penumpang di dalamnya, dan grafik laju mobil dan penumpang terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 50, belt: 'on' };
  let played: number | null = null;

  const draw = (): Readout => {
    const belted = v.belt === 'on';
    const speed = v.speed / 3.6;
    const t = played === null ? 1.02 / speed : ((played / PLAY) * SPAN - 1) / speed;
    const now = crash(speed, belted, t);
    const hit = Math.sqrt(2 * CRASH.room * 2 * CRASH.crumple) / speed;
    const worst = crash(speed, belted, belted ? 1e-6 : hit + 1e-6).slowing / G;

    kit.clear();
    view.box([0, -4, 0], [200, 6, 96], '#1e293b', { bias: -400 });
    const seat = crashCar(view, WALL + now.car * METRE);
    passenger(view, seat + now.body * METRE, belted);
    view.paint(kit.layer);

    const end = (1000 * (SPAN - 1)) / speed;
    const top = niceMax(v.speed);
    const { X, Y } = axes(kit, GRAPH, niceMax(end), top, 'waktu (ms)', 'laju (km/jam)');
    const trace = (of: (s: number) => number) => `M ${Array.from({ length: 121 }, (_, i) => (i * end) / 120).map((ms) => `${X(ms).toFixed(1)} ${Y(3.6 * of(ms / 1000)).toFixed(1)}`).join(' L ')}`;
    kit.path(trace((s) => Math.max(0, speed - ((speed * speed) / (2 * CRASH.crumple)) * s)), COLORS.car, 1.6);
    kit.path(trace((s) => crash(speed, belted, s).speed), COLORS.body, 2.2);
    if (t >= 0) kit.circle(X(1000 * t), Y(3.6 * now.speed), 4.5, '#ffffff', '#0f172a');
    kit.text(320, 240, 'biru: mobil, jingga: penumpang', 'k-muted', 'middle');

    kit.text(12, 18, `Penumpang ditahan ${formatNumber(worst, 0)} g`, 'k-strong', 'start', belted ? COLORS.good : COLORS.bad);
    kit.text(388, 18, belted ? 'memakai sabuk' : 'tanpa sabuk', 'k-strong', 'end', belted ? COLORS.good : COLORS.bad);
    kit.text(12, 34, `laju penumpang ${formatFixed(3.6 * now.speed, 0)} km/jam`, 'k-text');
    const state = t < 0 ? 'Mobil dan penumpang melaju bersama' : belted ? (now.slowing > 0 ? 'Sabuk menahan penumpang bersama mobil' : 'Mobil dan penumpang sudah berhenti') : t < hit ? 'Mobil melambat, penumpang tetap melaju' : 'Penumpang membentur dasbor';
    kit.text(200, 272, state, 'k-strong', 'middle', belted || t < hit ? COLORS.good : COLORS.bad);
    kit.text(200, 288, `Diperlambat ${formatFixed((PLAY * speed) / SPAN, 0)} kali. Lajunya setara jatuh dari ${formatFixed(fallHeight(speed), 1)} m.`, 'k-muted', 'middle');
    return {
      formulaHtml: `a = v<sup>2</sup> / 2d = ${belted ? `${formatFixed(speed, 1)}<sup>2</sup> / (2 × ${formatNumber(CRASH.crumple + CRASH.belt, 1)})` : `${formatFixed(dashSpeed(speed), 1)}<sup>2</sup> / (2 × ${formatNumber(CRASH.dash, 2)}) + perlambatan mobil`} = <b>${formatNumber(worst * G, 0)} m/s²</b>`,
      items: [
        { label: 'Perlambatan penumpang', value: formatNumber(worst, 0), unit: 'g' },
        { label: 'Laju saat membentur dasbor', value: belted ? 'tidak membentur' : formatFixed(3.6 * dashSpeed(speed), 0), unit: belted ? '' : 'km/jam' },
        { label: 'Setara jatuh dari', value: formatFixed(fallHeight(speed), 1), unit: 'm' },
      ],
      note: 'Mobil contoh berhenti dalam 60 cm dengan perlambatan tetap. Sabuk memberi tambahan 20 cm. Tanpa sabuk, penumpang bergerak 50 cm lalu berhenti dalam 8 cm. Tabrakan sungguhan jauh lebih rumit. 1 g = 9,81 m/s².',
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
