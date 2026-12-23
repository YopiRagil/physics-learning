// Dasar level: one double pendulum (1 kg, 1 m each) and the path of its lower bob.
import { DEFAULT_PARAMS, positions } from '../../../core/physics/double-pendulum';
import type { State } from '../../../core/physics/double-pendulum';
import type { Scene } from '../../../core/types';
import { COLORS, atRest, drawDot, drawPendulum, drawStand, drawTrail, fixed, mountStage, place, plain, playedScene, runAt, wrapDegrees } from './view';

interface Values {
  theta1: number;
  theta2: number;
}

const P = DEFAULT_PARAMS;
const FRAME = { scale: 61 };

/** How often the lower rod passed the straight-up direction, up to sample `index`. */
function passesOverTop(states: State[], index: number): number {
  const turn = (s: State): number => Math.floor((s[1] + Math.PI) / (2 * Math.PI));
  let count = 0;
  // Starts at sample 1: a start at exactly 180 degrees is not a pass.
  for (let i = 2; i <= index; i++) count += Math.abs(turn(states[i]) - turn(states[i - 1]));
  return count;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const stage = mountStage(host, 'Bandul ganda yang bergerak, dengan jejak bandul bawah', { cx: 200, cy: 146, scale: 1, yaw: 0.25, pitch: 0.16 }, { yaw: 1, pitch: [0.08, 0.6] });
  const { kit, view } = stage;
  return playedScene<Values>(stage, { theta1: 120, theta2: -10 }, ({ theta1, theta2 }, time) => {
    const run = runAt(P, atRest(theta1, theta2), time);
    const state = run.states[run.index];
    const lower = positions(P, state)[1];
    // Both rods exactly vertical: an equilibrium, so nothing moves.
    const balanced = theta1 % 180 === 0 && theta2 % 180 === 0;
    const hanging = theta1 === 0 && theta2 === 0;

    drawStand(view, 128, 4);
    drawTrail(view, FRAME, P, run, COLORS.lower, 2, true);
    if (time === 0) {
      // Vertical reference lines from which both angles are measured.
      const [x, y, z] = place(FRAME, positions(P, state)[0]);
      view.line([[0, 0, 0], [0, -45, 0]], '#94a3b8', 1, { dash: '3 3' });
      view.line([[x, y, z], [x, y - 45, z]], '#94a3b8', 1, { dash: '3 3' });
    }
    drawPendulum(view, FRAME, P, run.shown, { rod: COLORS.rod, upper: COLORS.upper, lower: COLORS.lower, radius1: 8, radius2: 8 });
    view.paint(kit.layer);

    kit.text(10, 18, `t = ${fixed(time, 1)} s`, 'k-strong');
    drawDot(kit, 14, 280, 4, COLORS.upper);
    kit.text(22, 284, 'bandul atas');
    drawDot(kit, 310, 280, 4, COLORS.lower);
    kit.text(318, 284, 'bandul bawah');

    let note = 'Batang dianggap kaku dan tak bermassa, tanpa gesekan. Sudut diukur dari arah tegak ke bawah, positif ke kanan.';
    if (hanging) note = 'Kedua bandul tergantung lurus ke bawah. Ini posisi setimbang stabil, jadi bandul diam.';
    else if (balanced) note = 'Kedua batang tepat tegak. Ini posisi setimbang labil: dalam perhitungan bandul diam, tetapi gangguan kecil saja membuatnya jatuh.';
    return {
      formulaHtml: `Dilepas dari keadaan diam pada θ<sub>1</sub> = <b>${plain(theta1)}°</b> dan θ<sub>2</sub> = <b>${plain(theta2)}°</b>`,
      items: [
        { label: 'Waktu', value: fixed(time, 1), unit: 's' },
        { label: 'Sudut batang atas (θ₁)', value: fixed(wrapDegrees(state[0]), 1), unit: '°' },
        { label: 'Sudut batang bawah (θ₂)', value: fixed(wrapDegrees(state[1]), 1), unit: '°' },
        { label: 'Bandul bawah, mendatar dari poros (kanan +)', value: fixed(lower.x, 2), unit: 'm' },
        { label: 'Bandul bawah, tegak dari poros (bawah +)', value: fixed(lower.y, 2), unit: 'm' },
        { label: 'Batang bawah melewati arah tegak ke atas', value: balanced ? 0 : passesOverTop(run.states, run.index), unit: 'kali' },
      ],
      note,
    };
  });
}
