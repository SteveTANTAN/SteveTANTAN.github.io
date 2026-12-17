"use strict";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));

// The curves share a centre but vary in eccentricity and rotation, like
// successive impressions on a geometric lathe.
const weave = $(".weave");
const threads = $(".threads");
const svg = (name, attrs) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attrs))
    node.setAttribute(key, value);
  return node;
};
for (let i = 0; i < 68; i++) {
  const t = i / 67;
  const angle = Math.PI * t;
  threads.append(
    svg("ellipse", {
      rx: 295 - 56 * Math.sin(angle),
      ry: 104 + 71 * Math.sin(angle) ** 2,
      transform: `rotate(${-28 + 47 * t})`,
      opacity: 0.26 + 0.27 * Math.sin(angle),
      "stroke-width": 0.86,
    }),
  );
}
const echo = svg("svg", {
  viewBox: "-355 -270 710 540",
  class: "echo",
  "aria-hidden": "true",
});
echo.append(threads.cloneNode(true));
$("#citation").append(echo);

// Motion follows the same ellipses that are drawn in the print.
const routes = $(".routes");

for (const [rx, ry, phase, period, color, r] of [
  [312, 117, 0.47, 29, "gold", 9],
  [312, 117, 0.93, 29, "aqua", 12],
  [266, 181, 0.23, 41, "blue", 9],
  [266, 181, 0.67, 41, "gold", 5],
]) {
  const node = svg("g", {});
  node.append(svg("circle", { r, fill: `url(#${color})` }));
  node.append(
    svg("animateMotion", {
      path: `M${rx} 0A${rx} ${ry} 0 1 1 ${-rx} 0A${rx} ${ry} 0 1 1 ${rx} 0`,
      dur: period + "s",
      begin: -period * phase + "s",
      repeatCount: "indefinite",
    }),
  );
  routes.append(node);
}

let onScreen = true;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function syncMotion() {
  if (reduced.matches || document.hidden || !onScreen) weave.pauseAnimations();
  else weave.unpauseAnimations();
}
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncMotion();
  }).observe(weave);
}
reduced.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
syncMotion();

// A conceptual example, independent of the benchmark data below.
const tones = ["#78e3d7", "#9abcff", "#ceb9fc"];
for (const group of all(".traces g")) {
  [...group.children].forEach((wire, i) => {
    const line = wire.cloneNode();
    line.setAttribute("class", "signal");
    line.setAttribute("pathLength", "600");
    line.style.setProperty("--tone", tones[i]);
    group.append(line);
  });
}
for (const tone of tones) {
  for (const label of ["Load", "Normalize", "Check"]) {
    const step = document.createElement("span");
    step.style.setProperty("--tone", tone);
    step.textContent = label;
    $(".steps").append(step);
  }
}
const board = $(".switchboard");
function changeGraph(state) {
  const zipped = state === "compressed";
  $(".demo").dataset.state = state;
  all("[data-graph]").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.graph === state),
  );
  board.setAttribute(
    "aria-label",
    zipped ? "Expand the shared routine" : "Compress repeated steps",
  );
  $("#graph-caption").textContent = zipped
    ? "One reversible macro serves all three skills. Expand it to see the original steps."
    : "Each skill repeats the same three steps. Combine them into one shared macro.";
}
all("[data-graph]").forEach(
  (b) => (b.onclick = () => changeGraph(b.dataset.graph)),
);
board.onclick = () =>
  changeGraph($(".demo").dataset.state === "raw" ? "compressed" : "raw");

const methodViews = {
  sec2graph: [
    "Source-grounded sections form an executable graph.",
    "Three documents become connected graphs of typed sections.",
  ],
  motifzip: [
    "A shared macro preserves the connections to each verifier.",
    "Three matching sequences pass through a common macro to a verification step.",
  ],
  pathhydrate: [
    "A task can use a compact view or expand the underlying steps.",
    "A macro reveals its contract, outline and full executable path.",
  ],
  rezip: [
    "New skills and execution traces inform the next update.",
    "A skill joins the graph and a loop feeds execution evidence back to it.",
  ],
};
const methods = all("[data-method]");
const illustration = $("#method-illustration");
methods.forEach((button, index) => {
  button.onclick = () => {
    const key = button.dataset.method;
    methods.forEach((item) => {
      item.setAttribute("aria-expanded", item === button);
      $("#note-" + item.dataset.method).hidden = item !== button;
    });
    $("#method-panel").setAttribute("aria-labelledby", button.id);
    illustration.src = "./assets/" + key + ".webp";
    const [caption, alt] = methodViews[key];
    $("#method-caption").textContent = caption;
    illustration.alt = alt;
  };
  button.addEventListener("keydown", (event) => {
    const next = {
      ArrowDown: (index + 1) % methods.length,
      ArrowUp: (index + methods.length - 1) % methods.length,
      Home: 0,
      End: methods.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    methods[next].focus();
    methods[next].click();
  });
});
// Paper Table 1. Scores are task reward (%) or episode success rate (%).
const scores = {
  minimax: {
    skillsbench: [17.2, 10.4, 18.7, 27.3, 33.3],
    alfworld: [47.1, 50.7, 54.3, 67.1, 79.3],
  },
  codex: {
    skillsbench: [27.4, 21.5, 34.4, 36.8, 43.0],
    alfworld: [89.3, 92.9, 93.6, 93.6, 96.4],
  },
};
const methodNames = [
  "Vanilla Skills",
  "Vector Skills",
  "GoS",
  "SkillDAG",
  "SkillZip",
];
// Conceptual examples of published task types, not recorded benchmark runs.
const taskExamples = {
  alfworld: {
    name: "ALFWorld",
    metric: "Episode success rate",
    source: "https://alfworld.github.io/",
    examples: [
      {
        image: "alfworld-task-comic",
        category: "Clean",
        query: "Put a clean apple in the fridge.",
        description:
          "A comic shows picking up an apple, washing it, and placing it in a fridge.",
      },
      {
        image: "alfworld-lamp-comic",
        category: "Examine",
        query: "Examine an alarm clock with a lamp.",
        description:
          "A comic shows picking up a clock, carrying it to a lamp, and examining it in the light.",
      },
      {
        image: "alfworld-heat-comic",
        category: "Heat",
        query: "Heat a potato and put it on the table.",
        description:
          "A comic shows heating a potato in a microwave and placing the hot potato on the table.",
      },
      {
        image: "alfworld-two-apples-comic",
        category: "Collect",
        query: "Put two apples on the table.",
        description:
          "The agent puts down one apple, finds another and places it beside the first.",
      },
    ],
  },
  skillsbench: {
    name: "SkillsBench",
    metric: "Task reward",
    source: "https://www.skillsbench.ai/skills",
    examples: [
      {
        image: "skillsbench-task-comic",
        category: "Data",
        query: "Create a sales summary workbook.",
        description:
          "A comic shows sales data sheets becoming a spreadsheet and a summary report.",
      },
      {
        image: "skillsbench-code-comic",
        category: "Code",
        query: "Fix a failing software build.",
        description:
          "A comic shows diagnosing a broken code dependency, repairing it, and passing the software build.",
      },
      {
        image: "skillsbench-space-comic",
        category: "Science",
        query: "Find an exoplanet’s orbital period.",
        description:
          "A comic shows telescope observations, periodic dips in a stellar light curve, and the inferred planetary orbit.",
      },
      {
        image: "skillsbench-paper-comic",
        category: "Paper",
        query: "Remove author details from a paper.",
        description:
          "The manuscript is checked for names and affiliations, then anonymized.",
      },
      {
        image: "skillsbench-slides-comic",
        category: "Slides",
        query: "Add an Excel table to a presentation.",
        description:
          "A spreadsheet table is selected and inserted into a slide beside a chart.",
      },
    ],
  },
};

const dialog = $("#figure-dialog");
let activeGallery;

function playLabel(button, playing, suffix = "") {
  button.querySelector("span").textContent =
    (playing ? "Pause" : "Play") + suffix;
  button
    .querySelector("use")
    .setAttribute("href", playing ? "#pause" : "#play");
}

function setupChart(section, data) {
  const chart = section.querySelector(".result-chart");
  const backbone = section.querySelector("select");
  const { name: benchmarkName, metric } = data;
  backbone.setAttribute("aria-label", benchmarkName + " model");
  section.querySelector("h4").textContent = metric;
  methodNames.forEach((name, index) => {
    const row = document.createElement("div");
    row.className = `bar-row${index === 4 ? " ours" : ""}`;
    row.innerHTML =
      '<span class="bar-label"></span><div class="bar-track"><div class="bar-fill"></div></div><span class="bar-value"></span>';
    row.querySelector(".bar-label").textContent = name;
    chart.append(row);
  });

  function updateResults() {
    const values = scores[backbone.value][section.id];
    chart.querySelectorAll(".bar-row").forEach((row, index) => {
      row.querySelector(".bar-fill").style.width = `${values[index]}%`;
      row.querySelector(".bar-value").textContent =
        values[index].toFixed(1) + "%";
    });
    chart.setAttribute(
      "aria-label",
      `${benchmarkName} ${metric.toLowerCase()}, ${backbone.selectedOptions[0].textContent}: ${methodNames.map((name, index) => `${name} ${values[index].toFixed(1)}%`).join(", ")}.`,
    );
    section.querySelector(".chart-summary").innerHTML =
      `<strong>+${(values[4] - values[3]).toFixed(1)} points</strong> over SkillDAG on ${benchmarkName}.`;
  }
  backbone.addEventListener("change", updateResults);
  updateResults();
}

function setupBenchmark(section) {
  const data = taskExamples[section.id];
  section
    .querySelector(".controls")
    .append($("#model-picker").content.cloneNode(true));
  section.append($("#benchmark-body").content.cloneNode(true));
  setupChart(section, data);

  const source = section.querySelector(".gallery-header a");
  source.href = data.source;
  source.textContent = data.name + " ↗";
  const wall = section.querySelector(".task-wall");
  const toggle = section.querySelector(".play-tasks");
  const gallery = { data, wall, paused: reduced.matches };
  let visible = !("IntersectionObserver" in window);
  const cards = data.examples.map((item, index) => {
    const card = $("#task-card").content.firstElementChild.cloneNode(true);
    const clip = card.querySelector("video");
    clip.poster = "./assets/" + item.image + ".webp";
    clip.dataset.src =
      "./assets/motion/" + item.category.toLowerCase() + ".mp4";
    clip.setAttribute("aria-label", item.query);
    card.style.setProperty("--order", index);
    card.querySelector("small").textContent = String(index + 1).padStart(
      2,
      "0",
    );
    card.querySelector("b").textContent = item.category;
    card.setAttribute(
      "aria-label",
      "Enlarge animated example " + (index + 1) + ". " + item.query,
    );
    card.onclick = () => openTasks(gallery, index);
    return card;
  });
  wall.replaceChildren(...cards);

  // Loading and playback are independent for the two groups.
  function sync() {
    const active =
      visible && !document.hidden && !dialog.open && !gallery.paused;
    playLabel(toggle, !gallery.paused, " all");
    toggle.setAttribute(
      "aria-label",
      toggle.textContent.trim() + " " + data.name + " animations",
    );
    for (const clip of wall.querySelectorAll("video")) {
      clip.autoplay = active;
      if (!active) {
        clip.pause();
        continue;
      }
      if (!clip.hasAttribute("src")) clip.src = clip.dataset.src;
      clip.muted = true;
      clip.play().catch((error) => {
        if (
          error.name === "NotAllowedError" &&
          !dialog.open &&
          !gallery.paused
        ) {
          gallery.paused = true;
          sync();
        }
      });
    }
  }
  toggle.onclick = () => {
    gallery.paused = !gallery.paused;
    sync();
  };
  reduced.addEventListener("change", () => {
    gallery.paused = reduced.matches;
    sync();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wall.classList.add("revealed");
      sync();
    }).observe(wall);
  }
  sync();
  return sync;
}

const gallerySyncs = all(".benchmark").map(setupBenchmark);
function syncGalleries() {
  gallerySyncs.forEach((sync) => sync());
}

const slideTools = $(".slide-tools");
const diagramViewport = $(".dialog-image");
const zoomButton = $("#zoom-framework");
const largeImage = diagramViewport.querySelector("img");
const movie = diagramViewport.querySelector("video");
const comicButton = $("#show-comic");
let slideIndex = 0;

function setViewerZoom(zoomed) {
  diagramViewport.classList.toggle("is-zoomed", zoomed);
  zoomButton.setAttribute("aria-pressed", zoomed);
  zoomButton.textContent = zoomed ? "Fit to view" : "Zoom in";
  diagramViewport.scrollLeft = 0;
  diagramViewport.scrollTop = 0;
}
zoomButton.onclick = () =>
  setViewerZoom(!diagramViewport.classList.contains("is-zoomed"));

function setMoviePlaying(playing) {
  if (!playing || movie.hidden || !dialog.open) {
    movie.pause();
    return;
  }
  movie.muted = true;
  movie.play().catch(() => playLabel($("#toggle-play"), !movie.paused));
}
movie.onplay = movie.onpause = () =>
  playLabel($("#toggle-play"), !movie.paused);
function showComic(show) {
  setViewerZoom(false);
  largeImage.hidden = !show;
  movie.hidden = show;
  comicButton.textContent = show ? "Animation" : "Comic";
  $("#toggle-play").hidden = show;
  setMoviePlaying(!show && !activeGallery.paused);
}
comicButton.onclick = () => showComic(largeImage.hidden);
movie.onerror = () => {
  if (dialog.open && !slideTools.hidden) showComic(true);
};
$("#toggle-play").onclick = () => setMoviePlaying(movie.paused);

dialog.addEventListener("close", () => {
  if (dialog.open) return;
  movie.pause();
  slideTools.hidden = true;
  setViewerZoom(false);
  syncGalleries();
});
all("#expand-figure, .figure-button").forEach(
  (button) =>
    (button.onclick = () => {
      slideTools.hidden = true;
      movie.hidden = true;
      comicButton.hidden = true;
      $("#original").hidden = false;
      largeImage.hidden = false;
      const img = $(".figure-button img");
      largeImage.src = img.src;
      largeImage.alt = img.alt;
      $("#original").href = img.src;
      $("#viewer-title").textContent = "Full framework";
      setViewerZoom(false);
      dialog.showModal();
      syncGalleries();
    }),
);

function showTask(index) {
  const { data, wall } = activeGallery;
  const item = data.examples[index];
  const clip = wall.children[index].querySelector("video");
  slideIndex = index;
  $("#viewer-title").textContent = data.name;
  largeImage.src = clip.poster;
  largeImage.alt = item.query + " " + item.description;
  movie.poster = clip.poster;
  movie.src = clip.dataset.src;
  movie.setAttribute("aria-label", item.query);
  $("#task-query").textContent = item.query;
  all(".filmstrip button").forEach((button, i) =>
    button.setAttribute("aria-pressed", i === index),
  );
  $("#position").textContent = index + 1 + " / " + data.examples.length;
  showComic(false);
}
function openTasks(gallery, index) {
  activeGallery = gallery;
  const { data, wall } = gallery;
  const cards = Array.from(wall.children);
  const thumbnails = cards.map((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", data.examples[index].query);
    const thumbnail = new Image();
    thumbnail.src = card.querySelector("video").poster;
    thumbnail.alt = "";
    button.append(thumbnail);
    button.onclick = () => browse(index - slideIndex);
    return button;
  });
  $(".filmstrip").replaceChildren(...thumbnails);

  slideTools.hidden = false;
  comicButton.hidden = false;
  $("#original").hidden = true;
  showTask(index);
  dialog.showModal();
  syncGalleries();
  setMoviePlaying(!activeGallery.paused);
}
function browse(direction) {
  const length = activeGallery.data.examples.length;
  showTask((slideIndex + direction + length) % length);
  movie.style.setProperty("--slide-direction", direction * 24 + "px");
  movie.classList.add("arriving");
}
movie.onanimationend = () => movie.classList.remove("arriving");
$("#previous-task").onclick = () => browse(-1);
$("#next-task").onclick = () => browse(1);
document.addEventListener("keydown", (event) => {
  if (
    !dialog.open ||
    slideTools.hidden ||
    diagramViewport.classList.contains("is-zoomed")
  )
    return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    browse(event.key === "ArrowLeft" ? -1 : 1);
  }
});
let swipeStart;
diagramViewport.addEventListener(
  "touchstart",
  (event) => {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
diagramViewport.addEventListener("touchend", (event) => {
  if (
    !swipeStart ||
    slideTools.hidden ||
    diagramViewport.classList.contains("is-zoomed")
  )
    return;
  const end = event.changedTouches[0];
  const dx = end.clientX - swipeStart.clientX;
  if (
    Math.abs(dx) > 45 &&
    Math.abs(dx) > Math.abs(end.clientY - swipeStart.clientY)
  ) {
    if (event.cancelable) event.preventDefault();
    browse(dx < 0 ? 1 : -1);
  }
  swipeStart = null;
});
document.addEventListener("visibilitychange", () => {
  syncGalleries();
  if (document.hidden) movie.pause();
});
$("#close-figure").onclick = () => dialog.close();
diagramViewport.onclick = () => dialog.close();
let copyTimer;
document.getElementById("copy-citation").addEventListener("click", async () => {
  const button = document.getElementById("copy-citation");
  const text = document.getElementById("bibtex").textContent;
  const status = document.getElementById("copy-status");
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(text);
    button.querySelector("span").textContent = "Copied!";
    status.textContent = "Citation copied to clipboard.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("bibtex"));
    selection.removeAllRanges();
    selection.addRange(range);
    button.querySelector("span").textContent = "Select & copy";
    status.textContent =
      "Automatic copy is unavailable. The citation is selected; press Control+C or Command+C to copy.";
  }
  copyTimer = setTimeout(() => {
    button.querySelector("span").textContent = "Copy citation";
  }, 3000);
});

const sections = all(".nav-links a").map((link) => ({
  link,
  section: $(link.hash),
}));
let current;
function markSection() {
  const bottom =
    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = bottom
    ? sections.at(-1)
    : sections.findLast(
        ({ section }) =>
          section.getBoundingClientRect().top <= innerHeight * 0.33,
      );
  if (current === active) return;
  current = active;
  for (const item of sections) {
    item.link.classList.toggle("active", item === active);
    if (item === active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}
addEventListener("scroll", markSection, { passive: true });
addEventListener("resize", markSection);
markSection();
