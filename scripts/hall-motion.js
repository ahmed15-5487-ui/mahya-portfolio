(() => {
  const scenes = [...document.querySelectorAll('.scene-stack')];
  let pending = false;
  const updateScenes = () => {
    pending = false;
    scenes.forEach(stack => {
      const section = stack.closest('section');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height * .8)));
      stack.style.setProperty('--scene-opacity', String(progress));
    });
  };
  const queue = () => {
    if (!pending) { pending = true; requestAnimationFrame(updateScenes); }
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  updateScenes();
  // Load the second artwork even when the entrance has no manual controls.
  scenes.forEach(stack => {
    const image = stack.querySelector('[data-scene-src]');
    if (image) image.src = image.dataset.sceneSrc;
  });

})();
