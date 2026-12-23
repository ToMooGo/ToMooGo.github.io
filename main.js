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


  // Mockup showcase: shows 4 at a time and slides one step every few seconds
  const track = document.querySelector('[data-showcase]');
  if (track) {
    const step = () => {
      const item = track.querySelector('.showcase__item');
      return item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : 300;
    };
    const go = (dir) => {
      const max = track.scrollWidth - track.clientWidth - 2;
      if (dir > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0 });
      else if (dir < 0 && track.scrollLeft <= 2) track.scrollTo({ left: track.scrollWidth });
      else track.scrollBy({ left: dir * step() });
    };
    document.querySelector('[data-showcase-prev]')?.addEventListener('click', () => go(-1));
    document.querySelector('[data-showcase-next]')?.addEventListener('click', () => go(1));
    let paused = false, visible = false;
    const box = track.parentElement;
    ['mouseenter', 'focusin', 'touchstart'].forEach((e) => box.addEventListener(e, () => { paused = true; }, { passive: true }));
    ['mouseleave', 'focusout'].forEach((e) => box.addEventListener(e, () => { paused = false; }));
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
    if (!reduce) setInterval(() => { if (visible && !paused && !document.hidden) go(1); }, 3200);
  }


  // Message window: DM or hire request, sent through the visitor's email app
  const chat = document.getElementById('chat');
  const fab = document.querySelector('.chat-fab');
  if (chat && fab) {
    const form = chat.querySelector('[data-chat-form]');
    const hireBox = chat.querySelector('.chat__hire');
    const modes = [...chat.querySelectorAll('[data-mode]')];
    let mode = 'dm';
    const setMode = (m) => {
      mode = m;
      modes.forEach((b) => b.setAttribute('aria-selected', b.dataset.mode === m));
      hireBox.hidden = m !== 'hire';
      form.message.placeholder = m === 'hire' ? 'What would you like me to work on?' : 'Write your message…';
    };
    modes.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    const open = (m) => { setMode(m || mode); chat.hidden = false; fab.setAttribute('aria-expanded', 'true'); setTimeout(() => form.name.focus(), 50); };
    const close = () => { chat.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus(); };
    document.querySelectorAll('[data-chat-open]').forEach((b) => b.addEventListener('click', () => {
      if (b === fab && !chat.hidden) close(); else open(b.dataset.chatOpen);
    }));
    chat.querySelector('[data-chat-close]').addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !chat.hidden) close(); });
    // Show the button once the visitor is past the hero
    const showFab = () => fab.classList.toggle('is-on', window.scrollY > (hero ? hero.offsetHeight * 0.6 : 400));
    showFab(); window.addEventListener('scroll', showFab, { passive: true });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['name', 'email', 'message'].forEach((n) => {
        const f = form[n]; const bad = !f.value.trim() || (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
        f.classList.toggle('is-invalid', bad); if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) return;
      const v = (n) => form[n].value.trim();
      const subject = mode === 'hire' ? `Hiring enquiry: ${v('work')}${v('company') ? ' at ' + v('company') : ''}` : `Message from ${v('name')} via your portfolio`;
      const lines = [v('message'), '', `From: ${v('name')} <${v('email')}>`];
      if (mode === 'hire') lines.push(`Company: ${v('company') || '-'}`, `Type of work: ${v('work')}`, `Timeline: ${v('when') || '-'}`);
      window.location.href = `mailto:tom.physics.unideb@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
      const t = document.querySelector('[data-toast]');
      if (t) { t.textContent = 'Opening your email app…'; t.classList.add('is-on'); setTimeout(() => t.classList.remove('is-on'), 2500); }
    });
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
      const grid = bar.parentElement.querySelector('.figs__grid'); if (grid) grid.scrollLeft = 0;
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

  // Research card: GIF slider with a time bar
  document.querySelectorAll('[data-gslider]').forEach((el) => {
    const track = el.querySelector('.gslider__track');
    const slides = [...track.children];
    const dots = [...el.querySelectorAll('[data-gs-dot]')];
    const cap = el.querySelector('.gslider__cap');
    const bar = el.querySelector('.gslider__time span');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DUR = 3000;
    el.style.setProperty('--gs-dur', DUR + 'ms');
    let i = 0, timer = null, left = DUR, started = 0, visible = false, hover = false;
    const load = (k) => { const img = slides[k] && slides[k].querySelector('img[data-src]'); if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
    const restartBar = () => { bar.classList.remove('is-run'); void bar.offsetWidth; if (!reduce) bar.classList.add('is-run'); };
    const go = (k) => {
      i = (k + slides.length) % slides.length;
      load(i); load((i + 1) % slides.length);
      track.style.transform = `translateX(-${i * 100}%)`;
      slides.forEach((s, n) => s.toggleAttribute('aria-hidden', n !== i));
      dots.forEach((d, n) => d.toggleAttribute('aria-current', n === i));
      dots[i].setAttribute('aria-current', 'true');
      cap.textContent = slides[i].dataset.cap || '';
      left = DUR; restartBar(); schedule();
    };
    const schedule = () => { clearTimeout(timer); if (reduce || hover || !visible) return; started = Date.now(); timer = setTimeout(() => go(i + 1), left); };
    const pause = () => { if (timer) { clearTimeout(timer); timer = null; left = Math.max(300, left - (Date.now() - started)); } el.classList.add('is-paused'); };
    const resume = () => { el.classList.remove('is-paused'); schedule(); };
    el.querySelector('[data-gs-prev]').addEventListener('click', () => go(i - 1));
    el.querySelector('[data-gs-next]').addEventListener('click', () => go(i + 1));
    dots.forEach((d, n) => d.addEventListener('click', () => go(n)));
    el.addEventListener('mouseenter', () => { hover = true; pause(); });
    el.addEventListener('mouseleave', () => { hover = false; resume(); });
    el.addEventListener('focusin', () => { hover = true; pause(); });
    el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) { hover = false; resume(); } });
    let x0 = null;
    el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { load(1); resume(); } else pause(); }, { threshold: 0.3 }).observe(el);
    } else { visible = true; }
    restartBar(); if (!visible) el.classList.add('is-paused');
  });

  // Mobile menu
  (() => {
    const navEl = document.querySelector('[data-nav]');
    const btn = document.querySelector('[data-nav-toggle]');
    if (!navEl || !btn) return;
    const set = (open) => { navEl.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(!navEl.classList.contains('is-open')); });
    navEl.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('click', (e) => { if (navEl.classList.contains('is-open') && !navEl.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && navEl.classList.contains('is-open')) { set(false); btn.focus(); } });
  })();
})();
