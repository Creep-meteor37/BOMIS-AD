(() => {
  const renderFacilities = (target) => {
    const facilities = window.BOMISFacilityData;
    if (!target || !Array.isArray(facilities)) return;

    const fragment = document.createDocumentFragment();
    facilities.forEach(({ category, title, detail, imageSrc, imageAlt, photoSlot }) => {
      const item = document.createElement("article");
      item.className = "fact-item facility-fact";

      if (imageSrc) {
        const image = document.createElement("img");
        image.className = "facility-fact-image";
        image.src = imageSrc;
        image.alt = imageAlt || "";
        image.loading = "lazy";
        image.decoding = "async";
        item.classList.add("facility-fact--with-image");
        item.append(image);
      } else if (photoSlot) {
        const slot = document.createElement("div");
        slot.className = "facility-fact-photo-slot";
        slot.setAttribute("aria-hidden", "true");
        item.classList.add("facility-fact--photo-slot");
        item.append(slot);
      }

      const label = document.createElement("p");
      label.className = "facility-category";
      label.textContent = category;

      const heading = document.createElement("h3");
      heading.textContent = title;

      const description = document.createElement("p");
      description.textContent = detail;

      item.append(label, heading, description);
      fragment.append(item);
    });

    target.replaceChildren(fragment);
  };

  window.renderBOMISFacilities = renderFacilities;
})();
