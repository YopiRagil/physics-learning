// Menengah level: pulling one layer until it tears, a hanging strip against steel, and light passing through a stack of layers.
import { ABSORBED, AREAL_MASS, BOND, bondsOf, BREAK_TENSION, duel, passed, POISSON, sheet, strainAt, STIFF, tension, toGPa, tubeBonds, type Atom, type Compare } from '../../../core/physics/graphene';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, ease, GRAPH, molecule, part, runner, span, stage } from './view';

interface Values { topic: 'pull' | 'duel' | 'light'; load: number; compare: Compare; steel: number; layers: number }

const RAMP = 5; // s on screen until the full pull
const WIDTH = 0.01; // m, strip of the duel
const [LOW, DECADES] = [1e-4, 4]; // N, start and length of the load scale
const RISE = 2; // s on screen for one tenfold of load

const milli = (newton: number) => (newton >= 0.1 ? [formatNumber(newton, 2), 'N'] : [formatNumber(newton * 1000, 1), 'mN']);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.3, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Kekuatan grafena, perbandingan dengan baja, dan cahaya yang menembus lapisannya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.5, pitch: [0.14, 0.8] });
  const flat = sheet(0.6, 0.36).map(([x, y]): Atom => [x, 0, y]);
  const flatBonds = bondsOf(flat, BOND * 1.1);
  const ribbon = tubeBonds(4, 0, 0.92).map(([a, b]): [Vec3, Vec3] => [[(a[0] - 0.49) * 36, a[1] * -92, 0], [(b[0] - 0.49) * 36, b[1] * -92, 0]]);

  const pull = (v: Values, t: number): Readout => {
    const breakAt = v.load > BREAK_TENSION ? (RAMP * BREAK_TENSION) / v.load : Infinity;
    const broken = t >= breakAt;
    const load = broken ? 0 : Math.min(1, t / RAMP) * v.load;
    const strain = broken ? 0 : strainAt(load);
    const open = broken ? 10 + 14 * ease((t - breakAt) / 0.6) : 0;
    const k = 105;
    const place = ([x, , z]: Atom): Vec3 => [x * (1 + strain) * k + Math.sign(x) * open, 0, z * (1 - POISSON * strain) * k];
    molecule(view, flat.map(place), broken ? flatBonds.filter(([i, j]) => flat[i][0] * flat[j][0] > 0) : flatBonds, 3.6);
    const end = 0.6 * (1 + strain) * k + open;
    for (const side of [-1, 1]) {
      view.box([side * (end + 3), 0, 0], [8, 12, 86], '#475569', { bias: side * 10 });
      if (load > 0) view.arrow([side * (end + 8), 0, 0], [side * (end + 10 + load * 0.6), 0, 0], COLORS.light, 4, { bias: 20 });
    }
    view.paint(kit.layer);
    const { X, Y } = axes(kit, GRAPH, 30, 60, 'regangan (%)', 'tarikan (N/m)');
    kit.path(curve([[0, 0], [17.6, 60]].map(([a, b]) => [X(a), Y(b)])), COLORS.other, 1.2);
    kit.path(curve(span(0, 24.64).map((e) => [X(e), Y(tension(e / 100))])), COLORS.bond, 2.2);
    kit.circle(X(24.64), Y(BREAK_TENSION), 3, COLORS.bad);
    if (!broken) kit.circle(X(strain * 100), Y(load), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'garis lurus: 340 N/m tetap', 'k-muted', 'middle');
    const stress = toGPa(load);
    kit.text(12, 18, broken ? 'Lembaran putus' : `Tarikan ${formatFixed(load, 1)} N/m`, 'k-strong', 'start', broken ? COLORS.bad : undefined);
    kit.text(388, 18, broken ? 'tegangan 0 GPa' : `tegangan ${formatFixed(stress, 1)} GPa`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, broken ? 'batasnya 41,9 N/m' : `regangan ${formatFixed(strain * 100, 1)}%, digambar apa adanya`, 'k-text');
    kit.text(200, 272, broken ? 'Melewati 41,9 N/m: ikatannya putus' : load <= 0 ? 'Belum ditarik' : 'Bertahan: ikatan memanjang, belum ada yang putus', 'k-strong', 'middle', broken ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Berlaku untuk lembaran sangat kecil tanpa cacat.', 'k-muted', 'middle');
    const final = v.load > BREAK_TENSION;
    return {
      formulaHtml: `σ = tarikan / tebal = ${formatNumber(v.load, 0)} N/m / 0,335 nm = <b>${formatNumber(toGPa(v.load), 1)} GPa</b>${final ? ' (sudah putus sebelumnya)' : ''}`,
      items: [
        { label: 'Regangan akhir', value: final ? 'putus' : formatNumber(strainAt(v.load) * 100, 1), unit: final ? undefined : '%' },
        { label: 'Bila lurus terus (340 N/m)', value: formatNumber((v.load / STIFF) * 100, 1), unit: '%' },
        { label: 'Batas putus', value: `${formatNumber(BREAK_TENSION, 1)} N/m = ${formatNumber(toGPa(BREAK_TENSION), 0)}`, unit: 'GPa' },
      ],
      note: 'Tarikan ditulis per meter lebar. Garis mendatar dianggap tarikan satu arah; penyempitan ke samping memakai angka Poisson 0,165.',
      done: t >= RAMP + 1.5,
    };
  };

  const hang = (v: Values, t: number): Readout => {
    const { steel, carbonLoad, steelLoad, ratio } = duel(v.compare, 1, v.steel, WIDTH);
    const rise = Math.min(DECADES, t / RISE);
    const load = LOW * 10 ** rise;
    const when = (limit: number) => Math.log10(limit / LOW) * RISE;
    const top = 52;
    view.box([0, top + 5, 0], [170, 9, 22], '#475569', { bias: 50 });
    const strip = (x: number, limit: number, carbon: boolean) => {
      const late = t - when(limit);
      const broke = late > 0;
      const fall = broke ? Math.min(22, 160 * late * late) : 0;
      const cut = top - 46;
      const move = ([a, b, c]: Vec3): Vec3 => [a + x, b + top - (broke && b + top < cut ? fall : 0), c];
      if (carbon) {
        for (const [a, b] of ribbon) {
          if (broke && (a[1] + top < cut) !== (b[1] + top < cut)) continue;
          view.line([move(a), move(b)], COLORS.bond, 1.6);
        }
      } else if (broke) {
        view.box([x, top - 23, 0], [34, 45, 1.5], COLORS.steel);
        view.box([x, cut - 20 - fall, 0], [34, 38, 1.5], COLORS.steel);
      } else view.box([x, top - 42.5, 0], [34, 85, 1.5], COLORS.steel);
      // the weight follows the load, but stops growing once its strip has broken
      const size = 12 + 7 * Math.min(rise, Math.log10(limit / LOW));
      view.box([x, top - 86 - size / 2 - fall, 0], [size + 8, size, size], broke ? '#7f1d1d' : '#b45309', { bias: 8 });
      view.label([x, top + 10, 0], 'k-text', carbon ? 'grafena' : 'baja', { dy: -12, anchor: 'middle', fill: carbon ? COLORS.bond : COLORS.steel });
    };
    strip(-46, carbonLoad, true);
    strip(46, steelLoad, false);
    view.paint(kit.layer);
    const { x, y, width, height } = GRAPH;
    const Y = (n: number) => y + height * (1 - clamp(Math.log10(n / LOW) / DECADES));
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'beban putus', 'k-muted');
    for (const [n, name] of [[1e-3, '1 mN'], [1e-2, '10 mN'], [1e-1, '0,1 N'], [1, '1 N']] as const) kit.text(x - 4, Y(n) + 3.5, name, 'k-muted', 'end');
    const bar = (left: number, limit: number, color: string, name: string) => {
      kit.rect(left, Y(limit), 28, y + height - Y(limit), color, 'none', 2);
      kit.text(left + 14, y + height + 14, name, 'k-muted', 'middle');
    };
    bar(x + 14, carbonLoad, COLORS.bond, 'grafena');
    bar(x + 62, steelLoad, COLORS.steel, 'baja');
    kit.line(x, Y(load), x + width, Y(load), COLORS.light, 1.6, '4 3');
    kit.text(332, 226, 'putus-putus: beban kini', 'k-muted', 'middle');
    const [now, unit] = milli(load);
    const [a, b] = [load > carbonLoad, load > steelLoad];
    kit.text(12, 18, v.compare === 'thickness' ? 'Tebal sama: 0,335 nm' : 'Massa sama: 0,76 mg/m²', 'k-strong');
    kit.text(388, 18, `beban ${now} ${unit}`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, 'pita selebar 1 cm', 'k-text');
    kit.text(200, 272, a && b ? 'Keduanya sudah putus' : b ? 'Baja putus, grafena masih menahan' : 'Keduanya masih menahan', 'k-strong', 'middle', a && b ? COLORS.bad : b ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Skala beban berlipat sepuluh. Baja setipis ini hanya hitungan.', 'k-muted', 'middle');
    const [g, gUnit] = milli(carbonLoad);
    const [s, sUnit] = milli(steelLoad);
    return {
      formulaHtml: `F<sub>grafena</sub> / F<sub>baja</sub> = <b>${formatNumber(ratio, 0)}</b> kali`,
      items: [
        { label: 'Beban putus grafena', value: g, unit: gUnit },
        { label: 'Beban putus baja', value: s, unit: sUnit },
        { label: 'Tebal baja pembanding', value: formatNumber(steel * 1e9, 3), unit: 'nm' },
      ],
      note: `Massa grafena dihitung dari kisinya: ${formatNumber(AREAL_MASS * 1e6, 2)} mg tiap m². Pita grafena 1 cm yang sempurna adalah pengandaian; lembaran besar berisi cacat dan putus lebih awal. Beban ikut ditambah sampai 1 N.`,
      done: t >= DECADES * RISE + 0.5,
    };
  };

  const light = (v: Values, t: number): Readout => {
    const n = v.layers;
    const through = passed(n);
    const gap = Math.min(9, 64 / Math.max(1, n - 1));
    const at = (i: number) => (i - (n - 1) / 2) * gap;
    for (let i = 0; i < n; i += 1) view.face([[at(i), -42, -36], [at(i), 42, -36], [at(i), 42, 36], [at(i), -42, 36]], COLORS.slab, { opacity: n > 12 ? 0.22 : 0.4, stroke: COLORS.bond, bias: 0 });
    for (let i = 0; i < 60; i += 1) {
      const id = i + 60 * Math.floor(t * 0.45 - i / 60 + 1);
      const luck = part(id * 0.618034);
      const own = luck < 1 - through ? Math.min(n - 1, Math.floor(Math.log(1 - luck) / Math.log(1 - ABSORBED))) : -1;
      const x = -108 + 216 * part(t * 0.45 - i / 60 + 1);
      if (own >= 0 && x > at(own)) {
        if (x < at(own) + 16) view.ball([at(own), 30 * (part(id * 0.7549) - 0.5), 30 * (part(id * 0.5698) - 0.5)], 3.4, COLORS.bad, { bias: 30 });
        continue;
      }
      view.ball([x, 30 * (part(id * 0.7549) - 0.5), 30 * (part(id * 0.5698) - 0.5)], 2.4, COLORS.light, { bias: 5 });
    }
    view.paint(kit.layer);
    kit.text(22, 236, 'cahaya masuk', 'k-muted');
    kit.text(222, 236, 'keluar', 'k-muted', 'end');
    const { X, Y } = axes(kit, GRAPH, 40, 100, 'banyak lapis', 'cahaya lolos (%)');
    kit.path(curve(span(0, 40).map((k) => [X(k), Y(passed(k) * 100)])), COLORS.light, 2);
    kit.circle(X(n), Y(through * 100), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, `${n} lapis grafena`, 'k-strong');
    kit.text(388, 18, `lolos ${formatNumber(through * 100, 1)}%`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, 'tiap lapis menyerap 2,3% dari yang datang', 'k-text');
    kit.text(200, 272, through >= 0.9 ? 'Hampir bening' : through >= 0.5 ? 'Mulai redup, lebih dari separuh masih lolos' : 'Lebih dari separuh cahaya terserap', 'k-strong', 'middle', through >= 0.9 ? COLORS.good : through >= 0.5 ? COLORS.warn : COLORS.bad);
    kit.text(200, 288, `Titik merah: foton yang terserap. Jarak antarlapis diperbesar.`, 'k-muted', 'middle');
    return {
      formulaHtml: `T = (1 − πα)<sup>N</sup> = (1 − 0,0229)<sup>${n}</sup> = <b>${formatNumber(through * 100, 1)}%</b>`,
      items: [
        { label: 'Serapan satu lapis (πα)', value: formatNumber(ABSORBED * 100, 2), unit: '%' },
        { label: 'Cahaya yang lolos', value: formatNumber(through * 100, 1), unit: '%' },
        { label: 'Tebal tumpukan', value: formatNumber(n * 0.335, 2), unit: 'nm' },
      ],
      note: 'Pantulan diabaikan dan tiap lapis dianggap menyerap sendiri-sendiri. Ini baik untuk beberapa lapis, dan makin kasar untuk tumpukan tebal.',
    };
  };

  const run = runner<Values>({ topic: 'pull', load: 30, compare: 'thickness', steel: 1, layers: 5 }, (v) => (v.topic === 'pull' ? RAMP : v.topic === 'duel' ? 0 : 1), (v, t) => {
    kit.clear();
    return v.topic === 'duel' ? hang(v, t) : v.topic === 'light' ? light(v, t) : pull(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
