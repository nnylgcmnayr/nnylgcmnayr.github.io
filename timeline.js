// Career timeline: work above the spine, education below. Roughly to scale, with a
// minimum gap between start dates so close-together cards don't collide. Dates in
// between are interpolated to place the blocks, year markers and "today" marker.
// Starts scrolled to the most recent end.
(function () {
  const chart = document.querySelector(".career");
  if (!chart) return;
  const COL = 152;     // minimum spacing between consecutive start dates
  const LEAD = 96;     // room for the Work / Education labels
  const toIdx = (ym) => { const [y, m] = ym.split("-").map(Number); return y * 12 + (m - 1); };
  const d = new Date();
  const nowIdx = d.getFullYear() * 12 + d.getMonth() + (d.getDate() - 1) / 31;

  const items = [...chart.querySelectorAll(".c-item")].map((el) => {
    const start = toIdx(el.dataset.start);
    const open = el.dataset.end === "present";
    // doneAt: counts as finished once its final month arrives (e.g. a December graduation)
    const endM = open ? null : toIdx(el.dataset.end);
    return { el, start, open, end: open ? null : endM + 1, doneAt: open ? Infinity : endM, edu: el.classList.contains("edu") };
  });
  const lastEnd = Math.max(...items.map((i) => i.end || 0), ...items.map((i) => i.start + 12));
  items.forEach((i) => { if (i.open) i.end = lastEnd; });

  // Anchors: every distinct start date gets its own column, plus one for the far end.
  const anchors = [...new Set(items.map((i) => i.start))].sort((a, b) => a - b);
  anchors.push(lastEnd);
  // Mostly to scale (PXM px per month), but every gap between start dates is at least
  // COL wide so cards that start close together (e.g. Jun and Aug 2026) don't collide.
  const PXM = 6;
  const segW = anchors.slice(1).map((a, k) => Math.max(COL, (a - anchors[k]) * PXM));
  const segX = [LEAD];
  segW.forEach((w) => segX.push(segX[segX.length - 1] + w));
  const x = (idx) => {
    if (idx <= anchors[0]) return LEAD;
    for (let k = 1; k < anchors.length; k++) {
      if (idx <= anchors[k]) return segX[k - 1] + ((idx - anchors[k - 1]) / (anchors[k] - anchors[k - 1])) * segW[k - 1];
    }
    return segX[segX.length - 1];
  };

  const canvas = chart.querySelector(".career-canvas");
  const track = chart.querySelector(".career-track");
  const scroll = chart.querySelector(".career-scroll");
  canvas.style.width = x(lastEnd) + 40 + "px";
  const add = (cls, style) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, style); track.appendChild(e); return e; };
  add("c-spine", {});

  // Year markers: a small tick on the spine plus a label along the top of the track.
  // (The scale isn't linear, so years can bunch up; skip any that would collide.)
  let lastYearX = -Infinity;
  const stemXs = anchors.slice(0, -1).map(x);
  for (let y = Math.ceil(anchors[0] / 12); y * 12 < lastEnd; y++) {
    const yx = x(y * 12);
    if (yx - lastYearX < 36) continue;
    if (stemXs.some((sx) => sx > yx + 1 && sx < yx + 32)) continue;   // label would run into a stem
    lastYearX = yx;
    add("c-tick", { left: yx + "px" });
    add("c-year", { left: yx + "px" }).textContent = y;
  }

  // Work bars sit just above the spine (stacked when they overlap); education bars just below.
  const rowsEnd = [];
  items.filter((i) => !i.edu).sort((a, b) => a.start - b.start).forEach((i) => {
    let r = rowsEnd.findIndex((e) => e <= i.start);
    if (r === -1) { r = rowsEnd.length; rowsEnd.push(0); }
    rowsEnd[r] = i.end; i.row = r;
  });

  items.forEach((i) => {
    const x0 = x(i.start), x1 = x(i.end);
    const state = i.el.classList.contains("placeholder") ? "placeholder"
      : i.start > nowIdx ? "upcoming"
      : nowIdx < i.doneAt ? "current" : "done";
    if (state === "upcoming") i.el.classList.add("upcoming");
    i.el.style.left = x0 - 1 + "px";

    const top = i.edu ? 61 : 27 - i.row * 17;   // spine sits at 50px; blocks are 14px tall
    const span = add("c-span" + (i.edu ? " edu" : "") + (i.open ? " open" : "") + (state === "upcoming" ? " future" : ""),
      { left: x0 + "px", width: Math.max(10, x1 - x0 - 3) + "px", top: top + "px" });
    // a stem joins the card to its dot
    const stem = add("c-stem" + (i.edu ? " edu" : ""), i.edu ? { left: x0 - 1 + "px", top: "50px", height: "50px" } : { left: x0 - 1 + "px", top: "0px", height: "50px" });
    // completed entries get a check: green for education, orange for work
    const dotState = state === "done" ? (i.edu ? "done" : "done work-done") : state;
    const dot = add("c-dot " + (i.edu ? "edu " : "") + dotState, { left: x0 + "px" });
    if (state === "upcoming" && i.open) {
      const when = i.el.querySelector(".c-dates");
      if (when) when.textContent = "Starts " + when.textContent.split("–")[0].trim();
    }

    const on = () => { [i.el, span, dot, stem].forEach((e) => e.classList.add("hl")); };
    const off = () => { [i.el, span, dot, stem].forEach((e) => e.classList.remove("hl")); };
    i.el.addEventListener("mouseenter", on); i.el.addEventListener("mouseleave", off);
    // the block is a second handle for the same entry: hover highlights it, click follows its link
    span.addEventListener("mouseenter", on); span.addEventListener("mouseleave", off);
    span.addEventListener("click", () => i.el.click());
    if (i.el.tagName === "A") span.title = i.el.querySelector(".c-title").textContent + " · " + i.el.querySelector(".c-org").textContent;
    i.el.addEventListener("focus", on); i.el.addEventListener("blur", off);
  });

  if (nowIdx >= anchors[0] && nowIdx <= lastEnd) add("c-today", { left: x(nowIdx) + "px" });

  // Grow each row to its tallest card.
  chart.querySelectorAll(".career-row").forEach((row) => {
    const h = Math.max(...[...row.querySelectorAll(".c-item")].map((c) => c.offsetHeight));
    if (h > 0) row.style.height = h + 10 + "px";
  });

  // Open on the most recent end, lined up so the leftmost visible column starts cleanly
  // (no half-cut card), until the reader scrolls.
  const PAD = 14;   // small margin before the first visible column
  const right = x(anchors[anchors.length - 2]) + 160;
  let touched = false;
  ["wheel", "pointerdown", "keydown", "touchstart"].forEach((ev) => scroll.addEventListener(ev, () => { touched = true; }, { passive: true }));
  const toEnd = () => {
    if (touched) return;
    const view = scroll.clientWidth;
    const fit = anchors.slice(0, -1).map(x).find((ax) => ax - PAD + view >= right);
    const target = fit === undefined ? 0 : Math.max(0, fit - PAD);
    // make sure the canvas is wide enough to scroll that far
    canvas.style.width = Math.max(x(lastEnd) + 40, target + view) + "px";
    scroll.scrollLeft = target;
  };
  // Earlier / later buttons: step most of a view at a time, dimmed at either end.
  const steps = chart.querySelectorAll(".career-step");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const updateSteps = () => {
    const max = scroll.scrollWidth - scroll.clientWidth;
    steps.forEach((b) => { b.disabled = b.dataset.dir < 0 ? scroll.scrollLeft <= 2 : scroll.scrollLeft >= max - 2; });
  };
  steps.forEach((b) => b.addEventListener("click", () => {
    touched = true;
    scroll.scrollBy({ left: b.dataset.dir * scroll.clientWidth * 0.7, behavior: reduce ? "auto" : "smooth" });
  }));
  scroll.addEventListener("scroll", updateSteps, { passive: true });

  toEnd();
  updateSteps();
  window.addEventListener("load", () => { toEnd(); updateSteps(); });
  document.addEventListener("sectionchange", (e) => {
    if (e.detail && e.detail.open && e.detail.section === chart.closest("section")) requestAnimationFrame(toEnd);
  });
})();

// Experience status labels: "Upcoming" before a role's start month, "Current" from then on.
(function () {
  const d = new Date();
  const now = d.getFullYear() * 12 + d.getMonth();
  document.querySelectorAll(".role-status[data-start]").forEach((el) => {
    const [y, m] = el.dataset.start.split("-").map(Number);
    const upcoming = now < y * 12 + (m - 1);
    el.classList.toggle("is-upcoming", upcoming);
    el.classList.toggle("is-current", !upcoming);
    el.querySelector(".status-text").textContent = upcoming ? "Upcoming" : "Current";
  });
})();
