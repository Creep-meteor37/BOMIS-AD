(() => {
  const collection = document.querySelector("[data-talent-collection]");
  const emptyState = document.querySelector("[data-talent-empty]");
  const dialog = document.querySelector("[data-talent-viewer]");
  const viewerTitle = dialog?.querySelector("[data-talent-viewer-title]");
  const viewerMedia = dialog?.querySelector("[data-talent-viewer-media]");
  const closeButton = dialog?.querySelector("[data-talent-viewer-close]");

  if (!collection || !emptyState) return;

  const textValue = (value) => typeof value === "string" ? value.trim() : "";

  const normaliseMedia = (media, type) => {
    const src = textValue(media?.src);
    if (!src) return null;

    return {
      type,
      src,
      poster: textValue(media?.poster),
      alt: textValue(media?.alt) || "BOMIS Got Talent feature"
    };
  };

  const entries = (Array.isArray(window.BOMISTalentData) ? window.BOMISTalentData : [])
    .map((entry) => {
      const studentName = textValue(entry?.studentName);
      const className = textValue(entry?.className);
      const skill = textValue(entry?.skill);
      const video = normaliseMedia(entry?.video, "video");
      const photos = Array.isArray(entry?.photos)
        ? entry.photos.map((photo) => normaliseMedia(photo, "photo")).filter(Boolean).slice(0, 2)
        : [];

      if (!studentName || !className || !skill || !video || photos.length !== 2) return null;
      return { studentName, className, skill, video, photos };
    })
    .filter(Boolean);

  const clearViewerMedia = () => {
    if (!viewerMedia) return;
    viewerMedia.querySelectorAll("video").forEach((video) => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    });
    viewerMedia.replaceChildren();
  };

  const openViewer = (media, studentName, label) => {
    if (!dialog || !viewerTitle || !viewerMedia) return;

    clearViewerMedia();
    viewerTitle.textContent = `${studentName} · ${label}`;

    const element = document.createElement(media.type === "video" ? "video" : "img");
    element.className = "talent-viewer-media";

    if (media.type === "video") {
      element.controls = true;
      element.preload = "metadata";
      element.playsInline = true;
      element.src = media.src;
      if (media.poster) element.poster = media.poster;
      element.setAttribute("aria-label", media.alt);
    } else {
      element.src = media.src;
      element.alt = media.alt;
    }

    viewerMedia.append(element);
    dialog.showModal();
  };

  const makePreview = (media) => {
    const preview = document.createElement(media.type === "video" ? "video" : "img");
    preview.className = "talent-preview";

    if (media.type === "video") {
      preview.muted = true;
      preview.preload = "metadata";
      preview.playsInline = true;
      preview.src = media.src;
      if (media.poster) preview.poster = media.poster;
      preview.setAttribute("aria-hidden", "true");
    } else {
      preview.src = media.src;
      preview.alt = "";
      preview.loading = "lazy";
      preview.decoding = "async";
    }

    return preview;
  };

  const makeMediaButton = (media, studentName, label, className) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `talent-media-button ${className}`;
    button.setAttribute("aria-label", `${label} for ${studentName}`);
    button.append(makePreview(media));

    const action = document.createElement("span");
    action.className = "talent-media-action";
    action.textContent = label;
    button.append(action);
    button.addEventListener("click", () => openViewer(media, studentName, label));
    return button;
  };

  const makeFeature = (entry) => {
    const feature = document.createElement("article");
    feature.className = "talent-feature";

    const identity = document.createElement("header");
    identity.className = "talent-feature-identity";

    const name = document.createElement("h3");
    name.textContent = entry.studentName;

    const classLabel = document.createElement("p");
    classLabel.textContent = entry.className;
    identity.append(name, classLabel);

    const mediaLayout = document.createElement("div");
    mediaLayout.className = "talent-feature-media";

    const video = makeMediaButton(entry.video, entry.studentName, "Watch video", "talent-video");

    const photos = document.createElement("div");
    photos.className = "talent-photo-stack";
    entry.photos.forEach((photo, index) => {
      photos.append(makeMediaButton(photo, entry.studentName, `View photo ${index + 1}`, "talent-photo"));
    });

    const narrative = document.createElement("div");
    narrative.className = "talent-narrative";

    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = "About the skill";

    const detail = document.createElement("p");
    detail.className = "talent-skill-detail";
    detail.textContent = entry.skill;
    narrative.append(label, detail);

    mediaLayout.append(video, photos, narrative);
    feature.append(identity, mediaLayout);
    return feature;
  };

  if (!entries.length) {
    collection.hidden = true;
    return;
  }

  const fragment = document.createDocumentFragment();
  entries.forEach((entry) => fragment.append(makeFeature(entry)));
  collection.replaceChildren(fragment);
  emptyState.hidden = true;

  closeButton?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener("close", clearViewerMedia);
})();
