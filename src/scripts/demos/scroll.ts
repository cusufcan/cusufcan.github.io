export function setupDemoScroll(scroller: HTMLElement) {
  function update() {
    const remaining = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
    scroller.toggleAttribute('data-scroll-more', remaining > 1);
  }

  const resize = new ResizeObserver(update);
  resize.observe(scroller);
  for (const child of scroller.children) resize.observe(child);
  scroller.addEventListener('scroll', update, { passive: true });
  document.addEventListener('astro:before-swap', () => resize.disconnect(), { once: true });
  update();
}

export function scrollDemo(scroller: HTMLElement, top: number) {
  scroller.scrollTo({
    top,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
