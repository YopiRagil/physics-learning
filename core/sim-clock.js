// Frame clock for simulations. dt is in seconds and clamped to maxDt so a hidden tab
// does not produce one huge step when it becomes visible again.
export function createClock({
  onFrame,
  onReset,
  requestFrame = (cb) => requestAnimationFrame(cb),
  cancelFrame = (id) => cancelAnimationFrame(id),
  now = () => performance.now(),
  maxDt = 0.05,
}) {
  let running = false;
  let handle = null;
  let last = 0;

  function loop() {
    if (!running) return;
    const t = now();
    const dt = Math.min(Math.max((t - last) / 1000, 0), maxDt);
    last = t;
    onFrame(dt);
    if (running) handle = requestFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    last = now();
    handle = requestFrame(loop);
  }

  function pause() {
    if (!running) return;
    running = false;
    if (handle !== null) cancelFrame(handle);
    handle = null;
  }

  function reset() {
    pause();
    if (onReset) onReset();
  }

  return {
    start,
    pause,
    reset,
    get running() {
      return running;
    },
  };
}
