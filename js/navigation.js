(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");
  const closeButton = primaryNav?.querySelector("[data-menu-close]");
  const mobileMenu = window.matchMedia("(max-width: 980px)");

  if (menuButton && primaryNav && closeButton) {
    const setMenuOpen = (isOpen, returnFocus = false) => {
      menuButton.setAttribute("aria-expanded", String(isOpen));
      primaryNav.classList.toggle("is-open", isOpen);
      document.body.classList.toggle("menu-open", isOpen);
      if (isOpen) closeButton.focus();
      else if (returnFocus) menuButton.focus();
    };

    menuButton.addEventListener("click", () => {
      if (!mobileMenu.matches) return;
      setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });

    closeButton.addEventListener("click", () => setMenuOpen(false, true));

    primaryNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (menuButton.getAttribute("aria-expanded") !== "true") return;
      if (!primaryNav.contains(event.target) && !menuButton.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (menuButton.getAttribute("aria-expanded") !== "true") return;

      if (event.key === "Escape") {
        setMenuOpen(false, true);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(primaryNav.querySelectorAll("button:not([disabled]), a[href]"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    mobileMenu.addEventListener("change", (event) => {
      if (!event.matches) setMenuOpen(false);
    });
  }

  const syncCurrentPage = () => {
    const currentPage = window.location.hash === "#reviews"
      ? "reviews"
      : document.body.dataset.page;

    document.querySelectorAll("[data-nav][aria-current='page']").forEach((link) => {
      link.removeAttribute("aria-current");
    });

    const currentLink = document.querySelector("[data-nav=\"" + currentPage + "\"]");
    if (currentLink) currentLink.setAttribute("aria-current", "page");
  };

  syncCurrentPage();
  window.addEventListener("hashchange", syncCurrentPage);
})();
