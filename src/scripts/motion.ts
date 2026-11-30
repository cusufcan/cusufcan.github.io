export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function frameQueue(callback: () => void, signal: AbortSignal) {
  let frame = 0;
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
  return () => {
    if (frame || signal.aborted) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      callback();
    });
  };
}
