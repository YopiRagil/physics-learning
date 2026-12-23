// Lanjut level: a normal shock in an ideal gas. Top: the flow through a duct in 3D, in the frame of the shock; columns of dots are packed closer behind the
// shock by exactly rho2/rho1 and the arrows are shorter by the same factor (mass conservation: rho1 u1 = rho2 u2). Played, the columns flow through the
// shock at those speeds and wobble by an amount that grows with sqrt(T) (the wobble is illustrative). Bottom: p2/p1,
// rho2/rho1 with its limit, T2/T1 and M2 against M1 on fixed axes, with the chosen point. Every number comes from normalShock() and
// densityLimit() in core/physics/mach.ts.
import { densityLimit, normalShock, type NormalShock } from '../../../core/physics/mach';
import { formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, cleanMach, fixed, line, mountSvg, px, rich, sig4 } from './view';

export interface ShockValues {
  /** Upstream Mach number. */
  mach: number;
  /** Ratio of specific heats, as the choice value ('1.4', '1.67', '1.3'). */
  gamma: string;
}

/** Duct in 3D, px: half length, half height and half depth around the shock in the middle; `y` is the screen height of its axis. */
const FLOW = { y: 66, half: 184, up: 20, deep: 17 };
const PLOT_Y = 146;
const PLOT_H = 96;
const PLOT_W = 98;
const M_MIN = 1;
const M_MAX = 5;
const DOT_SPACING = 26;
const ARROW_LENGTH = 104;
/** Speed of the gas before the shock on screen, px/s, and size of the wobble at temperature T1, px. */
const FLOW_SPEED = 60;
const WOBBLE = 0.8;

interface Curve {
  color: string;
  /** Radius of the dot at the chosen M1; smaller for a dot drawn over another one. */
  dot?: number;
  pick: (s: NormalShock) => number;
}

export function createScene(host: HTMLElement): Scene<ShockValues> {
  const { root, svg } = mountSvg(host, 'Aliran gas melewati gelombang kejut tegak, dan grafik perbandingan tekanan, massa jenis, suhu, serta bilangan Mach di belakang kejut terhadap M1');
  const layer = svgEl('g');
  svg.append(layer);
  const flow = createPicture3d(svg, { cx: 200, cy: FLOW.y, scale: 1, yaw: 0.1, pitch: 0.32 }, (view) => {
    const { half, up, deep } = FLOW;
    const mach = cleanMach(values.mach);
    const shock = normalShock(mach, Number(values.gamma));
    const none = mach === 1;
    // floor and far wall of the duct, and the edges of its near side
    view.face([[-half, -up, -deep], [half, -up, -deep], [half, up, -deep], [-half, up, -deep]], '#1e293b', { bias: BEHIND });
    view.face([[-half, -up, deep], [half, -up, deep], [half, -up, -deep], [-half, -up, -deep]], '#334155', { bias: BEHIND });
    for (const [y, z] of [[up, deep], [up, -deep], [-up, deep]]) view.line([[-half, y, z], [half, y, z]], '#64748b', 1, { bias: BEHIND / 2 });
    for (const x of [-half, half]) view.line([[x, -up, deep], [x, up, deep], [x, up, -deep], [x, -up, -deep], [x, -up, deep]], '#64748b', 1, { bias: BEHIND / 2 });

    // one column is four dots around the axis
    const dots = (cx: number, column: number, wobble: number) => {
      [[13, -9], [6, 9], [-6, -9], [-13, 9]].forEach(([y, z], row) => {
        const angle = column * 2.4 + row * 1.7;
        const jx = time ? wobble * Math.sin(time * 17 + angle) : 0;
        const jy = time ? wobble * Math.cos(time * 23 + angle * 1.3) : 0;
        const dot: Vec3 = [Math.min(half - 2, Math.max(2 - half, cx + jx)), y + jy, z];
        view.line([dot, dot], COLORS.density, 3.4);
      });
    };
    // `moved` columns have crossed the shock since the start; the same number crosses per second on both sides
    const moved = 0.5 + (time * FLOW_SPEED) / DOT_SPACING;
    const part = moved % 1;
    const crossed = Math.floor(moved);
    for (let k = 1; (k - part) * DOT_SPACING < half - 3; k += 1) dots(-(k - part) * DOT_SPACING, k + crossed, WOBBLE);
    const packed = DOT_SPACING / shock.density;
    for (let k = 0; 3 + (k + part) * packed < half - 3; k += 1) dots(3 + (k + part) * packed, crossed - k, WOBBLE * Math.sqrt(shock.temperature));
    view.arrow([-150, 0, 0], [-150 + ARROW_LENGTH, 0, 0], COLORS.machAfter, 3, { bias: 100 });
    view.arrow([50, 0, 0], [50 + ARROW_LENGTH / shock.density, 0, 0], COLORS.machAfter, 3, { bias: 100 });

    const wall: Vec3[] = [[0, -up - 3, deep + 3], [0, up + 3, deep + 3], [0, up + 3, -deep - 3], [0, -up - 3, -deep - 3]];
    if (!none) view.face(wall, COLORS.shock, { opacity: 0.45, bias: 60 });
    view.line([...wall, wall[0]], COLORS.shock, none ? 1.2 : 2.4, { bias: 61, dash: none ? '3 3' : undefined });
  }, 'mc-halo', { yaw: 0.1, pitch: [0.12, 0.42] });
  let readout: Readout;
  let values: ShockValues;
  let time: number = 0; // s since Mulai

  function plot(x: number, yMax: number, ticks: number[], curves: Curve[], mach: number, gamma: number, limit?: number): void {
    const bottom = PLOT_Y + PLOT_H;
    const sx = (m: number) => x + ((m - M_MIN) / (M_MAX - M_MIN)) * PLOT_W;
    const sy = (value: number) => bottom - (value / yMax) * PLOT_H;
    layer.append(svgEl('rect', { class: 'mc-frame', x, y: PLOT_Y, width: PLOT_W, height: PLOT_H }));
    for (const tick of ticks) rich(layer, 'mc-small', x - 3, sy(tick) + 3, formatNumber(tick, 1), 'end');
    for (const m of [1, 2, 3, 4, 5]) rich(layer, 'mc-small', sx(m), bottom + 11, String(m), 'middle');
    rich(layer, 'mc-small', x + PLOT_W / 2, bottom + 23, 'M_{1}', 'middle');
    line(layer, 'mc-guide', sx(mach), PLOT_Y, sx(mach), bottom);
    if (limit !== undefined) {
      layer.append(svgEl('line', { x1: x, x2: x + PLOT_W, y1: px(sy(limit)), y2: px(sy(limit)), stroke: COLORS.density, 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
      rich(layer, 'mc-small', x + 3, sy(limit) - 4, `batas ${fixed(limit, 2)}`, 'start', COLORS.density);
    }
    for (const { color, pick } of curves) {
      const points: string[] = [];
      for (let i = 0; i <= 80; i += 1) {
        const m = M_MIN + (i / 80) * (M_MAX - M_MIN);
        points.push(`${px(sx(m))},${px(sy(pick(normalShock(m, gamma))))}`);
      }
      layer.append(svgEl('polyline', { class: 'mc-curve', stroke: color, points: points.join(' ') }));
    }
    for (const { color, pick, dot = 4 } of curves) {
      layer.append(svgEl('circle', { cx: px(sx(mach)), cy: px(sy(pick(normalShock(mach, gamma)))), r: dot, fill: color, stroke: '#0f172a', 'stroke-width': 1.3 }));
    }
  }

  const render = (): Readout => {
    const mach = cleanMach(values.mach);
    const gamma = Number(values.gamma);
    const shock = normalShock(mach, gamma);
    const limit = densityLimit(gamma);
    const none = mach === 1;
    const m1 = fixed(mach, 1);
    const g = formatNumber(gamma, 2);
    const p = sig4(shock.pressure);
    const rho = sig4(shock.density);
    const temp = sig4(shock.temperature);
    const m2 = sig4(shock.machAfter);
    layer.replaceChildren();

    // flow through the shock
    flow.redraw();
    const [x, width] = [8, 384];
    rich(layer, 'mc-strong', x, 14, `1: sebelum, M_{1} = ${m1}`);
    rich(layer, 'mc-small', x, 28, none ? 'tepat di laju bunyi' : 'supersonik');
    rich(layer, 'mc-strong', x + width, 14, `2: sesudah, M_{2} = ${m2}`, 'end', COLORS.machAfter);
    rich(layer, 'mc-small', x + width, 28, none ? 'tidak berubah' : 'subsonik, lebih rapat dan panas', 'end');
    rich(layer, 'mc-small', 200, 107, none ? 'tidak ada lompatan pada M_{1} = 1' : 'muka kejut (diam); gas mengalir ke kanan', 'middle', COLORS.shock);

    // graphs
    const [xa, xb, xc] = [28, 160, 294];
    rich(layer, 'mc-strong', xa, 139, `p_{2}/p_{1} = ${p}`, 'start', COLORS.pressure);
    rich(layer, 'mc-strong', xb, 126, `ρ_{2}/ρ_{1} = ${rho}`, 'start', COLORS.density);
    rich(layer, 'mc-strong', xb, 139, `T_{2}/T_{1} = ${temp}`, 'start', COLORS.temperature);
    rich(layer, 'mc-strong', xc, 139, `M_{2} = ${m2}`, 'start', COLORS.machAfter);
    plot(xa, 35, [0, 10, 20, 30], [{ color: COLORS.pressure, pick: (s) => s.pressure }], mach, gamma);
    plot(xb, 10, [0, 2, 4, 6, 8, 10], [
      { color: COLORS.density, dot: 5.5, pick: (s) => s.density },
      { color: COLORS.temperature, dot: 3, pick: (s) => s.temperature },
    ], mach, gamma, limit);
    plot(xc, 1.1, [0, 0.5, 1], [{ color: COLORS.machAfter, pick: (s) => s.machAfter }], mach, gamma);
    rich(layer, 'mc-small', 200, 280, `Gas ideal, γ = ${g}. Kerapatan titik: massa jenis. Panah: laju. Goyangan: suhu (skema).`, 'middle');
    rich(layer, 'mc-small', 200, 292, 'Garis putus-putus biru: batas ρ_{2}/ρ_{1} untuk M_{1} sangat besar.', 'middle');

    readout = {
      formulaHtml:
        `p<sub>2</sub>/p<sub>1</sub> = 1 + (2γ/(γ + 1)) (M<sub>1</sub><sup>2</sup> − 1) = <b>${p}</b>` +
        `<br>ρ<sub>2</sub>/ρ<sub>1</sub> = (γ + 1) M<sub>1</sub><sup>2</sup> / ((γ − 1) M<sub>1</sub><sup>2</sup> + 2) = <b>${rho}</b>` +
        `<br>T<sub>2</sub>/T<sub>1</sub> = (p<sub>2</sub>/p<sub>1</sub>) / (ρ<sub>2</sub>/ρ<sub>1</sub>) = <b>${temp}</b>` +
        `<br>M<sub>2</sub> = √[((γ − 1) M<sub>1</sub><sup>2</sup> + 2) / (2γ M<sub>1</sub><sup>2</sup> − (γ − 1))] = <b>${m2}</b>`,
      items: [
        { label: 'Bilangan Mach sebelum kejut (M₁)', value: m1 },
        { label: 'Perbandingan kalor jenis (γ)', value: g },
        { label: 'Perbandingan tekanan (p₂/p₁)', value: p },
        { label: 'Perbandingan massa jenis (ρ₂/ρ₁)', value: rho },
        { label: 'Perbandingan suhu mutlak (T₂/T₁)', value: temp },
        { label: 'Bilangan Mach sesudah kejut (M₂)', value: m2 },
        { label: 'Batas ρ₂/ρ₁ untuk M₁ sangat besar', value: fixed(limit, 2) },
      ],
      note: `${none ? 'Pada M₁ = 1 semua perbandingan bernilai 1: tidak ada kejut. ' : ''}Semua perbandingan tidak bersatuan; suhu dihitung dalam kelvin. Modelnya aliran satu dimensi gas ideal dengan γ tetap. Pada M₁ tinggi (sekitar 5 ke atas) gas nyata mulai menyimpang, jadi angka di ujung kanan grafik hanya hasil model.`,
    };
    return readout;
  };

  return {
    update(next: ShockValues) {
      values = next;
      time = 0;
      return render();
    },
    tick(dt) {
      time = time + dt;
      return render();
    },
    reset() {
      time = 0;
      flow.resetView();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
