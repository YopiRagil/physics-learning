// Path of a time-dependent signal across the stage.
export function trace(y: number, amplitude: number, f: (x: number) => number): string {
  let d = '';
  for (let x = 20; x <= 380; x += 1.5) d += `${d ? 'L' : 'M'} ${x} ${(y - amplitude * f((x - 20) / 360)).toFixed(1)} `;
  return d;
}
