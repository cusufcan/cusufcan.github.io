export function setupReveals(reduced: MediaQueryList, signal: AbortSignal) {
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('shown');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  for (const item of items) {
    item.classList.add('reveal-ready');
    observer.observe(item);
  }
  document.addEventListener('portfolio:finish-reveals', () => {
    observer.disconnect();
    items.forEach(item => item.classList.remove('reveal-ready'));
  }, { signal });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}
