// Lanjut level: the power of a reactor after the control rods move. Delayed neutrons make it slow enough to steer.
import { DELAYED, transient } from '../../../core/physics/fission';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, core, niceMax, stage } from './view';

interface Values {
  rod: number; // pcm
  feedback: number; // pcm for one full power
}

const PLAY = 12;
const SECONDS = 60;
const TRIP = 5; // the safety system acts at this power
const PCM = 1e-5;
const GRAPH = { x: 274, y: 66, width: 110, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 158, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Teras reaktor yang menyala menurut dayanya, dan grafik daya terhadap waktu setelah batang kendali digeser', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { rod: 100, feedback: 0 };
  let played: number | null = null;
  let time = 0;
  let key = '';
  let curve: number[] = [1];

  const draw = (): Readout => {
    if (key !== `${v.rod}/${v.feedback}`) {
      curve = transient(v.rod * PCM, v.feedback * PCM, SECONDS);
      key = `${v.rod}/${v.feedback}`;
    }
    const over = curve.findIndex((p) => p >= TRIP);
    const seconds = played === null ? 0 : SECONDS * (played / PLAY);
    const index = Math.min(curve.length - 1, Math.round(seconds * 10));
    const tripped = over >= 0 && index >= over;
    const power = tripped ? TRIP : curve[index];
    const last = over >= 0 ? TRIP : curve[curve.length - 1];

    kit.clear();
    const moved = played === null ? 0 : Math.min(1, seconds / 2);
    core(view, tripped ? 1 : 0.5 - (v.rod / 400) * 0.35 * moved, Math.min(1, tripped ? 0.1 : power / 3.5));
    for (let i = 0; i < 10; i += 1) {
      const f = (time * (0.2 + 0.25 * Math.min(4, tripped ? 0.1 : power)) + i / 10) % 1;
      const a = i * 2.4;
      view.ball([64 * Math.cos(a), -48 + 88 * f, 64 * Math.sin(a)], 2.6, '#e0f2fe', { opacity: 0.6, bias: 70 });
    }
    view.paint(kit.layer);

    const upTo = over >= 0 ? over : curve.length - 1;
    const yMax = Math.max(2, niceMax(Math.max(...curve.slice(0, upTo + 1).map((p) => Math.min(TRIP, p)))));
    const { X, Y } = axes(kit, GRAPH, SECONDS, yMax, 'waktu (s)', 'daya (× daya awal)');
    kit.path(`M ${curve.slice(0, upTo + 1).filter((_, i) => i % 3 === 0 || i === upTo).map((p, i, all) => `${X((i === all.length - 1 ? upTo : i * 3) / 10).toFixed(1)} ${Y(Math.min(TRIP, p)).toFixed(1)}`).join(' L ')}`, COLORS.glow, 2.2);
    if (over >= 0) kit.line(X(0), Y(TRIP), X(SECONDS), Y(TRIP), COLORS.bad, 1.2, '4 4');
    kit.circle(X(Math.min(seconds, upTo / 10)), Y(Math.min(yMax, power)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, tripped ? 'Reaktor dipadamkan' : `Daya ${formatFixed(power, 2)} kali`, 'k-strong', 'start', tripped ? COLORS.bad : COLORS.glow);
    kit.text(388, 18, `waktu ${formatFixed(seconds, 0)} s`, 'k-strong', 'end');
    kit.text(12, 34, `reaktivitas batang ${v.rod > 0 ? '+' : ''}${formatNumber(v.rod, 0)} pcm`, 'k-text');
    const settles = v.rod > 0 && v.feedback > 0 && over < 0;
    const status = v.rod === 0 ? 'Reaktor kritis: daya tetap' : v.rod < 0 ? 'Batang masuk: daya langsung turun, lalu terus mengecil' : settles ? 'Bahan bakar memanas dan mengerem dayanya sendiri' : tripped ? 'Daya terlalu tinggi: sistem pengaman bekerja' : v.feedback > 0 ? 'Umpan balik terlalu lemah: daya naik terlalu tinggi' : 'Tanpa umpan balik, daya terus naik';
    kit.text(200, 272, status, 'k-strong', 'middle', v.rod === 0 || settles ? COLORS.good : v.rod < 0 ? COLORS.glow : COLORS.warn);
    kit.text(200, 288, 'Biru menyala: daya teras. Abu-abu: batang kendali.', 'k-muted', 'middle');
    const rho = v.rod * PCM;
    const jump = DELAYED / (DELAYED - rho);
    return {
      formulaHtml: `lompatan awal ≈ β / (β − ρ) = ${formatFixed(DELAYED / PCM, 0)} / (${formatFixed(DELAYED / PCM, 0)} − ${v.rod < 0 ? `(${formatNumber(v.rod, 0)})` : formatNumber(v.rod, 0)}) = <b>${formatFixed(jump, 2)} kali</b>`,
      items: [
        { label: 'k saat batang digeser', value: formatFixed(1 / (1 - rho), 4), unit: '' },
        { label: 'Daya setelah 10 s', value: over >= 0 && over <= 100 ? 'dipadamkan' : formatFixed(curve[100], 2), unit: over >= 0 && over <= 100 ? '' : 'kali' },
        { label: 'Daya setelah 60 s', value: over >= 0 ? 'dipadamkan' : formatFixed(last, 2), unit: over >= 0 ? '' : 'kali' },
        { label: 'Bagian neutron yang terlambat', value: formatFixed(100 * DELAYED, 2), unit: '%' },
      ],
      note: 'Model kinetika titik dengan enam kelompok neutron terlambat U-235 dan waktu generasi 0,0001 s. Bahan bakar dianggap mengikuti daya dalam 5 s, dan pengaman contoh bekerja pada 5 kali daya awal. 1 pcm = 0,00001.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
