/* The turning ring: circles placed on an orbit, the selected one rotates to the top.
   Circles travel along the arc (angle is tweened, not position), so motion feels like a wheel. */
(function () {
  /** True when the visitor (system or in-page switch) asked for no motion. */
  const motionOff = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "off";

  /** Shortest signed angle difference in degrees, in (-180, 180]. */
  const angleDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;

  /**
   * Creates the ring inside `el`.
   * @param {HTMLElement} el container (role=listbox)
   * @param {{items: Array, onChange: (index:number)=>void, imageUrl: (id:string,w:number)=>string}} opts
   */
  function createRing(el, opts) {
    const { items, onChange, imageUrl } = opts;
    const n = items.length;
    const step = 360 / n;
    let rot = 0; // current rotation in degrees
    let target = 0; // rotation we are easing toward
    let index = 0;
    let R = 260; // horizontal radius
    let RY = 260; // vertical radius (taller on phones, so the ring uses the screen height)
    let raf = 0;

    // Build the circles
    const nodes = items.map((item, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ring-item";
      b.id = `ring-opt-${i}`;
      b.setAttribute("role", "option");
      b.setAttribute("aria-label", item.name);
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.tabIndex = -1;
      b.style.setProperty("--tint", item.tint);
      b.innerHTML = `<img src="${imageUrl(item.image, 240)}" alt="" width="120" height="120" decoding="async"><span class="ring-label">${item.name}</span>`;
      b.addEventListener("click", (e) => {
        if (dragMoved) {
          e.preventDefault();
          return;
        }
        select(i);
      });
      el.appendChild(b);
      return b;
    });

    /** Places every circle for the current rotation. */
    function render() {
      nodes.forEach((node, i) => {
        const a = ((i * step - rot) * Math.PI) / 180;
        const x = Math.sin(a) * R;
        const y = -Math.cos(a) * RY;
        // circles grow as they near the top
        const near = Math.max(0, Math.cos(a));
        const s = 1 + 0.38 * Math.pow(near, 6);
        node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
        node.style.zIndex = String(Math.round(near * 10));
      });
    }

    /** Eases `rot` toward `target` each frame until it settles. */
    function tick() {
      const d = target - rot;
      if (Math.abs(d) < 0.05 || motionOff()) {
        rot = target;
        render();
        raf = 0;
        return;
      }
      rot += d * 0.12;
      render();
      raf = requestAnimationFrame(tick);
    }
    const animate = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    /** Selects circle i and rotates it to the top along the shortest path. */
    function select(i, { silent = false } = {}) {
      i = ((i % n) + n) % n;
      const wanted = i * step;
      target = rot + angleDiff(wanted, rot);
      animate();
      if (i === index && !silent) return;
      index = i;
      nodes.forEach((node, k) => node.setAttribute("aria-selected", k === i ? "true" : "false"));
      el.setAttribute("aria-activedescendant", nodes[i].id);
      onChange(i);
    }

    /** Sizes the orbit to the hero, so it fits from 360px phones to wide screens. */
    function layout() {
      const stage = el.parentElement;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const narrow = w < 640;
      const item = Math.round(Math.max(52, Math.min(104, Math.min(w, h) * (narrow ? 0.15 : 0.12))));
      // on wider screens leave room for the side arrows (about 70px each side)
      const maxR = narrow ? w / 2 - item * 0.72 - 6 : Math.min(w * 0.4, w / 2 - item * 0.72 - 70);
      R = Math.round(Math.max(120, Math.min(maxR, h / 2 - item * 0.75 - 34)));
      const maxRY = h / 2 - item * 0.75 - (narrow ? 70 : 34);
      RY = Math.round(narrow ? Math.max(R, Math.min(R * 1.5, maxRY)) : R);
      const centerW = Math.max(200, Math.min(440, 2 * (R - item * 0.7)));
      const root = el.closest(".hero");
      root.style.setProperty("--r", R + "px");
      root.style.setProperty("--ry", RY + "px");
      root.style.setProperty("--item", item + "px");
      root.style.setProperty("--center-w", centerW + "px");
      render();
    }

    // Drag to rotate (pointer on the whole hero, horizontal only, page can still scroll vertically)
    let dragStartX = 0;
    let dragStartRot = 0;
    let dragging = false;
    let dragMoved = false;
    const hero = el.closest(".hero");
    hero.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, .ring-arrow") || e.button !== 0) return;
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartRot = rot;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      if (!dragMoved) return;
      // dragging left turns the wheel forward
      rot = target = dragStartRot - (dx / (R * Math.PI)) * 180;
      render();
    });
    window.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      if (dragMoved) {
        const nearest = Math.round(rot / step);
        select(nearest);
        // let the click that follows a drag be ignored, then reset
        setTimeout(() => (dragMoved = false), 0);
      }
    });

    // Keyboard on the ring: arrows move (RTL: left = next), Home/End jump
    el.addEventListener("keydown", (e) => {
      const keys = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 };
      if (e.key in keys) {
        e.preventDefault();
        select(index + keys[e.key]);
      } else if (e.key === "Home") {
        e.preventDefault();
        select(0);
      } else if (e.key === "End") {
        e.preventDefault();
        select(n - 1);
      }
    });

    el.setAttribute("aria-activedescendant", nodes[0].id);
    window.addEventListener("resize", layout);
    layout();

    return {
      select,
      next: () => select(index + 1),
      prev: () => select(index - 1),
      get index() {
        return index;
      },
    };
  }

  window.createRing = createRing;
})();
