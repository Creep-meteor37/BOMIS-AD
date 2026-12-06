(() => {
  const form = document.querySelector("[data-admissions-form]");
  if (!form) return;

  const status = form.querySelector("[data-admissions-status]");
  const submitButton = form.querySelector("[data-admissions-submit]");
  const choices = [...form.querySelectorAll('input[name="contactMethod"]')];
  const phonePanel = form.querySelector("[data-contact-panel='phone']");
  const emailPanel = form.querySelector("[data-contact-panel='email']");
  const phoneInput = form.querySelector("[name='phone']");
  const emailInput = form.querySelector("[name='email']");
  const endpoint = form.dataset.apiUrl || "http://127.0.0.1:4173/api/admissions";

  function updateContactChoice() {
    const selected = choices.find((choice) => choice.checked)?.value || "none";
    phonePanel.hidden = selected !== "phone";
    emailPanel.hidden = selected !== "email";
    phoneInput.disabled = selected !== "phone";
    emailInput.disabled = selected !== "email";
    phoneInput.required = false;
    emailInput.required = false;
    if (selected !== "phone") phoneInput.value = "";
    if (selected !== "email") emailInput.value = "";
  }

  choices.forEach((choice) => choice.addEventListener("change", updateContactChoice));
  updateContactChoice();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.removeAttribute("data-state");
    if (!form.reportValidity()) return;

    const contactMethod = choices.find((choice) => choice.checked)?.value || "none";
    const payload = {
      guardianName: form.elements.guardianName.value.trim(),
      gradeOfInterest: form.elements.gradeOfInterest.value,
      contactMethod:
        (contactMethod === "phone" && phoneInput.value.trim()) ||
        (contactMethod === "email" && emailInput.value.trim())
          ? contactMethod
          : "none",
      phone: contactMethod === "phone" ? phoneInput.value.trim() : "",
      email: contactMethod === "email" ? emailInput.value.trim() : "",
      message: form.elements.message.value.trim(),
      consent: form.elements.consent.checked,
      website: form.elements.website.value,
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    status.textContent = "Recording your enquiry.";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "The enquiry could not be saved. Please use the phone or email details on this page.");
      }
      form.reset();
      updateContactChoice();
      status.dataset.state = "success";
      status.textContent = "Thank you. Your enquiry has been recorded. For a direct response, please call or email admissions using the details on this page.";
    } catch (error) {
      status.dataset.state = "error";
      status.textContent = error.message || "We couldn't record your enquiry just now. Please call or email admissions using the details on this page.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit enquiry";
    }
  });

  const nudge = document.querySelector("[data-admissions-nudge]");
  if (!nudge) return;
  const closeButton = nudge.querySelector("[data-nudge-close]");
  const nudgeLink = nudge.querySelector("[data-nudge-link]");
  const storageKey = "bomis-admissions-nudge-dismissed";
  let dismissed = false;
  try { dismissed = window.sessionStorage.getItem(storageKey) === "yes"; } catch {}
  if (!dismissed) {
    window.setTimeout(() => {
      nudge.hidden = false;
      window.requestAnimationFrame(() => nudge.classList.add("is-visible"));
    }, 5000);
  }

  function dismissNudge() {
    nudge.classList.remove("is-visible");
    nudge.classList.add("is-leaving");
    try { window.sessionStorage.setItem(storageKey, "yes"); } catch {}
    window.setTimeout(() => {
      nudge.hidden = true;
      nudge.classList.remove("is-leaving");
    }, 280);
  }

  closeButton.addEventListener("click", dismissNudge);
  nudgeLink.addEventListener("click", (event) => {
    event.preventDefault();
    dismissNudge();
    document.querySelector("#admissions-enquiry").scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
    window.setTimeout(() => form.elements.guardianName.focus({ preventScroll: true }), 350);
  });
})();

