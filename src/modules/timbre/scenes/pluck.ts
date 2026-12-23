// Lanjut level: where a string is plucked decides which harmonics sound; the fret and the tension decide the note.
import { noteName, pluckPart, soundingLength, STRING, stringFrequency } from '../../../core/physics/timbre';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, HARMONIC, stage } from './view';

interface Values {
  place: number; // % of the sounding length, from the bridge
  fret: number;
  tension: number; // N
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 158, scale: 1, yaw: 0.25, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Senar gitar yang dipetik bergetar di atas papan, dan batang kekuatan tiap harmonik', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { place: 20, fret: 0, tension: 80 };
  let time = 0;

  const draw = (): Readout => {
    const place = v.place / 100;
    const length = soundingLength(v.fret);
    const frequency = stringFrequency(v.tension, length);
    const strength = (n: number) => (100 * Math.abs(pluckPart(n, place))) / Math.abs(pluckPart(1, place));
    const missing = Array.from({ length: 10 }, (_, i) => i + 1).filter((n) => strength(n) < 1);

    kit.clear();
    const PX = 180 / STRING.length;
    const bridge = 88;
    view.box([0, -8, 0], [196, 8, 40], COLORS.wood, { bias: -300 });
    view.box([52, -13, 0], [92, 18, 104], '#92400e', { bias: -340 });
    view.box([bridge, 0, 0], [5, 10, 34], '#f8fafc', { bias: -50 });
    view.box([bridge - 180, 0, 0], [4, 10, 34], '#f8fafc', { bias: -50 });
    for (let fret = 1; fret <= 12; fret += 1) {
      const x = bridge - soundingLength(fret) * PX;
      view.line([[x, -3.5, -19], [x, -3.5, 19]], COLORS.metal, 1.6, { bias: -200 });
    }
    for (const z of [-12, 12]) view.line([[bridge - 180, 5, z], [bridge, 5, z]], '#a8a29e', 1, { bias: -100 });
    const left = bridge - length * PX;
    if (v.fret > 0) {
      view.line([[bridge - 180, 5, 0], [left, 0, 0]], COLORS.string, 1.6, { bias: 0 });
      view.ball([left - 5, 3, 0], 6, '#d6a77a', { bias: 40 });
    }
    // one drawn period lasts 4 s; heights are exaggerated
    const turn = (2 * Math.PI * time) / 4;
    const base = v.fret > 0 ? 0 : 5;
    const string = Array.from({ length: 101 }, (_, i): Vec3 => {
      const s = i / 100; // from the bridge
      let y = 0;
      for (let n = 1; n <= 40; n += 1) y += pluckPart(n, place) * Math.sin(n * Math.PI * s) * Math.cos(n * turn);
      return [bridge - s * length * PX, base + (5 - base) * (1 - s) + 30 * y, 0];
    });
    view.line(string, COLORS.string, 2.6, { bias: 60 });
    const pick = bridge - place * length * PX;
    view.line([[pick, -4, 24], [pick, -4, 34]], COLORS.good, 3, { bias: 20 });
    view.label([pick, -4, 34], 'k-text', 'dipetik di sini', { dy: 16, fill: COLORS.good });
    view.paint(kit.layer);

    const { Y } = axes(kit, GRAPH, 10, 100, 'harmonik ke-', 'kekuatan (% dasar)', false);
    for (let n = 1; n <= 10; n += 1) {
      const x = GRAPH.x + n * 10.2 - 2;
      kit.line(x, Y(0), x, Y(Math.min(100, strength(n))), HARMONIC[(n - 1) % 8], 6);
      kit.text(x, 209, String(n), 'k-muted', 'middle');
    }

    kit.text(12, 18, `Nada ${noteName(frequency)}, ${formatFixed(frequency, 1)} Hz`, 'k-strong', 'start', COLORS.tone);
    kit.text(388, 18, v.fret === 0 ? 'senar lepas' : `fret ${formatNumber(v.fret, 0)}`, 'k-strong', 'end');
    kit.text(12, 34, `bagian yang bergetar ${formatFixed(length * 100, 1)} cm`, 'k-text');
    kit.text(200, 256, missing.length > 0 ? `Harmonik yang hilang: ke-${missing.join(', ')}` : 'Semua harmonik ikut berbunyi', 'k-text', 'middle');
    kit.text(200, 272, v.place <= 12 ? 'Dipetik dekat jembatan: bunyinya tajam' : v.place >= 40 ? 'Dipetik dekat tengah: bunyinya lembut' : 'Harmonik tinggi makin lemah', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Getaran diperlambat dan simpangannya dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `f = (1 / 2L) √(F / μ) = (1 / (2 × ${formatFixed(length, 3)})) × √(${formatNumber(v.tension, 0)} / 0,0039) = <b>${formatFixed(frequency, 1)} Hz</b>`,
      items: [
        { label: 'Laju gelombang di senar', value: formatFixed(2 * length * frequency, 0), unit: 'm/s' },
        { label: 'Harmonik ke-2', value: formatFixed(strength(2), 0), unit: '% dasar' },
        { label: 'Harmonik ke-3', value: formatFixed(strength(3), 0), unit: '% dasar' },
      ],
      note: 'Senar contoh: 65 cm, 3,9 g tiap meter. Senar dianggap lentur sempurna dan tidak teredam. Batang menunjukkan simpangan senar; badan gitar mengubah lagi campurannya.',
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
