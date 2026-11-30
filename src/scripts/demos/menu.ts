export function setupMenu(root: HTMLElement) {
  const days = [...root.querySelectorAll<HTMLButtonElement>('[data-day]')];
  const menus = [...root.querySelectorAll<HTMLElement>('[data-menu]')];
  const title = root.querySelector('[data-menu-title]')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let animations: Animation[] = [];
  let outgoing: HTMLElement | undefined;

  function finish() {
    motion.removeEventListener('change', finish);
    animations.forEach(animation => animation.cancel());
    animations = [];
    outgoing?.remove();
    outgoing = undefined;
  }

  function select(index: number) {
    if (index === selected) return;
    finish();
    const previous = menus[selected];
    const next = menus[index];
    previous.hidden = true;
    next.hidden = false;
    days[selected].setAttribute('aria-pressed', 'false');
    days[index].setAttribute('aria-pressed', 'true');
    selected = index;
    title.textContent = days[index].dataset.day!;
    if (motion.matches) return;

    // The Compose screen cross-fades the menu, while the selected day changes immediately.
    outgoing = previous.cloneNode(true) as HTMLElement;
    outgoing.hidden = false;
    outgoing.setAttribute('aria-hidden', 'true');
    Object.assign(outgoing.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    next.after(outgoing);
    const fade = { duration: 180, easing: 'ease-in-out' };
    animations = [outgoing.animate({ opacity: [1, 0] }, fade), next.animate({ opacity: [0, 1] }, fade)];
    animations[0].onfinish = finish;
    motion.addEventListener('change', finish, { once: true });
  }

  days.forEach((day, index) => day.addEventListener('click', () => select(index)));
  root.querySelector('[data-reset]')!.addEventListener('click', () => select(0));
}
