// Two cascaded equal-time-constant filters are an analytic critically damped
// system. Both states stay in the convex hull of their input; velocity is
// (lead - pose) / tau and never depends directly on a newly assigned target.
export function createPose(initial, tau = 90) {
  let pose = [...initial], lead = [...initial], target = [...initial], last = null;
  return {
    sample(next, now, snap = false) {
      if (snap) { pose = [...next]; lead = [...next]; }
      else if (last !== null && now > last) {
        const u = (now - last) / tau, e = Math.exp(-u);
        pose = pose.map((v, i) => target[i] + e * ((v - target[i]) + u * (lead[i] - target[i])));
        lead = lead.map((v, i) => target[i] + e * (v - target[i]));
      }
      // Canonical exact rest, at a sub-pixel/sub-velocity tolerance.
      if (pose.every((v, i) => Math.abs(v-next[i]) < 1e-9 && Math.abs(lead[i]-next[i]) < 1e-9)) {
        pose = [...next]; lead = [...next];
      }
      last = Math.max(last ?? now, now); target = [...next];
      return { value: [...pose], velocity: pose.map((v, i) => (lead[i] - v) / tau) };
    },
    reset(next, now) { pose = [...next]; lead = [...next]; target = [...next]; last = now; },
    rebaseTime(now) { last = now; }
  };
}

export function createWake(initial = [0, 0, 0, 1]) {
  const fast = createPose(initial, 52), slow = createPose(initial, 92);
  return {
    sample(target, now, reduced = false) {
      const a = fast.sample(target, now, reduced), b = slow.sample(target, now, reduced);
      const visualW = a.value.map((v, i) => (v + b.value[i]) / 2);
      const energy = Math.min(1, visualW.reduce((s, v, i) => s + Math.abs(v - target[i]), 0) * 0.95);
      return { visualW, fastW: a.value, slowW: b.value, energy: reduced ? 0 : energy };
    },
    reset(target, now) { fast.reset(target, now); slow.reset(target, now); },
    rebaseTime(now) { fast.rebaseTime(now); slow.rebaseTime(now); }
  };
}
