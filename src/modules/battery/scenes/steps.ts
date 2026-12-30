// Lanjut level: charging in two steps. A steady current until 4.2 V, then a steady voltage while the current fades.
import { chargeAt, charging, FULL } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import { film, GRAPH, texts } from './film';
import { COLORS, lithiumCell, niceMax, wire } from './view';

interface Values { capacity: number; rate: number; resistance: number } // Ah, C, milliohm

const PLAY = 10;
export const STOP = 0.05; // end current as a multiple of the capacity
/** Whole charge from empty, and the moment the steady current ends. */
export function twoSteps(capacity: number, rate: number, ohm: number) {
  const run = charging(capacity, 0, ohm, FULL, capacity * rate, capacity * STOP);
  const turn = run.find((p) => p.current < capacity * rate * 0.999) ?? run[run.length - 1];
  const heat = run.slice(1).reduce((sum, p, i) => sum + ((p.current + run[i].current) / 2) ** 2 * ohm * (p.hours - run[i].hours), 0);
  return { run, turn, end: run[run.length - 1], heat };
}

export const createScene = (host: HTMLElement) =>
  film<Values>(host, 'Ion litium didorong kembali ke grafit saat baterai diisi, dan grafik arus serta isi terhadap waktu', { cx: 118, cy: 164, scale: 1, yaw: 0.45, pitch: 0.4 }, { capacity: 3, rate: 1, resistance: 50 }, PLAY, 4, (stage, v, time, playing) => {
    const { kit, view } = stage;
    const { run, turn, end, heat } = twoSteps(v.capacity, v.rate, v.resistance / 1000);
    const now = chargeAt(run, (end.hours * time) / PLAY);
    const steady = now.hours < turn.hours;
    const finished = time >= PLAY;

    lithiumCell(view, now.charge);
    // electrons moved so far follow the charge, so they slow down together with the current
    wire(view, [[-58, 30, 0], [-58, 68, 0], [58, 68, 0], [58, 30, 0]], playing ? -now.charge * 24 : 0, 10, 40);
    view.box([0, 70, 0], [44, 22, 18], '#15803d', { bias: 90 });
    view.label([0, 70, 9], 'k-text', 'pengisi', { dy: 4 });
    view.label([-58, -30, 26], 'k-text', 'grafit (−)', { dy: 22 });
    view.label([58, -30, 26], 'k-text', 'oksida (+)', { dy: 22, fill: '#c4b5fd' });
    view.paint(kit.layer);

    const span = niceMax(end.hours * 60);
    const X = (hours: number) => GRAPH.x + (GRAPH.width * hours * 60) / span;
    const Y = (part: number) => GRAPH.y + GRAPH.height * (1 - part);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, '% dari terbesar', 'k-muted');
    for (const part of [0.5, 1]) {
      kit.text(GRAPH.x - 5, Y(part) + 3.5, `${part * 100}`, 'k-muted', 'end');
      kit.text(GRAPH.x + GRAPH.width * part, Y(0) + 14, formatNumber(span * part, 1), 'k-muted', 'middle');
    }
    kit.text(GRAPH.x + GRAPH.width / 2, Y(0) + 28, 'waktu (menit)', 'k-muted', 'middle');
    const every = Math.max(1, Math.floor(run.length / 90));
    const points = run.filter((_, i) => i % every === 0 || i === run.length - 1);
    const line = (value: (p: (typeof run)[number]) => number) => `M ${points.map((p) => `${X(p.hours).toFixed(1)} ${Y(value(p)).toFixed(1)}`).join(' L ')}`;
    const top = v.capacity * v.rate;
    kit.line(X(turn.hours), Y(1), X(turn.hours), Y(0), 'var(--c-stage-muted)', 1, '3 3');
    kit.path(line((p) => p.current / top), COLORS.electron, 2.2);
    kit.path(line((p) => p.charge), COLORS.good, 2.2);
    kit.circle(X(now.hours), Y(now.current / top), 4, '#ffffff', '#0f172a');
    kit.circle(X(now.hours), Y(now.charge), 4, '#ffffff', '#0f172a');
    kit.text(388, 238, 'biru: arus', 'k-muted', 'end', COLORS.electron);
    kit.text(388, 251, 'hijau: isi', 'k-muted', 'end', COLORS.good);

    const minutes = (hours: number) => formatFixed(hours * 60, 0);
    const status = finished ? `Selesai dalam ${minutes(end.hours)} menit` : steady ? 'Tahap 1: arus tetap, isi naik cepat' : 'Tahap 2: tegangan tetap 4,2 V, arus mengecil';
    texts(stage, `Isi ${formatFixed(now.charge * 100, 0)}% pada ${formatFixed(now.volts, 2)} V`, `arus ${formatFixed(now.current, 1)} A`, `menit ke-${minutes(now.hours)}`, status, 'Jingga: ion litium kembali ke grafit. Putus-putus: ganti tahap.', steady || finished ? 'good' : 'warn');
    return {
      formulaHtml: steady ? `tahap 1: V = V<sub>diam</sub> + I R = <b>${formatFixed(now.volts, 2)} V</b>` : `tahap 2: I = (4,2 − V<sub>diam</sub>) / R = <b>${formatFixed(now.current, 2)} A</b>`,
      items: [
        { label: 'Tahap 1 berakhir', value: `menit ${minutes(turn.hours)}, isi ${formatFixed(turn.charge * 100, 0)}`, unit: '%' },
        { label: 'Lama seluruhnya', value: minutes(end.hours), unit: 'menit' },
        { label: 'Energi yang menjadi panas', value: formatFixed(heat, 2), unit: 'Wh' },
      ],
      note: `Diisi dari kosong dan berhenti saat arus tinggal ${STOP * 100}% kapasitas per jam. Hambatan dianggap tetap, dan ion dianggap selalu sempat masuk ke grafit. Baterai sungguhan sering pindah ke tahap 2 lebih awal.`,
    };
  });
