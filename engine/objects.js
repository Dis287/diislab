import * as T from "three";
import {
  turn,
  ring,
  track,
  s,
  arc,
  pi,
  paint,
  camera,
  shadow,
} from "./world.js";
const brass = 0xe5ab6e,
  steel = 0xc6c7cb,
  ink = 0x1b2025;
function cut(group, name, shape, depth, color, y, bevel = 0.004) {
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geo.rotateX(-pi / 2);
  const part = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.24 }),
  );
  part.userData.label = name;
  part.position.y = y;
  group.add(part);
  return part;
}
function gear(group, n, r, x, z, y, color) {
  const sh = new T.Shape();
  for (let i = 0; i < n; i++)
    for (let [f, m] of [
      [0, 0.94],
      [0.17, 1],
      [0.48, 1],
      [0.66, 0.94],
    ]) {
      const a = (pi * 2 * (i + f)) / n;
      sh[i + f === 0 ? "moveTo" : "lineTo"](
        r * m * Math.cos(a),
        r * m * Math.sin(a),
      );
    }
  sh.closePath();
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3,
      path = new T.Path();
    path.absarc(0, 0, r * 0.78, a + 0.09, a + 0.96, false);
    path.absarc(0, 0, r * 0.25, a + 0.85, a + 0.2, true);
    path.closePath();
    sh.holes.push(path);
  }
  const hole = new T.Path();
  hole.absarc(0, 0, 0.026, 0, 2 * pi, true);
  sh.holes.push(hole);
  const obj = cut(group, "Wheel · " + n + " teeth", sh, 0.029, color, y, 0.002);
  obj.position.x = x;
  obj.position.z = z;
  const pin = ring(
    obj,
    "Jeweled bearing",
    0.003,
    0.034,
    0.025,
    0.02,
    0x972749,
    0.35,
    0.15,
  );
  return obj;
}
export function time(root) {
  const casework = turn(
    root,
    "Brushed case",
    [
      [0.86, -0.24],
      [0.94, -0.24],
      [1, -0.2],
      [1.025, -0.15],
      [1.025, 0.092],
      [1, 0.126],
      [0.92, 0.14],
      [0.86, 0.11],
      [0.86, -0.24],
    ],
    steel,
  );
  const back = ring(root, "Case back", 0.002, 0.96, -0.27, 0.064, ink);
  const rim = turn(
    root,
    "Gold bezel",
    [
      [0.82, 0.106],
      [0.986, 0.106],
      [1, 0.129],
      [0.947, 0.185],
      [0.837, 0.185],
      [0.82, 0.168],
      [0.82, 0.106],
    ],
    brass,
  );
  const glass = turn(
    root,
    "Crystal",
    [
      [0.001, 0.187],
      [0.83, 0.187],
      [0.828, 0.2],
      [0.6, 0.216],
      [0.001, 0.222],
    ],
    0x93afbd,
    0.6,
    0.09,
    128,
    { transparent: true, opacity: 0.105, depthWrite: false },
  );
  const dial = ring(
    root,
    "Dial",
    0.001,
    0.864,
    0.004,
    0.046,
    0x13292d,
    0.63,
    0.36,
  );
  const dialMap = paint(1024, 1024, (g) => {
    g.translate(512, 512);
    g.fillStyle = "#ffe6b7";
    g.textAlign = "center";
    for (let i = 0; i < 300; i++) {
      g.rotate(pi / 150);
      g.fillRect(
        i % 25 ? -1 : -5,
        -483,
        i % 25 ? 2 : 10,
        i % 25 ? (i % 5 ? 7 : 19) : 60,
      );
    }
    g.font = "bold 30px Georgia";
    g.fillText("D I I S L A B", 0, -200);
    g.font = "17px monospace";
    g.fillText("C A L I B R E    0 1", 0, 235);
  });
  const print = new T.Mesh(
    new T.PlaneGeometry(1.67, 1.67),
    new T.MeshBasicMaterial({
      map: dialMap,
      transparent: true,
      depthWrite: false,
    }),
  );
  print.rotation.x = -pi / 2;
  print.position.y = 0.052;
  dial.add(print);
  const gears = [
    [40, 0.34, 0, 0],
    [32, 0.272, 0.576, 0],
    [28, 0.238, -0.544, 0],
    [28, 0.238, 0, -0.544],
    [24, 0.204, 0, 0.51],
  ].map(([n, r, x, z], i) =>
    gear(root, n, r, x, z, -0.107, i % 2 ? steel : brass),
  );
  const plate = ring(root, "Movement plate", 0.03, 0.86, -0.18, 0.06, 0x57585b);
  for (let i = 0; i < 12; i++) {
    const b = ring(plate, "Bridge screw", 0.002, 0.027, -0.121, 0.024, steel);
    b.position.set(
      0.788 * Math.sin((i * pi) / 6),
      0,
      0.788 * Math.cos((i * pi) / 6),
    );
  }
  const hands = [0.43, 0.646, 0.742].map((r, i) => {
    let w = [0.031, 0.02, 0.006][i],
      shape = new T.Shape();
    shape.moveTo(-w, -0.105);
    shape.lineTo(-w, r * 0.82);
    shape.lineTo(0, r);
    shape.lineTo(w, r * 0.82);
    shape.lineTo(w, -0.105);
    shape.closePath();
    const o = cut(
      root,
      ["Hour hand", "Minute hand", "Sweep hand"][i],
      shape,
      0.008,
      i === 2 ? 0xf54b17 : brass,
      0.077 + 0.028 * i,
      0.002,
    );
    ring(o, "Arbor", 0.003, 0.044, 0, 0.014, brass);
    return o;
  });
  const crown = ring(root, "Crown", 0.002, 0.106, 0, 0.155, brass);
  crown.rotation.z = -pi / 2;
  crown.position.set(1, -0.04, 0);
  for (let j = 0; j < 9; j++)
    ring(crown, "Knurl", 0.1, 0.111, 0.013 + j * 0.016, 0.007, steel);
  const path = track([
    [0, { r: 4.7, a: 1.04, z: -0.4 }],
    [0.22, { r: 2.61, a: 1.32, z: 0.19 }],
    [0.43, { r: 6.7, a: 0.38, z: 0.84 }],
    [0.64, { r: 5.4, a: 0.24, z: 1.2 }],
    [0.8, { r: 7.6, a: -0.18, z: 1.05 }],
    [1, { r: 4.4, a: 1.37, z: 0 }],
  ]);
  return (t, cam, drag, narrow) => {
    const p = path(t),
      lift = (a, b) =>
        arc(t, a, b, 0.74 + (0.38 - a) * 0.22, 0.93 + (0.38 - a) * 0.15);
    glass.position.y = lift(0.08, 0.38) * 1.66;
    rim.position.y = lift(0.14, 0.41) * 1.4;
    hands.forEach((o, i) => {
      o.rotation.y = [0.98, -1.02, 0][i] - (t * pi * 2) / [720, 60, 1][i];
      o.position.y =
        0.077 +
        0.028 * i +
        (0.86 + i * 0.151) * lift(0.24 - i * 0.03, 0.47 - i * 0.025);
    });
    dial.position.y = 0.634 * lift(0.28, 0.5);
    gears.forEach((o, i) => {
      o.rotation.y = t * 2 * pi * (i ? -40 / [40, 32, 28, 28, 24][i] : 1);
      o.position.y =
        -0.107 + (0.47 - i * 0.063) * lift(0.35 + 0.024 * i, 0.57 + 0.024 * i);
    });
    plate.position.y = -0.55 * lift(0.37, 0.62);
    back.position.y = -1.05 * lift(0.24, 0.54);
    crown.position.x = 1 + 0.38 * lift(0.2, 0.48);
    camera(
      cam,
      p.r * Math.max(1, 0.86 / cam.aspect),
      drag,
      p.a,
      [0, 0.38 * lift(0.22, 0.55), 0],
      narrow ? (p.z - 0.4) * 0.37 : p.z,
    );
  };
}
export function noir(root) {
  const dark = 0x201620;
  const bottle = turn(
    root,
    "Fluted smoked glass",
    [
      [0.001, -1],
      [0.64, -1],
      [0.7, -0.976],
      [0.75, -0.91],
      [0.752, -0.82],
      [0.752, 0.42],
      [0.746, 0.49],
      [0.71, 0.56],
      [0.62, 0.605],
      [0.295, 0.656],
      [0.226, 0.702],
      [0.226, 0.814],
      [0.18, 0.815],
      [0.18, 0.64],
      [0.635, 0.51],
      [0.661, -0.82],
      [0.001, -0.84],
    ],
    0x422132,
    0.45,
    0.12,
    384,
    { transparent: true, opacity: 0.78, depthWrite: false },
  );
  const pos = bottle.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      z = pos.getZ(i),
      a = Math.atan2(x, z);
    let k = 1 + 0.019 * Math.cos(64 * a) * s(Math.hypot(x, z), 0.7, 0.74);
    pos.setXYZ(i, x * k, pos.getY(i), z * k);
  }
  bottle.geometry.computeVertexNormals();
  turn(
    root,
    "Ambery concentrate",
    [
      [0.001, -0.845],
      [0.64, -0.845],
      [0.646, 0.36],
      [0.616, 0.352],
      [0.002, 0.352],
    ],
    0x861f0f,
    0.26,
    0.23,
  );
  const collar = turn(
    root,
    "Collar",
    [
      [0.12, 0.732],
      [0.244, 0.732],
      [0.254, 0.748],
      [0.254, 0.852],
      [0.242, 0.869],
      [0.115, 0.869],
      [0.12, 0.732],
    ],
    brass,
  );
  const nozzle = ring(root, "Atomizer", 0.001, 0.128, 0.85, 0.23, steel);
  const outlet = ring(nozzle, "Orifice", 0.001, 0.028, 0.118, 0.016, dark);
  outlet.position.y = 1.008;
  outlet.rotation.x = pi / 2;
  const cap = turn(
    root,
    "Obsidian cap",
    [
      [0.16, 0.862],
      [0.417, 0.862],
      [0.443, 0.888],
      [0.443, 1.311],
      [0.417, 1.34],
      [0.001, 1.34],
      [0.001, 1.21],
      [0.16, 1.21],
      [0.16, 0.862],
    ],
    dark,
    0.74,
    0.195,
    16,
  );
  ring(cap, "Cap trim", 0.409, 0.438, 0.882, 0.021, brass);
  const inkMap = paint(768, 512, (g) => {
    g.fillStyle = "#180e13";
    g.fillRect(0, 0, 768, 512);
    g.strokeStyle = g.fillStyle = "#ffe1b2";
    g.lineWidth = 3;
    g.strokeRect(14, 14, 740, 484);
    g.textAlign = "center";
    g.font = "32px monospace";
    g.fillText("D I I S L A B", 384, 105);
    g.font = "138px Georgia";
    g.fillText("NOIR", 384, 293);
    g.font = "25px monospace";
    g.fillText("E A U   D E   P A R F U M", 384, 423);
  });
  const label = new T.Mesh(
    new T.CylinderGeometry(0.773, 0.773, 0.636, 64, 1, true, -0.69, 1.38),
    new T.MeshStandardMaterial({
      map: inkMap,
      metalness: 0.28,
      roughness: 0.41,
    }),
  );
  label.position.y = -0.18;
  label.userData.label = "Hot foil label";
  root.add(label);
  const mist = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 5),
    new T.MeshStandardMaterial({
      color: 0xffe6c1,
      roughness: 0.18,
      metalness: 0.7,
    }),
    350,
  );
  root.add(mist);
  mist.frustumCulled = false;
  mist.userData.label = "Fragrance mist";
  const ob = new T.Object3D();
  shadow(root, 3.8, 2, -1.03);
  const path = track([
    [0, { r: 5.35, a: -0.64, h: 0.14 }],
    [0.25, { r: 3.85, a: 0.41, h: 0.49 }],
    [0.48, { r: 6.9, a: 1.2, h: 0.58 }],
    [0.65, { r: 5.3, a: 1.09, h: 0.91 }],
    [0.8, { r: 6.53, a: 0.68, h: 0.62 }],
    [1, { r: 5.1, a: 0, h: 0.12 }],
  ]);
  return (t, cam, drag) => {
    const p = path(t),
      lift = arc(t, 0.17, 0.42, 0.71, 0.96);
    cap.position.y = 0.74 * lift;
    cap.rotation.y = 1.57 * lift;
    nozzle.position.y = -0.09 * arc(t, 0.48, 0.54, 0.67, 0.72);
    for (let i = 0; i < mist.count; i++) {
      let u = Math.max(0, Math.min(1, (t - 0.515 - (i % 21) * 0.005) / 0.236)),
        a = i * 2.39996,
        r = u * (0.15 + ((i % 17) / 17) * 0.72);
      ob.position.set(
        Math.sin(a) * r,
        0.931 + Math.cos(a) * r - 0.28 * u * u,
        0.16 + u * 2.2,
      );
      ob.scale.setScalar(0.009 * Math.sin(pi * u));
      ob.updateMatrix();
      mist.setMatrixAt(i, ob.matrix);
    }
    mist.instanceMatrix.needsUpdate = true;
    camera(
      cam,
      p.r * Math.max(1, 0.72 / cam.aspect),
      p.a + drag,
      0.073,
      [0, p.h, 0.37 * arc(t, 0.45, 0.53, 0.7, 0.84)],
      0.095 * lift,
    );
  };
}
