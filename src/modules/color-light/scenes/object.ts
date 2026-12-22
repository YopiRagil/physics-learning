// Menengah level: an object looks coloured because it reflects only some of the light that hits it.
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

type V = { object: string; light: string };

/** Which of red, green, blue each light contains or each surface reflects (idealised). */
const PARTS: Record<string, { name: string; rgb: [boolean, boolean, boolean] }> = {
  white: { name: 'putih', rgb: [true, true, true] },
  red: { name: 'merah', rgb: [true, false, false] },
  green: { name: 'hijau', rgb: [false, true, false] },
  blue: { name: 'biru', rgb: [false, false, true] },
  yellow: { name: 'kuning', rgb: [true, true, false] },
  black: { name: 'hitam', rgb: [false, false, false] },
};
const BEAM = ['#ef4444', '#22c55e', '#3b82f6'];
const seen = (parts: boolean[]): string => {
  const found = Object.values(PARTS).find((p) => p.rgb.every((v, i) => v === parts[i]));
  return found ? found.name : parts[0] && parts[2] ? 'magenta' : 'sian';
};
const css = (parts: boolean[]): string => `rgb(${parts.map((v) => (v ? 235 : 0)).join(',')})`;

export function createScene(host: HTMLElement): Scene<V> {
  const kit = createKit(host, 'Cahaya mengenai benda, sebagian diserap dan sebagian dipantulkan ke mata');
  return animatedScene<V>(kit, { object: 'red', light: 'white' }, (v, time) => {
    const light = PARTS[v.light].rgb;
    const surface = PARTS[v.object].rgb;
    const out = light.map((on, i) => on && surface[i]);
    const name = seen(out);
    kit.clear();
    kit.circle(50, 60, 22, css(light), '#94a3b8');
    kit.text(50, 100, `lampu ${PARTS[v.light].name}`, 'k-muted', 'middle');
    kit.rect(170, 190, 80, 60, css(out), '#94a3b8');
    kit.text(210, 268, `benda ${PARTS[v.object].name}`, 'k-muted', 'middle');
    kit.circle(350, 60, 20, '#e2e8f0');
    kit.circle(350, 60, 8, '#0f172a');
    kit.text(350, 100, 'mata', 'k-muted', 'middle');
    for (let c = 0; c < 3; c++) {
      if (!light[c]) continue;
      for (let i = 0; i < 3; i++) {
        const f = (time * 0.4 + i / 3 + c / 9) % 1;
        if (f < 0.5) kit.circle(50 + 320 * f, 60 + 260 * f + (c - 1) * 9, 4, BEAM[c]);
        else if (out[c]) kit.circle(210 + 280 * (f - 0.5), 190 - 260 * (f - 0.5) + (c - 1) * 9, 4, BEAM[c]);
      }
    }
    kit.text(200, 292, `Benda terlihat ${name}`, 'k-strong', 'middle');
    return {
      formulaHtml: `Yang sampai ke mata = warna lampu yang dipantulkan benda = <b>${name}</b>`,
      items: [
        { label: 'Lampu', value: PARTS[v.light].name },
        { label: 'Warna benda di cahaya putih', value: PARTS[v.object].name },
        { label: 'Terlihat', value: name },
      ],
      note: 'Model ideal dengan tiga warna. Pigmen asli memantulkan campuran panjang gelombang yang lebih rumit.',
    };
  });
}
