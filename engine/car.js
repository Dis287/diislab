import * as T from "three";
import { camera, arc, load } from "./world.js";
export async function car(root) {
  const model = await load("CarConcept");
  model.updateMatrixWorld(true);
  const wheel = model.getObjectByName("WheelFrontL");
  const center = new T.Box3().setFromObject(wheel).getCenter(new T.Vector3());
  const parts = [...wheel.children].map((o) => {
    const [label, offset, delay] = o.name.includes("Rim")
      ? ["Wheel rim", 0.26, 0.08]
      : o.name.includes("Disc")
        ? ["Brake disc", -0.23, 0.14]
        : o.name.includes("Pad")
          ? ["Caliper", -0.63, 0.2]
          : ["Tire", 0.8, 0];
    root.attach(o);
    o.position.sub(center);
    o.userData.label = label;
    const x = o.position.x;
    return (t) =>
      (o.position.x =
        x + offset * arc(t, delay, 0.34 + delay, 0.77 - delay, 1 - delay));
  });
  return (t, cam, drag, narrow) => {
    parts.forEach((move) => move(t));
    const a = arc(t, 0, 0.39, 0.66, 1);
    camera(
      cam,
      (narrow ? 4.1 : 1.9) + a * (narrow ? 1.67 : 0.49),
      1.25 - 0.91 * a + drag,
      0.18,
      [0.08 * a, 0, 0],
      narrow ? 1.38 * a : 0.2 * a,
    );
  };
}
