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

  // The standalone preview needs the same inline playback policy as ReasonLens.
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
  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function syncTime() {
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
  function syncSound() {
    icon(mute, film.muted ? 'sound-off' : 'sound-on', film.muted ? 'Unmute' : 'Mute');
  }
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
  play.onclick = film.onclick = () => {
    if (film.paused) return playFilm();
    pausedByViewer = true;
    film.autoplay = false;
    film.pause();
  };
  mute.onclick = () => { film.muted = !film.muted; };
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
  for (const event of ['durationchange', 'timeupdate', 'seeked']) film.addEventListener(event, syncTime);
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

  // Figure 3k and 3d count each incident once, including any successful ActDB attempt.
  const charts = [
    {
      total: 500, unit: 'incidents', ref: 'EvoDB-Bench · All incidents · Figure 3k',
      passes: { actdb: 340, react: 168, dbot: 137, dbaiops: 160 },
    },
    {
      total: 86, unit: 'diagnosis tasks', ref: 'DBA-Bench · Diagnosis tasks · Figure 3d',
      passes: { actdb: 24, react: 7, dbot: 2, dbaiops: 4 },
    },
  ];
  const barRows = all('#bars .bar');
  choice('[data-chart]', (i) => {
    const { total, unit, ref, passes } = charts[i];
    const rate = (count) => (100 * count / total).toFixed(1) + '%';
    get('number').textContent = rate(passes.actdb);
    get('takeaway').textContent = `ActDB achieved a joint pass on ${passes.actdb} of ${total} ${unit}.`;
    get('reference').textContent = ref;
    barRows.forEach((row) => {
      const pct = rate(passes[row.dataset.method]);
      row.querySelector('b').textContent = pct;
      row.style.setProperty('--value', pct);
    });
  });
})();
