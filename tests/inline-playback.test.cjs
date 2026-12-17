const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const vm = require("node:vm");
const script = readFileSync(require.resolve("../assets/js/inline-playback.js"), "utf8");

function setup() {
  const events = {};
  const page = { addEventListener(name, handler) { events[name] = handler; } };
  const context = {
    document: page, window: page, innerHeight: 800,
    setTimeout(fn) { events.settled = fn; }, clearTimeout() {},
  };
  vm.runInNewContext(script, context);

  function clip() {
    const listeners = {};
    return {
      top: 900, paused: true, dataset: {}, attempts: 0,
      getBoundingClientRect() { return { top: this.top, bottom: this.top + 200, height: 200 }; },
      getAttribute() { return null; },
      addEventListener(name, handler) { listeners[name] = handler; },
      async play() {
        this.attempts++;
        if (this.denied) throw { name: "NotAllowedError" };
        this.paused = false;
        queueMicrotask(() => listeners.playing());
      },
      pause() { this.paused = true; listeners.pause(); },
    };
  }
  const videos = [clip(), clip()];
  context.watchInlineVideos(videos, { enabled: () => true, individual: true });
  return { events, videos };
}

test("load and scroll start only visible clips and preserve a manual pause", async () => {
  const { events, videos: [a, b] } = setup();
  a.top = 100;
  events.load();
  assert.ok(a.muted && a.playsInline && !a.paused);
  assert.equal(b.attempts, 0);
  await Promise.resolve();
  a.pause();
  a.top = -300;
  b.top = 300;
  events.scroll();
  events.settled();
  assert.ok(!b.paused);
  b.top = 900;
  a.top = 100;
  events.scroll();
  events.settled();
  assert.ok(a.paused && b.paused);
  assert.equal(a.attempts, 1);
  b.top = 300;
  events.pageshow();
  assert.ok(!b.paused);
});

test("a touch retries blocked videos synchronously without toggling the tapped player", async () => {
  const { events, videos: [a, b] } = setup();
  a.top = 50;
  b.top = 400;
  a.denied = b.denied = true;
  events.load();
  await Promise.resolve();
  assert.ok(a.paused && b.paused);
  a.denied = b.denied = false;
  const toggle = {
    previousElementSibling: a,
    closest(selector) { return selector === ".video-toggle" ? this : null; },
  };
  events.touchend({ isTrusted: true, target: toggle });
  assert.ok(!b.paused);
  assert.equal(a.attempts, 1);
  await a.play(); // The button handles the tapped video.
  assert.ok(!a.paused && !b.paused);
});
