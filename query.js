// Live SQL query that mirrors which sections are open.
//   nothing open  -> SELECT * FROM ryan_mcglynn LIMIT 0;
//   some open     -> SELECT * FROM ryan_mcglynn WHERE section IN ('experience', ...);
//   all open      -> SELECT * FROM ryan_mcglynn;
(function () {
  const out = document.getElementById("live-query");
  const sections = [...document.querySelectorAll(".content section[data-table]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sections in the order they were opened, so new ones get appended to the query.
  let opened = sections.filter((s) => !s.classList.contains("collapsed"));

  // A query is a list of tokens: [text, kind, section?]
  const build = () => {
    const t = [["SELECT", "kw"], [" * ", "punct"], ["FROM", "kw"], [" ryan_mcglynn", ""]];
    if (opened.length === 0) {
      t.push([" ", ""], ["LIMIT", "kw"], [" 0", ""]);
    } else if (opened.length < sections.length) {
      t.push([" ", ""], ["WHERE", "kw"], [" section ", ""]);
      if (opened.length === 1) {
        t.push(["= ", "punct"], [`'${opened[0].dataset.table}'`, "str", opened[0]]);
      } else {
        t.push(["IN", "kw"], [" (", "punct"]);
        opened.forEach((s, i) => {
          if (i) t.push([", ", "punct"]);
          t.push([`'${s.dataset.table}'`, "str", s]);
        });
        t.push([")", "punct"]);
      }
    }
    t.push([";", "punct"]);
    return t;
  };

  const esc = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  // Render the first n characters of the token list.
  const render = (tokens, n) => {
    let html = "", left = n;
    for (const [text, kind, sec] of tokens) {
      if (left <= 0) break;
      const piece = esc(text.slice(0, left));
      left -= text.length;
      if (kind === "str") html += `<a class="q-str" href="#${sec.id}" data-section="${sec.id}">${piece}</a>`;
      else if (kind) html += `<span class="q-${kind}">${piece}</span>`;
      else html += piece;
    }
    out.innerHTML = html;
  };

  let current = "", timer = null;
  const update = () => {
    const tokens = build();
    const text = tokens.map((t) => t[0]).join("");
    clearInterval(timer);
    if (reduceMotion || !current) { current = text; render(tokens, text.length); return; }

    // Keep what's unchanged, then "type" the rest.
    let keep = 0;
    while (keep < current.length && keep < text.length && current[keep] === text[keep]) keep++;
    let n = keep;
    const step = Math.max(1, Math.ceil((text.length - keep) / 20)); // finish in ~20 frames
    current = text;
    render(tokens, n);
    timer = setInterval(() => {
      n = Math.min(text.length, n + step);
      render(tokens, n);
      if (n >= text.length) clearInterval(timer);
    }, 16);
  };

  document.addEventListener("sectionchange", (e) => {
    const { section, open } = e.detail;
    if (!section.dataset.table) return;
    opened = opened.filter((s) => s !== section);
    if (open) opened.push(section);
    update();
  });

  // Clicking a section name in the query scrolls to that section.
  out.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-section]");
    if (!a) return;
    e.preventDefault();
    document.getElementById(a.dataset.section).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  update();
})();
