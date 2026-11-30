import { clamp } from './motion';
import { setupDotGrid } from './dot-grid';

export function setupHeroPointer(hero: HTMLElement, reduced: MediaQueryList, signal: AbortSignal) {
  const figure = hero.querySelector('.hero-figure');
  const phone = figure?.querySelector<HTMLElement>('.phone');
  if (!figure || !phone) return;
  return setupDotGrid(hero, reduced, signal, pointer => {
    if (!pointer) {
      phone.style.removeProperty('--rx');
      phone.style.removeProperty('--ry');
      return;
    }
    const area = figure.getBoundingClientRect();
    const x = clamp((pointer.clientX - area.left) / area.width * 2 - 1, -1, 1);
    const y = clamp((pointer.clientY - area.top) / area.height * 2 - 1, -1, 1);
    phone.style.setProperty('--rx', `${-y * 8}deg`);
    phone.style.setProperty('--ry', `${x * 8}deg`);
  });
}
