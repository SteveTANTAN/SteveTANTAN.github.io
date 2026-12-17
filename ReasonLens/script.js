(() => {
  "use strict";

  // Some mobile players replace even the poster with a black error screen.
  const videos = document.querySelectorAll("video.input-video");
  for (const video of videos) {
    function showRetry() {
      if (video.hidden) return;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "video-retry";
      const poster = new Image();
      poster.alt = "";
      poster.src = video.poster;
      const label = document.createElement("span");
      label.textContent = "Retry video";
      retry.append(poster, label);
      retry.onclick = () => {
        retry.remove();
        video.hidden = false;
        video.load();
        video.play().catch(() => {
          if (video.error) showRetry();
        });
      };
      video.hidden = true;
      video.after(retry);
    }
    video.addEventListener("error", showRetry);
    if (video.error) showRetry();
  }

  // Resume silent previews as they come back into view. Keep a pause
  // made with the native controls separate from an offscreen pause.
  if ("IntersectionObserver" in window) {
    const visible = new Set();
    const paused = new Set();

    function syncVideos() {
      for (const video of videos) {
        const active = visible.has(video) && !document.hidden;
        video.autoplay = active && !paused.has(video);
        if (!active) {
          video.pause();
        } else if (!video.error && video.autoplay && video.paused && video.muted) {
          // Native controls stay available if the browser requires a tap.
          video.play().catch(() => {});
        }
      }
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      syncVideos();
    });

    for (const video of videos) {
      video.muted = true;
      video.playsInline = true;
      video.addEventListener("pause", () => {
        if (!video.paused || video.seeking || document.hidden || !visible.has(video))
          return;
        const rect = video.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          paused.add(video);
          video.autoplay = false;
        }
      });
      video.addEventListener("play", () => paused.delete(video));
      observer.observe(video);
    }
    window.addEventListener("pageshow", syncVideos);
    document.addEventListener("visibilitychange", syncVideos);
  }

  const demo = document.querySelector(".demo");
  const stageButtons = [...document.querySelectorAll("button[data-stage]")];
  const stages = {
    observe: {
      output: "Candidate A · interval unresolved",
      explanation:
        "Appearance helps identify A. It cannot establish who pulls whom, or when the pulling event starts and ends.",
    },
    reason: {
      output: "A pulls B · boundaries pending",
      explanation:
        "Compatible appearance and interaction evidence support A as the actor. Boundary probes are still needed to localize the event.",
    },
    ground: {
      output: "A during [5.41, 6.31) s",
      explanation:
        "The output follows A only during the pulling event. Every check is tied to this participant and interval.",
    },
  };

  stageButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const stage = button.dataset.stage;
      demo.dataset.stage = stage;
      showTime(stage === "observe" ? frameCues.before : frameCues.interaction);
      stageButtons.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      document.querySelector("#output-label").textContent =
        stages[stage].output;
      document.querySelector("#stage-explanation").textContent =
        stages[stage].explanation;
    }),
  );

  const scrubber = document.querySelector("#event-scrubber");
  const readout = document.querySelector("#time-readout");
  const filmGate = document.querySelector(".film-gate");
  const frameButtons = [...filmGate.querySelectorAll("button[data-frame]")];
  const frameCues = { before: 501, interaction: 586, after: 734 };
  const captions = {
    before: "Before the pull",
    interaction: "During the pull",
    after: "After the pull",
  };

  function showTime(time) {
    // The example interval is half-open: its final frame is before 6.31 s.
    const frame = time < 541 ? "before" : time < 631 ? "interaction" : "after";
    const seconds = (time / 100).toFixed(2);
    demo.dataset.frame = frame;
    scrubber.value = time;
    scrubber.setAttribute(
      "aria-valuetext",
      seconds + " seconds, " + captions[frame],
    );
    readout.value = seconds + " s";
    document.querySelector("#frame-caption").textContent = captions[frame];
    frameButtons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.frame === frame),
      ),
    );
  }

  scrubber.addEventListener("input", () => showTime(scrubber.valueAsNumber));
  frameButtons.forEach((button) =>
    button.addEventListener("click", () =>
      showTime(frameCues[button.dataset.frame]),
    ),
  );

  // Swiping advances the film by one exposure. A tap selects that exposure.
  let dragStart = null;
  let suppressClick = false;
  filmGate.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragStart = { id: event.pointerId, x: event.clientX };
    suppressClick = false;
  });
  filmGate.addEventListener("pointermove", (event) => {
    if (dragStart?.id !== event.pointerId) return;
    const distance = event.clientX - dragStart.x;
    if (Math.abs(distance) < 8 && !suppressClick) return;
    suppressClick = true;
    filmGate.setPointerCapture(event.pointerId);
    filmGate.classList.add("dragging");
    filmGate.style.setProperty(
      "--pull",
      Math.max(-80, Math.min(80, distance)) + "px",
    );
  });
  function releaseFilm(event) {
    if (dragStart?.id !== event.pointerId) return;
    const distance = event.clientX - dragStart.x;
    if (event.type === "pointerup" && Math.abs(distance) > 30) {
      const current = frameButtons.findIndex(
        (button) => button.dataset.frame === demo.dataset.frame,
      );
      const target = Math.max(0, Math.min(2, current - Math.sign(distance)));
      showTime(frameCues[frameButtons[target].dataset.frame]);
    }
    dragStart = null;
    filmGate.classList.remove("dragging");
    filmGate.style.removeProperty("--pull");
    if (filmGate.hasPointerCapture(event.pointerId))
      filmGate.releasePointerCapture(event.pointerId);
  }
  window.addEventListener("pointerup", releaseFilm);
  window.addEventListener("pointercancel", releaseFilm);
  filmGate.addEventListener(
    "click",
    (event) => {
      if (suppressClick && event.detail) {
        event.stopPropagation();
        suppressClick = false;
      }
    },
    true,
  );
  showTime(scrubber.valueAsNumber);

  const benchmarks = {
    hcv1: { label: "HC-STVG v1", scores: [24.8, 29.5, 32.3, 38.4] },
    hcv2: { label: "HC-STVG v2", scores: [27.7, 33.1, 34.8, 38.9] },
    vidstg: { label: "VidSTG (Declarative)", scores: [18.0, 29.0, 29.2, 33.4] },
  };
  const chart = document.getElementById("results-chart");
  const controls = document.querySelectorAll("[data-dataset]");
  controls.forEach((button) => {
    button.addEventListener("click", () => {
      const { label, scores } = benchmarks[button.dataset.dataset];
      const descriptions = [];
      chart.querySelectorAll(".bar-row").forEach((row, i) => {
        const score = scores[i].toFixed(1);
        row.querySelector(".bar").style.setProperty("--value", scores[i] * 2 + "%");
        row.querySelector("strong").textContent = score;
        descriptions.push(row.querySelector("span").textContent + " " + score);
      });
      document.getElementById("chart-benchmark").textContent = label;
      chart.setAttribute("aria-label", label + ", mean video IoU (%): " + descriptions.join(", "));
      controls.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    });
  });

  document.querySelectorAll(".case-figure-link").forEach((card) => {
    const viewer = document.getElementById(card.dataset.viewer);
    const stage = viewer.querySelector(".figure-stage");
    const zoom = viewer.querySelector(".zoom-case");
    function setZoom(expanded) {
      stage.classList.toggle("enlarged", expanded);
      zoom.setAttribute("aria-pressed", String(expanded));
      zoom.textContent = expanded ? "Fit page" : "Zoom in";
      stage.scrollTo(0, 0);
    }
    card.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      setZoom(false);
      viewer.showModal();
    });
    zoom.addEventListener("click", () => setZoom(!stage.classList.contains("enlarged")));
    stage.addEventListener("click", () => viewer.close());
    viewer.querySelector(".dismiss-case").addEventListener("click", () => viewer.close());
    viewer.addEventListener("close", () => card.focus({ preventScroll: true }));
  });

  const dialog = document.querySelector("#framework-dialog");
  document
    .querySelector("#open-framework")
    .addEventListener("click", () => dialog.showModal());
  document
    .querySelector("#close-framework")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });

  const copyButton = document.querySelector("#copy-citation");
  let copyReset;
  copyButton.addEventListener("click", async () => {
    const citation = document.querySelector("#bibtex").textContent;
    clearTimeout(copyReset);
    try {
      await navigator.clipboard.writeText(citation);
      copyButton.textContent = "Copied!";
      document.querySelector("#copy-status").textContent =
        "Citation copied to clipboard.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector("#bibtex"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyButton.textContent = "Text selected";
      document.querySelector("#copy-status").textContent =
        "Copy unavailable. Citation selected; use your keyboard to copy, or download the BibTeX file.";
    }
    copyReset = setTimeout(() => {
      copyButton.textContent = "Copy citation";
    }, 2500);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          document.querySelectorAll(".nav-links a").forEach((link) => {
            const active = link.hash === `#${entry.target.id}`;
            link.classList.toggle("active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-15% 0px -60% 0px" },
    );
    document
      .querySelectorAll("section[id]")
      .forEach((section) => observer.observe(section));
  }
})();
