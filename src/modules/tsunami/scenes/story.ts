// Dasar level: the quake moves the sea floor, the water rises with it, and the wave runs to the coast.
import { waveSpeed, type Simulation } from '../../../core/physics/tsunami';
import { stage } from '../../../core/stage3d';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { createSection, crestNow } from './section';
import { CAUTION, COLORS, createPlayer, DIRECTIONS, duration, firstSign, meters, phases, results, simulateBasic, type BasicValues } from './shared';

export function createScene(host: HTMLElement): Scene<BasicValues> {
  const camera: Camera = { cx: 196, cy: 118, scale: 1, yaw: 0.12, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Gempa menggeser dasar laut, air ikut bergerak, lalu tsunami merambat ke daratan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  const section = createSection(view, { crust: 82 });
  const player = createPlayer(0.42);
  let v: BasicValues = { magnitude: 8.5, distance: 200, focus: 20, ocean: 4000, direction: 'naik' };
  let sim: Simulation = simulateBasic(v);
  section.prepare(sim);

  const draw = (): Readout => {
    const { grow, time } = phases(player.progress, sim.duration);
    const now = crestNow(sim, time);
    kit.clear();
    section.draw(sim, grow, time);
    view.paint(kit.layer);
    const { source } = sim;
    if (grow < 1) {
      kit.text(12, 18, `Gempa magnitudo ${formatNumber(v.magnitude, 1)}, ${DIRECTIONS[v.direction].name}`, 'k-strong', 'start', COLORS.focus);
      kit.text(12, 34, `patahan bergeser rata-rata ${meters(source.fault.slip)} m`, 'k-text');
    } else {
      kit.text(12, 18, `${duration(time)} setelah gempa`, 'k-strong', 'start', COLORS.focus);
      if (now.left > 0.5) {
        kit.text(388, 18, `${formatNumber(waveSpeed(now.depth) * 3.6, 0)} km/jam`, 'k-strong', 'end', COLORS.surface);
        kit.text(12, 34, `▼ sisa ${formatNumber(now.left, 0)} km ke daratan`, 'k-text');
        kit.text(388, 34, `laut di sini ${formatNumber(now.depth, 0)} m`, 'k-text', 'end');
      } else kit.text(12, 34, 'gelombang sudah sampai di daratan', 'k-text');
    }
    kit.text(200, 272, `Puncak ${meters(sim.crest.height)} m tiba ${duration(sim.crest.time)} setelah gempa`, 'k-strong', 'middle', sim.crest.height >= 0.5 ? COLORS.warn : undefined);
    kit.text(200, 288, `Tanda pertama: air ${sim.first.up ? 'naik' : 'surut'}, ${firstSign(sim)}. Tinggi dan kedalaman dilebihkan.`, 'k-muted', 'middle');
    const c = waveSpeed(v.ocean);
    return {
      formulaHtml: `v = √(g h) = √(9,81 × ${formatNumber(v.ocean, 0)}) = ${formatNumber(c, 0)} m/s = <b>${formatNumber(c * 3.6, 0)} km/jam</b>`,
      items: [
        ...results(sim),
        { label: 'Permukaan laut di pusat gempa: naik; turun', value: `${meters(source.up)}; ${meters(-source.down)}`, unit: 'm' },
      ],
      note: `Pantai dan kotanya contoh. Genangan di darat hanya sketsa: airnya digambar setinggi permukaan di garis pantai, sedangkan jangkauan sebenarnya tidak dihitung. ${CAUTION}`,
      progress: player.progress,
      done: player.done,
    };
  };

  return {
    update(values) {
      v = values;
      sim = simulateBasic(v);
      section.prepare(sim);
      player.rest();
      return draw();
    },
    tick(dt) {
      player.tick(dt);
      return draw();
    },
    seek(fraction) {
      player.seek(fraction);
      return draw();
    },
    startStory() {
      player.seek(0);
      return draw();
    },
    reset() {
      player.rest();
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
