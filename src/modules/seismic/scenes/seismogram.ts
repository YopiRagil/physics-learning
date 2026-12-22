// Menengah level: a schematic seismogram drawn over time; the lag between the P and S arrivals gives the distance.
import { arrivalTimes, distanceFromLag } from '../../../core/physics/seismic';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const kit = createKit(host, 'Seismogram skematis: getaran kecil gelombang P tiba lebih dulu, lalu getaran besar gelombang S');
  let distance = 150;
  let shown = 0;
  let end = 0;

  const draw = (): Readout => {
    const { p, s, lag } = arrivalTimes(distance);
    const t = Math.min(shown, end);
    const x = (v: number) => 20 + (v / end) * 360;
    let d = '';
    for (let v = 0; v <= t; v += end / 720) {
      const amp = v < p ? 0 : v < s ? 16 * Math.exp(-(v - p) / end) : 52 * Math.exp((-(v - s) * 3) / end);
      d += `${d ? 'L' : 'M'} ${x(v).toFixed(1)} ${(130 - amp * Math.sin((v / end) * 260)).toFixed(1)} `;
    }
    kit.clear();
    kit.line(20, 130, 380, 130, 'var(--c-stage-muted)', 0.6);
    if (d) kit.path(d, '#38bdf8', 1.5);
    for (const [time, label, color] of [[p, 'P', '#4ade80'], [s, 'S', '#f87171']] as const) {
      if (t < time) continue;
      kit.line(x(time), 55, x(time), 200, color, 1.5, '4 3');
      kit.text(x(time), 48, `${label}: ${formatFixed(time, 1)} s`, 'k-strong', 'middle', color);
    }
    if (t >= s) {
      kit.line(x(p), 205, x(s), 205, '#facc15', 3);
      kit.text((x(p) + x(s)) / 2, 222, `S − P = ${formatFixed(lag, 1)} s`, 'k-strong', 'middle');
    }
    kit.text(20, 22, `Waktu sejak gempa: ${formatFixed(t, 1)} s`, 'k-text');
    kit.text(200, 270, `Jarak stasiun ke gempa: ${distance} km`, 'k-strong', 'middle');
    kit.text(200, 290, 'Bentuk getaran hanya skema.', 'k-muted', 'middle');
    return {
      formulaHtml: `d = Δt / (1/v<sub>S</sub> − 1/v<sub>P</sub>) = ${formatFixed(lag, 1)} / (1/3,5 − 1/6) = <b>${formatFixed(distanceFromLag(lag), 0)} km</b>`,
      items: [
        { label: 'Gelombang P tiba', value: formatFixed(p, 1), unit: 's' },
        { label: 'Gelombang S tiba', value: formatFixed(s, 1), unit: 's' },
        { label: 'Selisih S − P (Δt)', value: formatFixed(lag, 1), unit: 's' },
      ],
      note: 'Kecepatan P 6 km/s dan S 3,5 km/s dianggap tetap, sebagai contoh untuk kerak Bumi.',
      done: shown >= end,
    };
  };

  return {
    update(values) {
      distance = values.distance;
      end = arrivalTimes(distance).s * 1.5;
      shown = end;
      return draw();
    },
    tick(dt) {
      if (shown >= end) shown = 0;
      shown += (dt * end) / 7;
      return draw();
    },
    reset() {
      shown = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
