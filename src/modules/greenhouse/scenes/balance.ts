// Dasar level: sunlight in, part reflected, the warm surface emits infrared, the atmosphere returns part of it, above a 3D piece of
// land with the atmosphere as one slab. Moving balls show the direction of each stream; its thickness grows with the flux.
import { absorbedSunlight, equilibriumTemperature, surfaceTemperature } from '../../../core/physics/greenhouse';
import { formatFixed } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene, SceneContext } from '../../../core/types';
import { attachOrbit } from '../../../core/view3d';
import { AIR_Y, CAMERA, LIMITS, drawAir, drawLand } from './view';

export interface BalanceValues {
  gas: number;
  albedo: number;
}

export function createScene(host: HTMLElement, context: SceneContext): Scene<BalanceValues> {
  const camera = { ...CAMERA };
  const { kit, view, svg } = stage(host, 'Cahaya Matahari masuk, sebagian dipantulkan, permukaan memancarkan inframerah, atmosfer mengembalikan sebagian', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), LIMITS);
  let values: BalanceValues = { gas: 0.78, albedo: 0.3 };
  let time = 0;

  const stream = (x: number, from: number, to: number, share: number, color: string, name: string, nameY: number) => {
    if (share <= 0.005) return;
    view.arrow([x, from, 0], [x, to, 0], color, 1 + 5 * Math.min(1, share), { bias: 100 });
    view.label([x, nameY, 0], 'k-muted', name, { dx: 9, anchor: 'start' });
    if (context.reduceMotion) return;
    for (let i = 0; i < 3; i++) {
      const f = (time * 0.35 + i / 3) % 1;
      view.ball([x, from + (to - from) * f, 0], 4, color, { bias: 110 });
    }
  };

  const draw = (): Readout => {
    const { gas, albedo } = values;
    const ts = surfaceTemperature(albedo, gas) - 273.15;
    const bare = equilibriumTemperature(albedo) - 273.15;
    kit.clear();
    drawLand(view, 'Permukaan Bumi');
    drawAir(view, 0.1 + gas * 0.5, 'Atmosfer');
    stream(-140, 222, 2, 1 - albedo, '#facc15', 'masuk', 172);
    stream(-85, 90, 222, albedo, '#fef08a', 'dipantulkan', 196);
    stream(20, 2, AIR_Y, 1, '#f87171', 'inframerah', 76);
    stream(80, AIR_Y + 16, 216, 1 - gas / 2, '#f87171', 'ke angkasa', 184);
    stream(125, AIR_Y - 17, 2, gas / 2, '#fb923c', 'kembali', 76);
    view.paint(kit.layer);
    kit.text(200, 292, `Suhu permukaan ${formatFixed(ts, 1)} °C (tanpa gas: ${formatFixed(bare, 1).replace('-', '−')} °C)`, 'k-strong', 'middle');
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
