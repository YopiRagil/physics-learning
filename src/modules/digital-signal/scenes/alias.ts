// Lanjut level: sampling too slowly makes a different, lower frequency appear. Both signals are ribbons through the sample balls.
import { aliasFrequency } from '../../../core/physics/signals';
import { formatNumber } from '../../../core/format';
import type { Scene } from '../../../core/types';
import { LIMITS, X, Y, curve, ribbon, signalCamera, turnableScene, zeroPlate } from './plot';

export function createScene(host: HTMLElement): Scene<{ signal: number; rate: number }> {
  return turnableScene(host, 'Sinyal asli dan sinyal semu hasil pencuplikan yang terlalu lambat', signalCamera(), (view, kit, { signal, rate }, time) => {
    const alias = aliasFrequency(signal, rate);
    const sign = signal - rate * Math.round(signal / rate) < 0 ? -1 : 1;
    const phase = time * 1.5;
    const original = (t: number) => Math.cos(2 * Math.PI * signal * t - phase);
    const seen = (t: number) => Math.cos(2 * Math.PI * alias * t - sign * phase);
    const aliased = rate <= 2 * signal;
    zeroPlate(view, 44);
    ribbon(view, curve(original, 0), 14, '#64748b');
    if (aliased) ribbon(view, curve(seen, 1), 14, '#f87171', 2.4);
    for (let i = 0; i <= rate; i++) view.ball([X(i / rate), Y(original(i / rate)), 1], 4, '#facc15', { bias: 40 });
    view.paint(kit.layer);
    kit.text(200, 270, aliased ? `Terbaca seolah ${formatNumber(alias, 0)} Hz (aliasing)` : 'Cukup cepat: frekuensi asli bisa dikenali', 'k-strong', 'middle');
    kit.text(200, 290, `Syarat: fs lebih dari 2 × ${signal} = ${2 * signal} Hz`, 'k-muted', 'middle');
    return {
      formulaHtml: `syarat Nyquist: f<sub>s</sub> &gt; 2f, yaitu ${rate} &gt; ${2 * signal}: <b>${rate > 2 * signal ? 'terpenuhi' : 'tidak terpenuhi'}</b>`,
      items: [
        { label: 'Frekuensi sinyal (f)', value: signal, unit: 'Hz' },
        { label: 'Laju cuplik (fs)', value: rate, unit: 'Hz' },
        { label: 'Frekuensi yang terbaca', value: rate > 2 * signal ? signal : formatNumber(alias, 0), unit: 'Hz' },
      ],
      note: 'Garis merah: sinyal semu yang melewati titik cuplik yang sama.',
    };
  }, LIMITS);
}
