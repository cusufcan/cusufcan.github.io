import { frameQueue } from './motion';

const spacing = 22;
const radius = 120;

/** Paints a dot grid around the pointer on `host`'s `canvas[data-dot-grid]`. */
export function setupDotGrid(
  host: HTMLElement,
  reduced: MediaQueryList,
  signal: AbortSignal,
  onPaint?: (pointer: PointerEvent | undefined) => void,
) {
  const canvas = host.querySelector<HTMLCanvasElement>('canvas[data-dot-grid]');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let pointer: PointerEvent | undefined;
  let width = 0;
  let height = 0;
  const active = () => finePointer.matches && !reduced.matches && !document.body.hasAttribute('data-paused');

  const paint = frameQueue(() => {
    context.clearRect(0, 0, width, height);
    if (!pointer || !active()) {
      onPaint?.(undefined);
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width && bounds.height) {
      if (bounds.width !== width || bounds.height !== height) {
        width = bounds.width;
        height = bounds.height;
        const ratio = Math.min(2, devicePixelRatio || 1);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      const mouseX = pointer.clientX - bounds.left;
      const mouseY = pointer.clientY - bounds.top;
      const originX = (width / 2) % spacing;
      const originY = (height / 2) % spacing;
      const startX = Math.floor((mouseX - radius - originX) / spacing);
      const startY = Math.floor((mouseY - radius - originY) / spacing);
      const steps = Math.ceil(radius * 2 / spacing);
      // Follows the theme: the dots take the current --blue token.
      context.fillStyle = getComputedStyle(host).getPropertyValue('--blue').trim() || '#244e8a';
      for (let i = startX; i <= startX + steps; i++) {
        for (let j = startY; j <= startY + steps; j++) {
          const x = originX + i * spacing;
          const y = originY + j * spacing;
          const weight = 1 - Math.hypot(x - mouseX, y - mouseY) / radius;
          if (weight <= 0) continue;
          context.globalAlpha = weight * .7;
          context.beginPath();
          context.arc(x, y, 1 + weight * 1.6, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
    onPaint?.(pointer);
  }, signal);

  function reset() {
    pointer = undefined;
    paint();
  }
  host.addEventListener('pointermove', event => {
    if (!active()) return;
    pointer = event;
    paint();
  }, { passive: true, signal });
  host.addEventListener('pointerleave', reset, { signal });
  reduced.addEventListener('change', reset, { signal });
  finePointer.addEventListener('change', reset, { signal });
  return { reset };
}
