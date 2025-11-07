$(document).ready(function () {

    window.addEventListener('scroll', () => {
        if (window.scrollX !== 0) {
          window.scrollTo(0, window.scrollY);
        }
      });
     

  $(function() {
  let scrollTarget = 0;
  let currentScroll = 0;
  const ease = 0.08;

  // --- Helpers ---
  function maxScroll() { return $(document).height() - window.innerHeight; }
  function clamp() {
    const mx = maxScroll();
    if (scrollTarget < 0) scrollTarget = 0;
    else if (scrollTarget > mx) scrollTarget = mx;
  }

  // --- WHEEL (desktop) ---
  window.addEventListener('wheel', (e) => {
    e.preventDefault();                 // empêcher le scroll natif
    scrollTarget += e.deltaY;
    clamp();
  }, { passive: false });

  // --- KEYBOARD (desktop) ---
  window.addEventListener('keydown', (e) => {
    const step = 60;
    const page = Math.max(200, window.innerHeight * 0.9);
    switch (e.key) {
      case 'ArrowDown': scrollTarget += step; break;
      case 'ArrowUp':   scrollTarget -= step; break;
      case 'PageDown':
      case ' ':         scrollTarget += page; break;
      case 'PageUp':    scrollTarget -= page; break;
      case 'Home':      scrollTarget  = 0; break;
      case 'End':       scrollTarget  = maxScroll(); break;
      default: return;
    }
    e.preventDefault();
    clamp();
  });

  // --- POINTER (mobile tactile / stylet, moderne) ---
  let pointerActive = false;
  let startY = 0;

  // Important pour que preventDefault fonctionne sur mobile
  document.body.style.touchAction = 'none';

  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      pointerActive = true;
      startY = e.clientY;
    }
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (!pointerActive) return;
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      e.preventDefault();
      const deltaY = startY - e.clientY;
      scrollTarget += deltaY;
      clamp();
      startY = e.clientY;
    }
  }, { passive: false });

  window.addEventListener('pointerup',   () => { pointerActive = false; }, { passive: true });
  window.addEventListener('pointercancel', () => { pointerActive = false; }, { passive: true });

  // --- Fallback touch* (anciens iOS/Android sans PointerEvent) ---
  if (!('onpointerdown' in window)) {
    let touchY = 0;
    window.addEventListener('touchstart', (e) => {
      touchY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const currentY = e.touches[0].clientY;
      const deltaY = touchY - currentY;
      scrollTarget += deltaY;
      clamp();
      touchY = currentY;
    }, { passive: false });
  }

  // --- Boutons haut/bas (utiliser ta cta / bouton haut existants) ---
  $('#scroll-top').on('click', () => { scrollTarget = 0; });
  $('.cta-button1').on('click', () => { scrollTarget = maxScroll(); });
  $('.pf').on('click', () => { scrollTarget = maxScroll(); });

  // --- RAF loop + effets (brightness/scale) ---
  function tick() {
    currentScroll += (scrollTarget - currentScroll) * ease;

    const ratioBase = Math.max(1, window.innerHeight); // évite division par 0 sur mobile
    const ratio = Math.min(currentScroll / ratioBase, 1);

    const brightness = Math.max(1 - 1.3 * ratio, 0);
    const scale = 1 - 0.1 * ratio;

    $('.accueil-page').css({
      filter: `brightness(${brightness})`,
      transform: `scale(${scale})`
    });

    window.scrollTo(0, currentScroll);
    requestAnimationFrame(tick);
  }
  tick();

  // Recalcule les bornes quand la fenêtre change (mobile paysage/portrait)
  window.addEventListener('resize', () => { clamp(); }, { passive: true });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => { clamp(); }, 200);
  }, { passive: true });
  if (window.location.hash === "#bottom") {
    scrollTarget = $(document).height() - $(window).height();

    // Retirer le hash de l’URL
    history.replaceState(null, null, window.location.pathname);
  }
});


  });
  
