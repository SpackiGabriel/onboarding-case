// Presentation only: time-dependent weights never change the contact model.
// Exponential damping is frame-rate independent, bounded, and retargetable.
// A snap (reduced motion) produces the equilibrium in the same draw.
export function createWake(initial = [0, 0, 0, 1]) {
  let lag = [...initial], last = null;
  return {
    sample(target, now, reduced = false) {
      const dt = last === null ? 16 : Math.max(0, Math.min(64, now - last));
      last = now;
      if (reduced) lag = [...target];
      else {
        const alpha = 1 - Math.exp(-dt / 155);
        lag = lag.map((v, i) => {
          const next = v + (target[i] - v) * alpha;
          return Math.abs(next - target[i]) < 0.001 ? target[i] : next;
        });
        const total = lag.reduce((a, b) => a + b, 0);
        lag = lag.map(v => v / total);
      }
      const energy = Math.min(1, lag.reduce((a, v, i) => a + Math.abs(v - target[i]), 0) * 0.95);
      return { visualW: [...lag], energy: reduced ? 0 : energy };
    },
    reset(target, now) { lag = [...target]; last = now; }
  };
}
