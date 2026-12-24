// Menengah level: less time, more distance and a shield all lower the dose.
import { dose, NATURAL_YEAR } from '../../../core/physics/radiation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, scatter, stage } from './view';

interface Values {
  distance: number; // m
  minutes: number;
  lead: number; // cm
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 156, scale: 1, yaw: 0.32, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Orang berdiri pada jarak tertentu dari sumber gamma dengan dinding timbal di antaranya, dan perbandingan dosis', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { distance: 2, minutes: 60, lead: 0 };
  let time = 0;

  const draw = (): Readout => {
    const now = dose(v.distance, v.minutes, v.lead);
    const pass = 2 ** -v.lead;

    kit.clear();
    view.face([[-96, -44, -44], [96, -44, -44], [96, -44, 44], [-96, -44, 44]], '#1e293b', { bias: -500 });
    const from = -80;
    const M = 15; // px per metre
    for (let i = 0; i <= 10; i += 1) view.line([[from + i * M, -43.5, 44], [from + i * M, -43.5, i % 5 ? 38 : 32]], '#94a3b8', 1, { bias: -480 });
    view.cylinder([from, -44, 0], 6, 30, COLORS.lead, { bias: -20 });
    view.ball([from, -8, 0], 6, COLORS.source, { bias: 0 });
    const spot = from + v.distance * M;
    const shieldAt = from + 13;
    if (v.lead > 0) view.box([shieldAt, -12, 0], [1.5 + v.lead * 1.6, 60, 44], COLORS.lead, { opacity: 0.95, bias: 10 });
    view.cylinder([spot + 6, -44, 0], 6, 30, COLORS.person, { bias: 30 });
    view.ball([spot + 6, -7, 0], 7, '#fcd9b6', { bias: 40 });
    for (let i = 0; i < 150; i += 1) {
      const part = (scatter(i, 5) + time * 0.4) % 1;
      const turn = 2 * Math.PI * scatter(i, 1);
      const up = 1.2 * scatter(i, 2) - 0.45;
      const flat = Math.sqrt(1 - up * up);
      const far = 8 + part * 150;
      const p: Vec3 = [from + far * flat * Math.cos(turn), -8 + far * up, far * flat * Math.sin(turn)];
      if (p[1] < -43 || Math.abs(p[2]) > 44 || p[0] < -96 || p[0] > 96 || p[1] > 50) continue;
      const gone = Math.cos(turn) > 0.45 && p[0] > shieldAt && scatter(i, 3) > pass;
      if (!gone) view.ball(p, 1.9, COLORS.gamma, { opacity: 1 - 0.75 * part, bias: 60 });
    }
    view.label([spot + 6, 2, 0], 'k-text', `${formatNumber(v.distance, 1)} m`, { dy: -10 });
    view.paint(kit.layer);

    // comparison on a logarithmic scale
    const X = (value: number) => 272 + (Math.log10(Math.max(0.01, Math.min(1e4, value)) / 0.01) / 6) * 114;
    kit.text(272, 60, 'dosis dalam µSv', 'k-muted');
    const rows: [string, number, string][] = [['di sini', now.total, COLORS.gamma], ['latar alam 1 hari', NATURAL_YEAR / 365, '#7dd3fc'], ['rontgen dada', 20, '#7dd3fc'], ['batas umum 1 tahun', 1000, COLORS.warn], ['latar alam 1 tahun', NATURAL_YEAR, '#7dd3fc']];
    rows.forEach(([name, value, color], i) => {
      const y = 80 + i * 32;
      kit.text(272, y, name, 'k-text');
      kit.rect(272, y + 5, Math.max(1.5, X(value) - 272), 9, color, 'none', 2);
    });
    kit.text(272, 240, '0,01', 'k-muted', 'middle');
    kit.text(329, 240, '10', 'k-muted', 'middle');
    kit.text(382, 240, '10.000', 'k-muted', 'end');

    const days = now.total / (NATURAL_YEAR / 365);
    kit.text(12, 18, `${formatNumber(now.total, now.total < 10 ? 2 : 0)} µSv`, 'k-strong', 'start', COLORS.gamma);
    kit.text(388, 18, `${formatNumber(now.rate, now.rate < 10 ? 2 : 0)} µSv per jam`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(v.minutes, 0)} menit${v.lead > 0 ? `, timbal ${formatNumber(v.lead, 1)} cm` : ''}`, 'k-text');
    kit.text(200, 272, now.total < NATURAL_YEAR / 365 ? 'Lebih kecil daripada radiasi alam dalam satu hari' : now.total < 1000 ? 'Lebih dari sehari radiasi alam: menjauh atau persingkat' : 'Melebihi batas setahun untuk umum: jangan di sini', 'k-strong', 'middle', now.total < NATURAL_YEAR / 365 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jarak dua kali: dosis seperempat. Skala batang: kali sepuluh.', 'k-muted', 'middle');
    return {
      formulaHtml: `dosis = 100 µSv/jam × t / r² × (½)<sup>x / 1 cm</sup> = <b>${formatNumber(now.total, 2)} µSv</b>`,
      items: [
        { label: 'Setara radiasi alam selama', value: formatNumber(days, 1), unit: 'hari' },
        { label: 'Yang menembus timbal', value: formatNumber(100 * pass, 1), unit: '%' },
      ],
      note: 'Sumbernya contoh: 100 µSv/jam pada jarak 1 m, dan 1 cm timbal menahan setengahnya. Tebal itu bergantung pada energi sinarnya. Simulasi ini untuk belajar, bukan untuk menghitung perlindungan atau menilai kesehatan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
