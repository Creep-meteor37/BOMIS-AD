(() => {
  const trigger = document.querySelector(".site-credit-trigger");
  const dialog = document.querySelector("#site-credit-dialog");
  const closeButton = dialog?.querySelector("[data-site-credit-close]");

  if (!trigger || !dialog || !closeButton) return;

  trigger.addEventListener("click", () => {
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
      trigger.setAttribute("aria-expanded", "true");
    }
  });

  const closeDialog = () => {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
  };

  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded", "false");
    trigger.focus();
  });
})();