{
  const directory = document.querySelector(".resume-directory");
  const entries = [...directory.querySelectorAll('a[href^="#"]')].map(link => ({
    link,
    heading: document.getElementById(link.hash.slice(1)),
  }));
  let activeLink;
  let frame;

  function updateDirectory() {
    frame = null;
    const headerOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
    const readingPosition = headerOffset + 32;
    let current = entries[0].link;

    for (const { heading, link } of entries) {
      if (heading.getBoundingClientRect().top > readingPosition) break;
      current = link;
    }

    if (window.scrollY + document.documentElement.clientHeight >= document.documentElement.scrollHeight - 2) {
      current = entries.at(-1).link;
    }

    if (current === activeLink) return;
    activeLink?.removeAttribute("aria-current");
    current.setAttribute("aria-current", "location");
    activeLink = current;
  }

  function scheduleUpdate() {
    if (frame == null) frame = requestAnimationFrame(updateDirectory);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  scheduleUpdate();
}
