// Menengah level: a charger must hold a higher voltage than the battery. The gap drives the current and closes as the cell fills.
import { chargeAt, charging, FULL, restVoltage } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import { film, GRAPH, texts } from './film';
import { axes, COLORS, niceMax, wire } from './view';

interface Values { supply: number; capacity: number } // V, Ah

export const CIRCUIT = 0.5; // ohm, example: cable, charger and cell together
export const START = 0.4; // charge at the start
const PLAY = 9;

export const createScene = (host: HTMLElement) =>
  film<Values>(host, 'Pengisi daya dihubungkan ke baterai, dan grafik arus pengisian terhadap waktu', { cx: 118, cy: 170, scale: 1, yaw: 0.35, pitch: 0.3 }, { supply: 4.2, capacity: 4 }, PLAY, 3, (stage, v, time, playing) => {
    const { kit, view } = stage;
    const run = charging(v.capacity, START, CIRCUIT, v.supply);
    const end = run[run.length - 1];
    const now = chargeAt(run, (end.hours * time) / PLAY);
    const moving = run.length > 1;
    const over = v.supply > FULL + 1e-6;
    const current = moving ? now.current : 0;

    const height = 92;
    view.cylinder([-58, -46, 0], 24, height, '#334155', { opacity: 0.45, bias: -40 });
    view.cylinder([-58, -46, 0], 21, Math.max(2, height * now.charge), over ? '#dc2626' : now.charge < 0.2 ? '#f59e0b' : '#22c55e', { bias: 10 });
    view.cylinder([-58, 46, 0], 8, 6, '#e2e8f0', { bias: 30 });
    view.box([62, -8, 0], [50, 60, 30], '#1e3a5f', { bias: 0 });
    view.label([62, 4, 15], 'k-strong', `${formatFixed(v.supply, 1)} V`);
    view.label([62, -14, 15], 'k-text', 'pengisi');
    view.label([-58, 0, 24], 'k-strong', `${formatFixed(restVoltage(now.charge), 2)} V`);
    view.label([-58, -46, 24], 'k-text', 'baterai', { dy: 18 });
    // electrons: out of the plus pole, through the charger, into the minus pole when it charges
    const shift = playing && moving ? Math.sign(current) * time * 2 : 0;
    wire(view, [[-58, 52, 0], [-58, 72, 0], [62, 72, 0], [62, 22, 0]], shift, 8, 40);
    wire(view, [[62, -38, 0], [62, -62, 0], [-58, -62, 0], [-58, -46, 0]], shift, 8, -20);
    view.paint(kit.layer);

    const back = moving && run[0].current < 0;
    const { X, Y } = axes(kit, GRAPH, moving ? niceMax(end.hours) : 1, niceMax(Math.max(0.2, Math.abs(run[0].current))), 'waktu (jam)', back ? 'arus balik (A)' : 'arus (A)');
    if (moving) {
      const every = Math.max(1, Math.floor(run.length / 80));
      kit.path(`M ${run.filter((_, i) => i % every === 0 || i === run.length - 1).map((p) => `${X(p.hours).toFixed(1)} ${Y(Math.abs(p.current)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    }
    kit.circle(X(moving ? now.hours : 0), Y(Math.abs(current)), 4.5, '#ffffff', '#0f172a');

    const status = !moving
      ? 'Tegangannya sama: tidak ada arus, baterai tidak terisi'
      : back
        ? 'Pengisi terlalu lemah: baterai malah terkuras'
        : over
          ? 'Lewat 4,2 V: berbahaya, sel bisa rusak atau terbakar'
          : time >= PLAY
            ? `Arus hampir nol: berhenti pada isi ${formatFixed(end.charge * 100, 0)}%`
            : 'Selisih tegangan mendorong arus masuk';
    texts(stage, `Isi baterai ${formatFixed(now.charge * 100, 0)}%`, `arus ${formatFixed(current, 2)} A`, `kapasitas ${formatNumber(v.capacity, 1)} Ah, mulai dari ${START * 100}%`, status, 'Biru: elektron. Pengisi sungguhan mencegah arus balik.', !moving ? 'warn' : back || over ? 'bad' : 'good');
    return {
      formulaHtml: `I = (V<sub>pengisi</sub> − ε) / R = (${formatFixed(v.supply, 2)} − ${formatFixed(restVoltage(now.charge), 2)}) / ${formatNumber(CIRCUIT, 1)} = <b>${formatFixed(moving ? current : (v.supply - restVoltage(now.charge)) / CIRCUIT, 2)} A</b>`,
      items: [
        { label: 'Lama sampai berhenti', value: formatFixed(end.hours, 1), unit: 'jam' },
        { label: 'Isi saat berhenti', value: formatFixed(end.charge * 100, 0), unit: '%' },
        { label: 'Daya yang menjadi panas sekarang', value: formatFixed(current ** 2 * CIRCUIT, 2), unit: 'W' },
      ],
      note: `Hambatan seluruh rangkaian contoh ${formatNumber(CIRCUIT, 1)} Ω. Hitungan berhenti saat arus 0,05 A atau baterai penuh. Pengisi sungguhan juga membatasi arus dan memantau suhu.`,
    };
  });
