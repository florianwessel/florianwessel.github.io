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
