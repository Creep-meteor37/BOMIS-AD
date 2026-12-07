/* Author: Suryans Jain */
(() => {
  const grid = document.querySelector(".gallery-grid");
  const photos = Array.isArray(window.BOMIS_GALLERY_PHOTOS) ? window.BOMIS_GALLERY_PHOTOS : [];

  if (grid) {
    photos.forEach((photo) => {
      const figure = document.createElement("figure");
      figure.className = "gallery-item gallery-item-added";

      const button = document.createElement("button");
      button.className = "gallery-open";
      button.type = "button";
      button.dataset.galleryOpen = "";
      button.setAttribute("aria-label", "Open photo: " + photo.caption);

      const image = document.createElement("img");
      image.loading = "lazy";
      image.decoding = "async";
      image.fetchPriority = "low";
      image.alt = photo.alt;
      image.src = photo.src;
      button.append(image);

      const caption = document.createElement("figcaption");
      caption.textContent = photo.caption;
      figure.append(button, caption);
      grid.append(figure);
    });
  }

  const dialog = document.querySelector("#gallery-viewer");
  if (!dialog) return;

  const image = dialog.querySelector("img");
  const close = dialog.querySelector("[data-gallery-close]");

  document.querySelectorAll("[data-gallery-open]").forEach((button) => {
    button.addEventListener("click", () => {
      const source = button.querySelector("img");
      if (!source) return;
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      dialog.showModal();
    });
  });

  close?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();