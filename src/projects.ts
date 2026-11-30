import { getCollection, type CollectionEntry } from 'astro:content';
import { localizedPath, type Locale } from './i18n';

export type Project = CollectionEntry<'projects'>;
export type Palette = Project['data']['palette'];

export const getProjects = async () =>
  (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));

export function projectPath(project: Project, locale: Locale) {
  return localizedPath(locale, `/projects/${project.id}/`);
}

export function projectColors({ primary, surface, onSurface }: Palette) {
  return { '--primary': primary, '--tone': surface, '--on-tone': onSurface };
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
