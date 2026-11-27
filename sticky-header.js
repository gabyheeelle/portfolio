{
  const headerSlot = document.querySelector(".home-header");
  const header = headerSlot.querySelector(".site-header");
  const hero = document.querySelector(".hero, .category-banner, [data-sticky-header-trigger]");

  function syncHeaderHeight() {
    const height = `${header.offsetHeight}px`;
    headerSlot.style.minHeight = height;
    document.documentElement.style.scrollPaddingBlockStart = height;
    document.documentElement.style.setProperty("--sticky-header-height", height);
  }

  syncHeaderHeight();
  new ResizeObserver(syncHeaderHeight).observe(header);
  new IntersectionObserver(([entry]) => {
    headerSlot.classList.toggle("is-pinned", entry.boundingClientRect.bottom <= 0);
  }).observe(hero);
}
