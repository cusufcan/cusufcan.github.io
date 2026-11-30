import { setupHeroPointer } from './hero-pointer';

export function setupHero(reduced: MediaQueryList, signal: AbortSignal) {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;
  const screens = [...hero.querySelectorAll('[data-preview-slide]')];
  const choices = [...hero.querySelectorAll<HTMLButtonElement>('[data-slide]')];
  const toggle = hero.querySelector<HTMLButtonElement>('.motion-toggle');
  const icon = toggle?.querySelector('use');
  const words = [...hero.querySelectorAll('.word-window > span')];
  const pointer = setupHeroPointer(hero, reduced, signal);
  let currentSlide = 0;
  let currentWord = 0;
  let paused = false;
  let visible = true;
  let slideTimer = 0;
  let wordTimer = 0;
  let finishWord: (() => void) | undefined;

  function selectSlide(index: number) {
    currentSlide = index;
    screens.forEach((screen, position) => screen.classList.toggle('current', index === position));
    choices.forEach((choice, position) => choice.setAttribute('aria-pressed', String(index === position)));
  }

  function rotateWord() {
    finishWord?.();
    const outgoing = words[currentWord];
    currentWord = (currentWord + 1) % words.length;
    const incoming = words[currentWord];
    incoming.classList.add('word-current');
    const exit = outgoing.animate(
      [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }],
      { duration: 290, easing: 'ease-in', fill: 'forwards' },
    );
    const enter = incoming.animate(
      [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
      { duration: 350, easing: 'ease-out' },
    );
    finishWord = () => {
      exit.cancel();
      enter.cancel();
      outgoing.classList.remove('word-current');
      finishWord = undefined;
    };
    enter.onfinish = finishWord;
  }

  function sync() {
    clearInterval(slideTimer);
    clearInterval(wordTimer);
    if (signal.aborted || paused || reduced.matches || !visible || document.hidden) {
      finishWord?.();
      return;
    }
    if (screens.length > 1) slideTimer = window.setInterval(() => selectSlide((currentSlide + 1) % screens.length), 4500);
    if (words.length > 1 && 'animate' in Element.prototype) wordTimer = window.setInterval(rotateWord, 2450);
  }

  choices.forEach((choice, index) => choice.addEventListener('click', () => {
    selectSlide(index);
    sync();
  }, { signal }));
  toggle?.addEventListener('click', () => {
    paused = !paused;
    document.body.toggleAttribute('data-paused', paused);
    const label = hero.dataset[paused ? 'resume' : 'pause']!;
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    icon?.setAttribute('href', paused ? '#play' : '#pause');
    pointer?.reset();
    sync();
  }, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  reduced.addEventListener('change', sync, { signal });
  signal.addEventListener('abort', sync, { once: true });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: .2 });
    observer.observe(hero);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  sync();
}
