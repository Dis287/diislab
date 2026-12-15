import { film } from "./film.js";
import * as T from "three";
import { gsap } from "gsap";
import { studio, s } from "./world.js";
import { works, processSteps, notes, partNotes } from "./collection.js";
import { toggle, audio } from "./audio.js";
const $ = (q) => document.querySelector(q),
  view = $("#view"),
  bar = $("#scrub"),
  menu = $("#directory"),
  status = $("#status"),
  focus = $("#focus");
const cinema = film(view, status),
  inspect = $("#inspect");
let inspection = "",
  lastSlug = "";
inspect.onclick = () => {
  inspection = inspection ? "" : lastSlug;
  focus.hidden = true;
  request();
};
const less = matchMedia("(prefers-reduced-motion: reduce)");
let r,
  scene,
  cam,
  root,
  draw,
  active = -1,
  drag = 0,
  queued = false,
  token = 0,
  mode,
  current,
  progress = 0,
  hold,
  hideTimer;
let intro = { v: 0 },
  first = true,
  enter = { v: 1 };
let count = works.length;
function init() {
  r = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  view.append(r.domElement);
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.2;
  cam = new T.PerspectiveCamera(36, 1, 0.015, 170);
  scene = new T.Scene();
  scene.environment = studio();
  scene.environmentIntensity = 2.3;
  const key = new T.DirectionalLight(0xffebdc, 2.4),
    rim = new T.DirectionalLight(0xffd5a5, 3);
  key.position.set(1, 3, 2);
  rim.position.set(-2, 0.4, -3);
  scene.add(key, rim);
  resize();
}
function resize() {
  if (!r) {
    request();
    return;
  }
  let w = view.clientWidth,
    h = view.clientHeight;
  r.setPixelRatio(
    Math.min(1.7, devicePixelRatio, Math.sqrt(2100000 / (w * h))),
  );
  r.setSize(w, h);
  cam.setViewOffset(w, h, 0, 0, w, h);
  request();
}
function dispose(obj) {
  if (!obj) return;
  scene.remove(obj);
  let all = new Set();
  obj.traverse((o) => {
    if (o.geometry) all.add(o.geometry);
    if (o.material) {
      all.add(o.material);
      for (let m of Object.values(o.material)) if (m?.isTexture) all.add(m);
    }
  });
  all.forEach((m) => m.dispose());
}
async function loadWork(i) {
  const serial = ++token;
  active = i;
  drag = 0;
  draw = null;
  dispose(root);
  root = new T.Group();
  status.textContent = "Loading " + works[i][1] + "…";
  status.onclick = null;
  view.style.opacity = 0;
  try {
    const obj = root,
      fn = await works[i][3](obj);
    if (serial !== token) {
      dispose(obj);
      return;
    }
    scene.add(obj);
    draw = fn;
    status.textContent = "";
    if (!less.matches) {
      gsap.fromTo(
        enter,
        { v: 0 },
        {
          v: 1,
          duration: 0.48,
          overwrite: true,
          ease: "power2.out",
          onUpdate: request,
        },
      );
      if (first && mode === "home")
        gsap.fromTo(
          intro,
          { v: 1 },
          { v: 0, duration: 2.2, ease: "power3.out", onUpdate: request },
        );
    }
    first = false;
    request();
  } catch (err) {
    if (serial !== token) return;
    console.error(err);
    status.textContent = "Unable to load. Tap to retry.";
    status.onclick = () => loadWork(i);
  }
}
function label(k, title, body, link, href) {
  $("small").textContent = k;
  $("h1").textContent = title;
  $("p").textContent = body;
  $("#open").textContent = link;
  $("#open").href = href;
}
function render() {
  queued = false;
  progress = Math.max(
    0,
    Math.min(
      1,
      scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight),
    ),
  );
  const work = mode === "work",
    home = mode === "home",
    contact = mode === "contact",
    about = mode === "studio";
  const i = work ? Math.min(count - 1, Math.floor(progress * count)) : current;
  const t = work ? progress * count - i : contact ? 0.43 : progress;

  let [slug, name, cat, fn, color, beats] = works[i];
  if (lastSlug !== slug) inspection = "";
  lastSlug = slug;
  inspect.hidden = home || about || i > 1;
  inspect.textContent = inspection
    ? "Back to film ↩"
    : i
      ? "Inspect driver ＋"
      : "Inspect wheel ＋";
  const filming = !about && i < 3 && !inspection;
  cinema(filming ? slug : "", home ? 0.421 + 0.579 * t : t, barValue());
  function barValue() {
    return Math.round(progress * 10000);
  }
  if (!filming && !r) {
    try {
      init();
    } catch (e) {
      status.textContent = "WebGL 2 unavailable for inspection.";
      view.style.opacity = 0;
      return;
    }
  }
  if (r) r.domElement.hidden = filming;
  if (filming) {
    if (active !== -1) {
      token++;
      dispose(root);
      root = null;
      draw = null;
      active = -1;
    }
  } else if (active !== i) loadWork(i);
  const edge = work && i < count - 1 ? 1 - 0.64 * s(t, 0.94, 1) : 1;
  document.body.style.setProperty("--tone", color);
  $("#brand").style.opacity = home ? 1 - s(t, 0, 0.28) : 0;
  $("#readout").style.opacity = edge;
  const phase = Math.min(4, Math.floor(t * 5)),
    original = slug === "suomi";
  if (home)
    label(
      "Independent motion studio",
      t < 0.3 ? "" : "DIISLAB",
      "Product films and interactive experiences.",
      "Enter work ↗",
      "#work",
    );
  else if (about) {
    const [title, copy] = processSteps[Math.min(3, Math.floor(4 * t))];
    label("Studio / Process", title, copy, "Start a project ↗", "#contact");
  } else {
    const tag = original
      ? "Original case by Diis"
      : "Independent concept" +
        (["bitter"].includes(slug) ? " · AI imagery" : "");
    label(
      cat + " / " + tag,
      name,
      inspection
        ? i === 0
          ? "Car Concept wheel study · Scroll to separate. Drag to orbit."
          : "Scroll to assemble. Drag to orbit. Tap a part."
        : beats[phase],
      original ? "Open case ↗" : work ? "Project ↗" : "Back to work ↗",
      original
        ? "https://suomihorizons.com/case/"
        : work
          ? "#project/" + slug
          : "#work/" + slug,
    );
  }
  $("#next").textContent = home
    ? t < 0.95
      ? "↓ Track the car"
      : "Enter work ↗"
    : about
      ? "↓ Next step"
      : work
        ? i < count - 1
          ? "↓ " + works[i + 1][1]
          : "↑ First study"
        : t >= 0.98
          ? "↑ Restart"
          : "↓ Next shot";
  $("output").textContent = work
    ? "0" + (i + 1) + " / 0" + count
    : Math.round(100 * t) + "%";
  bar.value = Math.round(progress * 10000);
  bar.style.setProperty("--pos", progress * 100 + "%");
  if (filming) {
    view.style.opacity = edge;
    audio(slug, t);
    return;
  }
  if (!draw) return;
  const w = view.clientWidth,
    h = view.clientHeight,
    narrow = w < h;
  cam.setViewOffset(
    w,
    h,
    contact || about ? -w * 0.22 : 0,
    (home ? -0.043 : narrow ? 0.065 : 0.045) * h,
    w,
    h,
  );
  scene.fog = slug === "apex" ? new T.FogExp2(new T.Color(color), 0.009) : null;
  r.toneMappingExposure = slug === "apex" ? 1.8 : 1.2;
  scene.environmentRotation.y = t * 3 + drag;
  const start = home ? intro.v * (1 - s(t, 0, 0.1)) : 0;
  draw(home ? 0.195 * t : t, cam, drag - 0.44 * start, narrow);
  if (start > 0) {
    cam.position.multiplyScalar(1 + 0.32 * start);
    cam.updateMatrixWorld();
  }
  if (home) scene.environmentRotation.y += start * 1.7;
  r.render(scene, cam);
  view.style.opacity = edge * enter.v;
  view.dataset.frame = bar.value;
  view.dataset.id = slug;
  audio(slug, t);
}
function request() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(render);
  }
}
function go(value, smooth = false) {
  scrollTo({
    top: value * (document.documentElement.scrollHeight - innerHeight),
    behavior: smooth && !less.matches ? "smooth" : "instant",
  });
  request();
}
function route() {
  inspection = "";
  menu.close();
  $("#case").close();
  focus.hidden = true;
  const [path, id] = location.hash.slice(1).split("/");
  mode = ["work", "project", "contact", "studio"].includes(path)
    ? path
    : "home";
  current =
    mode === "studio"
      ? 1
      : mode === "contact"
        ? 6
        : mode === "project"
          ? Math.max(
              0,
              works.findIndex((w) => w[0] === id),
            )
          : 0;
  document.body.dataset.mode = mode;
  $("#about").hidden = mode !== "project";
  const contact = mode === "contact",
    work = mode === "work";
  $("footer").hidden = $("#readout").hidden = contact;
  $("form").hidden = !contact;
  document.body.style.height = contact
    ? "100svh"
    : (work ? count * 370 + 100 : mode === "home" ? 360 : 520) + "svh";
  document.title =
    "DIISLAB / " +
    (mode === "project" ? works[current][1] : mode.toUpperCase());
  const start = works.findIndex((w) => w[0] === id);
  go(work && start > 0 ? (start + 0.07) / count : 0);
  if (!less.matches)
    gsap.fromTo(
      $("#readout"),
      { y: 26 },
      { y: 0, duration: 0.55, overwrite: true },
    );
}
bar.oninput = () => go(bar.value / 10000);
$("#next").onclick = () => {
  if (mode === "home") {
    if (progress < 0.95) go(1, true);
    else location.hash = "work";
    return;
  }
  const n = mode === "work" ? count : mode === "studio" ? 4 : 5;
  const next = Math.floor(progress * n + 0.0001) + 1;
  go(
    mode === "work"
      ? next >= n
        ? 0
        : (next + 0.07) / n
      : progress >= 0.98
        ? 0
        : Math.min(1, (next + 0.025) / n),
    true,
  );
};
$("#index").onclick = () => menu.showModal();
$("#close").onclick = () => menu.close();
works.forEach(([slug, name, category]) => {
  const a = document.createElement("a");
  a.href = "#project/" + slug;
  const b = document.createElement("b");
  b.textContent = name;
  a.append(b, category + " ↗");
  $("article").append(a);
  a.onclick = () => {
    menu.close();
    if (location.hash === a.hash) go(0);
  };
});
$("#about").onclick = () => {
  const [slug, title] = works[current],
    [heading, story, credit] = notes[slug];
  $("#case strong").textContent = title;
  $("#case h2").textContent = heading;
  $("#case p").textContent = story;
  $("#case aside").textContent = credit;
  $("#case").showModal();
};
$("#dismiss").onclick = () => $("#case").close();
$("#sound").onclick = (e) => {
  const on = toggle();
  e.target.textContent = "Audio " + (on ? "on" : "off");
  e.target.setAttribute("aria-pressed", String(on));
  request();
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body =
    f.get("brief") +
    "\n\nBudget range — " +
    (f.get("budget") || "Open") +
    "\nContact — " +
    f.get("email");
  location.href =
    "mailto:abdydiss@outlook.com?subject=DIISLAB%20project%20inquiry&body=" +
    encodeURIComponent(body);
};
view.onpointerdown = (e) => {
  hold = [e.clientX, drag, e.clientY];
  view.setPointerCapture(e.pointerId);
};
view.onpointermove = (e) => {
  if (hold) {
    drag = hold[1] + ((e.clientX - hold[0]) * 4) / innerWidth;
    request();
  }
};
view.onpointercancel = () => (hold = null);
const ray = new T.Raycaster();
view.onpointerup = (e) => {
  if (
    hold &&
    draw &&
    Math.hypot(e.clientX - hold[0], e.clientY - hold[2]) < 6
  ) {
    ray.setFromCamera(
      {
        x: (e.clientX / view.clientWidth) * 2 - 1,
        y: 1 - (e.clientY / view.clientHeight) * 2,
      },
      cam,
    );
    for (const hit of ray.intersectObject(root)) {
      let o = hit.object;
      while (o && !o.userData.label) o = o.parent;
      if (!o && !hit.object.name) continue;
      focus.textContent =
        o?.userData.label ||
        hit.object.name.replace(/([a-z])([A-Z])/g, "$1 $2");
      const description = partNotes[focus.textContent];
      if (description) focus.textContent += " · " + description;
      focus.style.left =
        Math.max(23, Math.min(77, (e.clientX / innerWidth) * 100)) + "%";
      focus.style.top =
        Math.max(18, Math.min(78, (e.clientY / innerHeight) * 100 - 6)) + "%";
      focus.hidden = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => (focus.hidden = true), 2300);
      break;
    }
  }
  hold = null;
};
focus.onclick = () => (focus.hidden = true);
window.onhashchange = route;
window.onscroll = () => {
  focus.hidden = true;
  request();
};
window.onresize = resize;
history.scrollRestoration = "manual";
route();
