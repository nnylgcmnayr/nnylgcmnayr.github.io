// Left column: scroll with the page until its bottom is in view, then freeze.
(function () {
  const sidebar = document.querySelector(".sidebar");
  const update = () => {
    const overflow = sidebar.offsetHeight - window.innerHeight;
    // Fits on screen -> freeze at the top (0). Too tall -> freeze once its bottom is visible.
    sidebar.style.setProperty("--side-top", Math.min(0, -overflow) + "px");
  };
  window.addEventListener("resize", update);
  new ResizeObserver(update).observe(sidebar); // e.g. web fonts loading, content changes
  update();
})();
