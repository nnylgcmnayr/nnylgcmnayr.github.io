// Light/dark toggle. The initial theme is set by the inline script in <head>.
(function () {
  const root = document.documentElement;
  const btn = document.querySelector(".theme-toggle");
  const icon = btn.querySelector(".icon");
  const label = btn.querySelector(".label");

  const render = () => {
    const dark = root.dataset.theme === "dark";
    // The button shows the mode you'll switch *to*.
    icon.textContent = dark ? "☀" : "☾";
    label.textContent = dark ? "Light" : "Dark";
  };

  btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    render();
  });

  render();
})();
