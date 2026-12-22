// Dasar level: three coloured spotlights drift and overlap (additive mixing, drawn with the screen blend mode).
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

type V = { red: number; green: number; blue: number };

export function createScene(host: HTMLElement): Scene<V> {
  const kit = createKit(host, 'Tiga lampu sorot merah, hijau, dan biru yang saling menimpa di dinding gelap');
  return animatedScene<V>(kit, { red: 255, green: 255, blue: 255 }, ({ red, green, blue }, time) => {
    const spread = 42 + 14 * Math.sin(time * 0.8);
    kit.clear();
    kit.rect(0, 0, 400, 260, '#000', 'none', 0);
    const lamps: [string, number][] = [[`rgb(${red},0,0)`, -90], [`rgb(0,${green},0)`, 30], [`rgb(0,0,${blue})`, 150]];
    for (const [color, degrees] of lamps) {
      const a = (degrees * Math.PI) / 180;
      kit.circle(200 + spread * Math.cos(a), 135 + spread * Math.sin(a), 75, color);
      (kit.layer.lastChild as SVGElement).style.mixBlendMode = 'screen';
    }
    kit.rect(330, 20, 50, 50, `rgb(${red},${green},${blue})`, '#94a3b8');
    kit.text(355, 85, 'campuran', 'k-muted', 'middle');
    kit.text(200, 282, 'Merah + hijau = kuning, hijau + biru = sian, merah + biru = magenta.', 'k-text', 'middle');
    return {
      formulaHtml: `Campuran ketiganya: <b>rgb(${red}, ${green}, ${blue})</b>`,
      items: [
        { label: 'Merah', value: red },
        { label: 'Hijau', value: green },
        { label: 'Biru', value: blue },
      ],
      note: 'Ini pencampuran cahaya (aditif). Mencampur cat bekerja sebaliknya (subtraktif). Warna di layar tiap perangkat bisa sedikit berbeda.',
    };
  });
}
