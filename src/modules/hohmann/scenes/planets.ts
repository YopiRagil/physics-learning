// Lanjut level: a heliocentric Hohmann transfer from the Earth's orbit to the orbit of another planet. At the start of every loop the
// target leads the Earth by departurePhaseAngle (negative = it is behind), so the craft and the planet reach the same point together.
// Radii are to scale for the chosen target; the bodies are enlarged. Planet gravity and capture are not modelled. Also gives the
// departure burn from a circular parking orbit around the Earth. Physics: core/physics/hohmann.ts.
import {
  ASTRONOMICAL_UNIT,
  EARTH_RADIUS,
  MU_EARTH,
  MU_SUN,
  PLANET_ORBIT,
  circularSpeed,
  departureBurn,
  departurePhaseAngle,
  hohmann,
  hyperbolicPeriapsisSpeed,
  orbitalPeriod,
  synodicPeriod,
  transferPosition,
  visViva,
  type Hohmann,
} from '../../../core/physics/hohmann';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS,
  COLUMN_X,
  CX,
  CY,
  VIEW_RADIUS,
  burnFlash,
  dot,
  drawTransfer,
  fixed,
  km,
  kms,
  label,
  legend,
  mountSvg,
  onCircle,
  pathData,
  px,
  signedKms,
  speedArrow,
  toScreen,
  transferDirection,
  type Point,
} from './view';

type TargetId = 'venus' | 'mars' | 'jupiter' | 'saturn';

export interface PlanetsValues {
  target: TargetId;
  /** Altitude of the parking orbit around the Earth, km. */
  leo: number;
}

const TARGET: Record<TargetId, { name: string; color: string }> = {
  venus: { name: 'Venus', color: '#fcd9a0' },
  mars: { name: 'Mars', color: '#f87171' },
  jupiter: { name: 'Jupiter', color: '#fdba74' },
  saturn: { name: 'Saturn', color: '#d6b36a' },
};

const DAY = 86400;
const FLIGHT_SECONDS = 10; // screen seconds of the transfer
const DEPART_SECONDS = 1.5; // time stands still at departure (burn 1, phase angle visible)
const ARRIVE_SECONDS = 2; // time stands still at arrival (burn 2)
const ARROW_PX_PER_MS = 34 / 40_000; // speed arrow: 34 px for 40 km/s
const ARC_RADIUS = 34; // px, arc of the phase angle

export function createScene(host: HTMLElement): Scene<PlanetsValues> {
  const { root, svg } = mountSvg(
    host,
    'Wahana berpindah dari orbit Bumi ke orbit planet lain mengelilingi Matahari lewat setengah elips dan tiba bersama planet tujuan',
  );
  const fixedLayer = svgEl('g');
  const movingLayer = svgEl('g');
  svg.append(fixedLayer, movingLayer);

  let values: PlanetsValues = { target: 'mars', leo: 300 };
  const rEarth = PLANET_ORBIT.earth;
  const earthPeriod = orbitalPeriod(MU_SUN, rEarth);
  let rTarget = 1;
  let targetPeriod = 1;
  let orbit!: Hohmann;
  let phase = 0; // degrees
  let scale = 1;
  let rate = 1; // physical seconds per screen second
  let elapsed = 0; // screen seconds inside the loop

  function setup(): void {
    rTarget = PLANET_ORBIT[values.target];
    targetPeriod = orbitalPeriod(MU_SUN, rTarget);
    orbit = hohmann(MU_SUN, rEarth, rTarget);
    phase = departurePhaseAngle(MU_SUN, rEarth, rTarget);
    scale = VIEW_RADIUS / Math.max(rEarth, rTarget);
    rate = orbit.time / FLIGHT_SECONDS;
    elapsed = 0;
  }

  /** Physical time since departure, s. */
  function flightTime(): number {
    return Math.min(Math.max((elapsed - DEPART_SECONDS) * rate, 0), orbit.time);
  }

  function drawFixed(): void {
    const { name, color } = TARGET[values.target];
    fixedLayer.replaceChildren();
    fixedLayer.append(svgEl('circle', { class: 'hm-orbit', cx: CX, cy: CY, r: px(rEarth * scale), stroke: COLORS.orbit1 }));
    fixedLayer.append(svgEl('circle', { class: 'hm-orbit', cx: CX, cy: CY, r: px(rTarget * scale), stroke: color }));
    // phase angle at departure: from the Earth (on the +x axis) to the starting place of the target
    const angle = (phase * Math.PI) / 180;
    const start = toScreen(onCircle(rTarget, angle), scale);
    const earthEnd = Math.max(rEarth * scale, ARC_RADIUS + 6);
    fixedLayer.append(svgEl('line', { class: 'hm-guide', x1: CX, y1: CY, x2: px(CX + earthEnd), y2: CY }));
    fixedLayer.append(svgEl('line', { class: 'hm-guide', x1: CX, y1: CY, x2: px(start.x), y2: px(start.y) }));
    const arc: Point[] = [];
    for (let i = 0; i <= 30; i++) arc.push({ x: CX + ARC_RADIUS * Math.cos((angle * i) / 30), y: CY - ARC_RADIUS * Math.sin((angle * i) / 30) });
    fixedLayer.append(svgEl('path', { class: 'hm-orbit', d: pathData(arc), stroke: COLORS.craft }));
    drawTransfer(fixedLayer, MU_SUN, rEarth, rTarget, orbit.time, scale);
    fixedLayer.append(svgEl('circle', { cx: px(start.x), cy: px(start.y), r: 5, fill: 'none', stroke: color, 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }));
    dot(fixedLayer, { x: CX, y: CY }, 6, COLORS.sun);
    const middle = angle / 2;
    const labelRadius = ARC_RADIUS + (phase > 60 ? 16 : 6); // clear of the speed arrow at departure for the outer planets
    label(fixedLayer, 'hm-text', CX + labelRadius * Math.cos(middle), CY - labelRadius * Math.sin(middle) + (phase > 0 ? 0 : 10), `${fixed(phase, 1)}°`);

    legend(fixedLayer, COLUMN_X, 120, COLORS.sun, 'Matahari', 'dot');
    legend(fixedLayer, COLUMN_X, 135, COLORS.orbit1, 'Bumi', 'dot');
    legend(fixedLayer, COLUMN_X, 150, color, name, 'dot');
    legend(fixedLayer, COLUMN_X, 165, COLORS.craft, 'wahana', 'dot');
    legend(fixedLayer, COLUMN_X, 180, COLORS.transfer, 'elips transfer');
    legend(fixedLayer, COLUMN_X, 195, COLORS.speed, 'panah laju wahana');
    label(fixedLayer, 'hm-muted', COLUMN_X, 222, 'Waktu dipercepat:');
    label(fixedLayer, 'hm-muted', COLUMN_X, 236, `1 s = ${fixed(rate / DAY, 1)} hari`);
    label(fixedLayer, 'hm-muted', 8, 290, 'Skala orbit sesuai (beda tiap tujuan), benda diperbesar.');
  }

  function draw(): Readout {
    const { name, color } = TARGET[values.target];
    const time = flightTime();
    const departing = elapsed < DEPART_SECONDS;
    const arrived = elapsed >= DEPART_SECONDS + FLIGHT_SECONDS;
    const p = transferPosition(MU_SUN, rEarth, rTarget, time);
    const speed = arrived ? orbit.v2 : visViva(MU_SUN, p.r, orbit.a);
    const earthAngle = (2 * Math.PI * time) / earthPeriod;
    const targetAngle = (phase * Math.PI) / 180 + (2 * Math.PI * time) / targetPeriod;
    const at = toScreen(p, scale);

    movingLayer.replaceChildren();
    if (departing && elapsed > 0) burnFlash(movingLayer, at, Math.sin((Math.PI * elapsed) / DEPART_SECONDS), rEarth * scale < 40 ? 9 : 15); // small flash when the Sun is close
    if (arrived) burnFlash(movingLayer, at, Math.sin((Math.PI * (elapsed - DEPART_SECONDS - FLIGHT_SECONDS)) / ARRIVE_SECONDS));
    dot(movingLayer, toScreen(onCircle(rEarth, earthAngle), scale), 4.5, COLORS.orbit1);
    dot(movingLayer, toScreen(onCircle(rTarget, targetAngle), scale), 5.5, color);
    speedArrow(movingLayer, at, transferDirection(MU_SUN, rEarth, rTarget, orbit.time, time), speed * ARROW_PX_PER_MS);
    dot(movingLayer, at, 3, COLORS.craft);

    const stage = departing ? 'Berangkat dari Bumi' : arrived ? `Tiba di orbit ${name}` : `Menuju orbit ${name}`;
    label(movingLayer, 'hm-strong', COLUMN_X, 40, stage);
    label(movingLayer, 'hm-text', COLUMN_X, 58, `${fixed(time / DAY, 1)} / ${fixed(orbit.time / DAY, 1)} hari`);
    label(movingLayer, 'hm-text', COLUMN_X, 74, `laju ${kms(speed)} km/s`, 'start', COLORS.speed);
    label(movingLayer, 'hm-text', COLUMN_X, 90, `jarak ${fixed(p.r / ASTRONOMICAL_UNIT, 3)} AU`);

    const rPark = EARTH_RADIUS + values.leo * 1000;
    const vInf = Math.abs(orbit.dv1);
    const au = (value: number) => fixed(value / ASTRONOMICAL_UNIT, 3);
    return {
      formulaHtml:
        `a = (${au(rEarth)} + ${au(rTarget)}) / 2 = <b>${au(orbit.a)} AU</b>,  t = π √(a³/μ) = <b>${fixed(orbit.time / DAY, 1)} hari</b>` +
        `<br>sudut fase = 180° − 360° t / T<sub>${name}</sub> = <b>${fixed(phase, 1)}°</b>` +
        `<br>pembakaran dari orbit parkir = √(v<sub>∞</sub>² + 2μ<sub>Bumi</sub>/r) − √(μ<sub>Bumi</sub>/r) = ` +
        `${kms(hyperbolicPeriapsisSpeed(vInf, rPark))} − ${kms(circularSpeed(MU_EARTH, rPark))} = <b>${kms(departureBurn(vInf, rPark))} km/s</b>`,
      items: [
        { label: 'Tahap sekarang', value: stage },
        { label: 'Laju wahana sekarang (terhadap Matahari)', value: kms(speed), unit: 'km/s' },
        { label: 'Jarak wahana dari Matahari sekarang', value: au(p.r), unit: 'AU' },
        { label: 'Setengah sumbu panjang elips (a)', value: au(orbit.a), unit: 'AU' },
        { label: 'Eksentrisitas elips (e)', value: fixed(orbit.e, 4) },
        { label: 'Lama transfer', value: fixed(orbit.time / DAY, 1), unit: 'hari' },
        { label: 'Laju orbit Bumi (v₁)', value: kms(orbit.v1), unit: 'km/s' },
        { label: `Laju orbit ${name} (v₂)`, value: kms(orbit.v2), unit: 'km/s' },
        { label: 'Laju elips saat berangkat', value: kms(orbit.vDepart), unit: 'km/s' },
        { label: 'Laju elips saat tiba', value: kms(orbit.vArrive), unit: 'km/s' },
        { label: 'Δv₁ terhadap Matahari', value: signedKms(orbit.dv1), unit: 'km/s' },
        { label: 'Δv₂ terhadap Matahari', value: signedKms(orbit.dv2), unit: 'km/s' },
        { label: 'Δv total terhadap Matahari', value: kms(orbit.total), unit: 'km/s' },
        { label: 'Sudut fase saat berangkat', value: `${fixed(phase, 1)}°` },
        { label: `Periode orbit ${name}`, value: fixed(targetPeriod / DAY, 1), unit: 'hari' },
        { label: 'Periode sinodis', value: fixed(synodicPeriod(earthPeriod, targetPeriod) / DAY, 1), unit: 'hari' },
        { label: 'Jari-jari orbit parkir (dari pusat Bumi)', value: km(rPark), unit: 'km' },
        { label: 'Laju sisa setelah lepas dari Bumi (v∞ = |Δv₁|)', value: kms(vInf), unit: 'km/s' },
        { label: 'Pembakaran dari orbit parkir', value: kms(departureBurn(vInf, rPark)), unit: 'km/s' },
      ],
      note:
        (phase < 0 ? `Sudut fase negatif: ${name} berada di belakang Bumi saat wahana berangkat, lalu menyusul karena bergerak lebih cepat. ` : `${name} berada di depan Bumi saat wahana berangkat. `) +
        (orbit.dv1 < 0 ? 'Tanda minus pada Δv berarti wahana diperlambat terhadap Matahari. ' : '') +
        `Animasi berulang dan dipercepat: 1 s di layar = ${fixed(rate / DAY, 1)} hari. Waktu berhenti sejenak saat berangkat dan saat tiba, karena pembakaran dianggap sesaat. Orbit dianggap lingkaran dan sebidang. ` +
        'Gravitasi planet tujuan dan pembakaran untuk masuk ke orbitnya (penangkapan) tidak dihitung, jadi angka ini bukan anggaran misi.',
      done: false,
    };
  }

  return {
    update(next: PlanetsValues) {
      values = next;
      setup();
      drawFixed();
      return draw();
    },
    tick(dt: number) {
      elapsed = (elapsed + dt) % (DEPART_SECONDS + FLIGHT_SECONDS + ARRIVE_SECONDS);
      return draw();
    },
    reset() {
      elapsed = 0;
      if (orbit) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
