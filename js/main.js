

document.addEventListener('DOMContentLoaded', () => {
  if (document.fonts) {
    document.fonts.ready.then(() => {
      document.body.classList.add('fonts-loaded');
    });
    setTimeout(() => {
      document.body.classList.add('fonts-loaded');
    }, 250);
  } else {
    document.body.classList.add('fonts-loaded');
  }

  const menuToggle = document.getElementById('menu-toggle');
  const menuClose = document.getElementById('menu-close');
  const menuOverlay = document.getElementById('menu-overlay');

  function openMenu() {
    if (menuOverlay) {
      menuOverlay.classList.add('active');
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
    }
  }

  function closeMenu() {
    if (menuOverlay) {
      menuOverlay.classList.remove('active');
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
    }
  }

  if (menuToggle) menuToggle.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOverlay && menuOverlay.classList.contains('active')) {
      closeMenu();
    }
  });

  function handleHashNavigation() {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        setTimeout(() => {
          const headerOffset = 70;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }, 150);
      }
    }
  }

  window.addEventListener('hashchange', handleHashNavigation);
  if (window.location.hash) {
    handleHashNavigation();
  }

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'auto';
  }

  const currentPath = (window.location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  document.querySelectorAll('#menu-overlay a, footer a').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const linkPage = (href.split('#')[0] || 'index.html').replace(/\.html$/, '') || 'index';
    if (linkPage === currentPath) {
      link.classList.add('active-page-link');
    } else {
      link.classList.remove('active-page-link');
    }
  });

  const scrollKey = 'fr-scroll:' + currentPath;
  if (!window.location.hash && !new URLSearchParams(window.location.search).has('work')) {
    try {
      const savedY = parseInt(sessionStorage.getItem(scrollKey) || '0', 10);
      if (savedY > 0) {
        setTimeout(() => window.scrollTo(0, savedY), 80);
      }
    } catch (e) {}
  }

  let scrollSaveTimer = null;
  window.addEventListener('scroll', () => {
    if (document.body.classList.contains('modal-open')) return;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(scrollKey, String(Math.round(window.scrollY)));
      } catch (e) {}
    }, 120);
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) return;
    try {
      sessionStorage.setItem(scrollKey, String(Math.round(window.scrollY)));
      sessionStorage.setItem('fr-prev-url', window.location.href);
    } catch (err) {}
  });

  const header = document.querySelector('header.fixed-nav');
  if (header && currentPath !== 'index') {
    let hasPrev = false;
    try {
      hasPrev = Boolean(sessionStorage.getItem('fr-prev-url')) || (document.referrer && new URL(document.referrer).origin === window.location.origin);
    } catch (e) {}
    if (hasPrev || window.history.length > 1) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'nav-back-btn';
      const setBackLabel = () => {
        const isFr = window.I18N && window.I18N.getLang() === 'fr';
        backBtn.textContent = isFr ? '← RETOUR' : '← BACK';
      };
      setBackLabel();
      window.addEventListener('langchange', setBackLabel);
      backBtn.addEventListener('click', () => {
        if (window.history.length > 1 && document.referrer && document.referrer.indexOf(window.location.origin) === 0) {
          window.history.back();
        } else {
          let fallback = 'index.html';
          try {
            fallback = sessionStorage.getItem('fr-prev-url') || 'index.html';
          } catch (e) {}
          window.location.href = fallback;
        }
      });
      const menuBtn = header.querySelector('#menu-toggle');
      if (menuBtn && menuBtn.parentNode) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex; align-items:center; gap:10px;';
        menuBtn.parentNode.insertBefore(wrap, menuBtn);
        wrap.appendChild(backBtn);
        wrap.appendChild(menuBtn);
      }
    }
  }

  let lightboxEl = null;
  function ensureLightbox() {
    if (lightboxEl) return lightboxEl;
    lightboxEl = document.createElement('div');
    lightboxEl.id = 'artwork-lightbox';
    lightboxEl.className = 'artwork-lightbox';
    lightboxEl.setAttribute('role', 'dialog');
    lightboxEl.setAttribute('aria-modal', 'true');
    lightboxEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:16px;">
        <span id="lb-title" class="font-mono" style="font-size:11px; letter-spacing:0.14em; color:#C9C6BE; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"></span>
        <button type="button" id="lb-close" class="font-mono" style="background:#17171A; border:1px solid #3A3A3F; color:#F3F1EC; padding:8px 14px; font-size:11px; letter-spacing:0.14em; cursor:pointer; flex:none;">CLOSE ✕</button>
      </div>
      <img id="lb-img" class="artwork-lightbox-img" src="" alt="">
      <div class="font-mono" id="lb-hint" style="text-align:center; font-size:10px; letter-spacing:0.12em; color:#8E8C86;">TAP ANYWHERE OR PRESS ESC TO CLOSE</div>
    `;
    document.body.appendChild(lightboxEl);

    const closeBtn = lightboxEl.querySelector('#lb-close');
    closeBtn.addEventListener('click', closeLightbox);
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl || e.target.id === 'lb-img') closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxEl.classList.contains('open')) {
        e.stopImmediatePropagation();
        closeLightbox();
      }
    }, true);
    return lightboxEl;
  }

  function openLightbox(src, title = '') {
    if (!src) return;
    const lb = ensureLightbox();
    const isFr = window.I18N && window.I18N.getLang() === 'fr';
    lb.querySelector('#lb-img').src = src;
    lb.querySelector('#lb-img').alt = title;
    lb.querySelector('#lb-title').textContent = title;
    lb.querySelector('#lb-close').textContent = isFr ? 'FERMER ✕' : 'CLOSE ✕';
    lb.querySelector('#lb-hint').textContent = isFr ? 'TOUCHEZ L’ÉCRAN OU ÉCHAP POUR FERMER' : 'TAP ANYWHERE OR PRESS ESC TO CLOSE';
    lb.classList.add('open');
  }

  function closeLightbox() {
    if (lightboxEl) lightboxEl.classList.remove('open');
  }

  window.Lightbox = {
    open: openLightbox,
    close: closeLightbox
  };

  document.addEventListener('click', (e) => {
    const photo = e.target.closest('.afs-photo');
    if (photo) {
      openLightbox(photo.getAttribute('src'), photo.getAttribute('alt') || '');
    }
  });
});
