import type { ImageMetadata } from 'astro';
import type { Palette } from '../../projects';

export interface FrameProps {
  palette: Palette;
  screens?: { src: ImageMetadata; alt: string }[];
  decorative?: boolean;
  eager?: boolean;
}
