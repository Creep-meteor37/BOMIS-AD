(() => {
  const canVibrate = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";

  function pulse(duration) {
    if (!canVibrate || document.visibilityState !== "visible") return;

    try {
      navigator.vibrate(duration);
    } catch {
      // Haptic feedback is optional. Unsupported devices continue without it.
    }
  }

  window.BomisHaptics = Object.freeze({
    tap: () => pulse(8),
    confirm: () => pulse(12),
  });
})();