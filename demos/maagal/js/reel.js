/* The reel: a film-like slideshow of every class (Ken Burns photo, big English word, story bars).
   Plays only while on screen, has a pause button, and never autoplays with reduced motion. */
(function () {
  const DURATION = 5200;

  /** True when the visitor asked for no motion (system setting or in-page switch). */
  const motionOff = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "off";

  /**
   * @param {HTMLElement} el the .reel element
   * @param {{items: Array, imageUrl: Function, onOpen: (index:number)=>void}} opts
   */
  function createReel(el, { items, imageUrl, onOpen }) {
    const slidesBox = el.querySelector("#reel-slides");
    const barsBox = el.querySelector("#reel-bars");
    const playBtn = el.querySelector("#reel-play");
    const playLabel = el.querySelector("#reel-play-label");
    const live = el.querySelector("#reel-live");
    el.style.setProperty("--reel-ms", DURATION + "ms");

    let index = 0;
    let timer = 0;
    let visible = false;
    let userPaused = motionOff();

    // no bigger than the screen can show
    const photoWidth = Math.min(1920, Math.ceil((Math.max(innerWidth, innerHeight * 1.25) * Math.min(devicePixelRatio || 1, 1.5)) / 320) * 320);

    // Slides: photo + number + big English word (letter by letter) + Hebrew name and line
    slidesBox.innerHTML = items
      .map((w, i) => {
        const letters = [...w.en].map((ch, k) => `<span style="--i:${k}">${ch === " " ? "&nbsp;" : ch}</span>`).join("");
        return `<div class="reel-slide" aria-hidden="true">
          <img src="" data-src="${imageUrl(w.image, photoWidth)}" alt="" decoding="async">
          <div class="reel-copy">
            <p class="reel-num">${String(i + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}</p>
            <p class="reel-word" aria-hidden="true">${letters}</p>
            <div class="reel-he"><strong>${w.name}</strong><span>${w.inspiration}</span></div>
          </div>
        </div>`;
      })
      .join("");
    const slides = [...slidesBox.children];

    barsBox.innerHTML = items
      .map((w, i) => `<button type="button" class="reel-bar" aria-label="${w.name}"><i></i></button>`)
      .join("");
    const bars = [...barsBox.children];
    bars.forEach((b, i) => b.addEventListener("click", () => go(i)));

    /** Loads a slide's photo once (and the next one, so the cut is clean). */
    const load = (i) => {
      const img = slides[i % slides.length].querySelector("img");
      if (!img.getAttribute("src")) img.src = img.dataset.src;
    };

    /** Shows slide i and restarts its animations. */
    function go(i) {
      index = (i + items.length) % items.length;
      load(index);
      load(index + 1);
      slides.forEach((s, k) => {
        s.removeAttribute("data-active");
        if (k === index) {
          void s.offsetWidth; // restart CSS animations
          s.setAttribute("data-active", "");
        }
      });
      bars.forEach((b, k) => {
        b.removeAttribute("aria-current");
        k < index ? b.setAttribute("data-done", "") : b.removeAttribute("data-done");
      });
      void bars[index].offsetWidth;
      bars[index].setAttribute("aria-current", "true");
      live.textContent = `${items[index].name}: ${items[index].inspiration}`;
      schedule();
    }

    /** Starts the timer for the next slide when playing and visible. */
    function schedule() {
      clearTimeout(timer);
      const playing = visible && !userPaused && !motionOff();
      playing ? el.removeAttribute("data-paused") : el.setAttribute("data-paused", "");
      if (playing) timer = setTimeout(() => go(index + 1), DURATION);
    }

    playBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      playBtn.setAttribute("aria-pressed", String(userPaused));
      playLabel.textContent = userPaused ? "הפעלת הסרטון" : "עצירת הסרטון";
      // resume restarts the current slide so bar and timer stay in sync
      userPaused ? schedule() : go(index);
    });
    playBtn.setAttribute("aria-pressed", String(userPaused));
    if (userPaused) playLabel.textContent = "הפעלת הסרטון";

    el.querySelector("#reel-cta").addEventListener("click", () => onOpen(index));

    // Swipe on touch screens
    let x0 = null;
    el.addEventListener("pointerdown", (e) => (x0 = e.target.closest("button, a") ? null : e.clientX));
    el.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    new IntersectionObserver(
      ([entry]) => {
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was) go(index);
        else schedule();
      },
      { threshold: 0.35 },
    ).observe(el);

    go(0);
  }

  window.createReel = createReel;
})();
