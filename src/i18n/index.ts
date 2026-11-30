import en from './en';
import tr from './tr';

export type Locale = 'en' | 'tr';
export const messages = { en, tr };

export function localizedPath(locale: Locale, path = '/') {
  return locale === 'tr' ? '/tr' + path : path;
}
