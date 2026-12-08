import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initInteractions } from './interactions';

declare global {
  interface Window {
    __motionReady?: boolean;
    __lenis?: Lenis;
  }
}

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EXPO = 'expo.out';

/* ------------------------------------------------------------------ */
/* Smooth scrolling (Lenis) driven by GSAP's ticker                    */
/* ------------------------------------------------------------------ */
let lenis: Lenis | undefined;
if (!reduceMotion) {
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

initInteractions(lenis, reduceMotion);

/* ------------------------------------------------------------------ */
/* Animations                                                          */
/* ------------------------------------------------------------------ */
if (reduceMotion) {
  // Content is visible by default under reduced motion (CSS only hides it
  // for `no-preference`), so there is nothing to undo.
  window.__motionReady = true;
} else {
  initMotion();
  window.__motionReady = true;
  root.classList.add('motion-ready');
}

function words(el: Element) {
  return el.querySelectorAll<HTMLElement>('.word-inner');
}

function initMotion() {
  /* ---------- Page load: hero entrance ---------- */
  const heroImg = document.querySelector<HTMLElement>('[data-hero-media] img');
  const heroTitle = document.querySelector('[data-split="load"]');
  const heroFades = gsap.utils.toArray<HTMLElement>('[data-hero-fade]');

  const intro = gsap.timeline({ defaults: { ease: EXPO } });
  if (heroImg) {
    intro.fromTo(heroImg, { scale: 1.28, opacity: 0 }, { scale: 1.06, opacity: 1, duration: 2.4 }, 0);
  }
  if (heroTitle) {
    intro.fromTo(words(heroTitle), { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.4, stagger: 0.09 }, 0.35);
  }
  intro.to(heroFades, { opacity: 1, y: 0, duration: 1.3, stagger: 0.1 }, 0.6);

  /* ---------- Hero parallax while scrolling away ---------- */
  const hero = document.querySelector('#home');
  if (hero && heroImg) {
    gsap.to(heroImg, {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to(hero.querySelector('.container-x'), {
      y: -90,
      opacity: 0.15,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }

  /* ---------- Generic reveals ---------- */
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: EXPO, stagger: 0.1, overwrite: true }),
  });

  /* ---------- Headings rise in word by word ---------- */
  gsap.utils.toArray<HTMLElement>('[data-split="scroll"]').forEach((el) => {
    gsap.fromTo(
      words(el),
      { yPercent: 105, y: 0 },
      {
        yPercent: 0,
        duration: 1.2,
        ease: EXPO,
        stagger: 0.07,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      },
    );
  });

  /* ---------- Image curtain reveals ---------- */
  gsap.utils.toArray<HTMLElement>('[data-reveal-img]').forEach((el) => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    tl.fromTo(
      el,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' },
    );
    if (img && !img.hasAttribute('data-parallax-img')) {
      tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: EXPO }, 0.1);
    }
  });

  /* ---------- Gentle image parallax ---------- */
  gsap.utils.toArray<HTMLElement>('[data-parallax-img]').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -7, scale: 1.16 },
      {
        yPercent: 7,
        scale: 1.16,
        ease: 'none',
        scrollTrigger: { trigger: img.closest('section') ?? img, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  /* ---------- About: green block slides into place ---------- */
  const block = document.querySelector('[data-about-block]');
  if (block) {
    gsap.fromTo(
      block,
      { xPercent: 12, yPercent: 14, opacity: 0 },
      {
        xPercent: 0,
        yPercent: 0,
        opacity: 1,
        duration: 1.6,
        ease: EXPO,
        scrollTrigger: { trigger: block, start: 'top 85%', once: true },
      },
    );
  }

  /* ---------- Commitment band: offset plate settles behind the card ---------- */
  const plate = document.querySelector('[data-promise-plate]');
  if (plate) {
    gsap.fromTo(
      plate,
      { x: -28, y: -28 },
      {
        x: 0,
        y: 0,
        duration: 1.6,
        ease: EXPO,
        scrollTrigger: { trigger: plate, start: 'top 82%', once: true },
      },
    );
  }

  /* ---------- Counters ---------- */
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const state = { v: 0 };
    el.textContent = '0';
    gsap.to(state, {
      v: target,
      duration: 2,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = String(Math.round(state.v))),
    });
  });

  /* ---------- Marquee reacts to scroll speed and direction ---------- */
  const track = document.querySelector<HTMLElement>('[data-marquee-track]');
  if (track) {
    const loop = gsap.to(track, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
    let dir = 1;
    ScrollTrigger.create({
      trigger: '[data-marquee]',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        dir = self.direction;
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
        gsap.to(loop, { timeScale: dir * boost, duration: 0.25, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, ease: 'power2.out' });
      },
    });
  }

  /* ---------- Before/after: a small hint sweep on first view ---------- */
  gsap.utils.toArray<HTMLElement>('[data-ba]').forEach((el) => {
    const input = el.querySelector<HTMLInputElement>('[data-ba-range]');
    const state = { p: 50 };
    gsap
      .timeline({
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
        delay: 0.4,
        onUpdate: () => {
          if (el.dataset.touched) return;
          el.style.setProperty('--pos', `${state.p}%`);
          if (input) input.value = String(state.p);
        },
      })
      .to(state, { p: 28, duration: 0.9, ease: 'power3.inOut' })
      .to(state, { p: 70, duration: 1.1, ease: 'power3.inOut' })
      .to(state, { p: 50, duration: 0.9, ease: 'power3.inOut' });
  });

  // Images and fonts change layout; keep trigger positions accurate.
  window.addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
