const carousel = document.querySelector(".hero-carousel");
const slides = [...carousel.querySelectorAll(".carousel-slide")];
const pagination = carousel.querySelector(".carousel-pagination");
const dots = [...pagination.querySelectorAll(".carousel-dot")];
const playback = carousel.querySelector(".carousel-playback");
const status = carousel.querySelector(".carousel-status");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const rotationDelay = 2500;

let activeSlide = 0;
let playing = !motionPreference.matches;
let hovered = false;
let focusPaused = false;
let inView = false;
let rotationTimer;
let finishTransition;

function showSlide(index, direction, announce = false) {
  if (index === activeSlide) return;
  finishTransition?.();

  const outgoing = slides[activeSlide];
  dots[activeSlide].removeAttribute("aria-current");
  activeSlide = index;
  const slide = slides[activeSlide];
  slide.hidden = false;
  dots[activeSlide].setAttribute("aria-current", "true");

  if (motionPreference.matches || !slide.animate) {
    outgoing.hidden = true;
  } else {
    outgoing.inert = true;
    const offset = direction * 100;
    const timing = { duration: 420, easing: "ease-in-out" };
    const exit = outgoing.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-offset}%)` }], timing,
    );
    const entrance = slide.animate(
      [{ transform: `translateX(${offset}%)` }, { transform: "translateX(0)" }], timing,
    );

    finishTransition = () => {
      entrance.onfinish = null;
      outgoing.hidden = true;
      outgoing.inert = false;
      exit.cancel();
      entrance.cancel();
      finishTransition = undefined;
    };
    entrance.onfinish = finishTransition;
  }

  if (announce) {
    status.textContent = `${slide.querySelector("img").alt}, image ${activeSlide + 1} of ${slides.length}`;
  }
}

function scheduleRotation() {
  clearTimeout(rotationTimer);
  if (playing && inView && !hovered && !focusPaused && !document.hidden) {
    rotationTimer = setTimeout(() => {
      showSlide((activeSlide + 1) % slides.length, 1);
      scheduleRotation();
    }, rotationDelay);
  }
}

function updatePlayback() {
  playback.textContent = playing ? "Pause slideshow" : "Play slideshow";
  scheduleRotation();
}

function navigate(index, direction) {
  showSlide(index, direction, true);
  scheduleRotation();
}

dots.forEach((dot, index) => {
  dot.addEventListener("click", () => navigate(index, Math.sign(index - activeSlide)));
});
playback.addEventListener("click", () => {
  playing = !playing;
  focusPaused = false;
  updatePlayback();
});

carousel.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const step = event.key === "ArrowLeft" ? -1 : 1;
  const index = (activeSlide + step + slides.length) % slides.length;
  dots[index].focus({ preventScroll: true });
  navigate(index, step);
});

carousel.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  hovered = true;
  scheduleRotation();
});

carousel.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return;
  hovered = false;
  scheduleRotation();
});

carousel.addEventListener("focusin", () => {
  focusPaused = true;
  scheduleRotation();
});

carousel.addEventListener("focusout", (event) => {
  if (carousel.contains(event.relatedTarget)) return;
  focusPaused = false;
  scheduleRotation();
});

motionPreference.addEventListener("change", (event) => {
  if (!event.matches) return;
  finishTransition?.();
  playing = false;
  updatePlayback();
});

document.addEventListener("visibilitychange", scheduleRotation);

new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  scheduleRotation();
}).observe(carousel.querySelector(".carousel-frame"));

pagination.hidden = false;
playback.hidden = false;
updatePlayback();
