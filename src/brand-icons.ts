import * as simpleIcons from 'simple-icons';

/** Any simple-icons export name, e.g. `siKotlin` (see https://simpleicons.org). */
export type BrandIconName = Extract<keyof typeof simpleIcons, `si${string}`>;
export const brandIcon = (name: BrandIconName) => simpleIcons[name];
