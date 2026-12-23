// Size the Education rail so it runs from the center of the first degree dot to the last.
(function () {
  const wrap = document.querySelector(".edu-timeline");
  if (!wrap) return;
  const rail = wrap.querySelector(".tl-rail");
  const dots = wrap.querySelectorAll(".tl-dot");
  if (!rail || dots.length < 2) return;

  function size() {
    const box = wrap.getBoundingClientRect();
    const first = dots[0].getBoundingClientRect();
    const last = dots[dots.length - 1].getBoundingClientRect();
    const top = first.top + first.height / 2 - box.top;
    const bottom = last.top + last.height / 2 - box.top;
    rail.style.top = top + "px";
    rail.style.height = Math.max(0, bottom - top) + "px";
  }

  size();
  new ResizeObserver(size).observe(wrap);
  window.addEventListener("resize", size);
  document.addEventListener("sectionchange", size);
})();
