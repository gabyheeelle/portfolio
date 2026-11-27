{
  const gallery = document.querySelector(".social-projects");
  const dialog = gallery.querySelector(".social-project-dialog");
  const image = dialog.querySelector(".social-project-image");
  const logo = dialog.querySelector(".social-project-logo");
  const title = dialog.querySelector("#social-project-title");
  const category = dialog.querySelector(".social-project-category");
  const details = dialog.querySelector(".social-project-details");
  let opener;
  let startedOnBackdrop = false;

  gallery.querySelectorAll("[data-project], [data-project-image]").forEach((card) => {
    card.addEventListener("click", () => {
      const montage = card.querySelector("img");
      const imageOnly = card.hasAttribute("data-project-image");

      dialog.toggleAttribute("data-image-only", imageOnly);
      image.src = montage.currentSrc || montage.src;
      image.alt = montage.dataset.montageAlt;

      if (imageOnly) {
        title.textContent = card.dataset.projectImage;
        logo.removeAttribute("src");
        category.textContent = "";
        details.replaceChildren();
      } else {
        const project = document.getElementById(card.dataset.project);
        const label = card.querySelector(".work-card-copy");
        title.textContent = label.querySelector("strong").textContent;
        logo.src = card.dataset.logo;
        category.textContent = label.querySelector("span").textContent;
        details.replaceChildren(project.content.cloneNode(true));
      }

      opener = card;
      dialog.showModal();
      details.scrollTop = 0;
    });
  });

  dialog.addEventListener("pointerdown", (event) => {
    startedOnBackdrop = event.target === dialog;
  });

  dialog.addEventListener("click", (event) => {
    if (startedOnBackdrop && event.target === dialog) dialog.close();
    startedOnBackdrop = false;
  });

  dialog.addEventListener("close", () => {
    opener?.focus({ preventScroll: true });
  });
}
