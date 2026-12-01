document.addEventListener("click", (e) => {
  const btn = e.target.closest(".facade__play");
  if (!btn) return;
  const box = btn.closest(".facade");
  if (!box) return;
  const url = new URL(box.dataset.embedSrc);
  url.searchParams.set(url.hostname.includes("soundcloud") ? "auto_play" : "autoplay", url.hostname.includes("soundcloud") ? "true" : "1");
  const f = document.createElement("iframe");
  f.src = url.href;
  f.title = box.dataset.embedTitle || "Embedded media";
  f.allow = "autoplay; fullscreen; picture-in-picture";
  f.allowFullscreen = true;
  box.replaceChildren(f);
  box.classList.remove("facade", "facade--image");
  box.removeAttribute("style");
  f.focus();
});

// Remember the visitor's explicit language choice (used by the root page redirect).
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-lang]");
  if (!a) return;
  try {
    localStorage.setItem("lang", a.dataset.lang);
  } catch (_) {}
});

// Upcoming/past split: the build does it too (no-JS fallback); re-check against today in the browser.
// Pure core: items = [{date: "YYYY-MM-DD", ...}]; ties keep input order (Array#sort is stable).
function splitEvents(items, today) {
  const upcoming = items.filter((i) => i.date >= today).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const past = items.filter((i) => i.date < today).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return { upcoming, past };
}

function refreshEvents() {
  const groups = document.querySelectorAll("[data-events-group]");
  if (!groups.length) return;
  const q = /^\d{4}-\d{2}-\d{2}$/.exec(new URLSearchParams(location.search).get("today") || "");
  const today = q ? q[0] : new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  groups.forEach((group) => {
    const up = group.querySelector('[data-events="upcoming"]');
    const pa = group.querySelector('[data-events="past"]');
    const items = [...group.querySelectorAll("li.event")].map((el) => ({ date: el.dataset.date, el }));
    const s = splitEvents(items, today);
    const fill = (box, list) => {
      if (!box) return;
      const ol = box.querySelector("ol.events");
      ol.replaceChildren(...list.map((i) => i.el));
      const limit = parseInt(box.dataset.limit, 10);
      list.forEach((i, n) => { i.el.hidden = limit > 0 && n >= limit; });
      const empty = box.querySelector("[data-events-empty]");
      if (empty) empty.hidden = list.length > 0;
      box.hidden = !list.length && !empty;
    };
    fill(up, s.upcoming);
    fill(pa, s.past);
  });
}
refreshEvents();
