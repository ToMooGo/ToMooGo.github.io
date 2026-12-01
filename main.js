(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  // Nav hairline once the page scrolls
  const nav = document.querySelector('[data-nav]');
  const hero = document.querySelector('.hero');
  const bg = document.querySelector('.bgphoto');
  let ticking = false;
  let lastP = '';
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = hero ? hero.offsetHeight : window.innerHeight;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      const pv = p.toFixed(3);
      if (!reduce && pv !== lastP) {
        lastP = pv;
        if (bg) bg.style.setProperty('--p', pv);
        if (hero) hero.style.setProperty('--p', pv);
      }
      nav.classList.toggle('is-scrolled', window.scrollY > h - 80);
      nav.classList.toggle('is-floating', window.scrollY > 8);
      ticking = false;
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Count-up for headline numbers
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduce) { el.textContent = target.toFixed(decimals); return; }
    const dur = 1100;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Reveal on scroll, staggered within siblings
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach((el) => el.classList.add('is-in'));
    document.querySelectorAll('[data-count]').forEach(countUp);
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
        el.style.setProperty('--delay', `${Math.min(siblings.indexOf(el), 3) * 40}ms`);
        el.classList.add('is-in');
        el.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });
    items.forEach((el) => io.observe(el));
  }

  // Accessible tabs for the dashboard preview
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  }


  // Donate currency tabs (LAK / USD QR)
  const cur = document.querySelector('.donate__cur');
  if (cur) {
    const ts = [...cur.querySelectorAll('[role="tab"]')];
    ts.forEach((t) => t.addEventListener('click', () => {
      ts.forEach((u) => {
        const on = u === t;
        u.setAttribute('aria-selected', on); u.tabIndex = on ? 0 : -1;
        document.getElementById(u.getAttribute('aria-controls')).hidden = !on;
      });
    }));
  }

  // Highlight current section in nav
  const links = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === `#${e.target.id}`));
        links.forEach((a) => a.hasAttribute('aria-current') && a.setAttribute('aria-current', 'true'));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => so.observe(s));
  }

  // Experience photos: show a picture once the file exists in assets/experience/
  document.querySelectorAll('[data-photo]').forEach((fig) => {
    const img = new Image();
    img.decoding = 'async';
    img.alt = fig.dataset.alt || '';
    img.onload = () => { fig.replaceChildren(img); fig.classList.add('has-img'); };
    img.src = fig.dataset.photo;
  });

  // Figure lightbox
  const lb = document.querySelector('[data-lightbox]');
  if (lb && typeof lb.showModal === 'function') {
    const lbImg = lb.querySelector('img');
    document.querySelectorAll('[data-full]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lbImg.src = btn.dataset.full;
        lbImg.alt = btn.querySelector('img').alt;
        lb.showModal();
      });
    });
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lightbox__close')) lb.close(); });
  }

  // Project figure filters
  document.querySelectorAll('.filters').forEach((bar) => {
    const list = bar.parentElement.querySelectorAll('[data-cat]');
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      bar.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b === btn));
      const f = btn.dataset.filter;
      list.forEach((li) => { li.hidden = f !== 'all' && li.dataset.cat !== f; if (!li.hidden) li.classList.add('is-in'); });
    });
  });

  // Copy email
  const toast = document.querySelector('[data-toast]');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        showToast('Email copied');
      } catch {
        showToast(btn.dataset.copy);
      }
    });
  });
})();
