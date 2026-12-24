// Dasar level: hydrogen gives its electrons to the wire and its protons to the membrane; with oxygen they become water.
import { currentFrom, FULL_VOLTAGE, waterPerHour } from '../../../core/physics/fuel-cell';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, COLORS, molecule, part, stage } from './view';

interface Values {
  flow: number; // mL/min
  state: string;
}

const PLAY = 12;
const LIFE = 4; // s, one reaction in the picture

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 156, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Sel bahan bakar yang dibuka: hidrogen di kiri, membran di tengah, udara di kanan, dan lampu di kabel, serta batang jumlah molekul', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { flow: 10, state: 'run' };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const run = v.state === 'run';
    const total = Math.round(v.flow / 2); // reactions drawn during one play
    const gap = (PLAY - LIFE) / Math.max(1, total - 1);
    const now = played === null ? (run ? PLAY * 0.45 : PLAY) : time;
    const current = run ? currentFrom(v.flow) : 0;
    const done = run ? Array.from({ length: total }, (_, i) => i).filter((i) => now >= i * gap + LIFE * 0.8 - 1e-6).length : 0;

    kit.clear();
    // gas spaces, plates and membrane, front side open
    view.box([-62, 0, 0], [52, 76, 56], '#94a3b8', { opacity: 0.3, bias: -200 });
    view.box([62, 0, 0], [52, 76, 56], '#0ea5e9', { opacity: 0.3, bias: -200 });
    view.box([-29, 0, 0], [8, 76, 56], COLORS.plate, { opacity: 0.85, bias: -60 });
    view.box([0, 0, 0], [44, 76, 56], COLORS.membrane, { opacity: 0.3, bias: -80 });
    view.box([29, 0, 0], [8, 76, 56], COLORS.plate, { opacity: 0.85, bias: -40 });
    // gas that is waiting its turn
    for (let i = 0; i < 7; i += 1) {
      const drift = 3 * Math.sin(now * 1.3 + i * 2);
      const at = (side: number): Vec3 => [side * (44 + 6 * ((i * 3) % 7)) + drift, -29 + 9.5 * i, -20 + 7 * ((i * 4) % 6)];
      molecule(view, 'hydrogen', at(-1), -150, 0.75);
      if (v.state !== 'closed' && i % 2 === 0) molecule(view, 'oxygen', at(1), -150, 0.75);
    }
    const wire: Vec3[] = [[-29, 38, 0], [-29, 72, 0], [0, 72, 0], [29, 72, 0], [29, 38, 0]];
    if (v.state === 'cut') {
      view.line([wire[0], wire[1], [-24, 72, 0]], COLORS.wire, 2.6, { bias: 60 });
      view.line([[-10, 72, 0], [0, 72, 0], [29, 72, 0], wire[4]], COLORS.wire, 2.6, { bias: 60 });
    } else view.line(wire, COLORS.wire, 2.6, { bias: 60 });

    let lit = 0;
    const count = run ? total : v.state === 'cut' ? 4 : 3;
    for (let i = 0; i < count; i += 1) {
      const age = run ? (now - i * gap) / LIFE : Math.min(0.3, (now - i * 0.8) / LIFE);
      if (age < 0 || age >= 1) continue;
      const lane = ((i * 2) % 3) - 1;
      const y = lane * 20;
      const z = 10 - 9 * (i % 3);
      const come = part(age, 0, 0.3);
      if (age < 0.3 || !run) for (const k of [0, 1]) molecule(view, 'hydrogen', [-84 + (40 - (run ? 0 : 7 * i)) * come, y + 5 + k * 9 - 9, z + 12 * k], 80);
      if (v.state !== 'closed' && age < 0.72) molecule(view, 'oxygen', [84 - (run ? 40 : 8 + 7 * i) * part(age, 0, run ? 0.6 : 0.3), y, z], 80);
      if (!run) continue;
      if (age >= 0.3 && age < 0.72) {
        const go = part(age, 0.3, 0.7);
        for (let k = 0; k < 4; k += 1) {
          view.ball([-24 + 48 * part(age, 0.3 + 0.02 * k, 0.66 + 0.02 * k), y - 9 + 6 * k, z + 4 * (k % 2)], 3.6, COLORS.proton, { bias: 120 });
          view.ball(along(wire, go * 1.12 - 0.04 * k), 3.2, COLORS.electron, { bias: 160 });
        }
        lit = Math.max(lit, Math.min(1, Math.min(go, 1 - go) * 5));
      }
      if (age >= 0.72) for (const k of [0, 1]) molecule(view, 'water', [42 + 34 * part(age, 0.72, 1), y + 6 - 12 * k - 14 * part(age, 0.72, 1), z + 6 * k], 90, Math.min(1, (1 - age) * 8));
    }
    if (v.state === 'cut') for (let k = 0; k < 6; k += 1) view.ball([-29, 40 + k * 6, 0], 3.2, COLORS.electron, { bias: 160 });
    const glow = (played === null ? (run ? 1 : 0) : run && now > LIFE * 0.35 ? Math.max(0.5, lit) : 0) * (0.35 + 0.65 * (v.flow / 20));
    view.ball([0, 76, 0], 13 + 13 * glow, '#facc15', { opacity: 0.08 + 0.35 * glow, bias: 170 });
    view.ball([0, 76, 0], 9, glow > 0.55 ? '#fde047' : glow > 0.1 ? '#ca8a04' : '#713f12', { bias: 180 });
    view.label([-62, -38, 28], 'k-text', 'hidrogen', { dy: 14 });
    view.label([0, -38, 28], 'k-text', 'membran', { dy: 14, fill: COLORS.membrane });
    view.label([62, -38, 28], 'k-text', v.state === 'closed' ? 'tanpa udara' : 'udara', { dy: 14, dx: v.state === 'closed' ? 10 : 0, fill: '#7dd3fc' });
    view.paint(kit.layer);

    // tally of the molecules drawn so far
    const bars: [string, number, string][] = [['H₂', done * 2, COLORS.hydrogen], ['O₂', done, COLORS.oxygen], ['air', done * 2, '#38bdf8']];
    const tall = 120 / 20;
    kit.text(326, 58, 'banyak molekul', 'k-muted', 'middle');
    kit.path('M 270 196 H 384', 'var(--c-stage-muted)', 1);
    bars.forEach(([name, n, color], i) => {
      const x = 288 + i * 38;
      kit.rect(x - 11, 196 - n * tall, 22, n * tall, color, 'none', 2);
      kit.text(x, 191 - n * tall, String(n), 'k-text', 'middle');
      kit.text(x, 210, name, 'k-muted', 'middle');
    });
    kit.text(326, 226, 'H₂ dan O₂ terpakai, air jadi', 'k-muted', 'middle');

    const power = 0.7 * current;
    kit.text(12, 18, run ? `Daya ke lampu ${formatNumber(power, 2)} W` : 'Lampu padam', 'k-strong');
    kit.text(388, 18, `arus ${formatNumber(current, 2)} A`, 'k-strong', 'end', COLORS.electron);
    kit.text(12, 34, `hidrogen ${formatNumber(v.flow, 0)} mL tiap menit`, 'k-text');
    kit.text(200, 272, run ? 'Elektron lewat kabel, proton lewat membran, lalu jadi air' : v.state === 'cut' ? 'Kabel putus: elektron tertahan, reaksinya berhenti' : 'Tanpa oksigen, reaksinya tidak bisa selesai', 'k-strong', 'middle', run ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: elektron. Jingga: proton. Merah: oksigen. Putih: hidrogen.', 'k-muted', 'middle');
    return {
      formulaHtml: '2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O + <b>listrik</b> + panas',
      items: [
        { label: 'Air yang terbentuk tiap jam', value: formatNumber(waterPerHour(current), 2), unit: 'g' },
        { label: 'Daya listrik', value: formatNumber(power, 2), unit: 'W' },
        { label: 'Panas yang timbul', value: formatNumber(current * (FULL_VOLTAGE - 0.7), 2), unit: 'W' },
      ],
      note: 'Contoh satu sel bertegangan 0,7 V yang memakai semua hidrogennya. Molekul digambar sangat besar dan hanya sebagian kecil; tiap reaksi di gambar memakai 2 molekul hidrogen dan 1 molekul oksigen. Nitrogen di udara tidak digambar.',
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
