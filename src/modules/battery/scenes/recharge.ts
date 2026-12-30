// Dasar level: a battery stores chemical energy. Using it moves the ions one way, a charger pushes them back.
import { formatFixed } from '../../../core/format';
import { film, GRAPH, texts } from './film';
import { COLORS, lamp, lithiumCell, wire } from './view';

interface Values { kind: 'lithium' | 'alkaline' }

const PLAY = 12;
const HALF = PLAY / 2; // used up to here, charged after it
const LOW = 0.1; // charge left when the lamp goes off
const GRAINS = 24;

export const createScene = (host: HTMLElement) =>
  film<Values>(host, 'Baterai dipakai menyalakan lampu lalu diisi ulang oleh pengisi daya, dan grafik isinya', { cx: 118, cy: 164, scale: 1, yaw: 0.45, pitch: 0.4 }, { kind: 'lithium' }, PLAY, 8.5, (stage, v, time) => {
    const { kit, view } = stage;
    const lithium = v.kind === 'lithium';
    const using = time < HALF;
    const level = (t: number) => (t < HALF ? 1 - (1 - LOW) * (t / HALF) : lithium ? LOW + (1 - LOW) * ((t - HALF) / HALF) : LOW);
    const charge = level(time);
    const running = time < PLAY && (using || lithium);

    if (lithium) lithiumCell(view, charge);
    else {
      // zinc grains turn into white zinc oxide; a charger does not turn them back in order
      view.box([-58, 0, 0], [60, 66, 56], '#475569', { opacity: 0.3, bias: -120 });
      view.box([58, 0, 0], [60, 66, 56], '#57534e', { opacity: 0.75, bias: -40 });
      view.face([[0, -36, -28], [0, 36, -28], [0, 36, 28], [0, -36, 28]], '#e2e8f0', { opacity: 0.18, bias: 10 });
      const oxide = (1 - charge) * GRAINS;
      for (let i = 0; i < GRAINS; i += 1) view.ball([-78 + 13.5 * (i % 4), -22 + 20 * (Math.floor(i / 4) % 3), i < 12 ? 14 : -14], 7, i < oxide ? '#f8fafc' : '#64748b', { bias: 20 });
      if (!using) for (let i = 0; i < 7; i += 1) {
        const p = ((time - HALF) * 0.5 + i / 7) % 1;
        view.ball([(i % 2 ? 1 : -1) * (14 + 9 * (i % 4)), -26 + 66 * p, 30], 3.2, '#fca5a5', { opacity: 0.85 * (1 - p), bias: 80 });
      }
    }
    // electrons leave the minus side while in use and are pushed back into it while charging
    const shift = running ? (using ? time : HALF - (time - HALF)) * 1.6 : 0;
    wire(view, [[-58, 34, 0], [-58, 76, 0], [0, 76, 0], [58, 76, 0], [58, 34, 0]], shift, 10, 40);
    if (using) lamp(view, [0, 76, 0], 3, 90);
    else {
      view.box([0, 78, 0], [44, 24, 18], '#15803d', { bias: 90 });
      view.label([0, 78, 9], 'k-text', 'pengisi', { dy: 4 });
    }
    view.label([-58, -34, 28], 'k-text', lithium ? 'grafit (−)' : 'seng (−)', { dy: 22 });
    view.label([58, -34, 28], 'k-text', lithium ? 'oksida (+)' : 'MnO₂ (+)', { dy: 22, fill: '#c4b5fd' });
    view.paint(kit.layer);

    const X = (t: number) => GRAPH.x + (GRAPH.width * t) / PLAY;
    const Y = (s: number) => GRAPH.y + GRAPH.height * (1 - s);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${X(PLAY)}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'energi kimia (%)', 'k-muted');
    for (const s of [0.5, 1]) kit.text(GRAPH.x - 5, Y(s) + 3.5, `${s * 100}`, 'k-muted', 'end');
    kit.line(X(HALF), Y(1), X(HALF), Y(0), 'var(--c-stage-muted)', 1, '3 3');
    kit.text(X(HALF / 2), Y(0) + 14, 'dipakai', 'k-muted', 'middle');
    kit.text(X(HALF * 1.5), Y(0) + 14, 'diisi', 'k-muted', 'middle');
    kit.path(`M ${X(0)} ${Y(1)} L ${X(HALF)} ${Y(LOW)} L ${X(PLAY)} ${Y(level(PLAY))}`, COLORS.curve, 2.2);
    kit.circle(X(time), Y(charge), 4.5, '#ffffff', '#0f172a');
    kit.text(388, 226, 'biru: elektron', 'k-muted', 'end', COLORS.electron);
    kit.text(388, 240, lithium ? 'jingga: ion litium' : 'putih: seng oksida', 'k-muted', 'end', lithium ? COLORS.ion : '#f8fafc');

    const percent = formatFixed(charge * 100, 0);
    const status = using
      ? 'Energi kimia berubah menjadi energi listrik'
      : lithium
        ? 'Pengisi mendorong elektron dan ion kembali'
        : 'Jangan diisi: bahannya tidak kembali, gas bisa menekan';
    texts(stage, using ? 'Baterai dipakai' : lithium ? 'Baterai diisi ulang' : 'Baterai sekali pakai', `isi ${percent}%`, lithium ? 'litium-ion, bisa diisi ulang' : 'alkalin: seng dan mangan dioksida', status, 'Partikel tidak berskala. Waktu dipercepat.', using || lithium ? 'good' : 'bad');
    return {
      formulaHtml: using ? 'energi kimia → <b>energi listrik</b> + panas' : lithium ? 'energi listrik → <b>energi kimia</b> + panas' : 'reaksi ini tidak dibuat untuk dibalik',
      items: [
        { label: 'Energi kimia yang tersisa', value: percent, unit: '%' },
        { label: 'Arah elektron di kabel', value: using ? 'dari (−) ke (+)' : lithium ? 'didorong kembali ke (−)' : 'tidak dianjurkan' },
        { label: 'Muatan total baterai', value: 'tetap nol' },
      ],
      note: 'Banyaknya elektron di dalam baterai hampir tidak berubah: tiap elektron yang keluar dari satu kutub diganti elektron yang masuk di kutub lain. Yang berkurang adalah energi kimianya.',
    };
  });
