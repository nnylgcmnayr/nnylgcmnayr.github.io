// Make every section in the right column collapsible by clicking its heading.
(function () {
  // Skip the slide animation while setting the initial open/closed state.
  document.documentElement.classList.add("no-anim");
  requestAnimationFrame(() => requestAnimationFrame(() =>
    document.documentElement.classList.remove("no-anim")));

  document.querySelectorAll(".content section").forEach((section) => {
    const head = section.querySelector(":scope > .section-head") || section.querySelector(":scope > h2");
    const h2 = head.matches("h2") ? head : head.querySelector("h2");

    // Wrap everything after the heading so it can animate open/closed.
    const body = document.createElement("div");
    body.className = "section-body";
    body.id = section.id + "-body";
    const inner = document.createElement("div");
    inner.className = "section-inner";
    body.appendChild(inner);
    while (head.nextSibling) inner.appendChild(head.nextSibling);
    section.appendChild(body);

    // Turn the heading text into a button (keeps it keyboard accessible).
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "section-toggle";
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-controls", body.id);
    btn.innerHTML = `<span class="table-name">${h2.textContent}</span><span class="chevron" aria-hidden="true">▾</span>`;
    h2.textContent = "";
    h2.appendChild(btn);

    const setOpen = (open) => {
      section.classList.toggle("collapsed", !open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) window.dispatchEvent(new Event("resize")); // refresh carousel arrows
      document.dispatchEvent(new CustomEvent("sectionchange", { detail: { section, open } }));
    };

    // Only sections marked data-open in the HTML start open.
    setOpen(section.hasAttribute("data-open"));

    btn.addEventListener("click", () => setOpen(section.classList.contains("collapsed")));
    section._setOpen = setOpen;
  });

  // Any in-page link opens the section it points into. Links to a specific item
  // (e.g. the "Studying"/"Reading" lines) also scroll to that item and flash it.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#") || href.length < 2) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      const section = target.closest(".content section");
      if (section && section._setOpen) section._setOpen(true);
      if (target === section || target.matches("section")) return; // plain section link: default jump

      e.preventDefault();
      // Wait for the section to finish sliding open, then bring the item into view.
      setTimeout(() => {
        const track = target.closest(".carousel-track");
        if (track) {
          track.scrollTo({ left: target.offsetLeft - track.offsetLeft - 2, behavior: reduceMotion ? "auto" : "smooth" });
        }
        // Center short items; tall ones (e.g. the Penn entry) align to the top so their heading stays visible.
        const tall = target.offsetHeight > window.innerHeight * 0.6;
        target.scrollIntoView({ block: tall ? "start" : "center", behavior: reduceMotion ? "auto" : "smooth" });
        target.classList.remove("flash");
        void target.offsetWidth; // restart the animation if clicked twice
        target.classList.add("flash");
      }, reduceMotion ? 0 : 320);
    });
  });
})();
