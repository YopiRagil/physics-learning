// Dasar level: sunlight in, part reflected, the warm surface emits infrared, the atmosphere returns part of it. Moving dots show
// the direction of each stream; their number grows with the flux.
import { absorbedSunlight, equilibriumTemperature, surfaceTemperature } from '../../../core/physics/greenhouse';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene, SceneContext } from '../../../core/types';

export interface BalanceValues {
  gas: number;
  albedo: number;
}

export function createScene(host: HTMLElement, context: SceneContext): Scene<BalanceValues> {
  const kit = createKit(host, 'Cahaya Matahari masuk, sebagian dipantulkan, permukaan memancarkan inframerah, atmosfer mengembalikan sebagian');
  let values: BalanceValues = { gas: 0.78, albedo: 0.3 };
  let time = 0;

  const stream = (x: number, from: number, to: number, share: number, color: string) => {
    if (share <= 0.005) return;
    kit.line(x, from, x, to, color, 1 + 5 * Math.min(1, share));
    const down = to > from;
    kit.path(`M ${x - 7} ${to + (down ? -9 : 9)} L ${x} ${to} L ${x + 7} ${to + (down ? -9 : 9)}`, color, 2.5);
    if (context.reduceMotion) return;
    for (let i = 0; i < 3; i++) {
      const f = (time * 0.35 + i / 3) % 1;
      kit.circle(x, from + (to - from) * f, 4, color);
    }
  };

  const draw = (): Readout => {
    const { gas, albedo } = values;
    const ts = surfaceTemperature(albedo, gas) - 273.15;
    const bare = equilibriumTemperature(albedo) - 273.15;
    kit.clear();
    kit.rect(0, 90, 400, 34, `rgba(148,163,184,${0.08 + gas * 0.45})`, 'none', 0);
    kit.text(150, 111, 'Atmosfer', 'k-text');
    kit.rect(0, 240, 400, 28, '#3f6212', 'none', 0);
    kit.text(8, 258, 'Permukaan Bumi', 'k-strong', 'start', '#f8fafc');
    stream(70, 10, 238, 1 - albedo, '#facc15');
    stream(130, 150, 12, albedo, '#fef08a');
    stream(230, 236, 108, 1, '#f87171');
    stream(290, 92, 20, 1 - gas / 2, '#f87171');
    stream(340, 126, 236, gas / 2, '#fb923c');
    kit.text(70, 80, 'masuk', 'k-muted', 'middle');
    kit.text(150, 40, 'dipantulkan', 'k-muted');
    kit.text(230, 160, 'inframerah', 'k-muted', 'middle');
    kit.text(290, 70, 'ke angkasa', 'k-muted', 'middle');
    kit.text(340, 160, 'kembali', 'k-muted', 'middle');
    kit.text(200, 288, `Suhu permukaan ${formatFixed(ts, 1)} °C (tanpa gas: ${formatFixed(bare, 1).replace('-', '−')} °C)`, 'k-strong', 'middle');
    return {
      formulaHtml: `Suhu permukaan = <b>${formatFixed(ts, 1)} °C</b>, lebih hangat <b>${formatFixed(ts - bare, 1)} °C</b> daripada tanpa gas rumah kaca`,
      items: [
        { label: 'Suhu permukaan', value: formatFixed(ts, 1), unit: '°C' },
        { label: 'Suhu tanpa gas rumah kaca', value: formatFixed(bare, 1).replace('-', '−'), unit: '°C' },
        { label: 'Cahaya yang diserap (rata-rata)', value: formatFixed(absorbedSunlight(albedo), 0), unit: 'W/m²' },
      ],
      note: 'Model sederhana satu lapis. Tebal panah hanya menunjukkan besar kira-kira.',
    };
  };

  return {
    update(next) {
      values = next;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
