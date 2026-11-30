import { getCollection, type CollectionEntry } from 'astro:content';
import { localizedPath, type Locale } from './i18n';

export type Project = CollectionEntry<'projects'>;
export type Palette = Project['data']['palette'];

export const getProjects = async () =>
  (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));

export function projectPath(project: Project, locale: Locale) {
  return localizedPath(locale, `/projects/${project.id}/`);
}

// Each color follows the system theme through CSS light-dark(); the phone
// screens keep the light palette because the screenshots are light.
const themed = (light: string, dark?: string) => dark ? `light-dark(${light}, ${dark})` : light;

export function projectAccent({ palette, paletteDark }: Project['data']) {
  return themed(palette.primary, paletteDark?.primary);
}

export function projectColors(data: Project['data']) {
  const { palette, paletteDark } = data;
  return {
    '--primary': projectAccent(data),
    '--tone': themed(palette.surface, paletteDark?.surface),
    '--on-tone': themed(palette.onSurface, paletteDark?.onSurface),
  };
}

export function projectScreens(project: Project, locale: Locale) {
  const screenshots = new Map<string, Partial<Record<Locale, NonNullable<Project['data']['screens']>[number]>>>();
  for (const screen of project.data.screens ?? []) {
    // Localized versions of the same screen share their translated alt labels.
    const key = JSON.stringify([screen.alt.en, screen.alt.tr]);
    const versions = screenshots.get(key) ?? {};
    versions[screen.locale ?? 'en'] = screen;
    screenshots.set(key, versions);
  }
  return [...screenshots.values()].flatMap(versions => {
    const screen = versions[locale] ?? versions.en ?? versions.tr;
    if (!screen) return [];
    return [{ src: screen.src, alt: screen.alt[locale] }];
  });
}

export function hasProjectDemo(project: Project) {
  return Boolean(project.data.demo && demoComponents[`./components/demos/${project.data.demo}.astro`]);
}

const demoComponents = import.meta.glob<{
  default: typeof import('./components/demos/KiloDemo.astro').default;
}>('./components/demos/*Demo.astro');

export function loadProjectDemo(project: Project) {
  return hasProjectDemo(project) ? demoComponents[`./components/demos/${project.data.demo}.astro`]() : undefined;
}
