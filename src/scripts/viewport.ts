import { frameQueue, clamp } from './motion';
import { setupProjectGallery } from './project-gallery';

export function setupViewport(reduced: MediaQueryList, signal: AbortSignal) {
  const header = document.querySelector<HTMLElement>('.top')!;
  const bar = header.querySelector<HTMLElement>('.top-bar')!;
  const nav = header.querySelector<HTMLElement>('.nav')!;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[data-section]')];
  const home = document.body.dataset.page === 'home';
  const projectPage = document.body.dataset.page === 'project';
  const projects = document.querySelector<HTMLElement>('#projects');
  const cards = [...document.querySelectorAll<HTMLElement>('.project-grid [data-card]')];
  const slides = [...document.querySelectorAll<HTMLElement>('[data-sticky-slide]')];
  const stickyDemo = projects?.querySelector<HTMLAnchorElement>('[data-sticky-demo]');
  const stickyDemoName = stickyDemo?.querySelector('[data-sticky-demo-name]');
  const accents = document.querySelectorAll<HTMLElement>('[data-accent-for]');
  const timeline = document.querySelector<HTMLElement>('.timeline');
  const timelineLast = timeline?.querySelector('li:last-child');
  const main = document.querySelector('main');
  const sections = ['about', 'projects', 'contact'].flatMap(id => {
    const element = document.getElementById(id);
    return element ? [{ element, key: id }] : [];
  });
  let currentProject = -1;
  let currentSection = '';
  let headerMotion: Animation | undefined;
  let firstUpdate = true;
  const gallery = setupProjectGallery(projects, cards, reduced, () => update(), signal);

  const update = frameQueue(() => {
    const offset = window.scrollY;
    const height = window.innerHeight;
    const navigating = main?.dataset.sectionTarget;
    const compact = offset > 34;
    if (header.classList.contains('compact') !== compact) {
      const start = bar.getBoundingClientRect().top;
      headerMotion?.cancel();
      header.classList.toggle('compact', compact);
      const difference = start - bar.getBoundingClientRect().top;
      if (!navigating && !reduced.matches && difference) {
        headerMotion = bar.animate(
          [{ transform: `translateY(${difference}px)` }, { transform: 'translateY(0)' }],
          { duration: 260, easing: 'cubic-bezier(.22, 1, .36, 1)' },
        );
      }
    }
    const headerHeight = header.offsetHeight;
    const pinnedCard = gallery?.refresh(headerHeight) ?? -1;
    if (firstUpdate) {
      firstUpdate = false;
      gallery?.showHash();
    }
    const scrollLimit = document.documentElement.scrollHeight - height;
    const marker = headerHeight + (height - headerHeight) * .41;
    let section = projectPage ? 'projects' : '';
    let closest = -1;
    let fill = 0;

    if (home) {
      section = 'home';
      for (const { element, key } of sections) {
        if (element.getBoundingClientRect().top <= marker) section = key;
      }
      if (scrollLimit > 0 && offset >= scrollLimit - 3) section = 'contact';
      if (projects && cards.length) {
        const bounds = projects.getBoundingClientRect();
        if (bounds.top < height * .78 && bounds.bottom > headerHeight + 20) {
          if (pinnedCard >= 0) closest = pinnedCard;
          const anchor = height * .48;
          let nearest = Infinity;
          if (pinnedCard < 0) cards.forEach((card, index) => {
            const rect = card.getBoundingClientRect();
            const distance = Math.max(rect.top - anchor, anchor - rect.bottom, 0);
            if (distance < nearest) {
              nearest = distance;
              closest = index;
            }
          });
        }
      }
      if (timeline && timelineLast) {
        const top = timeline.getBoundingClientRect().top;
        fill = clamp((height * .62 - top) / Math.max(1, timelineLast.getBoundingClientRect().top - top), 0, 1);
        timeline.style.setProperty('--timeline-last-height', `${(timelineLast as HTMLElement).offsetHeight}px`);
      }
      if (navigating) section = navigating;
    }

    document.documentElement.style.setProperty('--header-height', `${headerHeight}px`);
    header.style.setProperty('--reading', String(scrollLimit > 0 ? clamp(offset / scrollLimit, 0, 1) : 0));
    timeline?.style.setProperty('--timeline-fill', String(fill));
    if (currentProject !== closest) {
      currentProject = closest;
      cards.forEach((card, index) => card.classList.toggle('is-current', index === closest));
      accents.forEach(accent => accent.classList.toggle('current', accent.dataset.accentFor === cards[closest]?.dataset.card));
      if (closest >= 0) {
        const primary = cards[closest].style.getPropertyValue('--primary');
        document.body.style.setProperty('--active-project', primary);
        slides.forEach((slide, index) => {
          slide.classList.toggle('current', index === closest);
          slide.inert = index !== closest;
        });
        if (stickyDemo && stickyDemoName) {
          const { demoPath, demoName } = slides[closest].dataset;
          stickyDemo.hidden = !demoPath;
          if (demoPath) {
            stickyDemo.setAttribute('href', demoPath);
            stickyDemo.dataset.projectLink = primary;
            stickyDemoName.textContent = ` · ${demoName}`;
          }
        }
      } else {
        document.body.style.removeProperty('--active-project');
      }
    }
    const active = links.find(link => link.dataset.section === section);
    if (currentSection !== section) {
      currentSection = section;
      links.forEach(link => link.removeAttribute('aria-current'));
      active?.setAttribute('aria-current', projectPage ? 'page' : 'location');
    }
    // The line is drawn at the widest link's real width and only scaled down,
    // so it never stretches a tiny bitmap into a blurry trail while sliding.
    const widest = Math.max(1, ...links.map(link => link.offsetWidth));
    const navValues = {
      '--nav-max': `${widest}px`,
      '--nav-x': `${active?.offsetLeft ?? 0}px`,
      '--nav-scale': String((active?.offsetWidth ?? 0) / widest),
    };
    for (const [name, value] of Object.entries(navValues)) {
      if (nav.style.getPropertyValue(name) !== value) nav.style.setProperty(name, value);
    }
  }, signal);

  document.addEventListener('portfolio:section-change', update, { signal });
  window.addEventListener('scroll', update, { passive: true, signal });
  window.addEventListener('resize', update, { passive: true, signal });
  reduced.addEventListener('change', () => {
    if (reduced.matches) headerMotion?.cancel();
    update();
  }, { signal });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(update);
    observer.observe(header);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  void document.fonts.ready.then(update);
  update();
}
