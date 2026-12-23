// Lanjut level: a Wheatstone bridge compares a platinum temperature sensor with a knob until no voltage is left.
import { ARM, bridgeVolts, platinum } from '../../../core/physics/electric-meters';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, COLORS, niceMax, stage } from './view';

interface Values {
  temperature: number;
  knob: number; // ohm
  supply: number; // V
}

const PLAY = 10;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 156, scale: 1, yaw: 0.3, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Jembatan Wheatstone dengan sensor suhu platina, resistor putar, dan jarum di tengah, serta grafik tegangan jembatan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { temperature: 50, knob: 100, supply: 5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const knob = played === null ? v.knob : 80 + (100 * played) / PLAY;
    const sensor = platinum(v.temperature);
    const volts = bridgeVolts(v.supply, sensor, knob);
    const level = Math.abs(sensor - knob) < 0.5;

    kit.clear();
    view.box([0, -4, 0], [196, 8, 150], '#1e293b', { bias: -400 });
    const [W, E, N, F]: Vec3[] = [[-78, 5, 0], [78, 5, 0], [0, 5, -56], [0, 5, 56]];
    const part = (a: Vec3, b: Vec3, color: string, name: string, dy: number) => {
      view.line([a, b], COLORS.wire, 2.2, { bias: -30 });
      const at = (t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, 7, a[2] + (b[2] - a[2]) * t];
      view.line([at(0.32), at(0.68)], color, 11, { bias: 0 });
      view.label(at(0.5), 'k-text', name, { dy });
    };
    part(W, N, '#94a3b8', '1 kΩ', -12);
    part(W, F, '#94a3b8', '1 kΩ', 20);
    part(N, E, v.temperature >= 0 ? '#f97316' : COLORS.volt, `sensor ${formatFixed(sensor, 1)} Ω`, -14);
    part(F, E, COLORS.part, `putar ${formatFixed(knob, 1)} Ω`, 24);
    view.line([N, F], level ? COLORS.good : COLORS.warn, 1.8, { bias: -20 });
    // meter in the middle
    view.cylinder([0, 5, 0], 17, 7, '#f8fafc', { bias: 20 });
    const lean = Math.max(-1, Math.min(1, volts / 0.1)) * 1.1;
    view.line([[-8 * Math.sin(lean), 13, 9 * Math.cos(lean)], [13 * Math.sin(lean), 13, -13 * Math.cos(lean)]], COLORS.needle, 2.4, { bias: 90 });
    for (const [mid, shift] of [[N, 0], [F, 0.5]] as [Vec3, number][]) for (let i = 0; i < 7; i += 1) view.ball(along([W, mid, E], (i + shift) / 7 + 0.1 * (played ?? 0)), 2.3, COLORS.charge, { bias: 30 });
    view.paint(kit.layer);

    const reach = niceMax(1000 * Math.max(Math.abs(bridgeVolts(v.supply, sensor, 80)), Math.abs(bridgeVolts(v.supply, sensor, 180))));
    const X = (ohms: number) => 284 + ohms - 80;
    const Y = (mV: number) => 131 - (mV / reach) * 65;
    kit.path('M 284 66 V 196 M 284 131 H 384', 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'tegangan tengah (mV)', 'k-muted');
    for (const mV of [-reach, 0, reach]) kit.text(279, Y(mV) + 3.5, formatNumber(mV, 1).replace('-', '−'), 'k-muted', 'end');
    for (const ohms of [80, 130, 180]) kit.text(X(ohms), 210, String(ohms), 'k-muted', 'middle');
    kit.text(334, 224, 'resistor putar (Ω)', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => 80 + 2 * i).map((ohms) => `${X(ohms)} ${Y(1000 * bridgeVolts(v.supply, sensor, ohms)).toFixed(1)}`).join(' L ')}`, COLORS.volt, 2.2);
    if (sensor >= 80 && sensor <= 180) kit.line(X(sensor), 66, X(sensor), 196, COLORS.good, 1.2, '4 3');
    kit.circle(X(knob), Y(1000 * volts), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Tegangan tengah ${formatNumber(volts * 1000, 1).replace('-', '−')} mV`, 'k-strong', 'start', level ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `suhu sensor ${formatNumber(v.temperature, 0).replace('-', '−')} °C`, 'k-strong', 'end');
    kit.text(12, 34, `resistor putar ${formatFixed(knob, 1)} Ω`, 'k-text');
    kit.text(200, 272, level ? 'Seimbang: hambatan sensor sama dengan resistor putar' : knob < sensor ? 'Belum seimbang: besarkan resistor putar' : 'Belum seimbang: kecilkan resistor putar', 'k-strong', 'middle', level ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Garis hijau di grafik: tempat jembatan seimbang.', 'k-muted', 'middle');
    return {
      formulaHtml: `U = V [R<sub>x</sub> / (${formatNumber(ARM, 0)} + R<sub>x</sub>) − R<sub>p</sub> / (${formatNumber(ARM, 0)} + R<sub>p</sub>)] = <b>${formatNumber(volts * 1000, 1).replace('-', '−')} mV</b>`,
      items: [
        { label: 'Hambatan sensor Pt100', value: formatFixed(sensor, 1), unit: 'Ω' },
        { label: 'Resistor putar', value: formatFixed(knob, 1), unit: 'Ω' },
        { label: 'Arus lewat sensor', value: formatNumber((1000 * v.supply) / (ARM + sensor), 2), unit: 'mA' },
      ],
      note: 'Alat di tengah dianggap tidak dilewati arus. Kabel dianggap tanpa hambatan dan sensor tidak dipanaskan oleh arusnya sendiri.',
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
