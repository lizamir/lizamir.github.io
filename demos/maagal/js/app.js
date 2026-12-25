/* Wires the page together: the ring drives the hero background, the details section,
   the schedule filter and the WhatsApp brief. One source of truth: the selected workout. */
(function () {
  const S = window.STUDIO;
  const W = S.workouts;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  let filter = "all"; // schedule filter: "all" or a workout id

  /** WhatsApp link with prefilled text. Without a studio number it opens the contact picker. */
  const waLink = (text) => `https://wa.me/${S.whatsappNumber}?text=${encodeURIComponent(text)}`;

  /** "ב" + name, e.g. "ביוגה", used in Hebrew sentences. */
  const inName = (w) => (/^[A-Z]/.test(w.name) ? `ב-${w.name}` : `ב${w.name}`);

  // ── Hero backgrounds (one image per workout, crossfaded)
  const bg = document.querySelector(".hero-bg");
  // no bigger than the screen can show: the photo covers the whole screen, so on a tall phone its height decides
  const bgWidth = Math.min(1920, Math.ceil((Math.max(innerWidth, innerHeight * 1.25) * Math.min(devicePixelRatio || 1, 1.5)) / 320) * 320);
  const bgImgs = W.map((w, i) => {
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    // first image loads right away, the rest just after, so the first paint is fast
    img.dataset.src = S.unsplash(w.image, bgWidth);
    if (i === 0) img.src = img.dataset.src;
    bg.appendChild(img);
    return img;
  });
  let shown = 0;
  /** Loads a background once (getAttribute, because img.src returns the page URL when unset). */
  const ensureSrc = (img) => img.getAttribute("src") || (img.src = img.dataset.src);
  // only the two neighbours are fetched ahead, so a turn of the ring never shows an empty background
  const warm = (i) => [i + 1, i - 1].forEach((k) => ensureSrc(bgImgs[(k + W.length) % W.length]));
  window.addEventListener("load", () => setTimeout(() => warm(0), 300));

  /** Re-triggers a CSS swap animation on an element. */
  function swap(el) {
    el.removeAttribute("data-swap");
    void el.offsetWidth;
    el.setAttribute("data-swap", "");
  }

  /** Updates everything that depends on the selected workout. */
  function show(i, first) {
    const w = W[i];
    root.style.setProperty("--tint", w.tint);

    // hero
    bgImgs.forEach((img, k) => {
      if (k === i) {
        ensureSrc(img);
        // the previous photo stays until this one is ready; a newer choice in the meantime wins
        shown = i;
        const swapIn = () => shown === i && bgImgs.forEach((x) => x.toggleAttribute("data-active", x === img));
        if (first) swapIn();
        else img.decode().then(swapIn, swapIn);
        if (!first) warm(k);
      }
    });
    $("ring-index").textContent = String(i + 1).padStart(2, "0");
    $("ring-title").textContent = w.name;
    $("ring-quote").textContent = w.inspiration;
    if (!first) swap(document.querySelector(".ring-center"));

    // details
    $("workout-img").src = S.unsplash(w.image, Math.min(900, bgWidth));
    $("workout-img").alt = w.alt;
    $("workout-en").textContent = w.en;
    $("workout-title").textContent = w.name;
    $("workout-quote").textContent = w.inspiration;
    $("workout-desc").textContent = w.description;
    $("workout-duration").textContent = w.duration;
    $("workout-for").textContent = w.forWhom;
    const dots = $("workout-intensity");
    dots.innerHTML = [1, 2, 3, 4, 5].map((n) => `<i${n <= w.intensity ? " data-on" : ""}></i>`).join("");
    dots.setAttribute("aria-label", `${w.intensity} מתוך 5`);
    dots.setAttribute("role", "img");
    $("workout-wa-label").textContent = `לשיעור ניסיון ${inName(w)}`;
    $("workout-wa").href = waLink(`היי, אשמח לקבוע שיעור ניסיון ${inName(w)} בסטודיו מעגל 🙂`);
    if (!first) swap(document.querySelector(".workout-inner"));

    document.querySelectorAll(".class-pill").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === w.id)));

    // schedule + brief follow the ring
    setFilter(w.id);
    $("brief-workout").value = w.id;
    updateBrief();
  }

  // ── Schedule
  const filterBox = $("schedule-filter");
  filterBox.innerHTML =
    `<button type="button" class="chip-btn" data-id="all" aria-pressed="false">הכול</button>` +
    W.map(
      (w) =>
        `<button type="button" class="chip-btn" data-id="${w.id}" aria-pressed="false"><span class="dot" style="background:${w.tint}"></span>${w.name}</button>`,
    ).join("");
  filterBox.addEventListener("click", (e) => {
    const b = e.target.closest(".chip-btn");
    if (!b) return;
    const id = b.dataset.id;
    const i = W.findIndex((w) => w.id === id);
    if (i >= 0) ring.select(i);
    else setFilter("all");
  });

  const week = $("week");
  week.innerHTML = S.days
    .map((day, d) => {
      const slots = S.schedule
        .filter((s) => s.day === d)
        .map((s) => {
          const w = W.find((x) => x.id === s.id);
          return `<li class="slot" data-id="${w.id}" style="--slot-tint:${w.tint}"><time>${s.time}</time><span>${w.name}</span></li>`;
        })
        .join("");
      return `<div class="day"><h3>${day}</h3><ul>${slots}</ul><p class="day-empty" hidden>אין שיעור ביום הזה</p></div>`;
    })
    .join("");

  /** Shows only the chosen workout's classes ("all" shows the whole week). */
  function setFilter(id) {
    filter = id;
    filterBox.querySelectorAll(".chip-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    week.querySelectorAll(".day").forEach((day) => {
      let shown = 0;
      day.querySelectorAll(".slot").forEach((slot) => {
        const match = id === "all" || slot.dataset.id === id;
        match ? slot.removeAttribute("data-hidden") : slot.setAttribute("data-hidden", "");
        if (match) shown++;
      });
      day.querySelector(".day-empty").hidden = shown > 0;
    });
  }

  // ── Class pills (English name + Hebrew), they drive the same selection as the ring
  $("class-pills").innerHTML = W.map(
    (w) => `<button type="button" class="class-pill" data-id="${w.id}" aria-pressed="false"><b>${w.en}</b>${w.en === w.name ? "" : `<small>${w.name}</small>`}</button>`,
  ).join("");
  $("class-pills").addEventListener("click", (e) => {
    const b = e.target.closest(".class-pill");
    if (b) ring.select(W.findIndex((w) => w.id === b.dataset.id));
  });

  // ── Mood board: a Pinterest-style collage (CSS columns keep each photo's own height)
  $("board").innerHTML = S.board
    .map(
      (p, i) =>
        `<figure class="pin pin-${i % 3}"><img src="${S.unsplash(p.image, 700)}" alt="${p.alt}" loading="lazy" decoding="async"><figcaption>${p.caption}</figcaption></figure>`,
    )
    .join("");

  // ── FAQ (native details/summary: keyboard and screen readers for free)
  $("faq-list").innerHTML = S.faq.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join("");

  // ── Studio values
  $("values").innerHTML = S.values
    .map((v, i) => `<li><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${v.title}</h3><p>${v.text}</p></li>`)
    .join("");

  // ── Contact brief → WhatsApp / copy
  const form = $("brief");
  $("brief-workout").innerHTML = W.map((w) => `<option value="${w.id}">${w.name}</option>`).join("");

  /** Builds the message from the form and refreshes the preview and link. */
  function briefText() {
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const w = W.find((x) => x.id === data.get("workout")) || W[0];
    const hello = name ? `היי, כאן ${name}.` : "היי,";
    return `${hello}\nאשמח לקבוע שיעור ניסיון ${inName(w)}.\nהכי נוח לי ב${data.get("time")}.`;
  }
  function updateBrief() {
    const text = briefText();
    $("brief-text").textContent = text;
    $("brief-wa").href = waLink(text);
  }
  form.addEventListener("input", updateBrief);
  form.addEventListener("change", updateBrief);
  form.addEventListener("submit", (e) => e.preventDefault());
  $("brief-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(briefText());
      $("copy-status").textContent = "ההודעה הועתקה";
    } catch (e) {
      $("copy-status").textContent = "לא הצלחנו להעתיק. אפשר לסמן את הטקסט ולהעתיק ידנית.";
    }
    setTimeout(() => ($("copy-status").textContent = ""), 3000);
  });

  // Header WhatsApp button: general trial request
  document.querySelectorAll(".site-header [data-wa]").forEach((a) => {
    a.href = waLink("היי, אשמח לשמוע על שיעור ניסיון בסטודיו מעגל 🙂");
  });

  // Header turns solid once the hero is behind it
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  /** Solid header once the hero has scrolled under it. */
  const updateHeader = () => {
    const solid = hero.getBoundingClientRect().bottom <= header.offsetHeight + 1;
    solid ? header.setAttribute("data-solid", "") : header.removeAttribute("data-solid");
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader);
  updateHeader();

  // ── The ring
  $("ring-total").textContent = String(W.length).padStart(2, "0");
  const ring = window.createRing($("ring"), {
    items: W,
    imageUrl: S.unsplash,
    onChange: (i) => show(i),
  });
  $("ring-next").addEventListener("click", ring.next);
  $("ring-prev").addEventListener("click", ring.prev);
  show(0, true);

  // ── The reel: its button opens the class that is on screen
  window.createReel($("reel-film"), {
    items: W,
    imageUrl: S.unsplash,
    onOpen: (i) => ring.select(i),
  });
})();
