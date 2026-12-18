(() => {
  const menu = document.getElementById('menu');
  if (!menu) return;

  // A transformed ancestor (the intro animation) breaks position:fixed, so keep the rails on <body>.
  const rails = [...document.querySelectorAll('.christmas-rail')];
  rails.forEach((rail) => document.body.appendChild(rail));
  const [left, right] = rails;

  const MIN_W = 168, MAX_W = 216, GAP = 20, EDGE = 16;
  let queued = false;

  function updateBanners() {
    queued = false;
    const grid = menu.querySelector('.order-grid') || menu;
    const g = grid.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    // Width available between the screen edge and the menu cards, on each side.
    const room = Math.min(g.left, vw - g.right) - GAP - EDGE;
    const width = Math.min(MAX_W, Math.floor(room));
    const b = menu.getBoundingClientRect();
    const probe = Math.min(window.innerHeight / 2, 430);
    const inMenu = b.top <= probe && b.bottom >= probe;
    const visible = inMenu && width >= MIN_W && window.innerHeight >= 620;
    if (visible) {
      rails.forEach((r) => r.style.setProperty('--rail-w', width + 'px'));
      left.style.setProperty('--rail-x', Math.round(g.left - GAP - width) + 'px');
      right.style.setProperty('--rail-x', Math.round(g.right + GAP) + 'px');
    }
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
