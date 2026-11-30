import { clamp, frameQueue } from './motion';

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function setupSectionEffects(reduced: MediaQueryList, signal: AbortSignal) {
  const parallax = [...document.querySelectorAll<HTMLElement>('.hero-figure .phone')];
  const update = frameQueue(() => {
    for (const element of parallax) {
      if (reduced.matches) {
        element.style.removeProperty('--parallax');
        continue;
      }
      // Measure the parent so the element's own translation cannot feed back into this calculation.
      const { top, height } = element.parentElement!.getBoundingClientRect();
      const shift = (innerHeight / 2 - top - height / 2) * .052;
      element.style.setProperty('--parallax', `${clamp(shift, -30, 30)}px`);
    }
  }, signal);
  window.addEventListener('scroll', update, { passive: true, signal });
  window.addEventListener('resize', update, { passive: true, signal });
  reduced.addEventListener('change', update, { signal });
  update();

  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const stopEffects = new AbortController();
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target instanceof HTMLHeadingElement) scramble(target, reduced, stopEffects.signal);
      else target.classList.add('mask-shown');
    }
  }, { threshold: .12 });
  const visuals = document.querySelectorAll('[data-image-mask]');
  visuals.forEach(element => {
    element.classList.add('mask-ready');
    observer.observe(element);
  });
  document.querySelectorAll('h2').forEach(element => observer.observe(element));
  function finish() {
    observer.disconnect();
    visuals.forEach(element => element.classList.remove('mask-ready'));
    stopEffects.abort();
  }
  document.addEventListener('portfolio:finish-reveals', finish, { signal, once: true });
  signal.addEventListener('abort', finish, { once: true });
}

function scramble(heading: HTMLHeadingElement, reduced: MediaQueryList, signal: AbortSignal) {
  const text = heading.getAttribute('aria-label') ?? heading.textContent?.trim();
  if (!text || reduced.matches || signal.aborted) return;
  heading.setAttribute('aria-label', text);
  const copy = document.createElement('span');
  copy.className = 'scrambled-text';
  copy.setAttribute('aria-hidden', 'true');
  const letters = [...text];
  const visibleTitle = heading.querySelector('.accent-layer.current') ?? heading.querySelector('.heading-base') ?? heading;
  copy.style.color = getComputedStyle(visibleTitle).color;
  heading.append(copy);
  heading.classList.add('scrambling');

  let start: number | undefined;
  let previous = -80;
  let frame = 0;
  function finish() {
    cancelAnimationFrame(frame);
    heading.classList.remove('scrambling');
    copy.remove();
    reduced.removeEventListener('change', finish);
    signal.removeEventListener('abort', finish);
  }
  function tick(now: number) {
    start ??= now;
    const elapsed = now - start;
    if (elapsed >= 480) {
      finish();
      return;
    }
    if (elapsed - previous >= 45) {
      previous = elapsed;
      const revealed = Math.floor(elapsed / 480 * letters.length);
      copy.textContent = letters.map((letter, index) => index < revealed || !/\p{L}/u.test(letter)
        ? letter : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
    }
    frame = requestAnimationFrame(tick);
  }
  copy.textContent = text;
  reduced.addEventListener('change', finish);
  signal.addEventListener('abort', finish, { once: true });
  frame = requestAnimationFrame(tick);
}
