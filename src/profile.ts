import type { BrandIconName } from './brand-icons';

export const nameLines = ['Yusuf Can', 'Mercan'];
export const email = 'yusufcanmercan.info@gmail.com';
export const github = 'https://github.com/cusufcan';
export const linkedin = 'https://linkedin.com/in/cusufcan';

/**
 * Every technology shown on the site, in display order.
 * - `logo`: simple-icons export name (leave out when there is no real brand logo).
 * - `marquee`: row (1 or 2) of the scrolling tech strip; leave out to hide it there.
 * - `skill`: About group; leave out to hide it there.
 * - `label`: localized name, used instead of `name` when the text differs per language.
 * To add a technology, add one line here.
 */
export type SkillGroup = 'android' | 'testing' | 'other';
export interface Tech {
  name: string;
  label?: { en: string; tr: string };
  logo?: BrandIconName;
  marquee?: 1 | 2;
  skill?: SkillGroup;
}

export const techs: Tech[] = [
  { name: 'Kotlin', logo: 'siKotlin', marquee: 1, skill: 'android' },
  { name: 'Jetpack Compose', logo: 'siJetpackcompose', marquee: 1, skill: 'android' },
  { name: 'MVVM', skill: 'android' },
  { name: 'Coroutines', marquee: 1 },
  { name: 'Flow', marquee: 1 },
  { name: 'Room', marquee: 1, skill: 'android' },
  { name: 'Hilt', marquee: 1, skill: 'android' },
  { name: 'Coroutines/Flow', skill: 'android' },
  { name: 'DataStore', marquee: 1 },
  { name: 'WorkManager', marquee: 2 },
  { name: 'Glance', marquee: 2 },
  { name: 'ML Kit', marquee: 2 },
  { name: 'Retrofit', marquee: 2 },
  { name: 'Firebase', logo: 'siFirebase', marquee: 2 },
  { name: 'JUnit', logo: 'siJunit5', marquee: 2, skill: 'testing' },
  { name: 'Compose UI tests', label: { en: 'Compose UI tests', tr: 'Compose UI testleri' }, skill: 'testing' },
  { name: 'GitHub Actions', logo: 'siGithubactions', marquee: 2, skill: 'testing' },
  { name: 'Google Play', logo: 'siGoogleplay', skill: 'testing' },
  { name: 'Kotlin Multiplatform', logo: 'siKotlin', skill: 'other' },
  { name: 'ASP.NET Core', logo: 'siDotnet', skill: 'other' },
  { name: 'Angular', logo: 'siAngular', skill: 'other' },
  { name: 'Gemini API', logo: 'siGooglegemini', skill: 'other' },
];
