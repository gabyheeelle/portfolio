{
  const portfolioNav = document.querySelector(".portfolio-nav");
  const toggle = portfolioNav.querySelector(".portfolio-nav-toggle");
  const links = document.getElementById(toggle.getAttribute("aria-controls"));

  function setExpanded(expanded) {
    toggle.setAttribute("aria-expanded", String(expanded));
    links.hidden = !expanded;
  }

  toggle.addEventListener("click", () => setExpanded(links.hidden));
  portfolioNav.querySelector("a").addEventListener("click", () => setExpanded(false));

  portfolioNav.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setExpanded(true);
  });

  portfolioNav.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !links.contains(document.activeElement)) setExpanded(false);
  });

  portfolioNav.addEventListener("focusout", (event) => {
    if (!portfolioNav.contains(event.relatedTarget)) setExpanded(false);
  });

  document.addEventListener("pointerdown", (event) => {
    if (!portfolioNav.contains(event.target)) setExpanded(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || links.hidden || event.defaultPrevented) return;
    if (links.contains(document.activeElement)) toggle.focus();
    setExpanded(false);
  });

  toggle.hidden = false;
}
