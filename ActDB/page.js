(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const icon = (button, name, label) => {
    button.setAttribute('aria-label', label);
    button.querySelector('use').setAttribute('href', '#' + name);
  };
  const theme = get('theme');
  theme.onclick = () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    icon(theme, dark ? 'sun' : 'moon', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  const links = all('.navlinks a');
  function updateNav() {
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const current = bottom
      ? links.at(-1)
      : links.findLast(
          (link) => get(link.hash.slice(1)).getBoundingClientRect().top <= innerHeight * 0.32,
        );
    links.forEach((link) => {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', updateNav, { passive: true });
  addEventListener('resize', updateNav);
  updateNav();

  function choice(selector, render) {
    const buttons = all(selector);
    const select = (index) => {
      buttons.forEach((el, i) => el.setAttribute('aria-pressed', i === index));
      render(index);
    };
    buttons.forEach((button, i) => (button.onclick = () => select(i)));
    select(0);
    return select;
  }
  const stages = [
    {
      title: 'Expose the reads behind a check',
      text: 'ActDB traces each observation back to the inputs, reads and conditions it requires. Two probes can share a read if their arguments, measurement protocol and scope match and no intervention separates them. Each probe still checks its own conditions.',
    },
    {
      title: 'Plan probes together',
      text: 'ActDB compares the cost of running a procedure as a whole with the cost of reading just the outputs it needs. It selects a batch that covers more requests per unit of extra cost, accounting for shared reads and keeping enough budget to verify recovery.',
    },
    {
      title: 'Verify the original goals',
      text: 'A successful command can still leave a service stalled. Once the repair takes effect, ActDB refreshes the observations it may have changed and checks each goal. Missing evidence calls for another probe. A failed goal can trigger a new diagnosis.',
    },
    {
      title: 'Learn which check to run earlier',
      text: 'ActDB groups verified repairs by fault mechanism and replaces specific database objects with roles. On a new incident it binds those roles to current objects, then tests whether the fault is present. A negative result can rule out a repair before the agent makes a change.',
    },
  ];
  const detail = get('method-detail');
  const viewer = document.querySelector('dialog');
  const film = get('film');
  const sheet = viewer.querySelector('.sheet');
  const map = document.querySelector('.framework-map');
  const stageButtons = all('[data-stage]');
  // Bounds in the source illustration, normalized to its 1020 × 432 proof.
  const areas = [
    [143, 6, 677, 118],
    [143, 125, 677, 153],
    [143, 279, 677, 146],
    [830, 7, 174, 418],
  ];
  // The enlarged figure is a clean copy of the paper illustration.
  sheet.append(map.querySelector('img').cloneNode());
  areas.forEach(([x, y, w, h], i) => {
    const button = document.createElement('button');
    button.className = 'module';
    button.dataset.module = i;
    const name = stageButtons[i].querySelector('strong').textContent;
    button.setAttribute('aria-label', name);
    button.title = name;
    button.style.left = x / 10.2 + '%';
    button.style.top = y / 4.32 + '%';
    button.style.width = w / 10.2 + '%';
    button.style.height = h / 4.32 + '%';
    button.onclick = () => selectStage(i);
    map.append(button);
  });
  function highlight(index) {
    map.querySelectorAll('.module').forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index);
    });
  }
  let initial = true;
  const selectStage = choice('[data-stage]', (i) => {
    highlight(initial ? -1 : i);
    initial = false;
    const s = stages[i];
    detail.querySelector('h3').textContent = s.title;
    detail.querySelector('p').textContent = s.text;
  });
  // Bring the selected module into view even on a short laptop display.
  stageButtons.forEach((button) =>
    button.addEventListener('click', () => {
      const selected = map.querySelector('[aria-pressed=true]');
      selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }),
  );
  function zoom() {
    const on = sheet.classList.toggle('large');
    get('zoom').textContent = on ? 'Zoom out' : 'Zoom in';
    sheet.scrollLeft = (sheet.scrollWidth - sheet.clientWidth) / 2;
    sheet.scrollTop = (sheet.scrollHeight - sheet.clientHeight) / 2;
  }
  get('zoom').onclick = zoom;
  get('diagram').onclick = () => {
    highlight(-1);
    film.pause();
    viewer.showModal();
    sheet.scrollTo(0, 0);
  };
  get('close').onclick = () => viewer.close();
  viewer.onclose = () => {
    if (sheet.classList.contains('large')) zoom();
  };
  viewer.onclick = (e) => {
    if (e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      viewer.close();
  };

  // Start muted when the player scrolls into view.
  let pausedByViewer = false;
  let blocked = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  film.defaultMuted = film.muted = true;
  film.playsInline = true;
  film.autoplay = false;
  function playFilm() {
    pausedByViewer = blocked = false;
    if (film.error) film.load();
    film.play().catch((error) => {
      // Scrolling away can also cancel a pending play request.
      blocked = error.name === 'NotAllowedError' && film.paused && film.autoplay;
      syncPlayback();
    });
  }
  const cinema = get('cinema');
  const play = get('play');
  const seek = get('seek');
  const mute = get('mute');
  const fullscreen = get('fullscreen');
  const boards = get('boards');
  const chapters = all('#chapters button');
  // Jump just before the click in each overview. The title lights up on the cut.
  const incidents = [
    { jump: 2.95, start: 3.2, end: 34.45 },
    { jump: 36.35, start: 36.6, end: 73.15 },
    { jump: 74.45, start: 74.7, end: 112.55 },
  ];
  const menus = [[0, 3.28], [34.45, 36.68], [73.15, 74.78], [112.55, 117]];
  chapters.forEach((chapter, i) => {
    const board = document.createElement('button');
    board.setAttribute('aria-label', 'Play ' + chapter.querySelector('strong').textContent);
    // Bounds in the 1600 × 900 movie.
    board.style.left = (72 + i * 496) / 16 + '%';
    board.style.top = 205 / 9 + '%';
    board.style.width = 464 / 16 + '%';
    board.style.height = 565 / 9 + '%';
    board.onfocus = () => {
      if (board.matches(':focus-visible')) pauseFilm();
    };
    board.onclick = chapter.onclick = (event) => {
      if (event.currentTarget === chapter) {
        cinema.scrollIntoView({ behavior: 'instant', block: 'nearest' });
      }
      if (document.activeElement === board) play.focus({ preventScroll: true });
      film.currentTime = incidents[i].jump;
      playFilm();
    };
    boards.append(board);
  });
  get('chapters').hidden = false;
  all('#transcript [data-time]').forEach((line) => {
    line.onclick = () => {
      cinema.scrollIntoView({ behavior: 'instant', block: 'center' });
      play.focus({ preventScroll: true });
      film.currentTime = Number(line.dataset.time);
      playFilm();
    };
  });
  let active = -1;
  function syncChapters() {
    const time = film.currentTime;
    const menu = menus.some(([start, end]) => time >= start && time < end);
    if (boards.hidden === menu) boards.hidden = !menu;
    const index = incidents.findIndex(({ start, end }) => time >= start && time < end);
    if (index !== active) {
      chapters[active]?.removeAttribute('aria-current');
      chapters[index]?.setAttribute('aria-current', 'time');
      active = index;
    }
  }
  // timeupdate alone can lag behind a cut by several frames.
  let frame;
  function followFilm() {
    syncChapters();
    frame = requestAnimationFrame(followFilm);
  }
  film.addEventListener('play', followFilm);
  film.addEventListener('pause', () => cancelAnimationFrame(frame));
  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function syncTime() {
    syncChapters();
    if (!Number.isFinite(film.duration) || !film.duration) return;
    seek.disabled = false;
    seek.max = film.duration;
    seek.value = film.currentTime;
    seek.style.setProperty('--position', (100 * film.currentTime) / film.duration + '%');
    const now = clock(film.currentTime);
    const total = clock(film.duration);
    get('elapsed').textContent = now;
    get('duration').textContent = total;
    seek.setAttribute('aria-valuetext', now + ' of ' + total);
  }
  function syncPlayback() {
    if (film.ended) icon(play, 'again', 'Replay');
    else if (film.paused) icon(play, 'start', 'Play');
    else icon(play, 'stop', 'Pause');
  }
  // The dial remembers the last audible level until the page is reopened.
  const volume = get('volume');
  const dial = get('dial');
  const levelText = get('level');
  let lastLevel = volume.valueAsNumber;
  let nativeLevel = false;
  let audio, gain;
  try {
    film.volume = lastLevel / 100;
    nativeLevel = Math.abs(film.volume - lastLevel / 100) < 0.001;
  } catch { /* Some mobile players expose a read-only volume. */ }

  function applyLevel(value) {
    volume.value = value;
    const level = volume.valueAsNumber;
    if (level) lastLevel = level;
    if (nativeLevel) {
      film.volume = level / 100;
    } else {
      // Only create a Web Audio path on a user gesture and on devices that need it.
      if (!gain) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        audio = new Context();
        gain = audio.createGain();
        gain.gain.value = level / 100;
        audio.createMediaElementSource(film).connect(gain).connect(audio.destination);
      }
      if (audio.state !== 'running') audio.resume();
      gain.gain.setTargetAtTime(level / 100, audio.currentTime, .012);
    }
    film.muted = level === 0;
    syncSound();
  }
  function syncSound() {
    icon(mute, film.muted ? 'sound-off' : 'sound-on', film.muted ? 'Unmute' : 'Mute');
    if (nativeLevel) volume.value = Math.round(film.volume * 100);
    const level = volume.valueAsNumber;
    const label = level + '%';
    dial.style.setProperty('--angle', (level * 2.7 - 135) + 'deg');
    get('dial-progress').setAttribute('stroke-dasharray', level + ' 100');
    levelText.textContent = label;
    volume.setAttribute('aria-valuetext', label + (film.muted ? ', muted' : ''));
    volume.title = 'Volume ' + label + ' · Drag up or down, or use the arrow keys';
    mute.title = film.muted ? 'Unmute at ' + (level || lastLevel) + '%' : 'Mute';
  }
  volume.oninput = () => applyLevel(volume.valueAsNumber);
  // Drag relative to the starting point to avoid an abrupt jump when grabbed.
  let drag;
  volume.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    volume.focus({ preventScroll: true });
    volume.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, level: volume.valueAsNumber };
  };
  volume.onpointermove = (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = drag.y - event.clientY;
    if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 3)
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (drag.axis) applyLevel(drag.level + Math.round((drag.axis === 'x' ? dx : dy) / 1.5));
  };
  volume.onpointerup = (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.axis) {
      const box = volume.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      if (Math.hypot(x, y) < 10) mute.click();
      else applyLevel(Math.round((Math.atan2(x, -y) * 180 / Math.PI + 135) / 2.7));
    }
    drag = null;
  };
  volume.onlostpointercapture = () => { drag = null; };
  volume.addEventListener('wheel', (event) => {
    if (!event.deltaY || event.ctrlKey) return;
    event.preventDefault();
    applyLevel(volume.valueAsNumber - Math.sign(event.deltaY) * 2);
  }, { passive: false });
  function syncScreen() {
    const expanded = document.fullscreenElement === cinema || cinema.classList.contains('maximized');
    icon(fullscreen, expanded ? 'shrink' : 'expand', expanded ? 'Exit fullscreen' : 'Enter fullscreen');
  }
  fullscreen.onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (document.fullscreenEnabled && !cinema.classList.contains('maximized')) {
      try {
        await cinema.requestFullscreen();
        return;
      } catch {
        // Embedded browsers and some phones allow fullscreen on the video only.
      }
    }
    cinema.classList.toggle('maximized');
    syncScreen();
  };
  document.addEventListener('fullscreenchange', syncScreen);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && cinema.classList.contains('maximized')) {
      cinema.classList.remove('maximized');
      syncScreen();
    }
  });
  function pauseFilm() {
    pausedByViewer = true;
    film.autoplay = false;
    film.pause();
  }
  play.onclick = film.onclick = () => film.paused ? playFilm() : pauseFilm();
  get('directory').onclick = () => {
    pauseFilm();
    film.currentTime = 1.5;
    syncTime();
    boards.firstElementChild.focus({ preventScroll: true });
  };
  mute.onclick = () => {
    if (film.muted) applyLevel(volume.valueAsNumber || lastLevel);
    else film.muted = true;
  };
  seek.oninput = () => {
    film.currentTime = seek.valueAsNumber;
    syncTime();
  };
  seek.onkeydown = (event) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    seek.valueAsNumber += delta;
    seek.oninput();
  };
  for (const event of ['durationchange', 'timeupdate', 'seeking', 'seeked']) film.addEventListener(event, syncTime);
  for (const event of ['play', 'pause', 'ended', 'seeked']) film.addEventListener(event, syncPlayback);
  film.addEventListener('volumechange', syncSound);
  syncTime();
  syncSound();
  film.controls = false;
  get('transport').hidden = false;
  get('run').onclick = () => {
    // Let the opening shot be visible immediately, even on a long page.
    get('demo').scrollIntoView({ behavior: 'instant' });
    film.currentTime = 0;
    playFilm();
  };
  function syncFilm() {
    if (document.pictureInPictureElement || film.webkitDisplayingFullscreen) return;
    const rect = film.getBoundingClientRect();
    // A few exposed pixels below the hero should not consume the opening shot.
    const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, get('mast').offsetHeight);
    const inView = rect.height > 0 && visible >= rect.height * 0.1;
    if (!inView) pausedByViewer = false;
    if (!inView || document.hidden || viewer.open) {
      film.autoplay = blocked = false;
      film.pause();
      // An explicit unmute lasts for this viewing only.
      film.muted = true;
      return;
    }
    film.autoplay = !reduced.matches && !pausedByViewer && film.muted;
    if (film.autoplay && film.paused && !film.error) playFilm();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(syncFilm, { threshold: [0, 0.1] }).observe(film);
  }
  // Retry from a real user gesture on phones that restrict autoplay.
  function retryFilm(event) {
    if (blocked && event.isTrusted && !cinema.contains(event.target)) syncFilm();
  }
  document.addEventListener('touchend', retryFilm, { passive: true });
  document.addEventListener('click', retryFilm, true);
  let settle;
  addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(syncFilm, 180);
  }, { passive: true });
  addEventListener('pageshow', syncFilm);
  document.addEventListener('visibilitychange', syncFilm);
  viewer.addEventListener('close', syncFilm);
  reduced.addEventListener('change', syncFilm);
  syncFilm();

  // Figure 3k and 3d. Only the corrected series includes passes from retries.
  const charts = [
    {
      total: 500, unit: 'incidents', ref: 'EvoDB-Bench · All incidents · Figure 3k',
      passes: { corrected: 340, actdb: 291, react: 168, dbot: 137, dbaiops: 160 },
    },
    {
      total: 86, unit: 'diagnosis tasks', ref: 'DBA-Bench · Diagnosis tasks · Figure 3d',
      passes: { corrected: 24, actdb: 18, react: 7, dbot: 2, dbaiops: 4 },
    },
  ];
  const barRows = all('#bars .bar');
  choice('[data-chart]', (i) => {
    const { total, unit, ref, passes } = charts[i];
    const rate = (count) => (100 * count / total).toFixed(1) + '%';
    get('number').textContent = rate(passes.corrected);
    get('takeaway').textContent = `ActDB solved ${passes.corrected} of ${total} ${unit} with self-correction and ${passes.actdb} without it.`;
    get('reference').textContent = ref;
    barRows.forEach((row) => {
      const pct = rate(passes[row.dataset.method]);
      row.querySelector('b').textContent = pct;
      row.style.setProperty('--value', pct);
    });
  });
})();
