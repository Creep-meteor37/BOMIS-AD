(() => {
  const picker = document.querySelector("#postcard-photo");
  const note = document.querySelector("#postcard-note");
  const canvas = document.querySelector("#postcard-canvas");
  const download = document.querySelector("#postcard-download");
  const status = document.querySelector("#postcard-status");

  if (!picker || !canvas || !download) return;

  const context = canvas.getContext("2d");
  const logo = new Image();
  const cssTheme = getComputedStyle(document.documentElement);
  const color = (token) => cssTheme.getPropertyValue(token).trim();
  const sansFont = color("--sans");
  const serifFont = color("--serif");
  let photo = new Image();

  logo.src = "../assets/branding/bomis-school-logo.svg";

  function drawCover(image, x, y, width, height) {
    const scale = Math.max(width / image.width, height / image.height);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    const sourceX = (image.width - sourceWidth) / 2;
    const sourceY = (image.height - sourceHeight) / 2;

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      x,
      y,
      width,
      height,
    );
  }

  function draw() {
    if (!photo.complete || !photo.naturalWidth) return;

    context.fillStyle = color("--ivory");
    context.fillRect(0, 0, 1200, 800);
    drawCover(photo, 0, 0, 1200, 510);

    context.fillStyle = color("--orange");
    context.fillRect(0, 510, 1200, 290);
    context.fillStyle = color("--paper");
    context.fillRect(58, 575, 142, 142);

    if (logo.complete && logo.naturalWidth) {
      context.drawImage(logo, 66, 583, 126, 126);
    }

    context.fillStyle = color("--black");
    context.font = `700 20px ${sansFont}`;
    context.fillText("BIRLA OPEN MINDS · SAMBALPUR", 236, 600);

    context.fillStyle = color("--black");
    context.font = `500 48px ${serifFont}`;
    context.fillText("A moment at BOMIS", 236, 666);

    context.fillStyle = color("--black");
    context.font = `22px ${sansFont}`;
    context.fillText("Canal Road, Bhalubahal, Sason, Sambalpur, Odisha", 236, 715);

    const message = note.value.trim().slice(0, 54);
    if (message) {
      context.fillStyle = color("--black");
      context.font = `20px ${sansFont}`;
      context.fillText(message, 236, 758);
    }
  }

  function loadPhoto() {
    photo = new Image();
    photo.onload = draw;
    photo.onerror = () => {
      status.textContent = "This photo could not be loaded. Choose another campus photo.";
    };
    photo.src = picker.value;
  }

  picker.addEventListener("change", loadPhoto);
  note.addEventListener("input", draw);
  logo.addEventListener("load", draw);

  download.addEventListener("click", () => {
    if (!photo.complete || !photo.naturalWidth) {
      status.textContent = "Wait for the postcard preview to load.";
      return;
    }

    window.BomisHaptics?.confirm();

    canvas.toBlob((blob) => {
      if (!blob) {
        status.textContent = "The postcard could not be downloaded in this browser.";
        return;
      }

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "bomis-campus-postcard.png";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = "Your postcard was downloaded. It stays on your device unless you choose to share it.";
    }, "image/png");
  });

  loadPhoto();
})();