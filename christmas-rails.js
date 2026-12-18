(() => {
  const menu = document.getElementById('menu');
  if (!menu) return;

  // A transformed ancestor (the intro animation) breaks position:fixed, so keep the rails on <body>.
  document.querySelectorAll('.christmas-rail').forEach((rail) => document.body.appendChild(rail));

  let queued = false;
  function updateBanners() {
    queued = false;
    const bounds = menu.getBoundingClientRect();
    const probe = Math.min(window.innerHeight / 2, 430);
    const visible = window.innerWidth >= 1480 && bounds.top <= probe && bounds.bottom >= probe;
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
