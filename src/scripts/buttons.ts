import { frameQueue, clamp } from './motion';

export function setupButtons(reduced: MediaQueryList, signal: AbortSignal) {
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  for (const button of document.querySelectorAll<HTMLElement>('.button.primary')) {
    let pointer: PointerEvent | undefined;
    const move = frameQueue(() => {
      if (!pointer || reduced.matches || !finePointer.matches) {
        button.style.removeProperty('--mx');
        button.style.removeProperty('--my');
        return;
      }
      const { left, top, width, height } = button.getBoundingClientRect();
      button.style.setProperty('--mx', `${clamp((pointer.clientX - left - width / 2) * .19, -8, 8)}px`);
      button.style.setProperty('--my', `${clamp((pointer.clientY - top - height / 2) * .18, -4, 4)}px`);
    }, signal);
    const reset = () => {
      pointer = undefined;
      move();
    };
    button.addEventListener('pointermove', event => {
      if (reduced.matches || !finePointer.matches) return;
      pointer = event;
      move();
    }, { passive: true, signal });
    button.addEventListener('pointerleave', reset, { signal });
    reduced.addEventListener('change', reset, { signal });
    finePointer.addEventListener('change', reset, { signal });
  }

  for (const card of document.querySelectorAll<HTMLElement>('[data-card]')) {
    let pointer: PointerEvent | undefined;
    const tilt = frameQueue(() => {
      if (!pointer || reduced.matches || !finePointer.matches) {
        card.style.removeProperty('--tilt-x');
        card.style.removeProperty('--tilt-y');
        return;
      }
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = clamp((pointer.clientX - left) / width * 2 - 1, -1, 1);
      const y = clamp((pointer.clientY - top) / height * 2 - 1, -1, 1);
      card.style.setProperty('--tilt-x', `${-y * 3}deg`);
      card.style.setProperty('--tilt-y', `${x * 3}deg`);
    }, signal);
    function reset() {
      pointer = undefined;
      tilt();
    }
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || reduced.matches) return;
      pointer = event;
      tilt();
    }, { passive: true, signal });
    card.addEventListener('pointerleave', reset, { signal });
    reduced.addEventListener('change', reset, { signal });
    finePointer.addEventListener('change', reset, { signal });
  }

  document.addEventListener('pointerdown', event => {
    const button = (event.target as Element | null)?.closest('.button, .socials a');
    if (!button || event.button !== 0 || reduced.matches) return;
    const { left, top, width, height } = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = `${event.clientX - left}px`;
    ripple.style.top = `${event.clientY - top}px`;
    ripple.style.setProperty('--size', `${2 * Math.hypot(width, height)}px`);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    ripple.addEventListener('animationcancel', () => ripple.remove(), { once: true });
    button.append(ripple);
  }, { passive: true, signal });
}
