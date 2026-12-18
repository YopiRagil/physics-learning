// Lanjut level: a small sphere is released from rest in a viscous fluid. By Stokes' law it approaches the terminal speed
// v_t = 2 r^2 (rho_s - rho_f) g / (9 eta) as v(t) = v_t (1 - e^(-t/tau)), tau = 2 rho_s r^2 / (9 eta). One run lasts 5 time
// constants and then stops (Mulai/Ulang). The Reynolds number Re = rho_f v_t 2r / eta tells whether Stokes' law applies; when
// Re > 1 the scene says clearly that the numbers are only what the formula gives. The ball and the graph are normalized (the
// ball always travels the same drawn distance in one run and the graph runs to v_t), so they never show a real speed.
import { formatFixed, formatNumber } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { reynoldsNumber, stokesSpeedAt, stokesTimeConstant, terminalSpeed } from '../../../core/physics/surface';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS, FLUID_COLORS, SPHERE_COLORS, addText, createArrow, dimensionless, findFluid, findSphere, mountSvg, pointsAttr,
  prefixOf, prefixed, sampleRange, sig3, withPrefix,
} from './view';

const RUN_TAUS = 5;
const REAL_SECONDS = 10; // real seconds a full run takes on screen
const MARKERS = [1, 3, 5];
const TUBE = { x0: 30, x1: 110, top: 36, bottom: 290 };
const BALL_X = (TUBE.x0 + TUBE.x1) / 2;
const BALL_START = 70;
const BALL_END = 236;
const ARROW_MAX = 48; // px for the weight
const GRAPH = { x0: 184, x1: 384, y0: 48, y1: 148 };

export interface StokesValues {
  /** id of a sphere in SPHERES */
  sphere: string;
  /** mm */
  radius: number;
  /** id of a fluid in FLUIDS */
  fluid: string;
}

/** Pure physics for this scene: speeds in m/s, time constant in s, Reynolds number dimensionless. */
export function computeStokes({ sphere, radius, fluid }: StokesValues) {
  const s = findSphere(sphere);
  const f = findFluid(fluid);
  const r = radius / 1000;
  const terminal = terminalSpeed(r, s.density, f.density, f.viscosity);
  const tau = stokesTimeConstant(r, s.density, f.viscosity);
  return { s, f, r, terminal, tau, reynolds: reynoldsNumber(f.density, terminal, r, f.viscosity) };
}

/** Drawn fraction of the run's fall distance at a fraction u of the run: the integral of v(t), normalized (drawing only). */
function fallFraction(u: number): number {
  const g = (x: number) => x - 1 + Math.exp(-x);
  return g(RUN_TAUS * u) / g(RUN_TAUS);
}

function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  return `Waktu pada layar berjalan ${formatNumber(factor, factor >= 10 ? 0 : 1)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu menurut rumus supaya gerakannya mudah diikuti.`;
}

const fmt = (v: number) => v.toFixed(1);

export function createScene(host: HTMLElement): Scene<StokesValues> {
  const { root, svg } = mountSvg(host, 'Bola jatuh di dalam tabung berisi fluida kental, grafik laju terhadap waktu, dan bilangan Reynolds');
  const caption = addText(svg, 'sf-muted', 10, 14, '');
  const timeLabel = addText(svg, 'sf-strong', 392, 14, '', 'end');

  // tube of fluid
  const fluidRect = svgEl('rect', { x: TUBE.x0, y: TUBE.top + 8, width: TUBE.x1 - TUBE.x0, height: TUBE.bottom - TUBE.top - 8, opacity: 0.3 });
  svg.append(
    fluidRect,
    svgEl('polyline', { class: 'sf-glass', points: `${TUBE.x0},${TUBE.top} ${TUBE.x0},${TUBE.bottom} ${TUBE.x1},${TUBE.bottom} ${TUBE.x1},${TUBE.top}` }),
  );
  const ball = svgEl('circle', { cx: BALL_X, stroke: '#0f172a', 'stroke-width': 1 });
  svg.append(ball);
  const arrows = svgEl('g');
  svg.append(arrows);
  const setWeight = createArrow(arrows, COLORS.weight, 4);
  const setBuoyancy = createArrow(arrows, COLORS.buoyancy, 4);
  const setDrag = createArrow(arrows, COLORS.drag, 4);

  // graph of v(t), time in units of the run (5 tau)
  const { x0, x1, y0, y1 } = GRAPH;
  const gx = (u: number) => x0 + u * (x1 - x0);
  const gy = (fraction: number) => y1 - fraction * (y1 - y0);
  const vTitle = addText(svg, 'sf-muted', x0, y0 - 10, '');
  svg.append(svgEl('polyline', { class: 'sf-axis', points: `${x0},${y0 - 4} ${x0},${y1} ${x1 + 4},${y1}` }));
  const tickLabels = [0, 0.5, 1].map((f) => {
    svg.append(svgEl('line', { class: f === 0 ? 'sf-axis' : 'sf-grid', x1: x0, x2: x1, y1: gy(f), y2: gy(f) }));
    return addText(svg, 'sf-muted', x0 - 5, gy(f) + 3.5, '', 'end');
  });
  addText(svg, 'sf-muted', x0, y1 + 14, '0', 'middle');
  for (const k of MARKERS) {
    const x = gx(k / RUN_TAUS);
    svg.append(svgEl('line', { class: 'sf-guide', x1: x, x2: x, y1: y0, y2: y1 }));
    addText(svg, 'sf-muted', x, y1 + 14, `${k}τ`, k === RUN_TAUS ? 'end' : 'middle');
  }
  const markerTimes = addText(svg, 'sf-muted', x1, y1 + 28, '', 'end');
  const ghost = svgEl('polyline', { class: 'sf-ghost' });
  const solid = svgEl('polyline', { class: 'sf-curve' });
  const dot = svgEl('circle', { r: 4.5, stroke: '#0f172a', 'stroke-width': 1.5 });
  svg.append(ghost, solid, dot);

  // Reynolds number and the validity check
  const reLabel = addText(svg, 'sf-strong', x0 - 8, 200, '');
  const status1 = addText(svg, 'sf-ok', x0 - 8, 216, '');
  const status2 = addText(svg, 'sf-ok', x0 - 8, 230, '');
  // legend of the force arrows
  const legend: [string, string][] = [
    [COLORS.weight, 'berat bola'],
    [COLORS.buoyancy, 'gaya apung'],
    [COLORS.drag, 'gaya hambat Stokes 6πηrv'],
  ];
  legend.forEach(([color, text], i) => {
    const y = 252 + i * 15;
    svg.append(svgEl('rect', { x: x0 - 8, y: y - 8, width: 10, height: 8, fill: color }));
    addText(svg, 'sf-muted', x0 + 8, y, text);
  });

  let values: StokesValues;
  let model = computeStokes({ sphere: 'steel', radius: 2, fluid: 'glycerol' });
  let t = 0;
  let done = false;
  let rate = 1;

  function draw(): void {
    const { terminal, tau } = model;
    const time = Math.min(t, RUN_TAUS * tau);
    const u = time / (RUN_TAUS * tau);
    const ratio = stokesSpeedAt(terminal, tau, time) / terminal;
    const count = Math.max(1, Math.round(u * 100));
    solid.setAttribute('points', pointsAttr(sampleRange((s) => stokesSpeedAt(terminal, tau, s * RUN_TAUS * tau) / terminal, 0, u, count), gx, gy));
    dot.setAttribute('cx', fmt(gx(u)));
    dot.setAttribute('cy', fmt(gy(ratio)));
    const y = BALL_START + fallFraction(u) * (BALL_END - BALL_START);
    ball.setAttribute('cy', fmt(y));
    const buoyFraction = model.f.density / model.s.density;
    setWeight(BALL_X, y, BALL_X, y + ARROW_MAX);
    setBuoyancy(BALL_X - 14, y, BALL_X - 14, y - ARROW_MAX * buoyFraction);
    setDrag(BALL_X + 14, y, BALL_X + 14, y - ARROW_MAX * (1 - buoyFraction) * ratio);
    timeLabel.textContent = `t = ${prefixed(time, 's')}`;
  }

  function layout(): void {
    model = computeStokes(values);
    const { s, f, terminal, tau, reynolds } = model;
    const valid = reynolds <= 1;
    rate = (RUN_TAUS * tau) / REAL_SECONDS;
    fluidRect.setAttribute('fill', FLUID_COLORS[f.id]);
    ball.setAttribute('r', fmt(4 + values.radius * 1.6));
    ball.setAttribute('fill', SPHERE_COLORS[s.id]);
    caption.textContent = `Bola ${s.name.toLowerCase()} r = ${formatFixed(values.radius, 1)} mm di dalam ${f.name.toLowerCase()}`;
    const [factor, prefix] = prefixOf(terminal);
    vTitle.textContent = `v (${prefix}m/s)${valid ? '' : ' — hasil rumus saja'}`;
    tickLabels[0].textContent = '0';
    tickLabels[1].textContent = sig3(terminal / factor / 2);
    tickLabels[2].textContent = sig3(terminal / factor);
    markerTimes.textContent = `τ = ${prefixed(tau, 's')}`;
    const color = valid ? COLORS.curve : COLORS.warn;
    ghost.setAttribute('stroke', color);
    ghost.setAttribute('points', pointsAttr(sampleRange((x) => stokesSpeedAt(terminal, tau, x * RUN_TAUS * tau) / terminal, 0, 1, 100), gx, gy));
    solid.setAttribute('stroke', color);
    dot.setAttribute('fill', color);
    reLabel.textContent = `Re = ρf v 2r / η = ${dimensionless(reynolds)}`;
    const cls = valid ? 'sf-ok sf-halo' : 'sf-warn sf-halo';
    status1.setAttribute('class', cls);
    status2.setAttribute('class', cls);
    status1.textContent = valid ? 'Re ≤ 1: rumus Stokes dapat dipakai' : 'Re > 1: rumus Stokes tidak berlaku';
    status2.textContent = valid ? (reynolds > 0.1 ? '(perkiraan kasar, bisa meleset sekitar 10%)' : '(aliran lambat dan teratur)') : 'di sini: v hanya hasil rumus';
  }

  function readout(): Readout {
    const { s, f, r, terminal, tau, reynolds } = model;
    const valid = reynolds <= 1;
    const time = Math.min(t, RUN_TAUS * tau);
    const v = stokesSpeedAt(terminal, tau, time);
    done = t >= RUN_TAUS * tau;
    const rText = formatNumber(r, 4);
    const eta = formatNumber(f.viscosity, 4);
    const items: Readout['items'] = [
      { label: 'Massa jenis bola (ρb)', value: formatNumber(s.density, 0), unit: 'kg/m³' },
      { label: 'Massa jenis fluida (ρf)', value: formatNumber(f.density, 0), unit: 'kg/m³' },
      { label: 'Viskositas fluida (η)', value: eta, unit: 'Pa·s' },
      { label: 'Jari-jari bola (r)', value: formatFixed(values.radius, 1), unit: 'mm' },
      { label: valid ? 'Laju terminal (vt)' : 'Laju terminal menurut rumus Stokes (tidak berlaku)', value: sig3(terminal), unit: 'm/s' },
      { label: 'Konstanta waktu (τ)', ...withPrefix(tau, 's') },
      { label: 'Waktu (t)', ...withPrefix(time, 's') },
      { label: 'Waktu dalam τ (t / τ)', value: formatNumber(time / tau, 2), unit: 'τ' },
      { label: 'Laju saat ini (v)', value: sig3(v), unit: 'm/s' },
      { label: 'v / vt', value: formatNumber((100 * v) / terminal, 1), unit: '%' },
      { label: 'Bilangan Reynolds (Re)', value: dimensionless(reynolds) },
      { label: 'Rumus Stokes berlaku?', value: valid ? 'ya (Re ≤ 1)' : 'tidak (Re > 1)' },
    ];
    let note = valid
      ? `Bola dilepas dari diam pada t = 0. Berat dikurangi gaya apung memberi gaya total ke bawah; gaya hambat 6πηrv naik bersama laju sampai ketiganya seimbang, lalu bola jatuh dengan laju tetap vt. Setelah 1τ laju mencapai 63,2% vt, setelah 5τ 99,3%. ${reynolds > 0.1 ? 'Re di bawah 1, jadi rumus Stokes masih perkiraan yang wajar; makin kecil Re, makin tepat.' : 'Re jauh di bawah 1: aliran di sekitar bola lambat dan teratur, keadaan yang dianggap oleh rumus Stokes.'}`
      : `Re = ${dimensionless(reynolds)} lebih besar dari 1: aliran di sekitar bola tidak lagi lambat dan teratur, dan gaya hambat nyata lebih besar daripada 6πηrv. Rumus Stokes tidak berlaku di sini. Angka vt, τ, dan grafik hanyalah hasil memasukkan angka ke rumus, bukan laju nyata; bola nyata jatuh lebih lambat daripada angka ini.`;
    note += ' Gerak bola dan grafik digambar ternormalkan (grafik selalu sampai vt dan bola selalu menempuh jarak gambar yang sama dalam 5τ), jadi tidak menunjukkan laju nyata. Panah gaya digambar relatif terhadap berat bola. Massa jenis dan viskositas adalah nilai buku teks yang dibulatkan (sekitar 20 °C); tabung dianggap jauh lebih lebar daripada bola.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk melepas bola. ${note}`;
    if (done) note = `Selesai (5τ). ${note}`;
    return {
      formulaHtml:
        `v<sub>t</sub> = 2 r² (ρ<sub>b</sub> − ρ<sub>f</sub>) g / (9 η) = 2 × ${rText}² × (${formatNumber(s.density, 0)} − ${formatNumber(f.density, 0)}) × ${formatFixed(STANDARD_GRAVITY, 5)} / (9 × ${eta}) = <b>${sig3(terminal)} m/s</b><br>` +
        `τ = 2 ρ<sub>b</sub> r² / (9 η) = <b>${prefixed(tau, 's')}</b>, v(t) = v<sub>t</sub> (1 − e<sup>−t/τ</sup>)<br>` +
        `Re = ρ<sub>f</sub> v<sub>t</sub> 2r / η = ${formatNumber(f.density, 0)} × ${sig3(terminal)} × ${formatNumber(2 * r, 4)} / ${eta} = <b>${dimensionless(reynolds)}</b>` +
        (valid ? '' : ' &gt; 1: <b>rumus Stokes tidak berlaku</b>'),
      items,
      note,
      done,
    };
  }

  return {
    update(next: StokesValues) {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt * rate;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
