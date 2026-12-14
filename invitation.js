const cover = document.querySelector("#cover");
const inside = document.querySelector("#inside");
function createPanel(id, file) {
  const slot = document.getElementById(id);
  const media = document.createElement("video");
  media.id = id;
  media.setAttribute("aria-label", slot.getAttribute("aria-label"));
  media.muted = true;
  media.defaultMuted = true;
  media.playsInline = true;
  media.setAttribute("playsinline", "");
  media.setAttribute("webkit-playsinline", "");
  media.disablePictureInPicture = true;
  media.disableRemotePlayback = true;
  media.preload = "auto";
  media.loop = id === "second";
  if (media.loop) media.poster = "second.jpg";
  media.src = file;
  slot.replaceWith(media);
  return media;
}
const intro = createPanel("intro", "1.mp4");
const second = createPanel("second", "2.mp4");
const music = document.querySelector("#music");
const musicToggle = document.querySelector("#music-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let layoutWidth;
function sizeInvitation() {
  const width = document.documentElement.clientWidth;
  if (width === layoutWidth) return;
  layoutWidth = width;
  document.documentElement.style.setProperty("--height", window.innerHeight + "px");
}
sizeInvitation();
window.addEventListener("resize", sizeInvitation);
function unlockScroll() {
  if (!inside.hidden) return;
  inside.hidden = false;
  playSecond();
  document.body.classList.remove("sealed");
  intro.removeEventListener("timeupdate", unlockAtFourthSecond);
}

function unlockAtFourthSecond() {
  if (intro.currentTime >= 4) unlockScroll();
}

intro.addEventListener("timeupdate", unlockAtFourthSecond);
intro.addEventListener("ended", unlockScroll, { once: true });
intro.addEventListener("error", unlockScroll, { once: true });

cover.addEventListener("click", () => {
  cover.classList.add("opening");
  cover.disabled = true;
  intro.play().catch(unlockScroll);
  music.play().catch(() => {});
  musicToggle.hidden = false;
  setTimeout(() => { cover.hidden = true; }, reducedMotion.matches ? 20 : 1000);
}, { once: true });

const ovalCover = document.querySelector("#oval-cover");
if (new URLSearchParams(location.search).get("cover") === "oval") {
  cover.hidden = true;
  ovalCover.hidden = false;
  let start = null;
  ovalCover.addEventListener("pointerdown", event => {
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    ovalCover.setPointerCapture(event.pointerId);
  });
  ovalCover.addEventListener("pointermove", event => {
    if (start?.id !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    ovalCover.style.setProperty("--reveal", Math.min(distance / 100, 1));
  });
  ovalCover.addEventListener("pointerup", event => {
    if (start?.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 28) ovalCover.click();
    start = null;
    ovalCover.style.removeProperty("--reveal");
  });
  ovalCover.addEventListener("pointercancel", () => {
    start = null;
    ovalCover.style.removeProperty("--reveal");
  });
  ovalCover.addEventListener("click", () => {
    cover.click();
    ovalCover.classList.add("oval-opening");
    ovalCover.disabled = true;
    setTimeout(() => { ovalCover.hidden = true; }, reducedMotion.matches ? 0 : 420);
  }, { once: true });
}

for (const eventName of ["play", "pause", "error"]) {
  music.addEventListener(eventName, () => {
    musicToggle.setAttribute("aria-pressed", String(!music.paused && !music.error));
  });
}

musicToggle.addEventListener("click", () => {
  if (music.paused) music.play().catch(() => {});
  else music.pause();
});

const secondPage = document.querySelector("#page-two");
const retry = secondPage.querySelector(".continue");
retry.textContent = "Phát video";
function playSecond() {
  if (inside.hidden) return;
  if (!second.paused) return;
  second.muted = true;
  second.play().catch(() => { retry.hidden = false; });
}
second.addEventListener("playing", () => { retry.hidden = true; });
retry.addEventListener("click", () => {
  if (second.error) second.load();
  playSecond();
});
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) playSecond();
});
observer.observe(secondPage);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && secondPage.getBoundingClientRect().top < innerHeight) playSecond();
});
const weddingTime = Date.parse("2026-12-27T16:00:00+07:00");
const clockFields = document.querySelectorAll("[data-clock]");
function updateCountdown() {
  const seconds = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60
  ];
  clockFields.forEach((field, index) => {
    field.textContent = String(values[index]).padStart(2, "0");
  });
  if (seconds > 0) setTimeout(updateCountdown, 1000 - Date.now() % 1000);
}
updateCountdown();
