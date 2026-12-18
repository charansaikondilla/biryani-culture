(() => {
  const menu = document.getElementById('menu');
  if (!menu) return;

  let queued = false;
  function updateBanners() {
    queued = false;
    const bounds = menu.getBoundingClientRect();
    const visible = window.innerWidth >= 1580 && bounds.top <= 430 && bounds.bottom >= 430;
    document.body.classList.toggle('menu-banners-visible', visible);
  }
  function scheduleUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateBanners);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  updateBanners();
})();
