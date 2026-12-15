import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { gsap } from "gsap";
export const pi = Math.PI,
  s = (x, a, b) => T.MathUtils.smoothstep(x, a, b),
  arc = (t, a, b, c, d) => s(t, a, b) * (1 - s(t, c, d)),
  v = (...p) => new T.Vector3(...p);
export async function load(name) {
  const path =
    typeof BUNDLED !== "undefined"
      ? "./art/" + name + ".glb"
      : "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/" +
        name +
        "/glTF-Binary/" +
        name +
        ".glb";
  return (await new GLTFLoader().loadAsync(path)).scene;
}
export function track(keys) {
  const state = { ...keys[0][1] },
    tl = gsap.timeline({ paused: true });
  for (let i = 1; i < keys.length; i++)
    tl.to(state, {
      ...keys[i][1],
      ease: "sine.inOut",
      duration: keys[i][0] - keys[i - 1][0],
    });
  return (t) => {
    tl.progress(t);
    return state;
  };
}
export function camera(cam, dist, yaw, pitch, target = [0, 0, 0], roll = 0) {
  cam.position
    .set(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    .multiplyScalar(dist)
    .add(v(...target));
  cam.lookAt(...target);
  cam.rotateZ(roll);
}
export function paint(w, h, fn) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  fn(c.getContext("2d"));
  let tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function studio() {
  const tex = paint(512, 256, (g) => {
    g.fillStyle = "#100e0e";
    g.fillRect(0, 0, 512, 256);
    for (const [x, y, w, h, tint] of [
      [0, 40, 220, 55, "#fff6e8"],
      [270, 14, 88, 125, "#ffffff"],
      [405, 85, 14, 122, "#ffe8be"],
      [45, 133, 45, 110, "#bec9d4"],
      [130, 105, 60, 64, "#fff"],
      [300, 195, 175, 24, "#ccc"],
    ]) {
      const grad = g.createLinearGradient(x, y, x + w, y);
      grad.addColorStop(0, tint);
      grad.addColorStop(1, "#111113");
      g.fillStyle = grad;
      g.fillRect(x, y, w, h);
    }
  });
  tex.mapping = T.EquirectangularReflectionMapping;
  return tex;
}
export function shadow(root, w, d, y) {
  const map = paint(256, 256, (g) => {
    let grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    grad.addColorStop(0, "#000e");
    grad.addColorStop(0.58, "#0009");
    grad.addColorStop(1, "#0000");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });
  let o = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  o.rotation.x = -pi / 2;
  o.position.y = y;
  root.add(o);
  return o;
}
export function turn(
  group,
  label,
  points,
  color,
  metalness = 0.7,
  roughness = 0.26,
  segments = 112,
  extra = {},
) {
  let geo = new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    segments,
  );
  let o = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
      ...extra,
    }),
  );
  o.userData.label = label;
  o.name = label;
  group.add(o);
  return o;
}
export function ring(
  group,
  label,
  r,
  R,
  y,
  h,
  color,
  metal = 0.8,
  rough = 0.25,
) {
  const b = Math.min(0.012, (R - r) / 5, h / 4);
  return turn(
    group,
    label,
    [
      [r, y + b],
      [r + b, y],
      [R - b, y],
      [R, y + b],
      [R, y + h - b],
      [R - b, y + h],
      [r + b, y + h],
      [r, y + h - b],
      [r, y + b],
    ],
    color,
    metal,
    rough,
  );
}
export function mechanism(root, tracks) {
  const nodes = tracks.map(
    ({
      name,
      start,
      end,
      offset,
      pivot = [0, 0, 0],
      axis = [0, 1, 0],
      angle = 0,
    }) => {
      const o = root.getObjectByName(name);
      if (!o || start >= end) throw Error("Invalid motion track " + name);
      const origin = o.position.clone(),
        rot = o.quaternion.clone(),
        scale = o.scale.clone(),
        center = v(...pivot)
          .multiply(scale)
          .applyQuaternion(rot),
        move = v(...offset),
        dir = v(...axis).normalize(),
        q = new T.Quaternion();
      return (t) => {
        let x = s(t, start, end);
        q.setFromAxisAngle(dir, x * angle);
        o.position.copy(origin);
        if (x)
          o.position
            .add(center)
            .sub(center.clone().applyQuaternion(q))
            .addScaledVector(move, x);
        o.quaternion.copy(rot).premultiply(q);
        o.scale.copy(scale);
      };
    },
  );
  return (progress) => nodes.forEach((fn) => fn(progress));
}
