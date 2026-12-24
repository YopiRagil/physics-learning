// Lanjut level: room light on the glass lifts the black, so contrast falls in the sun.
import { contrast, PANELS } from '../../../core/physics/display';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { COLORS, scatter, stage } from './view';

interface Values {
  panel: string;
  place: string;
  white: number; // cd/m²
  reflect: number; // %
}

const PLACES: Record<string, { name: string; lux: number }> = {
  dark: { name: 'ruang gelap', lux: 0 },
  living: { name: 'ruang keluarga', lux: 50 },
  office: { name: 'kantor', lux: 400 },
  cloudy: { name: 'luar, mendung', lux: 1000 },
  sun: { name: 'sinar matahari', lux: 50000 },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 160, scale: 1, yaw: 0.42, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Layar yang menampilkan langit malam terkena cahaya ruangan, dan grafik kontras terhadap terang ruangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { panel: 'oled', place: 'living', white: 400, reflect: 2 };
  let time = 0;

  const draw = (): Readout => {
    const lux = PLACES[v.place].lux;
    const now = contrast(v.panel, v.white, lux, v.reflect / 100);
    const tone = (level: number) => Math.min(1, level / now.white) ** (1 / 2.2);
    const gray = shade('#ffffff', tone(now.black));

    kit.clear();
    view.box([0, -62, 4], [190, 5, 78], COLORS.wood, { bias: -400 });
    view.box([0, -57, 0], [46, 4, 26], COLORS.frame, { bias: -300 });
    view.box([0, -45, -4], [10, 24, 6], COLORS.frame, { bias: -290 });
    view.box([0, 8, -4], [134, 82, 6], '#1f2937', { bias: -200 });
    view.face([[-63, 45, 0], [63, 45, 0], [63, -29, 0], [-63, -29, 0]], gray, { bias: -150 });
    for (let i = 0; i < 26; i += 1) view.ball([-58 + 116 * scatter(i, 1), -4 + 44 * scatter(i, 2), 0.5], 0.7 + 0.8 * scatter(i, 3) * (1 + 0.3 * Math.sin(time * 3 + i)), '#ffffff', { bias: -100 });
    view.ball([34, 27, 0.5], 9, '#ffffff', { bias: -95 });
    const hills: [number, number][] = [[-63, -10], [-38, 2], [-14, -14], [12, -2], [40, -16], [63, -6]];
    view.face([[-63, -29, 0.4], ...hills.map(([x, y]): Vec3 => [x, y, 0.4]), [63, -29, 0.4]], shade('#4ade80', tone(now.glare + v.white * 0.03)), { bias: -90 });
    // room light: falls on the glass, a small part comes back
    const strong = lux > 0 ? 0.3 + Math.log10(lux) / 7 : 0;
    if (lux > 0) {
      const lamp: Vec3 = [-84, 84, 60];
      view.ball(lamp, 6 + 5 * strong, COLORS.sun, { bias: 200 });
      for (let i = 0; i < 6; i += 1) {
        const hit: Vec3 = [-44 + i * 18, 26 - (i % 3) * 22, 1];
        const part = (time * 0.6 + i / 6) % 1;
        view.line([lamp, hit], COLORS.sun, 1, { opacity: 0.5 * strong, bias: 100 });
        view.ball([lamp[0] + (hit[0] - lamp[0]) * part, lamp[1] + (hit[1] - lamp[1]) * part, lamp[2] + (hit[2] - lamp[2]) * part], 2.2, COLORS.sun, { opacity: strong, bias: 150 });
        const back = 40 * part;
        view.ball([hit[0] + back * 0.5, hit[1] - back * 0.4, hit[2] + back], 1.4, COLORS.sun, { opacity: strong * 0.7, bias: 160 });
      }
    }
    view.paint(kit.layer);

    // both axes count powers of ten
    const X = (value: number) => 276 + (Math.log10(Math.max(1, value)) / 5) * 108;
    const Y = (ratio: number) => 196 - (Math.log10(ratio) / 6) * 130;
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'kontras (… : 1)', 'k-muted');
    for (const [ratio, name] of [[1e2, '100'], [1e4, '10 ribu'], [1e6, '1 juta']] as const) { kit.text(271, Y(ratio) + 3.5, name, 'k-muted', 'end'); kit.line(276, Y(ratio), 384, Y(ratio), '#334155', 0.6); }
    for (const [value, name] of [[1, '1'], [100, '100'], [1e4, '10 ribu']] as const) kit.text(X(value), 210, name, 'k-muted', 'middle');
    kit.text(330, 224, 'terang ruangan (lux)', 'k-muted', 'middle');
    for (const id of Object.keys(PANELS)) kit.path(`M ${Array.from({ length: 51 }, (_, i) => 10 ** (i / 10)).map((value) => `${X(value).toFixed(1)} ${Y(contrast(id, v.white, value, v.reflect / 100).ratio).toFixed(1)}`).join(' L ')}`, id === 'oled' ? '#c084fc' : '#38bdf8', id === v.panel ? 2.4 : 1.2);
    kit.circle(X(lux), Y(now.ratio), 4.5, '#ffffff', '#0f172a');
    kit.text(296, 240, 'OLED', 'k-text', 'middle', '#c084fc');
    kit.text(352, 240, 'LCD', 'k-text', 'middle', '#38bdf8');

    kit.text(12, 18, `${PANELS[v.panel].name}, ${PLACES[v.place].name}`, 'k-strong');
    kit.text(388, 18, `kontras ${formatNumber(now.ratio, now.ratio < 100 ? 1 : 0)} : 1`, 'k-strong', 'end');
    kit.text(12, 34, `putih ${formatNumber(v.white, 0)} cd/m²`, 'k-text');
    kit.text(200, 272, now.ratio < 10 ? 'Hitamnya menjadi abu-abu: gambarnya sulit dilihat' : now.ratio < 300 ? 'Pantulan cahaya ruangan yang membatasi kontras' : 'Hitamnya masih tampak gelap: gambarnya jelas', 'k-strong', 'middle', now.ratio < 10 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Pantulan menambah terang yang sama pada hitam dan putih.', 'k-muted', 'middle');
    return {
      formulaHtml: `kontras = (L<sub>putih</sub> + L<sub>pantul</sub>) / (L<sub>hitam</sub> + L<sub>pantul</sub>) = ${formatNumber(now.white, 1)} / ${formatNumber(now.black, now.black < 0.01 ? 4 : 2)} = <b>${formatNumber(now.ratio, now.ratio < 100 ? 1 : 0)}</b>`,
      items: [
        { label: 'Terang ruangan', value: formatNumber(lux, 0), unit: 'lux' },
        { label: 'Terang pantulan', value: formatNumber(now.glare, 2), unit: 'cd/m²' },
        { label: 'Kontras di ruang gelap', value: formatNumber(PANELS[v.panel].ratio, 0), unit: ': 1' },
      ],
      note: 'Kaca dianggap memantulkan cahaya merata ke segala arah; pantulan seperti cermin bergantung pada arah pandang. Kontras gelap 1.000 dan 1.000.000 adalah nilai contoh, dan merek menghitungnya dengan cara berbeda.',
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
