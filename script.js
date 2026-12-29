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
