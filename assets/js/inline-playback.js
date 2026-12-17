// A group shares playback policy, but each clip loads and plays independently.
function watchInlineVideos(videos, { enabled, onVisible, onBlocked, individual = false }) {
  const blocked = new Set();
  const paused = new Set();
  const playing = new Set();

  function inView(video) {
    const rect = video.getBoundingClientRect();
    return rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
  }

  function prepare(video) {
    if (video.dataset.src && !video.hasAttribute("src")) {
      video.preload = "metadata";
      video.src = video.dataset.src;
    }
    if (video.getAttribute("loading") === "lazy") video.removeAttribute("loading");
  }

  function sync(skip) {
    const active = enabled();
    for (const video of videos) {
      if (video === skip) continue;
      const visible = !document.hidden && inView(video);
      if (visible) onVisible?.();
      const autoplay = visible && active && !paused.has(video);
      if (video.autoplay !== autoplay) video.autoplay = autoplay;
      if (!visible || (!active && !individual)) {
        blocked.delete(video);
        playing.delete(video);
        if (!video.paused) video.pause();
        continue;
      }
      if (!autoplay || video.error || !video.paused || !video.muted) continue;
      prepare(video);
      video.play().catch((error) => {
        // A pause during a scroll cancels pending play() promises too.
        if (error.name === "NotAllowedError" && video.paused && video.autoplay) {
          blocked.add(video);
          onBlocked?.(true);
        }
      });
    }
    onBlocked?.(blocked.size > 0);
  }

  const warm = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          prepare(entry.target);
          warm.unobserve(entry.target);
        }
      }, { rootMargin: "450px 0px" })
    : null;
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver(() => sync(), { threshold: [0, 0.1] })
    : null;

  for (const video of videos) {
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.autoplay = false;
    video.addEventListener("playing", () => {
      if (video.paused) return;
      playing.add(video);
      paused.delete(video);
      blocked.delete(video);
      onBlocked?.(blocked.size > 0);
      if (blocked.size) sync(video);
    });
    video.addEventListener("pause", () => {
      // Keep a manual pause separate from a pause caused by scrolling.
      if (!video.paused || video.seeking || !playing.delete(video)) return;
      if (!individual || document.hidden || !inView(video)) return;
      paused.add(video);
      video.autoplay = false;
    });
    warm?.observe(video);
    observer?.observe(video);
  }

  // WebKit may require play() directly inside the gesture, before a timer
  // or IntersectionObserver fires. Leave the tapped player's controls alone.
  function retry(event) {
    if (!event.isTrusted || event.target.closest?.(".play-tasks")) return;
    const toggle = event.target.closest?.(".video-toggle");
    sync(toggle ? toggle.previousElementSibling : event.target);
  }
  document.addEventListener("touchend", retry, { passive: true });
  document.addEventListener("click", retry, true);
  window.addEventListener("load", () => sync(), { once: true });
  window.addEventListener("pageshow", () => sync());
  document.addEventListener("visibilitychange", () => sync());

  // Check again after a flick, including on phones without scrollend.
  let settle;
  window.addEventListener("scroll", () => {
    clearTimeout(settle);
    settle = setTimeout(sync, 180);
  }, { passive: true });
  sync();
  return sync;
}
