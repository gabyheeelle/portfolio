{
  const carousel = document.querySelector(".works-carousel");
  const viewport = carousel.querySelector(".works-viewport");
  const track = carousel.querySelector(".works-track");
  const cards = [...track.children];
  const controls = carousel.querySelector(".works-controls");
  const dots = [...controls.querySelectorAll(".carousel-dot")];
  const playback = controls.querySelector(".works-playback");
  const status = carousel.querySelector(".carousel-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 2500;

  let current = 0;
  let playing = !reducedMotion.matches;
  let hovered = false;
  let focusPaused = false;
  let inView = false;
  let timer;
  let finishTransition;

  function syncCards() {
    const columns = Number(getComputedStyle(track).getPropertyValue("--works-columns"));
    [...track.children].forEach((card, position) => {
      if (position >= columns && card === document.activeElement) {
        dots[current].focus({ preventScroll: true });
      }
      card.inert = position >= columns;
    });
  }

  function move(step, announce = false) {
    if (!step) return;
    finishTransition?.();
    const count = Math.abs(step);
    const style = getComputedStyle(track);
    const stride = cards[0].getBoundingClientRect().width + parseFloat(style.columnGap);
    const distance = count * stride;
    const forward = step > 0;

    if (!forward) track.prepend(...[...track.children].slice(-count));

    dots[current].removeAttribute("aria-current");
    current = (current + step + cards.length) % cards.length;
    dots[current].setAttribute("aria-current", "true");

    const tidy = () => {
      if (forward) track.append(...[...track.children].slice(0, count));
      syncCards();
    };

    if (reducedMotion.matches || !track.animate) {
      tidy();
    } else {
      const initialOffset = forward ? 0 : -distance;
      const finalOffset = forward ? -distance : 0;
      const animation = track.animate([
        { transform: `translateX(${initialOffset}px)` },
        { transform: `translateX(${finalOffset}px)` },
      ], { duration: 420, easing: "ease-in-out", fill: "both" });

      finishTransition = () => {
        animation.onfinish = null;
        animation.cancel();
        finishTransition = undefined;
        tidy();
      };
      animation.onfinish = finishTransition;
    }

    if (announce) {
      status.textContent = `Showing ${cards[current].querySelector(".work-card-label").childNodes[0].textContent.trim()} first`;
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && inView && !hovered && !focusPaused && !document.hidden) {
      timer = setTimeout(() => {
        move(1);
        schedule();
      }, interval);
    }
  }

  function updatePlayback() {
    playback.textContent = playing ? "Pause" : "Play";
    playback.setAttribute("aria-label", playing ? "Pause sample works carousel" : "Play sample works carousel");
    schedule();
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      const forward = (index - current + cards.length) % cards.length;
      const step = forward > cards.length / 2 ? forward - cards.length : forward;
      move(step, true);
      schedule();
    });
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
    const step = event.key === "ArrowRight" ? 1 : -1;
    dots[(current + step + cards.length) % cards.length].focus({ preventScroll: true });
    move(step, true);
    schedule();
  });

  carousel.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    schedule();
  });

  carousel.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    schedule();
  });

  carousel.addEventListener("focusin", () => {
    focusPaused = true;
    schedule();
  });

  carousel.addEventListener("focusout", (event) => {
    if (carousel.contains(event.relatedTarget)) return;
    focusPaused = false;
    schedule();
  });

  reducedMotion.addEventListener("change", (event) => {
    if (!event.matches) return;
    finishTransition?.();
    playing = false;
    updatePlayback();
  });

  carousel.classList.add("is-enhanced");
  controls.hidden = false;
  syncCards();
  updatePlayback();
  document.addEventListener("visibilitychange", schedule);
  new ResizeObserver(() => {
    finishTransition?.();
    syncCards();
  }).observe(viewport);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.35;
    schedule();
  }, { threshold: 0.35 }).observe(viewport);
}
