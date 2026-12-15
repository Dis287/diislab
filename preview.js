import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const types = {
  ".mp4": "video/mp4",
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".glb": "model/gltf-binary",
  ".webp": "image/webp",
};
const base = path.resolve("dist");
http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost").pathname;
    const file = path.resolve(base, "." + (url === "/" ? "/index.html" : url));
    const stat =
      file.startsWith(base + "/") &&
      fs.statSync(file, { throwIfNoEntry: false });
    if (!stat || !stat.isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    const start = range ? +range[1] : 0,
      end = Math.min(range?.[2] ? +range[2] : stat.size - 1, stat.size - 1);
    if (start > end) {
      res.writeHead(416);
      res.end();
      return;
    }
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader(
      "Content-Type",
      types[path.extname(file)] || "application/octet-stream",
    );
    if (range)
      res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
    res.writeHead(range ? 206 : 200, { "Content-Length": end - start + 1 });
    const stream = fs.createReadStream(file, { start, end });
    res.on("close", () => stream.destroy());
    stream.pipe(res);
  })
  .listen(+(process.env.PORT || 3000), "127.0.0.1");
