import * as T from "three";
import { turn, ring, track, mechanism, s, arc, pi, paint } from "./world.js";
export function pulse(root) {
  const silver = 0xcccccc,
    black = 0x292a2c,
    cu = 0xf47735;
  ring(root, "Yoke", 0.11, 0.69, -0.39, 0.075, silver);
  ring(root, "Pole", 0.11, 0.305, -0.315, 0.32, silver);
  ring(root, "Magnet", 0.387, 0.67, -0.315, 0.205, black);
  ring(root, "Plate", 0.387, 0.72, -0.11, 0.09, silver);
  turn(
    root,
    "Basket",
    [
      [0.69, -0.1],
      [0.74, -0.1],
      [0.97, 0.1],
      [1.08, 0.1],
      [1.08, 0.21],
      [1, 0.21],
      [1, 0.14],
      [0.94, 0.14],
      [0.69, -0.055],
      [0.69, -0.1],
    ],
    black,
  );
  ring(root, "Trim", 1.076, 1.084, 0.135, 0.026, cu);
  const winding = new T.Group();
  winding.name = "Coil";
  root.add(winding);
  const path = [];
  for (let i = 0; i <= 1400; i++) {
    let a = (28 * pi * i) / 1400;
    path.push(
      new T.Vector3(
        0.335 * Math.cos(a),
        -0.176 + i * 0.00018,
        0.335 * Math.sin(a),
      ),
    );
  }
  const wire = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(path), 1400, 0.0088, 8, false),
    new T.MeshStandardMaterial({ color: cu, metalness: 0.83, roughness: 0.21 }),
  );
  wire.userData.label = "Copper voice coil";
  winding.add(wire);
  ring(root, "Former", 0.317, 0.325, -0.18, 0.285, cu);
  turn(
    root,
    "Cone",
    [
      [0.315, 0.09],
      [0.84, 0.192],
      [0.84, 0.22],
      [0.315, 0.12],
      [0.315, 0.09],
    ],
    0x262525,
    0.54,
    0.42,
  );
  turn(
    root,
    "Surround",
    [
      [0.83, 0.195],
      [1, 0.195],
      [1, 0.225],
      ...Array.from({ length: 23 }, (_, i) => [
        0.915 + 0.083 * Math.cos((i * pi) / 22),
        0.225 + 0.062 * Math.sin((i * pi) / 22),
      ]),
      [0.83, 0.195],
    ],
    0x222020,
    0.06,
    0.53,
  );
  turn(
    root,
    "Dome",
    [
      [0.0001, 0.085],
      [0.34, 0.085],
      ...Array.from({ length: 34 }, (_, i) => [
        0.34 * Math.cos((i * 1.5707) / 33),
        0.117 + 0.163 * Math.sin((i * 1.5707) / 33),
      ]),
    ],
    silver,
    0.93,
    0.27,
  );
  ring(root, "Bond", 0.325, 0.35, 0.112, 0.02, cu);
  const ink = paint(1024, 1024, (g) => {
    g.translate(512, 512);
    g.fillStyle = "#d9d4c7";
    g.textAlign = "center";
    g.font = "600 13px monospace";
    for (let i = 0; i < 360; i++) {
      g.save();
      g.rotate((i * pi) / 180);
      if (i % 180 > 17 && i % 180 < 163)
        g.fillRect(-1, -491, i % 10 ? 1 : 2, i % 10 ? 5 : 12);
      g.restore();
    }
    for (let str of ["DIISLAB   /   PULSE", "ACOUSTIC   SERIES     01"]) {
      for (let i = 0; i < str.length; i++) {
        g.save();
        g.rotate((i - (str.length - 1) / 2) * 0.021);
        g.fillText(str[i], 0, -479);
        g.restore();
      }
      g.rotate(pi);
    }
  });
  const etch = new T.Mesh(
    new T.RingGeometry(1.005, 1.077, 144),
    new T.MeshBasicMaterial({ map: ink, transparent: true, depthWrite: false }),
  );
  etch.rotation.x = -pi / 2;
  etch.position.y = 0.211;
  root.getObjectByName("Basket").add(etch);
  const tracks = [
    ["Dome", 1.85, 0, 0.32],
    ["Bond Cone Surround", 1.26, 0.08, 0.54],
    ["Former Coil", 0.54, 0.25, 0.68],
    ["Pole Yoke", -1.8, 0.12, 0.58],
    ["Magnet", -1.15, 0.36, 0.78],
    ["Plate", -0.68, 0.54, 0.93],
    ["Basket Trim", -0.22, 0.68, 1],
  ].flatMap(([names, y, start, end]) =>
    names.split(" ").map((name) => ({ name, offset: [0, y, 0], start, end })),
  );
  const seek = mechanism(root, tracks);
  const pathKeys = [
    [0, 0, 1.01, 0.73, 0, 4.65],
    [0.19, 0.43, 0.48, 1.17, 0.09, 5.25],
    [0.36, 0.78, 0.12, 1.31, 0.45, 2.02],
    [0.45, 0.83, -0.075, 1.51, 0.49, 1.68],
    [0.64, 1, 0.24, 1.16, 0.06, 6.35],
    [0.75, 1, -0.28, 1.38, 0.05, 6.4],
    [0.9, 0.42, 0.55, 0.92, 0.19, 5.1],
    [1, 0, 1.01, 0.73, 0, 4.65],
  ];
  const line = track(
    pathKeys.map(([t, open, elev, roll, y, d]) => [
      t,
      { open, elev, roll, y, d },
    ]),
  );
  return (t, cam, drag, portrait) => {
    const pose = line(t);
    seek(pose.open);
    const macro = arc(t, 0.19, 0.32, 0.48, 0.64),
      spread = s(pose.open, 0, 0.4);
    const a = pose.elev + Math.min(0.46, Math.max(-0.87, drag));
    const dist = portrait
      ? Math.max(
          (pose.d / Math.min(cam.aspect, 0.59)) * 0.91,
          8.5 + 6 * spread,
        ) *
          (1 - macro) +
        macro * pose.d * Math.max(1, 0.74 / cam.aspect)
      : pose.d *
        Math.max(1, 1.39 / cam.aspect) *
        (1 + 0.18 * spread * (1 - macro));
    cam.position.set(0, pose.y + dist * Math.sin(a), dist * Math.cos(a));
    cam.lookAt(0, pose.y, 0);
    cam.rotateZ(portrait ? (pose.roll - 1.22) * 0.47 : pose.roll);
  };
}
