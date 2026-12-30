// Nav: firm up the frosted bar once the page scrolls under it.
const nav = document.querySelector('nav[aria-label="Main"]');

if (nav) {
  const update = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", update, { passive: true });
  update();
}

// The dog looks up for a moment. If she is already looking down at Guil, she keeps doing that.
let lookUpTimer;
const lookUp = (dog) => {
  if (dog.classList.contains("is-looking-down")) return;
  dog.classList.add("is-looking-up");
  clearTimeout(lookUpTimer);
  lookUpTimer = setTimeout(() => dog.classList.remove("is-looking-up"), 1700);
};

// Hero drawing: the mic sways and settles, the dog looks up and wags, and the camera tilts to
// reframe. It plays once when the drawing comes into view, then again when someone points at
// (or taps) any of them.
// The movements themselves are in style.css, which leaves them out for reduced motion.
const scene = document.querySelector(".hero .scene");

if (scene) {
  const mic = scene.querySelector(".mic");
  const dog = scene.querySelector(".dog");
  const cam = scene.querySelector(".cam");
  const move = (part) => {
    part.classList.add("is-moving");
    if (part === dog) lookUp(dog);
  };

  [mic, dog, cam].forEach((part) => part.addEventListener("pointerenter", () => move(part)));
  scene.addEventListener("animationend", (e) => {
    if (e.animationName === "mic-sway") mic.classList.remove("is-moving");
    if (e.animationName === "dog-wag") dog.classList.remove("is-moving", "is-wagging");
    if (e.animationName === "cam-tilt") cam.classList.remove("is-moving");
  });

  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    setTimeout(move, 500, mic);
    setTimeout(move, 1300, dog);
    setTimeout(move, 2600, cam);
  }, { threshold: 0.6 }).observe(scene);
}

// The dog keeps an eye on Guil: she looks down toward the portrait once the page is scrolled to
// it and lifts her head again on the way back up. Every so often she also wags, at random.
const heroDog = document.querySelector(".hero .dog");

if (heroDog && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const look = () => {
    const { top, height } = heroDog.getBoundingClientRect();
    const place = (top + height / 2) / innerHeight;
    // Two different thresholds, so she never flickers between poses around one point.
    if (scrollY > 40 && place < 0.76) heroDog.classList.add("is-looking-down");
    else if (scrollY <= 10 || place > 0.84) heroDog.classList.remove("is-looking-down");
  };
  addEventListener("scroll", look, { passive: true });
  addEventListener("resize", look);
  look();

  const random = (min, max) => min + Math.random() * (max - min);
  const wagLater = () => setTimeout(() => {
    if (!heroDog.classList.contains("is-moving")) {
      heroDog.style.setProperty("--wags", Math.round(random(3, 7)));
      heroDog.classList.add("is-wagging");
    }
    wagLater();
  }, random(4000, 11000));
  wagLater();
}

// Footer drawing: the lamp follows the mouse up and down while it is over the words, then eases
// back to the desk. When the light returns to the sleeping dog, she wakes for a moment.
const night = document.querySelector(".scene-night");

if (night && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const footer = night.closest("footer");
  const dog = night.querySelector(".dog");
  const lamp = night.querySelector(".lamp-head");
  const light = footer.querySelector(".lamplight i");
  const kicker = footer.querySelector(".foot-kicker");
  const heading = footer.querySelector(".foot-big");
  const text = footer.querySelector(".foot-p");
  const button = footer.querySelector(".foot-email");
  const words = document.createRange();
  words.selectNodeContents(heading);

  const highest = 50;   // degrees: the light reaches the heading
  let target = 0, tilt = 0, speed = 0, last = 0, running = false;
  let lit = true, sleepTimer;

  const wake = () => {
    dog.classList.add("is-awake");
    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => dog.classList.remove("is-awake"), 5200);
  };

  // A spring with no bounce: it starts and stops gently, at the same pace on any screen.
  const step = (now) => {
    // Small, even steps, so a slow computer shows fewer frames but the lamp is never late.
    for (let left = Math.min((now - last) / 1000, 0.5); left > 0; left -= 1 / 120) {
      const dt = Math.min(left, 1 / 120);
      speed += (13 * (target - tilt) - 7.3 * speed) * dt;
      tilt += speed * dt;
    }
    last = now;
    running = Math.abs(target - tilt) > 0.02 || Math.abs(speed) > 0.02;
    if (!running) { tilt = target; speed = 0; }
    lamp.style.transform = `rotate(${tilt.toFixed(3)}deg)`;
    light.style.transform = `rotate(${(tilt - 46).toFixed(3)}deg)`;   // at rest it points down at the desk

    // Two different angles, so she never flickers between awake and asleep around one point.
    if (tilt > 38) lit = false;
    else if (!lit && tilt < 31) { lit = true; wake(); }
    if (running) requestAnimationFrame(step);
  };
  const aim = (angle) => {
    target = angle;
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  };

  footer.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const top = heading.getBoundingClientRect();
    const end = button.getBoundingClientRect();
    // On narrow windows the paragraph is wider than the heading.
    const right = Math.max(words.getBoundingClientRect().right, text.getBoundingClientRect().right);
    const over = e.clientY > kicker.getBoundingClientRect().top - 40 && e.clientY < end.bottom + 40
      && e.clientX < right + 40;
    // The heading's middle is the highest point; the button's middle is the lamp at rest.
    const from = end.top + end.height / 2;
    const to = top.top + top.height / 2;
    aim(over ? highest * Math.min(1, Math.max(0, (from - e.clientY) / (from - to))) : 0);
  });
  footer.addEventListener("pointerleave", () => aim(0));
}

// Courses: reveal the full list from the curated view.
const toggle = document.querySelector(".courses-toggle");
const extra = document.getElementById("courses-extra");

if (toggle && extra) {
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    extra.hidden = expanded;
    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.querySelector(".label").textContent = expanded
      ? "View all courses"
      : "Show fewer courses";
  });
}

// Recent videos: on desktop the playlist scrolls inside the player's height. Fade its
// bottom edge while more videos sit below, and its top edge once some have scrolled
// up out of view; each fade drops away when that end is in view.
const list = document.querySelector(".queue");

if (list) {
  const update = () => {
    list.classList.toggle("has-more", list.scrollHeight - list.scrollTop - list.clientHeight > 2);
    list.classList.toggle("has-above", list.scrollTop > 2);
  };
  list.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

// Recent videos: every item is a plain YouTube link; with JS it plays in place instead.
// Pages opened straight from disk have no origin and YouTube refuses those embeds, so
// the links are left alone there.
const frame = document.querySelector(".player-frame");
const queue = [...document.querySelectorAll(".q")];

if (frame && queue.length && location.protocol !== "file:") {
  const poster = frame.querySelector(".player-poster");
  const play = frame.querySelector(".player-play");
  const title = document.querySelector(".player-title");
  const meta = document.querySelector(".pm-text");
  const runtime = document.querySelector(".player-meta .rt");
  const featured = document.querySelector(".featured");
  const yt = document.querySelector(".player-yt");

  const embed = () => {
    const { video, start } = frame.dataset;
    const params = new URLSearchParams({ autoplay: 1, rel: 0, playsinline: 1, origin: location.origin });
    if (start) params.set("start", start);

    const iframe = document.createElement("iframe");
    // YouTube rejects embeds that arrive without a referrer (error 153).
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.src = `https://www.youtube-nocookie.com/embed/${video}?${params}`;
    iframe.title = title.textContent;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    frame.append(iframe);
    frame.classList.add("is-playing");
    iframe.focus();
  };

  const select = (item) => {
    const d = item.dataset;
    queue.forEach((q) => q.removeAttribute("aria-current"));
    item.setAttribute("aria-current", "true");

    frame.querySelector("iframe")?.remove();
    frame.classList.remove("is-playing");
    frame.dataset.video = d.id;
    if (d.start) frame.dataset.start = d.start;
    else delete frame.dataset.start;

    poster.src = `https://i.ytimg.com/vi/${d.id}/maxresdefault.jpg`;
    play.href = yt.href = item.href;
    play.setAttribute("aria-label", `Play ${d.title}`);
    title.textContent = d.title;
    meta.textContent = d.meta;
    runtime.textContent = d.rt;
    featured.hidden = item !== queue[0];

    const r = frame.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) {
      const smooth = matchMedia("(prefers-reduced-motion: no-preference)").matches;
      frame.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
    }
    embed();
  };

  // Let modified clicks (new tab, etc.) behave like normal links.
  const plainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

  frame.addEventListener("click", (e) => {
    if (frame.classList.contains("is-playing") || !plainClick(e)) return;
    e.preventDefault();
    embed();
  });
  queue.forEach((item) =>
    item.addEventListener("click", (e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      select(item);
    })
  );
}
