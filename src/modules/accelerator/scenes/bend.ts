// Menengah level: a bending magnet whose field must grow with the momentum, and two beams that meet head-on set against one
// beam on a proton at rest.
import { beamForFixedTarget, bentMomentum, colliderEnergy, fixedTargetEnergy, joules, REST, speedGap, speedShare, totalEnergy } from '../../../core/physics/accelerator';
import { formatNumber, formatSci } from '../../../core/format';
import { niceMax } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, curvedBlock, energyText, GRAPH, onRing, stage } from './view';

interface Values {
  mode: 'bend' | 'collide';
  field: number; // T
  radius: number; // km
}

const START = 0.064; // injection field as a part of the final one, like 450 GeV of 7 TeV
const RAMP = 8;
const DRAWN = 130; // drawn bending radius
const HALF = 0.62; // half of the drawn arc, rad
const CENTRE: Vec3 = [0, 0, -DRAWN * 0.9];
const MEET = 1.4;
const LOOP = 4;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.15, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Proton dibelokkan magnet yang medannya terus naik, atau dua cara menabrakkan proton', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.12, 1.1] });
  let v: Values = { mode: 'bend', field: 8.3, radius: 2.8 };
  let time: number | null = null;

  const bend = (final: number): Readout => {
    const part = time === null ? 1 : Math.min(1, START + ((1 - START) * time) / RAMP);
    const field = v.field * part;
    const momentum = final * part;
    const speed = speedShare(momentum, REST.proton);
    const gap = speedGap(momentum, REST.proton);
    const at = (angle: number, y = 0): Vec3 => {
      const [x, , z] = onRing(DRAWN, Math.PI / 2 - angle);
      return [x, y, z + CENTRE[2]];
    };
    const slab = (y: [number, number], color: string, opacity: number, bias: number) => curvedBlock(view, [DRAWN - 22, DRAWN + 22], [Math.PI / 2 - HALF * 0.8, Math.PI / 2 + HALF * 0.8], y, color, { opacity, bias, centre: CENTRE, parts: 8 });
    slab([-32, -20], '#1d4ed8', 0.95, -200);
    slab([20, 32], COLORS.pole, 0.35, 200);
    for (const a of [-0.36, -0.12, 0.12, 0.36]) view.arrow(at(a, 19), at(a, 19 - 36 * Math.max(0.14, part)), COLORS.field, 2.6, { bias: 40 });
    const path = Array.from({ length: 41 }, (_, i) => at(-HALF * 1.15 + (HALF * 2.3 * i) / 40));
    view.line(path, COLORS.good, 2, { bias: 60 });
    // the same momentum in the field of the start: radius grows by the same factor
    if (part > START * 1.6) {
      const factor = part / START;
      const a0 = -HALF * 0.8;
      const [x0, , z0] = at(a0);
      const lost = Array.from({ length: 21 }, (_, i): Vec3 => {
        const s = (DRAWN * 1.5 * HALF * i) / 20;
        const turn = a0 + s / DRAWN / factor;
        const mean = (a0 + turn) / 2;
        return [x0 + s * Math.cos(mean), 0, z0 - s * Math.sin(mean)];
      });
      view.line(lost, COLORS.warn, 1.6, { dash: '5 4', bias: 60 });
    }
    const run = time === null ? 0.5 : (time * 0.9) % 1;
    const a = -HALF * 1.15 + HALF * 2.3 * run;
    const p = at(a);
    view.ball(p, 5.5, COLORS.one, { bias: 280 });
    if (Math.abs(a) < HALF * 0.8) view.arrow(p, [p[0] - 30 * Math.sin(a), p[1], p[2] - 30 * Math.cos(a)], COLORS.light, 3, { bias: 270 });
    view.paint(kit.layer);

    const { x, y, width, height } = GRAPH;
    const X = (u: number) => x + (width * (u - START)) / (1 - START);
    const Y = (value: number) => y + height * (1 - value);
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'laju dan momentum', 'k-muted');
    kit.line(x, Y(1), x + width, Y(1), COLORS.grey, 1, '3 3');
    kit.text(x - 5, Y(1) + 3.5, '1', 'k-muted', 'end');
    kit.text(x - 5, Y(0.5) + 3.5, '0,5', 'k-muted', 'end');
    kit.text(x, y + height + 14, 'masuk', 'k-muted', 'middle');
    kit.text(x + width, y + height + 14, 'penuh', 'k-muted', 'end');
    kit.text(x + width / 2, y + height + 28, 'medan dinaikkan', 'k-muted', 'middle');
    const speeds = Array.from({ length: 41 }, (_, i) => START + ((1 - START) * i) / 40).map((u) => `${X(u).toFixed(1)} ${Y(speedShare(final * u, REST.proton)).toFixed(1)}`);
    kit.path(`M ${speeds.join(' L ')}`, COLORS.one, 2.2);
    kit.line(X(START), Y(START), X(1), Y(1), COLORS.good, 2.2);
    kit.circle(X(part), Y(speed), 4, COLORS.one, '#0f172a');
    kit.circle(X(part), Y(part), 4, COLORS.good, '#0f172a');
    kit.text(326, 240, 'biru: v/c', 'k-muted', 'middle', COLORS.one);
    kit.text(326, 254, 'hijau: momentum', 'k-muted', 'middle', COLORS.good);
    kit.text(12, 18, `Momentum ${energyText(momentum)}/c`, 'k-strong');
    kit.text(388, 18, `B = ${formatNumber(field, 2)} T`, 'k-strong', 'end', COLORS.field);
    kit.text(12, 34, `r = ${formatNumber(v.radius, 1)} km, v = c − ${gapText(gap)}`, 'k-text');
    kit.text(200, 272, part < 1 ? 'Medan naik seirama momentum, jadi jalurnya tetap' : 'Medan penuh: momentumnya tidak bisa dinaikkan lagi', 'k-strong', 'middle', part < 1 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Panah kuning: gaya. Jingga putus-putus: jalur bila medannya tidak dinaikkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `p = 0,2998 B r = 0,2998 × ${formatNumber(field, 2)} T × ${formatNumber(v.radius * 1000, 0)} m = <b>${energyText(momentum)}/c</b>`,
      items: [
        { label: 'Energi total', value: `${energyText(totalEnergy(momentum, REST.proton))} (${formatSci(joules(totalEnergy(momentum, REST.proton)), 2)} J)` },
        { label: 'Faktor Lorentz γ', value: formatNumber(totalEnergy(momentum, REST.proton) / REST.proton, momentum > 100 ? 0 : 1) },
        { label: 'Tertinggal dari cahaya tiap 1 km', value: lagText(gap * 1000) },
      ],
      note: 'Partikelnya proton. Jari-jari r adalah jari-jari lengkung di dalam magnet. Lengkungan di gambar tidak sesuai skala.',
    };
  };

  const collide = (final: number): Readout => {
    const beam = totalEnergy(final, REST.proton);
    const both = colliderEnergy(beam);
    const still = fixedTargetEnergy(beam);
    const age = time === null ? LOOP - 1.2 : time % LOOP;
    const after = Math.max(0, age - MEET);
    const reach = Math.min(1, after / 1);
    const [top, low] = [44, -40];
    const far = 96 * (1 - Math.min(1, age / MEET));
    view.line([[-100, top, 0], [100, top, 0]], COLORS.grey, 1, { opacity: 0.5, bias: -50 });
    view.line([[-100, low, 0], [100, low, 0]], COLORS.grey, 1, { opacity: 0.5, bias: -50 });
    if (!after) {
      view.ball([-far - 5, top, 0], 6, COLORS.one, { bias: 20 });
      view.ball([far + 5, top, 0], 6, COLORS.two, { bias: 20 });
      view.ball([-far - 5, low, 0], 6, COLORS.one, { bias: 20 });
      view.ball([5, low, 0], 6, COLORS.grey, { bias: 20 });
    } else {
      for (let k = 0; k < 26; k += 1) {
        const cos = 1 - (2 * (k + 0.5)) / 26;
        const turn = k * 2.4;
        const sin = Math.sqrt(1 - cos ** 2);
        view.line([[0, top, 0], [46 * reach * cos, top + 34 * reach * sin * Math.cos(turn), 46 * reach * sin * Math.sin(turn)]], k % 2 ? COLORS.one : COLORS.light, 1.5);
      }
      for (let k = 0; k < 7; k += 1) {
        const turn = k * 2.4;
        const wide = 4 + 1.6 * k;
        view.line([[0, low, 0], [100 * reach, low + wide * reach * Math.cos(turn), wide * reach * Math.sin(turn)]], k % 2 ? COLORS.one : COLORS.light, 1.5);
      }
    }
    view.paint(kit.layer);
    kit.text(12, 64, 'dua berkas diadu', 'k-text');
    kit.text(12, 160, 'sasaran diam', 'k-text');

    const scale = beam >= 1000 ? 1000 : 1;
    const xMax = niceMax((beam * 1.2) / scale);
    const { X, Y } = axes(kit, GRAPH, xMax, 2 * xMax, `energi berkas (${scale === 1000 ? 'TeV' : 'GeV'})`, 'energi untuk partikel baru');
    kit.line(X(0), Y(0), X(xMax), Y(2 * xMax), COLORS.good, 2.2);
    kit.path(`M ${Array.from({ length: 31 }, (_, i) => (xMax * (i + 0.2)) / 30.2).map((e) => `${X(e).toFixed(1)} ${Y(fixedTargetEnergy(e * scale) / scale).toFixed(1)}`).join(' L ')}`, COLORS.warn, 2.2);
    kit.circle(X(beam / scale), Y(both / scale), 4, COLORS.good, '#0f172a');
    kit.circle(X(beam / scale), Y(still / scale), 4, COLORS.warn, '#0f172a');
    kit.text(326, 240, 'hijau: diadu', 'k-muted', 'middle', COLORS.good);
    kit.text(326, 254, 'jingga: sasaran diam', 'k-muted', 'middle', COLORS.warn);
    kit.text(12, 18, `Tiap berkas ${energyText(beam)}`, 'k-strong');
    kit.text(388, 18, `diadu: ${energyText(both)}`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `sasaran diam: ${energyText(still)}`, 'k-text', 'start', COLORS.warn);
    kit.text(200, 272, after ? `Diadu memberi ${formatNumber(both / still, both / still < 10 ? 1 : 0)} kali lebih banyak energi` : 'Berkasnya sama, cara menabraknya berbeda', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Pada sasaran diam, sebagian besar energi terbawa maju.', 'k-muted', 'middle');
    return {
      formulaHtml: `diadu: W = 2E = <b>${energyText(both)}</b>; sasaran diam: W ≈ √(2 E m c²) = <b>${energyText(still)}</b>`,
      items: [{ label: 'Berkas untuk menyamainya dengan sasaran diam', value: energyText(beamForFixedTarget(both)) }],
      note: 'W adalah energi menurut pengamat yang melihat jumlah momentumnya nol. Pada proton, tiap tabrakan hanya melibatkan sebagian energi itu, karena yang bertabrakan adalah kuark dan gluonnya. Bentuk semburannya hanya gambaran.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const final = bentMomentum(v.field, v.radius * 1000);
    return v.mode === 'bend' ? bend(final) : collide(final);
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}

/** The gap to the speed of light, in m/s. */
function gapText(gap: number): string {
  const slower = gap * 299792458;
  return slower >= 1000 ? `${formatNumber(slower / 1000, 0)} km/s` : `${formatNumber(slower, slower < 10 ? 2 : 0)} m/s`;
}
function lagText(m: number): string {
  return m >= 1 ? `${formatNumber(m, 1)} m` : m >= 1e-3 ? `${formatNumber(m * 1e3, 1)} mm` : `${formatNumber(m * 1e6, m < 1e-5 ? 2 : 0)} µm`;
}
