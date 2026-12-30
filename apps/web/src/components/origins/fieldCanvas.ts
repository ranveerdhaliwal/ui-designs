import { startAnimationLoop } from '@/lib/animation';

interface FieldFrame {
  width: number;
  height: number;
  x: number;
  y: number;
  elapsed: number;
}

/** All geometry is in CSS pixels. Only moving fields and unsettled pointers need a loop. */
export function mountField(
  canvas: HTMLCanvasElement,
  draw: (ctx: CanvasRenderingContext2D, frame: FieldFrame) => void,
  animated = true,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const frame: FieldFrame = { width: 0, height: 0, x: 0, y: 0, elapsed: 0 };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let targetX = 0,
    targetY = 0;
  let settled = true;
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame.width = width;
    frame.height = height;
    frame.x = targetX = width * 0.5;
    frame.y = targetY = height * 0.42;
    settled = true;
  }
  resize();
  const loop = startAnimationLoop(
    (delta, elapsed) => {
      const ease = reduced.matches ? 1 : 1 - Math.exp(-delta * 10);
      frame.x += (targetX - frame.x) * ease;
      frame.y += (targetY - frame.y) * ease;
      settled = Math.abs(targetX - frame.x) + Math.abs(targetY - frame.y) < 0.1;
      frame.elapsed = elapsed;
      ctx.clearRect(0, 0, frame.width, frame.height);
      draw(ctx, frame);
    },
    { element: canvas, shouldContinue: () => animated || !settled },
  );
  function move(event: PointerEvent) {
    if (!event.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;
    settled = false;
    loop.wake();
  }
  function leave(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    targetX = frame.width * 0.5;
    targetY = frame.height * 0.42;
    settled = false;
    loop.wake();
  }
  const observer = new ResizeObserver(() => {
    resize();
    loop.invalidate();
  });
  observer.observe(canvas);
  canvas.addEventListener('pointerdown', move);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  return () => {
    observer.disconnect();
    canvas.removeEventListener('pointerdown', move);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerleave', leave);
    loop.dispose();
  };
}
