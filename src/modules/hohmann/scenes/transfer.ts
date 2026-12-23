// Dasar level: a satellite moves from a low circular Earth orbit to a high one along half an ellipse, drawn in 3D. The loop is: one low orbit,
// burn 1, half of the transfer ellipse, burn 2, one high orbit. One time compression is used for the whole loop, so the drawn speeds
// can be compared; time stands still during the two flashes because the burns are treated as instantaneous. Distances from the
// Earth's centre and the Earth itself are to scale, the satellite is not. Physics: core/physics/hohmann.ts.
import {
  EARTH_RADIUS,
  MU_EARTH,
  hohmann,
  orbitalPeriod,
  transferPosition,
  visViva,
  type Hohmann,
} from '../../../core/physics/hohmann';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { lineAround, litBall, parallel, surfaceLine } from '../../../core/globe3d';
import {
  COLORS,
  COLUMN_X,
  ORBIT_LIMITS,
  ORIGIN,
  VIEW_RADIUS,
  burnFlash,
  drawCraft,
  drawTransfer,
  fixed,
  km,
  kms,
  label,
  legend,
  mountSvg,
  onCircle,
  orbitCamera,
  signedKms,
  speedArrow,
  toWorld,
  transferDirection,
  type Point,
} from './view';

export interface TransferValues {
  /** Altitude of the first orbit, km. */
  low: number;
  /** Altitude of the second orbit, km. */
  high: number;
}

const MOVING_SECONDS = 24; // screen seconds for the moving parts of one loop
const FLASH_SECONDS = 1; // screen seconds of each burn flash
const ARROW_PX_PER_MS = 38 / 10_000; // speed arrow: 38 px for 10 km/s
const HOUR = 3600;

type PhaseId = 'orbit1' | 'burn1' | 'transfer' | 'burn2' | 'orbit2';

interface Snapshot {
  phase: PhaseId;
  /** Physical time inside the phase and its physical length, s (both 0 during a burn). */
  time: number;
  length: number;
  position: Point;
  direction: Point;
  /** Distance from the Earth's centre, m. */
  r: number;
  /** Speed, m/s (during a burn: after the burn). */
  speed: number;
  /** 0..1 through a burn flash. */
  flash: number;
}

const PHASE_NAME: Record<PhaseId, string> = {
  orbit1: 'Orbit awal',
  burn1: 'Pembakaran 1',
  transfer: 'Setengah elips',
  burn2: 'Pembakaran 2',
  orbit2: 'Orbit tujuan',
};

export function createScene(host: HTMLElement): Scene<TransferValues> {
  const { root, svg } = mountSvg(
    host,
    'Satelit berpindah dari orbit rendah ke orbit tinggi Bumi lewat setengah elips dengan dua pembakaran mesin',
  );
  const fixedLayer = svgEl('g');
  const movingLayer = svgEl('g');
  svg.append(fixedLayer, movingLayer);

  let values: TransferValues = { low: 400, high: 36000 };
  let r1 = 1;
  let r2 = 2;
  let orbit!: Hohmann;
  let period1 = 1;
  let period2 = 1;
  let scale = 1; // px per metre
  let rate = 1; // physical seconds per screen second
  let elapsed = 0; // screen seconds inside the loop

  const camera = orbitCamera();
  const picture = createPicture3d(svg, camera, (view) => {
    const now = snapshot();
    const earth = EARTH_RADIUS * scale;
    litBall(view, camera, ORIGIN, earth, 'lamp', COLORS.earth);
    for (const latitude of [-45, 0, 45]) surfaceLine(view, camera, ORIGIN, earth, parallel([0, 1, 0], (latitude * Math.PI) / 180), '#93c5fd', 0.6, { opacity: 0.6 });
    lineAround(view, ORIGIN, arc(ORIGIN, r1 * scale, 0, 2 * Math.PI, 'level'), COLORS.orbit1, 1.5);
    lineAround(view, ORIGIN, arc(ORIGIN, r2 * scale, 0, 2 * Math.PI, 'level'), COLORS.orbit2, 1.5);
    drawTransfer(view, MU_EARTH, r1, r2, orbit.time, scale);
    view.label(ORIGIN, 'hm-text', 'Bumi', { dy: 4 });
    // burn labels sit below the axis; the satellite passes these points moving away (burn 1) and toward the viewer (burn 2)
    const rim1 = r1 * scale;
    const wide = rim1 < 60;
    view.label([rim1, 0, 0], 'hm-text', `Δv₁ = ${kms(orbit.dv1)}`, { dx: wide ? 7 : -8, dy: 25, anchor: wide ? 'start' : 'end', fill: COLORS.burn });
    view.label([-VIEW_RADIUS, 0, 0], 'hm-text', `Δv₂ = ${kms(orbit.dv2)}`, { dx: 11, dy: wide ? 25 : -20, anchor: 'start', fill: COLORS.burn });

    const at = toWorld(now.position, scale);
    if (now.phase === 'burn1' || now.phase === 'burn2') burnFlash(view, camera, at, Math.sin(Math.PI * now.flash));
    speedArrow(view, at, now.direction, now.speed * ARROW_PX_PER_MS);
    drawCraft(view, at, now.direction, 7);
  }, 'hm-halo', ORBIT_LIMITS);

  function setup(): void {
    r1 = EARTH_RADIUS + values.low * 1000;
    r2 = EARTH_RADIUS + values.high * 1000;
    orbit = hohmann(MU_EARTH, r1, r2);
    period1 = orbitalPeriod(MU_EARTH, r1);
    period2 = orbitalPeriod(MU_EARTH, r2);
    scale = VIEW_RADIUS / r2;
    rate = (period1 + orbit.time + period2) / MOVING_SECONDS;
    elapsed = 0;
  }

  function circular(phase: PhaseId, r: number, angle: number, time: number, length: number, speed: number, flash = 0): Snapshot {
    return { phase, time, length, position: onCircle(r, angle), direction: { x: -Math.sin(angle), y: Math.cos(angle) }, r, speed, flash };
  }

  function snapshot(): Snapshot {
    let s = elapsed;
    if (s < period1 / rate) return circular('orbit1', r1, (2 * Math.PI * s * rate) / period1, s * rate, period1, orbit.v1);
    s -= period1 / rate;
    if (s < FLASH_SECONDS) return circular('burn1', r1, 0, 0, 0, orbit.vDepart, s / FLASH_SECONDS);
    s -= FLASH_SECONDS;
    if (s < orbit.time / rate) {
      const time = s * rate;
      const p = transferPosition(MU_EARTH, r1, r2, time);
      const direction = transferDirection(MU_EARTH, r1, r2, orbit.time, time);
      return { phase: 'transfer', time, length: orbit.time, position: p, direction, r: p.r, speed: visViva(MU_EARTH, p.r, orbit.a), flash: 0 };
    }
    s -= orbit.time / rate;
    if (s < FLASH_SECONDS) return circular('burn2', r2, Math.PI, 0, 0, orbit.v2, s / FLASH_SECONDS);
    s -= FLASH_SECONDS;
    const time = Math.min(s * rate, period2);
    return circular('orbit2', r2, Math.PI + (2 * Math.PI * time) / period2, time, period2, orbit.v2);
  }

  function drawFixed(): void {
    fixedLayer.replaceChildren();
    legend(fixedLayer, COLUMN_X, 158, COLORS.orbit1, 'orbit awal');
    legend(fixedLayer, COLUMN_X, 173, COLORS.transfer, 'elips transfer');
    legend(fixedLayer, COLUMN_X, 188, COLORS.orbit2, 'orbit tujuan');
    legend(fixedLayer, COLUMN_X, 203, COLORS.speed, 'panah laju satelit');
    label(fixedLayer, 'hm-muted', COLUMN_X, 232, 'Waktu dipercepat:');
    label(fixedLayer, 'hm-muted', COLUMN_X, 246, `1 s = ${fixed(rate / 60, 1)} menit`);
    label(fixedLayer, 'hm-muted', 8, 290, 'Skala jarak dan Bumi sesuai, satelit diperbesar. Δv dalam km/s.');
  }

  function draw(): Snapshot {
    const now = snapshot();
    movingLayer.replaceChildren();
    picture.redraw();
    const burning = now.phase === 'burn1' || now.phase === 'burn2';
    label(movingLayer, 'hm-strong', COLUMN_X, 40, PHASE_NAME[now.phase]);
    if (burning) {
      const [before, after] = now.phase === 'burn1' ? [orbit.v1, orbit.vDepart] : [orbit.vArrive, orbit.v2];
      label(movingLayer, 'hm-text', COLUMN_X, 58, 'laju bertambah');
      label(movingLayer, 'hm-text', COLUMN_X, 74, `${kms(before)} → ${kms(after)}`, 'start', COLORS.burn);
      label(movingLayer, 'hm-text', COLUMN_X, 90, 'km/s');
    } else {
      label(movingLayer, 'hm-text', COLUMN_X, 58, `${fixed(now.time / HOUR, 2)} dari ${fixed(now.length / HOUR, 2)} jam`);
      label(movingLayer, 'hm-text', COLUMN_X, 74, `laju ${kms(now.speed)} km/s`, 'start', COLORS.speed);
      label(movingLayer, 'hm-text', COLUMN_X, 90, `tinggi ${fixed((now.r - EARTH_RADIUS) / 1000, 0)} km`);
    }
    return now;
  }

  function readout(now: Snapshot): Readout {
    return {
      formulaHtml:
        `a = (r<sub>1</sub> + r<sub>2</sub>) / 2 = (${km(r1)} + ${km(r2)}) / 2 = <b>${km(orbit.a)} km</b>` +
        `<br>Δv<sub>1</sub> = ${kms(orbit.vDepart)} − ${kms(orbit.v1)} = <b>${kms(orbit.dv1)} km/s</b>,  ` +
        `Δv<sub>2</sub> = ${kms(orbit.v2)} − ${kms(orbit.vArrive)} = <b>${kms(orbit.dv2)} km/s</b>` +
        `<br>Δv total = Δv<sub>1</sub> + Δv<sub>2</sub> = <b>${kms(orbit.total)} km/s</b>`,
      items: [
        { label: 'Tahap sekarang', value: PHASE_NAME[now.phase] },
        { label: 'Laju satelit sekarang', value: kms(now.speed), unit: 'km/s' },
        { label: 'Tinggi satelit sekarang', value: fixed((now.r - EARTH_RADIUS) / 1000, 0), unit: 'km' },
        { label: 'Laju di orbit awal (v₁)', value: kms(orbit.v1), unit: 'km/s' },
        { label: 'Laju di orbit tujuan (v₂)', value: kms(orbit.v2), unit: 'km/s' },
        { label: 'Laju elips di titik terdekat', value: kms(orbit.vDepart), unit: 'km/s' },
        { label: 'Laju elips di titik terjauh', value: kms(orbit.vArrive), unit: 'km/s' },
        { label: 'Pembakaran 1 (Δv₁)', value: signedKms(orbit.dv1), unit: 'km/s' },
        { label: 'Pembakaran 2 (Δv₂)', value: signedKms(orbit.dv2), unit: 'km/s' },
        { label: 'Δv total', value: kms(orbit.total), unit: 'km/s' },
        { label: 'Lama transfer (setengah elips)', value: fixed(orbit.time / HOUR, 3), unit: 'jam' },
        { label: 'Setengah sumbu panjang elips (a)', value: km(orbit.a), unit: 'km' },
        { label: 'Eksentrisitas elips (e)', value: fixed(orbit.e, 4) },
        { label: 'Periode orbit awal', value: fixed(period1 / HOUR, 3), unit: 'jam' },
        { label: 'Periode orbit tujuan', value: fixed(period2 / HOUR, 3), unit: 'jam' },
      ],
      note:
        `Animasi berulang dan dipercepat: 1 s di layar = ${fixed(rate / 60, 1)} menit sebenarnya. Waktu berhenti sejenak saat kilat, ` +
        'karena pembakaran dianggap sesaat dan searah gerak. Orbit dianggap lingkaran dan sebidang, dan hanya gravitasi Bumi yang bekerja.',
      done: false,
    };
  }

  return {
    update(next: TransferValues) {
      values = next;
      setup();
      drawFixed();
      return readout(draw());
    },
    tick(dt: number) {
      elapsed = (elapsed + dt) % (MOVING_SECONDS + 2 * FLASH_SECONDS);
      return readout(draw());
    },
    reset() {
      elapsed = 0;
      picture.resetView();
      if (orbit) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
