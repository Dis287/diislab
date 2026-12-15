import * as T from "three";
import { camera, track, s, arc, pi, v, load, shadow } from "./world.js";
// Preserve welded UV seams. Component order follows the minimum xyz tuple.
export function split(mesh) {
  const g = mesh.geometry,
    pos = g.attributes.position,
    welded = new Map(),
    vertices = [];
  const ids = Array.from({ length: pos.count }, (_, i) => {
    const a = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((n) =>
      Math.round(n * 1e5),
    );
    const key = a.join(",");
    if (!welded.has(key)) {
      welded.set(key, vertices.length);
      vertices.push(a);
    }
    return welded.get(key);
  });
  const order = vertices
    .map((a, i) => i)
    .sort((a, b) => {
      for (let k = 0; k < 3; k++)
        if (vertices[a][k] !== vertices[b][k])
          return vertices[a][k] - vertices[b][k];
      return 0;
    });
  const rank = [];
  order.forEach((v, i) => (rank[v] = i));
  const parent = order.map((_, i) => i),
    idx = g.index.array;
  function head(i) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  function merge(a, b) {
    a = head(rank[ids[a]]);
    b = head(rank[ids[b]]);
    parent[Math.max(a, b)] = Math.min(a, b);
  }
  for (let i = 0; i < idx.length; i += 3) {
    merge(idx[i], idx[i + 1]);
    merge(idx[i], idx[i + 2]);
  }
  let groups = new Map();
  for (let i = 0; i < idx.length; i += 3) {
    let k = head(rank[ids[idx[i]]]);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const sections = [...groups.keys()]
    .sort((a, b) => a - b)
    .map((k) => groups.get(k));
  if (
    sections.length !== 25 ||
    sections[0].length !== 6792 ||
    sections[1].length !== 14700
  )
    throw Error("Shoe topology changed");
  let start = 0;
  return [
    ["Molded sole", [0]],
    ["Upper", [1]],
    ["Tongue", [4]],
    ["Pull tab", [3]],
    ["Lace loop", [9]],
    ["Webbing", [5, 6, 16, 17]],
    ["Lacing", [2, 7, 8, 10, 11, 12, 13, 14, 15, 18, 19, 20, 21, 22, 23, 24]],
  ].map(([label, p]) => {
    let indices = p.flatMap((i) => sections[i]);
    idx.set(indices, start);
    start += indices.length;
    return [label, indices.length];
  });
}
export async function shoe(root) {
  const model = await load("MaterialsVariantsShoe");
  root.add(model);
  const mesh = model.getObjectByName("Shoe");
  let start = 0,
    ranges = split(mesh);
  const pieces = ranges.map(([name, count], i) => {
    let part = mesh.clone();
    part.name = name;
    part.userData.label = name;
    part.geometry = mesh.geometry.clone();
    part.geometry.setDrawRange(start, count);
    part.geometry.setIndex(
      new T.BufferAttribute(
        mesh.geometry.index.array.slice(start, start + count),
        1,
      ),
    );
    part.geometry.setDrawRange(0, count);
    part.material = mesh.material.clone();
    part.material.side = T.DoubleSide;
    start += count;
    mesh.parent.add(part);
    return part;
  });
  mesh.removeFromParent();
  model.position.set(0, -0.076, 0);
  root.scale.setScalar(12);
  const line = track([
    [0, { r: 6.7, a: 0.58, b: 0.23, z: -0.22 }],
    [0.22, { r: 4.7, a: -0.33, b: 0.86, z: -0.42 }],
    [0.51, { r: 8.7, a: -0.55, b: 0.29, z: 0.31 }],
    [0.68, { r: 9.1, a: 0.6, b: 0.12, z: -0.13 }],
    [0.84, { r: 6, a: 1.75, b: -0.6, z: 0.23 }],
    [1, { r: 6.5, a: 3.37, b: 0.24, z: 0.15 }],
  ]);
  return (t, cam, drag, narrow) => {
    let p = line(t);
    pieces.forEach((obj, i) => {
      let [x, y, z, start] = [
        [0, -0.64, 0, 0.26],
        [0, 0, 0, 0.1],
        [-0.23, 0.54, 0, 0.21],
        [-0.27, 0.3, 0, 0.24],
        [0, 1.04, 0, 0.13],
        [0, 0.24, 0.08, 0.23],
        [0.14, 0.91, 0, 0.16],
      ][i];
      let amt = arc(
        t,
        start,
        start + 0.24,
        0.61 + (0.26 - start) * 0.46,
        0.86 + (0.26 - start) * 0.75,
      );
      obj.position.set(x * amt, y * amt, z * amt);
      obj.rotation.z = amt * (i === 0 ? -0.09 : i === 2 ? 0.18 : 0);
    });
    camera(
      cam,
      p.r * Math.max(1, 0.91 / cam.aspect),
      p.a + drag,
      p.b,
      [0, 0.44 * arc(t, 0.22, 0.49, 0.66, 0.85), 0],
      p.z,
    );
  };
}
