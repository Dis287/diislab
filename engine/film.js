import { gsap } from "gsap";
export function film(view, status) {
  const v = document.createElement("video");
  v.playsInline = true;
  v.muted = true;
  v.preload = "auto";
  v.hidden = true;
  view.append(v);
  let slug = "",
    target = 0;
  const head = { frame: 0 };
  const timeline = gsap
    .timeline({ paused: true })
    .to(head, { frame: 1, duration: 1, ease: "none" });
  function seek() {
    if (!slug || v.seeking || !Number.isFinite(v.duration)) return;
    const seconds =
      Math.round((Math.round(v.duration * 24) - 1) * head.frame) / 24;
    if (Math.abs(v.currentTime - seconds) > 0.012) {
      v.currentTime = seconds;
      return;
    }
    if (v.readyState >= 2) {
      status.textContent = "";
      view.dataset.id = slug;
      view.dataset.frame = target;
    }
  }
  v.onloadedmetadata = v.onloadeddata = v.onseeked = v.oncanplay = seek;
  v.onerror = () => {
    if (slug) {
      status.textContent = "Film unavailable. Tap to reload.";
      status.onclick = () => v.load();
    }
  };
  return (id, t, value) => {
    if (id !== slug) {
      slug = id;
      v.hidden = !id;
      delete view.dataset.id;
      delete view.dataset.frame;
      status.onclick = null;
      if (!id) {
        v.removeAttribute("src");
        v.load();
        return;
      }
      status.textContent = "Loading film…";
      v.src = "./art/film/" + id + ".mp4";
      v.load();
    }
    if (!id) return;
    target = value;
    timeline.progress(t);
    seek();
  };
}
