// Internal timing review. Evaluate cuts at 24fps and sample each shot at five positions.
const { interpolate, Easing } = require("remotion");
const { execFileSync } = require("node:child_process");
const files = [
  "art/film/apex.mp4",
  "art/film/pulse.mp4",
  "art/film/ember.mp4",
  "production/film/ident.mp4",
];
const cuts = [0, 120, 192, 396, 432];
const starts = [29, 0, 2, 0];
const graph = files.map((file, i) => {
  const frames = [0, 0.25, 0.5, 0.75, 1].map((x) =>
    Math.round(
      interpolate(
        x,
        [0, 1],
        [starts[i], starts[i] + cuts[i + 1] - cuts[i] - 1],
        { easing: Easing.inOut(Easing.quad) },
      ),
    ),
  );
  return (
    "[" +
    i +
    ":v]select='" +
    frames.map((n) => "eq(n," + n + ")").join("+") +
    "',scale=216:122,setsar=1,tile=5x1[r" +
    i +
    "]"
  );
});
graph.push("[r0][r1][r2][r3]vstack=inputs=4");
execFileSync("ffmpeg", [
  "-y",
  "-loglevel",
  "error",
  ...files.flatMap((f) => ["-threads", "1", "-i", f]),
  "-filter_complex_threads",
  "1",
  "-filter_complex",
  graph.join(";"),
  "-frames:v",
  "1",
  "proofs/review.jpg",
]);
