// Build the mailto link at load time so the address never appears in the HTML
// (most spam scrapers read the raw page and don't run scripts).
document.querySelectorAll(".email-link").forEach((a) => {
  const rev = (str) => str.split("").reverse().join("");
  let href = "mailto:" + rev(a.dataset.u) + "@" + rev(a.dataset.d);
  if (a.dataset.subject) href += "?subject=" + encodeURIComponent(a.dataset.subject);
  a.href = href;
});
