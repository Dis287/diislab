let ctx,
  master,
  enabled = false,
  last = -1,
  previous = "";
export function toggle() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  ctx.resume();
  enabled = !enabled;
  master.gain.setTargetAtTime(enabled ? 0.25 : 0, ctx.currentTime, 0.025);
  last = -1;
  return enabled;
}
function ping(f, end, d, time, type = "sine") {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, time);
  o.frequency.exponentialRampToValueAtTime(end, time + d);
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(0.32, time + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, time + d);
  o.connect(g).connect(master);
  o.start(time);
  o.stop(time + d);
}
export function audio(id, t) {
  if (!enabled) return;
  const k = Math.floor(
    t * ({ calibre: 32, bitter: 21, apex: 12, ember: 8 }[id] || 10),
  );
  if (k === last && previous === id) return;
  last = k;
  previous = id;
  const at = ctx.currentTime;
  if (id === "apex") ping(54 + 90 * t, 95 + 62 * t, 0.46, at, "triangle");
  if (id === "pulse") ping(110, 44 + 60 * t, 0.5, at);
  if (id === "calibre") ping(k % 2 ? 1840 : 1370, 860, 0.066, at, "triangle");
  if (id === "stride") {
    ping(102, 45, 0.18, at);
    ping(900, 130, 0.05, at + 0.05);
  }
  if (id === "ember")
    for (let i = 0; i < 6; i++)
      ping(1300 + i * 147, 120, 0.047, at + 0.035 * i, "triangle");
  if (id === "bitter") ping(315 + 125 * Math.sin(k), 1100, 0.11, at);
  if (id === "noir" || id === "suomi")
    ping((id === "noir" ? 220 : 330) * [1, 1.25, 1.5, 2][k % 4], 165, 1.5, at);
}
