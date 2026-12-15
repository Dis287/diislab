import { createHash } from "node:crypto";
const checksums = {
  CarConcept:
    "c272098089d78c5cd9fd9f24ff50ee8acf8d932c55f2d55fc10adb6c8998966b",
  MaterialsVariantsShoe:
    "e1d7cb190382111e5a5b37b51e9a7f007f7eb2ab1b6185e0188e8d0a0d1265a7",
};
import { build } from "esbuild";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
await mkdir("dist/art", { recursive: true });
for (const name of ["CarConcept", "MaterialsVariantsShoe"]) {
  const file = "art/" + name + ".glb";
  try {
    await copyFile(file, "dist/" + file);
  } catch {
    execFileSync("curl", [
      "--fail",
      "-sSL",
      "--retry",
      "2",
      "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/" +
        name +
        "/glTF-Binary/" +
        name +
        ".glb",
      "-o",
      file,
    ]);
    await copyFile(file, "dist/" + file);
  }
  if (
    createHash("sha256")
      .update(await readFile(file))
      .digest("hex") !== checksums[name]
  )
    throw Error("Check changed asset before release: " + name);
}
for (const name of ["bitter"]) {
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-i",
    "art/" + name + ".png",
    "-c:v",
    "libwebp",
    "-quality",
    "94",
    "dist/art/" + name + ".webp",
  ]);
}
await build({
  entryPoints: ["engine/app.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outfile: "dist/app.js",
  define: { BUNDLED: "true" },
});
await copyFile("studio.css", "dist/studio.css");
await writeFile(
  "dist/index.html",
  (await readFile("index.html", "utf8"))
    .replace(/<script type="importmap">.*?<\/script>/s, "")
    .replace("engine/app.js", "app.js"),
);
await copyFile("notices/three.txt", "dist/three.txt");
await copyFile("notices/gsap.txt", "dist/gsap.txt");
await mkdir("dist/art/film", { recursive: true });
for (const id of ["apex", "pulse", "ember"])
  await copyFile("art/film/" + id + ".mp4", "dist/art/film/" + id + ".mp4");

import { existsSync } from "node:fs";
if (existsSync("art/film/reel.mp4")) {
  await copyFile("art/film/reel.mp4", "dist/diislab-motion.mp4");
  const page = await readFile("dist/index.html", "utf8");
  await writeFile(
    "dist/index.html",
    page.replace(
      "</article>",
      '</article><a href="./diislab-motion.mp4">Motion reel ↗</a>',
    ),
  );
}
