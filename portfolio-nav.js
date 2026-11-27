{
  const portfolioNav = document.querySelector(".portfolio-nav");
  const header = portfolioNav.closest(".site-header");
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

  const mobileLayout = window.matchMedia([
    "(max-width: 834px)",
    "(max-width: 1024px) and (orientation: portrait)",
    "(max-width: 1024px) and (max-height: 500px)",
  ].join(", "));
  const desktopNav = portfolioNav.closest("nav");
  const menu = document.createElement("dialog");
  menu.className = "mobile-menu";
  menu.id = "mobile-menu";
  menu.setAttribute("aria-label", "Site menu");
  menu.innerHTML = `
    <div class="mobile-menu-header">
      <form method="dialog">
        <button class="mobile-menu-control mobile-menu-close" type="submit" aria-label="Close menu" autofocus><span aria-hidden="true"></span></button>
      </form>
    </div>
    <div class="mobile-menu-content">
      <nav class="mobile-menu-directory" aria-label="Main navigation"></nav>
      <address class="mobile-menu-contact">
        <a class="mobile-menu-contact-link" href="mailto:basanezg@gmail.com">
          <span class="mobile-menu-contact-icon"><img src="Image%20Assets/contact-icons/email.svg" width="20" height="20" alt=""></span>
          <span><strong>Email</strong><span>basanezg@gmail.com</span></span>
        </a>
        <a class="mobile-menu-contact-link" href="https://wa.me/639766358367">
          <span class="mobile-menu-contact-icon"><img src="Image%20Assets/contact-icons/whatsapp.svg" width="20" height="20" alt=""></span>
          <span><strong>WhatsApp</strong><span>+63 976 635 8367</span></span>
        </a>
      </address>
    </div>`;

  const brand = header.querySelector(".brand");
  menu.querySelector(".mobile-menu-header").prepend(brand.cloneNode(true));
  const contactBrand = document.createElement("div");
  contactBrand.className = brand.className;
  contactBrand.append(...brand.cloneNode(true).children);
  menu.querySelector(".mobile-menu-contact").prepend(contactBrand);

  const directory = menu.querySelector(".mobile-menu-directory");
  const portfolio = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = portfolioNav.querySelector("a").textContent;
  const subpages = links.cloneNode(true);
  subpages.removeAttribute("id");
  subpages.className = "mobile-menu-subpages";
  subpages.hidden = false;
  portfolio.append(summary, subpages);

  for (const item of desktopNav.children) {
    directory.append(item === portfolioNav ? portfolio : item.cloneNode(true));
  }

  const menuButton = document.createElement("button");
  menuButton.type = "button";
  menuButton.className = "mobile-menu-control mobile-menu-open";
  menuButton.setAttribute("aria-label", "Open menu");
  menuButton.setAttribute("aria-haspopup", "dialog");
  menuButton.setAttribute("aria-controls", menu.id);
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.innerHTML = '<span aria-hidden="true"></span>';

  menuButton.addEventListener("click", () => {
    setExpanded(false);
    portfolio.open = false;
    menu.showModal();
    menu.scrollTop = 0;
    menuButton.setAttribute("aria-expanded", "true");
  });

  menu.addEventListener("close", () => {
    menuButton.setAttribute("aria-expanded", "false");
  });

  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) menu.close();
  });

  mobileLayout.addEventListener("change", ({ matches }) => {
    if (!matches && menu.open) {
      menu.close();
      desktopNav.querySelector("a").focus();
    }
  });

  document.body.append(menu);
  header.append(menuButton);
  header.classList.add("has-mobile-menu");
}
