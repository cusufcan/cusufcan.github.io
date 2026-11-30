import {
  supportsViewTransitions,
  type TransitionBeforePreparationEvent,
  type TransitionBeforeSwapEvent,
} from 'astro:transitions/client';
import { clamp } from './motion';

export function setupProjectCurtain() {
  if (!supportsViewTransitions) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const projectRoute = /^(?:\/tr)?\/projects\/([^/]+)\/?$/;
  let active: {
    element: HTMLElement;
    signal: AbortSignal;
    back: boolean;
    animation: Animation;
    timeout: number;
    swapping: boolean;
  } | undefined;

  function clear() {
    if (!active) return;
    clearTimeout(active.timeout);
    active.signal.removeEventListener('abort', clear);
    active.animation.cancel();
    active.element.removeAttribute('data-covering');
    active = undefined;
  }

  document.addEventListener('astro:before-preparation', event => {
    const preparation = event as TransitionBeforePreparationEvent;
    clear();
    if (preparation.sourceElement?.closest('a[target="_blank"]')) return;
    const from = preparation.from.pathname.match(projectRoute)?.[1];
    const to = preparation.to.pathname.match(projectRoute)?.[1];
    const back = Boolean(from && !to || preparation.direction === 'back' && (from || to));
    const link = preparation.sourceElement?.closest<HTMLElement>('[data-project-link]');
    if (reduced.matches || !(back || to && (link || from !== to))) return;

    const source = link?.closest('[data-card]') ?? link;
    const rect = source?.getBoundingClientRect();
    const loader = preparation.loader;
    preparation.loader = async () => {
      // Wait for the destination to be ready before covering the view.
      await loader();
      if (preparation.signal.aborted || preparation.defaultPrevented || reduced.matches) return;
      const element = document.querySelector<HTMLElement>('[data-project-curtain]');
      if (!element) return;
      const origin = rect && !back ? clamp(rect.top + rect.height / 2, 0, innerHeight) : innerHeight;
      const home = getComputedStyle(document.documentElement).getPropertyValue('--blue').trim() || '#244e8a';
      element.style.setProperty('--curtain-color', back ? home
        : link?.dataset.projectLink || preparation.newDocument.body.style.getPropertyValue('--primary') || home);
      element.style.transformOrigin = `50% ${origin}px`;
      element.setAttribute('data-covering', '');
      const animation = element.animate({ transform: ['scaleY(0)', 'scaleY(1)'] }, {
        duration: back ? 150 : 230, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards',
      });
      active = { element, animation, back, signal: preparation.signal, swapping: false, timeout: window.setTimeout(clear, 640) };
      preparation.signal.addEventListener('abort', clear, { once: true });
      await animation.finished.catch(() => {});
    };
  });

  document.addEventListener('astro:before-swap', event => {
    const swap = event as TransitionBeforeSwapEvent;
    if (!active || active.signal !== swap.signal) return;
    // The curtain fully covers the swap. Suppress Astro's default cross-fade for this navigation.
    active.swapping = true;
    void swap.viewTransition.ready.catch(() => {});
    swap.viewTransition.skipTransition();
  });

  document.addEventListener('astro:after-swap', () => {
    if (!active?.swapping) return;
    const { element, back, animation } = active;
    element.style.transformOrigin = 'center top';
    animation.cancel();
    active.animation = element.animate({ transform: ['scaleY(1)', 'scaleY(0)'] }, {
      duration: back ? 160 : 230, easing: 'cubic-bezier(.52, .05, .78, .6)', fill: 'forwards',
    });
    active.animation.onfinish = clear;
  });
  reduced.addEventListener('change', clear);
}
