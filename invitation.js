const cover = document.querySelector("#cover");
const inside = document.querySelector("#inside");
const intro = document.querySelector("#intro");
const second = document.querySelector("#second");
const music = document.querySelector("#music");
const musicToggle = document.querySelector("#music-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function playVideo(video) {
  video.muted = true;
  video.play().catch(() => {
    video.parentElement.querySelector(".continue").hidden = false;
  });
}

function unlockScroll() {
  inside.hidden = false;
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
const secondObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting || entry.intersectionRatio < .6 || inside.hidden) return;
  secondObserver.disconnect();
  playVideo(second);
}, { threshold: .6 });
secondObserver.observe(secondPage);

{
  const video = second;
  const next = video.parentElement.querySelector(".continue");
  video.addEventListener("ended", () => { next.hidden = false; }, { once: true });
  video.addEventListener("error", () => { next.hidden = false; }, { once: true });
  next.addEventListener("click", () => {
    document.getElementById(next.dataset.next).scrollIntoView({
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  });
}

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
