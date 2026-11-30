import { clamp } from './motion';

export function setupProjectGallery(
  projects: HTMLElement | null,
  cards: HTMLElement[],
  reduced: MediaQueryList,
  update: () => void,
  signal: AbortSignal,
) {
  const runway = projects?.querySelector<HTMLElement>('.featured-runway');
  const viewport = runway?.querySelector<HTMLElement>('.project-window');
  if (!runway || !viewport || cards.length < 2) return;
  const region = runway;
  const desktop = matchMedia('(min-width: 1024px)');
  let distance = 0;
  let stride = 0;
  let pinTop = 0;

  function refresh(headerHeight: number) {
    const pinned = desktop.matches && !reduced.matches;
    region.toggleAttribute('data-pinned', pinned);
    if (!pinned) {
      distance = 0;
      return -1;
    }
    stride = cards[1].offsetLeft - cards[0].offsetLeft;
    distance = stride * (cards.length - 1);
    pinTop = headerHeight + 16;
    region.style.setProperty('--pin-top', `${pinTop}px`);
    region.style.setProperty('--gallery-distance', `${distance}px`);
    const moved = clamp(pinTop - region.getBoundingClientRect().top, 0, distance);
    region.style.setProperty('--gallery-x', `${-moved}px`);
    region.style.setProperty('--gallery-progress', String(distance ? moved / distance : 0));
    return stride > 0 ? Math.round(moved / stride) : -1;
  }

  function show(index: number) {
    if (!distance || index < 0) return;
    const scroll = Math.round(window.scrollY + region.getBoundingClientRect().top - pinTop + index * stride);
    if (Math.abs(window.scrollY - scroll) < 2) return;
    window.scrollTo({ top: scroll, behavior: 'instant' });
    region.style.setProperty('--gallery-x', `${-index * stride}px`);
    update();
  }

  region.addEventListener('focusin', event => {
    const card = (event.target as HTMLElement).closest('[data-card]');
    if (card) show(cards.findIndex(item => item === card));
  }, { signal });

  function showHash() {
    const index = cards.findIndex(card => `#${card.id}` === location.hash);
    if (index >= 0) show(index);
  }

  window.addEventListener('hashchange', showHash, { signal });
  desktop.addEventListener('change', update, { signal });
  return { refresh, showHash };
}
