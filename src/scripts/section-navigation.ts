import { navigate, supportsViewTransitions } from 'astro:transitions/client';
import { clamp } from './motion';

const sections = new Set(['home', 'about', 'projects', 'contact']);

export function setupSectionNavigation(reduced: MediaQueryList, signal: AbortSignal, alignHash: boolean) {
  const home = document.body.dataset.page === 'home';
  const main = document.querySelector<HTMLElement>('main')!;
  const header = document.querySelector<HTMLElement>('.top')!;
  let movement: AbortController | undefined;

  function updateViewport() {
    document.dispatchEvent(new Event('portfolio:section-change'));
  }

  function settleEffects() {
    document.dispatchEvent(new Event('portfolio:finish-reveals'));
  }

  function focus(section: HTMLElement) {
    const heading = document.getElementById(section.getAttribute('aria-labelledby') ?? '');
    heading?.focus({ preventScroll: true });
  }

  function scrollToSection(section: HTMLElement, behavior: ScrollBehavior) {
    if (behavior === 'instant') {
      header.classList.toggle('compact', section.id !== 'home');
      document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    }
    if (section.id === 'home') window.scrollTo({ top: 0, behavior });
    else section.scrollIntoView({ block: 'start', behavior });
    focus(section);
    updateViewport();
  }

  const hash = location.hash.slice(1);
  const target = document.getElementById(hash);
  if (alignHash && target && (home && sections.has(hash) || hash === 'demo')) {
    settleEffects();
    scrollToSection(target, 'instant');
  }
  if (!home) return;

  async function go(section: HTMLElement) {
    movement?.abort();
    const controller = new AbortController();
    movement = controller;
    const { signal: moving } = controller;
    main.dataset.sectionTarget = section.id;
    updateViewport();
    const originalScroll = scrollY;
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
    const desired = section.id === 'home' ? 0 : section.getBoundingClientRect().top + originalScroll - margin;
    const limit = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const far = Math.abs(clamp(desired, 0, limit) - originalScroll) > innerHeight * 1.2;
    const animate = !reduced.matches;
    const fade = far && animate && typeof main.animate === 'function';
    let animation: Animation | undefined;

    function finish() {
      animation?.cancel();
      delete main.dataset.sectionTarget;
      delete main.dataset.sectionJump;
      updateViewport();
      if (movement === controller) movement = undefined;
    }
    moving.addEventListener('abort', finish, { once: true });

    if (far || !animate) {
      main.dataset.sectionJump = '';
      settleEffects();
    }
    if (fade) {
      animation = main.animate({ opacity: [1, 0] }, { duration: 140, fill: 'forwards', easing: 'ease-out' });
      await animation.finished.catch(() => {});
      if (moving.aborted) return;
    }

    if (location.hash !== `#${section.id}`) {
      // Astro owns the history entry. Its immediate fragment scroll and the
      // start position for a nearby smooth scroll are set before the next paint.
      if (supportsViewTransitions) void navigate(`#${section.id}`);
      else location.hash = section.id;
    }

    if (!far && animate) {
      window.scrollTo({ top: originalScroll, behavior: 'instant' });
      scrollToSection(section, 'smooth');
      await new Promise<void>(resolve => {
        const timer = window.setTimeout(done, 600);
        function done() {
          clearTimeout(timer);
          window.removeEventListener('scrollend', done);
          moving.removeEventListener('abort', done);
          resolve();
        }
        window.addEventListener('scrollend', done);
        moving.addEventListener('abort', done);
      });
    } else {
      scrollToSection(section, 'instant');
      if (fade) {
        animation?.cancel();
        animation = main.animate({ opacity: [0, 1] }, { duration: 140, easing: 'ease-out' });
        await animation.finished.catch(() => {});
      }
    }
    if (!moving.aborted) finish();
  }

  document.addEventListener('click', event => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-section], a[data-section-link]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(link.dataset.section ?? link.dataset.sectionLink ?? '');
    if (!section) return;
    event.preventDefault();
    void go(section);
  }, { signal });

  const cancel = () => movement?.abort();
  window.addEventListener('popstate', event => {
    if (event.state) cancel();
  }, { signal });
  window.addEventListener('wheel', cancel, { passive: true, signal });
  window.addEventListener('touchstart', cancel, { passive: true, signal });
  signal.addEventListener('abort', cancel, { once: true });
  reduced.addEventListener('change', () => {
    const section = document.getElementById(main.dataset.sectionTarget ?? '');
    if (reduced.matches && section) {
      cancel();
      void go(section);
    }
  }, { signal });
}
