import { setupDemoScroll } from './scroll';

const demos = {
  'kilo-demo': async () => (await import('./weight')).setupWeight,
  'maliyem-demo': async () => (await import('./money')).setupMoney,
  'yemekhane-demo': async () => (await import('./menu')).setupMenu,
};
const initialized = new WeakSet<HTMLElement>();

function initializeDemo() {
  const demo = document.querySelector<HTMLElement>('#demo .demo');
  if (!demo || demo.closest('[data-demo-static]') || initialized.has(demo)) return;
  const load = demos[demo.localName as keyof typeof demos];
  if (!load) return;
  initialized.add(demo);
  void load().then(setup => {
    if (!demo.isConnected) return;
    setupDemoScroll(demo);
    setup(demo);
  });
}

document.addEventListener('astro:page-load', initializeDemo);
initializeDemo();
