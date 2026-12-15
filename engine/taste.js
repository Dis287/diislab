import * as T from "three";
import { camera, paint, s, arc, pi } from "./world.js";
const noise = (i) => 0.5 + 0.5 * Math.sin(i * 113.41 + 42);
async function photo(path) {
  const tex = await new T.TextureLoader().loadAsync(
    typeof BUNDLED !== "undefined" ? path.replace(".png", ".webp") : path,
  );
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function cut(root, tex, label, size) {
  const o = new T.Mesh(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  o.userData.label = label;
  root.add(o);
  return o;
}
export async function ember(root) {
  const tex = await photo("./art/ember.png");
  const parts = [
    "Sesame brioche",
    "Tomato and greens",
    "Cheddar and beef",
    "Toasted base",
  ].map((name, i) => {
    const map = tex.clone();
    map.repeat.set(0.5, 0.5);
    map.offset.set((i % 2) * 0.5, i < 2 ? 0.5 : 0);
    map.needsUpdate = true;
    const o = cut(root, map, name, 2.4);
    o.renderOrder = 5 - i;
    return o;
  });
  const mist = paint(96, 96, (g) => {
    const grad = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, "#fff6df99");
    grad.addColorStop(1, "#ffeecc00");
    g.fillStyle = grad;
    g.fillRect(0, 0, 96, 96);
  });
  const steam = Array.from({ length: 42 }, (_, i) => {
    const f = new T.Sprite(
      new T.SpriteMaterial({
        map: mist,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    root.add(f);
    f.renderOrder = i % 2 ? 7 : 0;
    return f;
  });
  return (t, cam, drag) => {
    const lift = arc(t, 0, 0.24, 0.31, 0.83);
    parts.forEach((o, i) => {
      const start = 0.29 + (3 - i) * 0.112,
        drop = Math.max(0, Math.min(1, (t - start) / 0.195));
      const height = s(t, 0, 0.19 + i * 0.038) * (1 - drop * drop);
      const impact = Math.max(0, drop === 1 ? t - start - 0.195 : 0);
      const bounce = Math.sin(impact * 63) * Math.exp(-impact * 24) * 0.065;
      o.position.set(
        [0, 0.076, 0.035, 0.086][i] + Math.sin(i * 3 + t * 6) * 0.17 * height,
        [0.96, 0.467, -0.036, -0.61][i] +
          [1.1, 0.42, -0.19, -0.55][i] * height +
          bounce,
        0.04 * (3 - i),
      );
      o.rotation.z = height * [0.13, -0.1, 0.04, -0.04][i] + bounce * 0.24;
    });
    steam.forEach((o, i) => {
      const u = (noise(i) * 0.78 + t * 1.6) % 1;
      o.position.set(
        ((i % 3) - 1) * 0.52 +
          0.13 * Math.sin(u * 7 + (i % 3)) +
          0.085 * noise(i),
        -0.18 + u * 2.35,
        0.2 * noise(i),
      );
      o.scale.set(0.21 + u * 0.44, 0.49 + u * 0.6, 1);
      o.material.opacity = 0.14 * Math.sin(pi * u) * (0.4 + lift);
    });
    camera(
      cam,
      (6.4 + 4.05 * lift) * Math.max(1, 0.74 / cam.aspect),
      Math.sin(drag) * 0.24,
      0.03,
      [0, 0.25 * lift, 0],
      0.07 * Math.sin(t * 2 * pi),
    );
  };
}
export async function bitter(root) {
  const glass = cut(
    root,
    await photo("./art/bitter.png"),
    "Blood orange and ice",
    3,
  );
  glass.renderOrder = 2;
  const geo = new T.PlaneGeometry(1, 1, 128, 12),
    pos = geo.attributes.position;
  const wet = new T.MeshPhysicalMaterial({
    color: 0xff651a,
    metalness: 0.18,
    roughness: 0.08,
    clearcoat: 1,
    transparent: true,
    opacity: 0.83,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const crown = new T.Mesh(geo, wet);
  root.add(crown);
  crown.userData.label = "Splash sheet";
  crown.renderOrder = 3;
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), wet, 160);
  root.add(drops);
  drops.frustumCulled = false;
  drops.renderOrder = 4;
  drops.userData.label = "Spray";
  const temp = new T.Object3D();
  return (t, cam, drag) => {
    const a = arc(t, 0.19, 0.43, 0.48, 0.76);
    crown.visible = a > 0.001;
    drops.visible = t > 0.23 && t < 0.87;
    for (let j = 0; j <= 12; j++)
      for (let i = 0; i <= 128; i++) {
        const u = j / 12,
          ang = (pi * 2 * i) / 128,
          peak =
            0.48 +
            0.22 * Math.sin(ang * 5 + 2) +
            0.18 * Math.cos(ang * 9) +
            0.09 * Math.sin(ang * 18 + 2);
        const r =
          0.58 +
          u * a * (0.54 + 0.12 * Math.sin(ang * 7)) +
          0.13 * Math.sin(u * pi) * a;
        pos.setXYZ(
          j * 129 + i,
          Math.cos(ang) * r,
          0.95 + u * a * (0.45 + peak) + 0.06 * Math.sin(ang) * r,
          Math.sin(ang) * r,
        );
      }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    crown.frustumCulled = false;
    for (let i = 0; i < 160; i++) {
      let ang = i * 2.39996,
        u = Math.max(0, Math.min(1, (t - 0.23 - noise(i) * 0.17) / 0.46)),
        r = 0.61 + u * (0.42 + noise(i + 9) * 1.5);
      let size = (0.008 + 0.038 * noise(i + 5)) * Math.sin(u * pi);
      temp.position.set(
        r * Math.cos(ang),
        1 + u * (5 + noise(i + 45) * 3) - 8 * u * u,
        r * Math.sin(ang),
      );
      temp.scale.set(size, size * (1.1 + Math.abs(0.5 - u) * 2), size);
      temp.rotation.z = -Math.cos(ang) * u;
      temp.updateMatrix();
      drops.setMatrixAt(i, temp.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
    camera(
      cam,
      (3.4 + 3.5 * s(t, 0.02, 0.28) + 2 * a) * Math.max(1, 0.76 / cam.aspect),
      0.21 * Math.sin(drag),
      0.025,
      [0, 0.36 + 0.28 * a, 0],
      0.13 * (1 - t),
    );
  };
}
