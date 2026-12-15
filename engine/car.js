import * as T from "three";
import { camera, track, s, arc, pi, v, load, paint, shadow } from "./world.js";
export async function car(root) {
  const model = await load("CarConcept");
  root.add(model);
  model.updateMatrixWorld(true);
  const find = (n) => model.getObjectByName(n);
  model.traverse((o) => {
    if (!o.isMesh) return;
    let m = o.material;
    if (m.name === "Glass") {
      o.material = new T.MeshStandardMaterial({
        color: 0x18202b,
        metalness: 0.64,
        roughness: 0.13,
        transparent: true,
        opacity: 0.8,
      });
      return;
    }
    if (m.name === "License" || o.name.includes("Emblem")) o.visible = false;
    if (m.name.startsWith("Paint 1")) {
      m.color.set("#cc290d");
      m.roughness = 0.21;
      m.metalness = 0.56;
    }
    if (m.name === "Headlight") m.emissiveIntensity = 2;
  });
  let parts = [];
  function attach(o, name, offset, a, b, spin = false) {
    let orig = o.getWorldPosition(v());
    root.attach(o);
    let q = o.quaternion.clone();
    o.userData.label = name;
    parts.push((t, drive) => {
      o.position.copy(orig).addScaledVector(v(...offset), s(t, a, b));
      if (spin)
        o.quaternion
          .copy(q)
          .premultiply(new T.Quaternion().setFromAxisAngle(v(1, 0, 0), drive));
    });
  }
  for (let side of ["L", "R"]) {
    let k = side === "L" ? 1 : -1;
    for (let end of ["Front", "Rear"]) {
      let n = "Wheel" + end + side,
        w = find(n);
      for (let o of [...w.children]) {
        let disc = o.name.includes("Disc"),
          pad = o.name.includes("Pad"),
          rim = o.name.includes("Rim");
        attach(
          o,
          disc ? "Brake disc" : pad ? "Caliper" : rim ? "Wheel rim" : "Tire",
          [k * (pad ? 0.32 : disc ? 0.64 : rim ? 1.12 : 1.75), 0, 0],
          pad ? 0.32 : disc ? 0.24 : rim ? 0.11 : 0,
          pad ? 0.84 : disc ? 0.73 : rim ? 0.6 : 0.47,
          !pad,
        );
      }
    }
    attach(
      find("BodyDoor" + side + "Color1"),
      "Door assembly",
      [1.42 * k, 0.45, -0.4],
      0.38,
      0.9,
    );
  }
  for (let [n, label, x, y, z, a] of [
    ["BodyRoofPanel", "Roof panel", 0, 1.42, 0, 0.26],
    ["BodyWindshield", "Windscreen", 0, 1, 0.29, 0.45],
    ["BodyWindshieldGasket", "Seal", 0, 1, 0.29, 0.45],
    ["BodyHood", "Front shell", 0, 1.38, 0.73, 0.23],
    ["Engine", "Power unit", 0, 0.6, 0.36, 0.63],
    ["BodyRearPanelsColor1", "Rear shell", 0, 0.95, -0.91, 0.54],
  ]) {
    attach(find(n), label, [x, y, z], a, 1);
  }
  const shade = shadow(root, 4.7, 7, 0.009);
  const map = paint(1024, 1024, (g) => {
    g.fillStyle = "#414044";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 13000; i++) {
      g.fillStyle = i % 2 ? "#ffffff0d" : "#0002";
      g.fillRect(
        Math.random() * 1024,
        Math.random() * 1024,
        1,
        Math.random() * 33,
      );
    }
    g.fillStyle = "#aba9a4";
    g.fillRect(220, 0, 6, 1024);
    g.fillRect(798, 0, 6, 1024);
    g.fillStyle = "#dbbba4";
    g.fillRect(150, 0, 15, 600);
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(28, 28);
  map.anisotropy = 4;
  let ground = new T.Mesh(
    new T.PlaneGeometry(224, 224),
    new T.MeshStandardMaterial({ map, roughness: 0.65, metalness: 0.3 }),
  );
  ground.rotation.x = -pi / 2;
  root.add(ground);
  const line = track([
    [0, { r: 7.85, a: 0.82, b: 0.165, h: 0.78, x: 0, z: 0, e: 0 }],
    [0.17, { r: 7.55, a: 1.52, b: 0.11, h: 0.66, x: 0, z: 0, e: 0 }],
    [0.31, { r: 2.52, a: 1.08, b: 0.22, h: 0.47, x: 1.32, z: 1.48, e: 0.24 }],
    [0.46, { r: 4.7, a: 0.58, b: 0.6, h: 0.51, x: 1.69, z: 1.44, e: 0.61 }],
    [0.65, { r: 12.9, a: 0.74, b: 0.6, h: 1, x: 0, z: 0, e: 1 }],
    [0.77, { r: 12.8, a: 1.41, b: 0.78, h: 1, x: 0, z: 0, e: 1 }],
    [0.91, { r: 9.85, a: 2.31, b: 0.38, h: 0.86, x: 0, z: 0, e: 0.22 }],
    [1, { r: 7.6, a: 2.61, b: 0.15, h: 0.68, x: 0, z: 0, e: 0 }],
  ]);
  return (t, cam, drag) => {
    let p = line(t),
      travel = 42 * s(t, 0, 0.245) + 16 * s(t, 0.93, 1);
    parts.forEach((f) => f(p.e, travel / 0.38));
    map.offset.y = -travel / 8;
    camera(
      cam,
      p.r * Math.max(1, 0.985 / cam.aspect),
      p.a + drag,
      p.b,
      [p.x, p.h, p.z],
      -0.065 * arc(t, 0.2, 0.3, 0.43, 0.6),
    );
    shade.material.opacity = 1 - p.e * 0.45;
  };
}
