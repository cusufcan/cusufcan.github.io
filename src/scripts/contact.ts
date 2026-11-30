import { setupDotGrid } from './dot-grid';

export function setupContact(reduced: MediaQueryList, signal: AbortSignal) {
  const section = document.querySelector<HTMLElement>('.contact');
  if (section) setupDotGrid(section, reduced, signal);
  const email = document.querySelector<HTMLAnchorElement>('[data-copy-email]');
  const toast = document.querySelector<HTMLElement>('.toast');
  if (!email || !toast) return;
  let timeout = 0;

  function show(message: string) {
    if (signal.aborted) return;
    clearTimeout(timeout);
    toast!.textContent = message;
    timeout = window.setTimeout(() => { toast!.textContent = ''; }, 3200);
  }

  email.addEventListener('click', async event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const address = email.href.slice('mailto:'.length);
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      if (signal.aborted) return;
      const field = document.createElement('textarea');
      field.value = address;
      field.readOnly = true;
      field.className = 'copy-field';
      document.body.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      email.focus({ preventScroll: true });
      if (!copied) {
        const range = document.createRange();
        range.selectNodeContents(email.querySelector('span')!);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        show(email.dataset.selected!);
        return;
      }
    }
    show(email.dataset.copied!);
  }, { signal });
  signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
}
