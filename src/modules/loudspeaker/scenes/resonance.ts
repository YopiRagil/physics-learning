// Menengah level: a cone on a spring. Below its resonance a loudspeaker gets quiet; a strong magnet damps the peak.
import { DRIVER, level, quality, resonance, response, VOLTAGE } from '../../../core/physics/loudspeaker';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, driver, soundFronts, stage } from './view';

interface Values {
  mass: number; // g
  stiffness: number; // N/m
  factor: number; // T m
  frequency: number; // Hz
}

const LOW = 20;
const HIGH = 500;
const PLAY = 12;
const GRAPH = { x: 262, y: 66, width: 122, height: 132 };
const FLOOR = 50; // dB
const SPAN = 60;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 92, cy: 148, scale: 1, yaw: 0.5, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Corong pengeras suara bergetar pada berbagai nada, dan grafik taraf bunyi terhadap frekuensi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mass: 12, stiffness: 1000, factor: 6, frequency: 100 };
  let played: number | null = null;
  let turns = 0;

  const frequencyNow = () => (played === null ? v.frequency : LOW * (HIGH / LOW) ** (played / PLAY));

  const draw = (): Readout => {
    const mass = v.mass / 1000;
    const amplitude = VOLTAGE * Math.SQRT2;
    const at = (f: number) => response(f, mass, v.stiffness, v.factor, amplitude);
    const f = frequencyNow();
    const now = at(f);
    const loud = level(f, now.size);
    const own = resonance(mass, v.stiffness);
    const q = quality(mass, v.stiffness, v.factor);

    kit.clear();
    const angle = 2 * Math.PI * turns;
    const mm = now.size * 1000;
    driver(view, Math.min(11, 2 + 2.4 * mm) * Math.sin(angle - now.lag));
    soundFronts(view, turns, Math.max(16, 58 - 18 * Math.log10(f / LOW)), Math.min(1, Math.max(0.1, (loud - 60) / 35)));
    const push = 26 * Math.sin(angle);
    if (Math.abs(push) > 4) view.arrow([-38, 0, 24], [-38 + push, 0, 24], COLORS.force, 5, { bias: 200 });
    view.paint(kit.layer);

    const X = (hz: number) => GRAPH.x + (Math.log(hz / LOW) / Math.log(HIGH / LOW)) * GRAPH.width;
    const Y = (db: number) => GRAPH.y + GRAPH.height * (1 - Math.min(1, Math.max(0, (db - FLOOR) / SPAN)));
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 10, 'taraf bunyi di 1 m (dB)', 'k-muted');
    for (const db of [50, 70, 90, 110]) kit.text(GRAPH.x - 5, Y(db) + 3.5, String(db), 'k-muted', 'end');
    for (const hz of [20, 100, 500]) kit.text(X(hz), GRAPH.y + GRAPH.height + 14, String(hz), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'frekuensi (Hz)', 'k-muted', 'middle');
    if (own > LOW && own < HIGH) kit.line(X(own), GRAPH.y, X(own), GRAPH.y + GRAPH.height, COLORS.warn, 1, '4 4');
    kit.path(`M ${Array.from({ length: 91 }, (_, i) => LOW * (HIGH / LOW) ** (i / 90)).map((hz) => `${X(hz).toFixed(1)} ${Y(level(hz, at(hz).size)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    kit.circle(X(f), Y(loud), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Nada ${formatNumber(f, 0)} Hz`, 'k-strong');
    kit.text(388, 18, `${formatFixed(loud, 0)} dB`, 'k-strong', 'end', COLORS.curve);
    kit.text(12, 34, `simpangan ${formatFixed(mm, mm < 0.1 ? 3 : 2)} mm`, 'k-text');
    const status = f < own / 1.3 ? 'Di bawah resonansi: corong bergerak jauh, bunyinya lemah' : f > own * 1.3 ? 'Di atas resonansi: simpangan mengecil, bunyi hampir rata' : 'Di sekitar resonansi';
    kit.text(200, 272, status, 'k-strong', 'middle', f < own / 1.3 ? COLORS.warn : COLORS.force);
    kit.text(200, 288, 'Garis jingga: frekuensi resonansi. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `f<sub>s</sub> = (1/2π) √(k / m) = (1/2π) √(${formatNumber(v.stiffness, 0)} / ${formatNumber(mass, 3)}) = <b>${formatFixed(own, 1)} Hz</b>`,
      items: [
        { label: 'Frekuensi resonansi', value: formatFixed(own, 1), unit: 'Hz' },
        { label: 'Faktor kualitas total (Q)', value: formatFixed(q.total, 2), unit: '' },
        { label: 'Taraf bunyi pada resonansi', value: formatFixed(level(own, at(own).size), 0), unit: 'dB' },
        { label: 'Taraf bunyi pada 500 Hz', value: formatFixed(level(500, at(500).size), 0), unit: 'dB' },
      ],
      note: `Tegangan tetap ${formatNumber(VOLTAGE, 2)} V, corong ${formatNumber(DRIVER.area * 1e4, 0)} cm² pada dinding luas, hambatan kumparan ${DRIVER.resistance} Ω. Sifat induktor kumparan dan lenturan corong pada nada tinggi diabaikan, jadi grafik berhenti di 500 Hz.`,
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
      turns += dt * (0.8 + 0.6 * Math.log10(frequencyNow() / LOW));
      return draw();
    },
    reset() {
      played = null;
      turns = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
