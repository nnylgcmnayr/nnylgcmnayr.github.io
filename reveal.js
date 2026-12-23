// Fade sections in as they scroll into view.
(function () {
  const targets = document.querySelectorAll(".content section");
  if (!("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  targets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
})();
