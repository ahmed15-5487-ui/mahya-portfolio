(() => {
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
  const targets = document.querySelectorAll(
    ".portrait-frame, .card, .studio-main, .studio-detail, .story-art .gallery-arch"
  );

  targets.forEach((target) => {
    target.classList.add("holo-target");
    if (reduceMotion || !finePointer || target.matches(".card")) return;

    let bounds;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!bounds) return;
      const rotateY = (pointerX - 0.5) * 7;
      const rotateX = (0.5 - pointerY) * 6;
      target.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
      target.style.setProperty("--holo-x", `${(pointerX * 100).toFixed(1)}%`);
      target.style.setProperty("--holo-y", `${(pointerY * 100).toFixed(1)}%`);
      target.classList.add("holo-active");
    };

    target.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      bounds ??= target.getBoundingClientRect();
      pointerX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      pointerY = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      if (!frame) frame = window.requestAnimationFrame(update);
    }, { passive: true });

    target.addEventListener("pointerleave", () => {
      bounds = undefined;
      target.classList.remove("holo-active");
      target.style.setProperty("--tilt-x", "0deg");
      target.style.setProperty("--tilt-y", "0deg");
      target.style.setProperty("--holo-x", "50%");
      target.style.setProperty("--holo-y", "50%");
    }, { passive: true });
  });
})();
