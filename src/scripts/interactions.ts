import gsap from 'gsap';
import type Lenis from 'lenis';

export function initInteractions(lenis: Lenis | undefined, reduceMotion: boolean) {
  const header = document.querySelector<HTMLElement>('[data-header]');
  let menuOpen = false;

  /* ---------------- Smooth anchor navigation ---------------- */
  function scrollToHash(hash: string) {
    const target = hash === '#home' ? 0 : document.querySelector<HTMLElement>(hash);
    if (target === null) return;
    if (lenis) {
      lenis.scrollTo(target, {
        duration: 1.5,
        easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2),
      });
    } else {
      const behavior = reduceMotion ? 'auto' : 'smooth';
      if (target === 0) window.scrollTo({ top: 0, behavior });
      else target.scrollIntoView({ behavior, block: 'start' });
    }
    history.replaceState(null, '', hash === '#home' ? location.pathname : hash);
  }

  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href')!;
    if (hash === '#' || hash === '#main') return;

    // "Request a quote" links preselect the matching service in the form
    const service = link.dataset.service;
    if (service) presetService(service);

    e.preventDefault();
    if (menuOpen) closeMenu(false);
    scrollToHash(hash);
  });

  /* ---------------- Header: compact on scroll, hide on scroll down ---------------- */
  let lastY = window.scrollY;
  const onScroll = (y: number) => {
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 12);
    const goingDown = y > lastY + 2;
    const goingUp = y < lastY - 2;
    if (goingDown && y > 520 && !menuOpen) header.classList.add('is-hidden');
    else if (goingUp || y < 520) header.classList.remove('is-hidden');
    lastY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }: { scroll: number }) => onScroll(scroll));
  else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
  onScroll(window.scrollY);

  // Keyboard users tabbing into the hidden header should see it
  header?.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  /* ---------------- Scroll-spy for nav ---------------- */
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const sectionIds = links.map((l) => l.getAttribute('href')!.slice(1));
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  const setActive = (id: string) =>
    links.forEach((l) => l.setAttribute('aria-current', l.getAttribute('href') === `#${id}` ? 'true' : 'false'));
  setActive('home');
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && setActive(en.target.id)),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------------- Mobile menu ---------------- */
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');

  function openMenu() {
    if (!menu || menuOpen) return;
    menuOpen = true;
    menu.hidden = false;
    openBtn?.setAttribute('aria-expanded', 'true');
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    if (!reduceMotion) {
      gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' });
      gsap.fromTo(
        menu.querySelectorAll('.menu-item'),
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.3 },
      );
    }
    closeBtn?.focus();
  }

  function closeMenu(returnFocus = true) {
    if (!menu || !menuOpen) return;
    menuOpen = false;
    openBtn?.setAttribute('aria-expanded', 'false');
    lenis?.start();
    document.body.style.overflow = '';
    const done = () => {
      menu.hidden = true;
      if (returnFocus) openBtn?.focus();
    };
    if (reduceMotion) done();
    else gsap.to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.inOut', onComplete: done });
  }

  openBtn?.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', () => closeMenu());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) closeMenu();
    // Simple focus trap inside the open menu
    if (e.key === 'Tab' && menuOpen && menu) {
      const focusables = Array.from(menu.querySelectorAll<HTMLElement>('a, button'));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && closeMenu(false));

  /* ---------------- Before / after sliders ---------------- */
  document.querySelectorAll<HTMLElement>('[data-ba]').forEach((el) => {
    const input = el.querySelector<HTMLInputElement>('[data-ba-range]');
    if (!input) return;
    const update = () => {
      el.dataset.touched = '1';
      el.style.setProperty('--pos', `${input.value}%`);
    };
    input.addEventListener('input', update);
    // Let touch users drag horizontally without the page scrolling
    input.style.touchAction = 'pan-y';
    // Clicking anywhere jumps the handle there (native range does this too,
    // but pointer events give smoother dragging on touch devices)
    let dragging = false;
    const setFromPointer = (clientX: number) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
      input.value = String(p);
      update();
    };
    input.addEventListener('pointerdown', (e) => {
      dragging = true;
      input.setPointerCapture(e.pointerId);
      setFromPointer(e.clientX);
    });
    input.addEventListener('pointermove', (e) => dragging && setFromPointer(e.clientX));
    const stop = () => (dragging = false);
    input.addEventListener('pointerup', stop);
    input.addEventListener('pointercancel', stop);
  });

  /* ---------------- Reviews carousel ---------------- */
  const wrap = document.querySelector<HTMLElement>('[data-reviews]');
  if (wrap) {
    const slides = Array.from(wrap.querySelectorAll<HTMLElement>('[data-review]'));
    const indexEl = document.querySelector('[data-review-index]');
    const progress = document.querySelector<HTMLElement>('[data-review-progress]');
    const DURATION = 7;
    let current = 0;
    let timer: gsap.core.Tween | undefined;

    const fitHeight = () => {
      const h = Math.max(...slides.map((s) => s.scrollHeight));
      wrap.style.minHeight = `${h}px`;
    };
    fitHeight();
    window.addEventListener('resize', fitHeight);
    document.fonts?.ready.then(fitHeight);

    const show = (next: number, dir = 1) => {
      if (next === current) return;
      const from = slides[current];
      const to = slides[next];
      from.setAttribute('aria-hidden', 'true');
      to.removeAttribute('aria-hidden');
      to.classList.remove('invisible', 'opacity-0');
      if (reduceMotion) {
        from.classList.add('invisible', 'opacity-0');
      } else {
        gsap.to(from, {
          overwrite: true,
          opacity: 0,
          x: -30 * dir,
          duration: 0.5,
          ease: 'power2.in',
          onComplete: () => {
            from.classList.add('invisible');
          },
        });
        gsap.fromTo(to, { opacity: 0, x: 40 * dir }, { opacity: 1, x: 0, duration: 0.9, ease: 'expo.out', delay: 0.35, overwrite: true });
      }
      current = next;
      if (indexEl) indexEl.textContent = String(current + 1).padStart(2, '0');
      restart();
    };

    const restart = () => {
      timer?.kill();
      if (reduceMotion || !progress) return;
      timer = gsap.fromTo(
        progress,
        { width: '0%' },
        { width: '100%', duration: DURATION, ease: 'none', onComplete: () => show((current + 1) % slides.length, 1) },
      );
    };

    document.querySelector('[data-review-next]')?.addEventListener('click', () => show((current + 1) % slides.length, 1));
    document
      .querySelector('[data-review-prev]')
      ?.addEventListener('click', () => show((current - 1 + slides.length) % slides.length, -1));

    // Pause while the reader is hovering or focused on the reviews
    const area = wrap.parentElement!;
    area.addEventListener('mouseenter', () => timer?.pause());
    area.addEventListener('mouseleave', () => timer?.resume());
    area.addEventListener('focusin', () => timer?.pause());
    area.addEventListener('focusout', () => timer?.resume());

    // Only run the autoplay while the section is on screen
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        if (!timer) restart();
        else timer.resume();
      } else timer?.pause();
    }).observe(wrap);
  }

  /* ---------------- Opening hours: highlight today (Sydney time) ---------------- */
  const table = document.querySelector<HTMLTableElement>('[data-hours]');
  if (table) {
    const hours: { open: string | null; close: string | null }[] = JSON.parse(table.dataset.hours!);
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    const dayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const now = `${get('hour')}:${get('minute')}`;
    table
      .querySelectorAll<HTMLElement>('tr[data-days]')
      .forEach((tr) => tr.dataset.days!.split(',').map(Number).includes(dayIdx) && tr.classList.add('is-today'));
    const today = hours[dayIdx];
    const badge = document.querySelector<HTMLElement>('[data-open-badge]');
    if (badge && today) {
      const open = !!today.open && now >= today.open && now < today.close!;
      badge.textContent = open ? 'Open now' : 'Closed now';
      badge.classList.remove('hidden');
      badge.classList.add(...(open ? ['bg-leaf-600/25', 'text-leaf-300'] : ['bg-white/10', 'text-white/60']));
    }
  }

  /* ---------------- Contact form ---------------- */
  initContactForm(reduceMotion);
}

function presetService(service: string) {
  const select = document.querySelector<HTMLSelectElement>('[data-service-select]');
  if (!select) return;
  select.value = service;
  select.dispatchEvent(new Event('change'));
}

function initContactForm(reduceMotion: boolean) {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;

  const to = form.dataset.email!;
  const panel = form.querySelector<HTMLElement>('[data-send-panel]')!;
  const gmail = panel.querySelector<HTMLAnchorElement>('[data-send-gmail]')!;
  const outlook = panel.querySelector<HTMLAnchorElement>('[data-send-outlook]')!;
  const mailtoAgain = panel.querySelector<HTMLAnchorElement>('[data-send-mailto]')!;
  const copyBtn = panel.querySelector<HTMLButtonElement>('[data-send-copy]')!;

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const rules: Record<string, (v: string) => string> = {
    name: (v) => (v.trim().length < 2 ? 'Please enter your name.' : ''),
    email: (v) => (!emailRe.test(v.trim()) ? 'Please enter a valid email address so we can reply.' : ''),
    message: (v) => (v.trim().length < 10 ? 'Please tell us a little about the job (at least 10 characters).' : ''),
  };

  function validateField(name: string): boolean {
    const field = form!.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
    const errEl = form!.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
    if (!field || !rules[name]) return true;
    const msg = rules[name](field.value);
    field.closest('.field')?.classList.toggle('has-error', !!msg);
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (errEl) {
      errEl.textContent = msg;
      errEl.id = `${field.id}-error`;
      if (msg) field.setAttribute('aria-describedby', errEl.id);
      else field.removeAttribute('aria-describedby');
    }
    return !msg;
  }

  Object.keys(rules).forEach((name) => {
    const field = form.elements.namedItem(name) as HTMLInputElement | null;
    field?.addEventListener('blur', () => field.value && validateField(name));
    field?.addEventListener('input', () => field.closest('.field')?.classList.contains('has-error') && validateField(name));
  });

  /** Builds the subject and body of the enquiry email from the form */
  function compose() {
    const v = (n: string) => ((form!.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
    const name = v('name');
    const service = v('service');
    const subject = `Free quote request${service ? ` – ${service}` : ''} – ${name}`;
    const body = [
      'Hi Complete Tree Works,',
      '',
      v('message'),
      '',
      '— My details —',
      `Name: ${name}`,
      `Email: ${v('email')}`,
      `Suburb: ${v('suburb') || 'Not provided'}`,
      `Service: ${service || 'Not specified'}`,
      '',
      '(Sent from the Complete Tree Works website)',
    ].join('\n');
    return { subject, body };
  }

  // encodeURIComponent keeps line breaks (%0A) and special characters intact
  const enc = encodeURIComponent;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const valid = Object.keys(rules).map(validateField).every(Boolean);
    if (!valid) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    const { subject, body } = compose();
    const mailto = `mailto:${to}?subject=${enc(subject)}&body=${enc(body)}`;
    gmail.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${enc(subject)}&body=${enc(body)}`;
    outlook.href = `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(to)}&subject=${enc(subject)}&body=${enc(body)}`;
    mailtoAgain.href = mailto;
    copyBtn.dataset.text = `To: ${to}\nSubject: ${subject}\n\n${body}`;

    // Hand the message to the visitor's default email app
    window.location.href = mailto;

    panel.hidden = false;
    if (!reduceMotion) gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' });
  });

  copyBtn.addEventListener('click', async () => {
    const text = copyBtn.dataset.text ?? '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: fall back to a temporary textarea
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copyBtn.textContent = 'Copied — paste into a new email';
    setTimeout(() => (copyBtn.textContent = 'Copy message'), 3000);
  });
}
