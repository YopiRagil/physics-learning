// Lanjut level: wavelength, frequency, photon energy and the approximate colour.
import { frequencyHz, photonEnergyEv, wavelengthRgb } from '../../../core/physics/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ wavelength: number }> {
  const kit = createKit(host, 'Gelombang cahaya dengan panjang gelombang terpilih di atas pita spektrum tampak');
  return animatedScene(kit, { wavelength: 550 }, ({ wavelength }, time) => {
    const color = `rgb(${wavelengthRgb(wavelength).join(',')})`;
    let d = '';
    for (let x = 20; x <= 380; x += 3) d += `${d ? 'L' : 'M'} ${x} ${(110 - 45 * Math.sin((2 * Math.PI * (x - 20)) / (wavelength / 9) - time * 5)).toFixed(1)} `;
    kit.clear();
    kit.path(d, color, 3);
    for (let nm = 380; nm <= 700; nm += 4) kit.rect(20 + ((nm - 380) / 320) * 360, 200, 5, 30, `rgb(${wavelengthRgb(nm).join(',')})`, 'none', 0);
    const x = 20 + ((wavelength - 380) / 320) * 360;
    kit.line(x, 192, x, 238, '#f8fafc', 2);
    kit.text(20, 252, '380 nm', 'k-muted');
    kit.text(380, 252, '700 nm', 'k-muted', 'end');
    const f = frequencyHz(wavelength) / 1e12;
    const e = photonEnergyEv(wavelength);
    kit.text(200, 285, `${wavelength} nm, ${formatNumber(f, 0)} THz, ${formatFixed(e, 2)} eV`, 'k-strong', 'middle');
    return {
      formulaHtml: `f = c/λ = <b>${formatNumber(f, 0)} THz</b><br>E = h f = <b>${formatFixed(e, 2)} eV</b>`,
      items: [
        { label: 'Panjang gelombang (λ)', value: wavelength, unit: 'nm' },
        { label: 'Frekuensi (f)', value: formatNumber(f, 0), unit: 'THz' },
        { label: 'Energi foton (E)', value: formatFixed(e, 2), unit: 'eV' },
      ],
      note: 'Warna layar hanya perkiraan; layar tidak bisa menampilkan warna spektrum murni.',
    };
  });
}
