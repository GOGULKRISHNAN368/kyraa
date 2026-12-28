import { useEffect, useState, type RefObject } from 'react';

export function useTouchLayout() {
  const [touchLayout, setTouchLayout] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 820px), (hover: none), (pointer: coarse)').matches
  );
  useEffect(() => {
    const query = window.matchMedia('(max-width: 820px), (hover: none), (pointer: coarse)');
    const update = () => setTouchLayout(query.matches);
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);
  return touchLayout;
}

export function useTouchAutoSlide<T extends HTMLElement>(
  trackRef: RefObject<T | null>,
  itemCount: number,
  onAdvance: (() => void) | undefined,
  enabled = true,
  seamlessLoop = false,
  direction: 'forward' | 'reverse' = 'forward',
  smoothManualSettle = false,
  maxManualSteps = Number.POSITIVE_INFINITY
) {
  const touchLayout = useTouchLayout();

  useEffect(() => {
    const track = trackRef.current;
    if (!enabled || !touchLayout || itemCount < 2 || !track || (seamlessLoop && track.children.length < itemCount * 3)) return;

    let timer = 0;
    let settleTimer = 0;
    let normalizeTimer = 0;
    let frame = 0;
    let disposed = false;
    let pauseUntil = 0;
    let manuallyInteracting = false;
    let manualStartStep = 0;
    const loopLength = seamlessLoop
      ? (track.children[itemCount] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft
      : 0;
    const loopStart = seamlessLoop
      ? (track.children[direction === 'reverse' ? itemCount * 2 - 1 : itemCount] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft
      : 0;
    const firstStep = () => {
      const first = track.children[0] as HTMLElement | undefined;
      const second = track.children[1] as HTMLElement | undefined;
      return first && second ? second.offsetLeft - first.offsetLeft : 0;
    };
    const normalizeLoopOffset = () => {
      if (!seamlessLoop || loopLength <= 0) return;
      const relative = track.scrollLeft - loopStart;
      const normalized = ((relative % loopLength) + loopLength) % loopLength;
      track.scrollLeft = loopStart + normalized;
    };
    if (seamlessLoop) track.scrollLeft = loopStart;
    const schedule = (delay = 3000) => {
      window.clearTimeout(timer);
      if (disposed) return;
      timer = window.setTimeout(() => {
        if (performance.now() < pauseUntil) return schedule(Math.max(100, pauseUntil - performance.now()));
        const step = firstStep();
        if (step <= 0) return schedule();
        const start = track.scrollLeft;
        const startedAt = performance.now();
        const duration = 800;
        const animate = (now: number) => {
          if (disposed) return;
          const progress = Math.min(1, (now - startedAt) / duration);
          const eased = progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;
          track.scrollLeft = start + (direction === 'reverse' ? -step : step) * eased;
          if (progress < 1) {
            frame = window.requestAnimationFrame(animate);
            return;
          }
          if (seamlessLoop) normalizeLoopOffset();
          else {
            onAdvance?.();
            window.setTimeout(() => { if (!disposed) track.scrollLeft = 0; }, 40);
          }
          schedule();
        };
        frame = window.requestAnimationFrame(animate);
      }, delay);
    };
    const pause = () => {
      manuallyInteracting = true;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(normalizeTimer);
      const step = firstStep();
      if (seamlessLoop && step > 0) manualStartStep = Math.round((track.scrollLeft - loopStart) / step);
    };
    const settleManualPosition = () => {
      manuallyInteracting = false;
      const step = firstStep();
      if (seamlessLoop && step > 0) {
        const currentRelativeStep = (track.scrollLeft - loopStart) / step;
        const dragDistance = track.scrollLeft - (loopStart + manualStartStep * step);
        const minimumDirectionalSwipe = Math.max(24, step * 0.1);
        let nearestStep = Math.abs(dragDistance) >= minimumDirectionalSwipe
          ? manualStartStep + Math.sign(dragDistance)
          : Math.round(currentRelativeStep);
        if (Number.isFinite(maxManualSteps)) {
          nearestStep = Math.max(manualStartStep - maxManualSteps, Math.min(manualStartStep + maxManualSteps, nearestStep));
        }
        const target = loopStart + nearestStep * step;
        if (smoothManualSettle) {
          const start = track.scrollLeft;
          const startedAt = performance.now();
          const duration = 600;
          const settle = (now: number) => {
            if (disposed) return;
            const progress = Math.min(1, (now - startedAt) / duration);
            const eased = progress < 0.5
              ? 4 * progress * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            track.scrollLeft = start + (target - start) * eased;
            if (progress < 1) {
              frame = window.requestAnimationFrame(settle);
              return;
            }
            track.scrollLeft = target;
            normalizeLoopOffset();
          };
          frame = window.requestAnimationFrame(settle);
        } else {
          track.scrollTo({ left: target, behavior: 'smooth' });
        }
        window.clearTimeout(normalizeTimer);
        if (!smoothManualSettle) normalizeTimer = window.setTimeout(() => { if (!disposed) normalizeLoopOffset(); }, 700);
      } else {
        const advancedBySwipe = step > 0 ? Math.round(track.scrollLeft / step) : 0;
        for (let index = 0; index < Math.max(0, Math.min(advancedBySwipe, itemCount)); index += 1) onAdvance?.();
        if (advancedBySwipe > 0) track.scrollLeft = 0;
      }
      schedule(Math.max(100, pauseUntil - performance.now()));
    };
    const trackManualScroll = () => {
      if (!manuallyInteracting) return;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settleManualPosition, smoothManualSettle ? 260 : 180);
    };
    const resume = () => {
      pauseUntil = performance.now() + 3000;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settleManualPosition, smoothManualSettle ? 260 : seamlessLoop ? 450 : 120);
    };

    schedule();
    track.addEventListener('pointerdown', pause, { passive: true });
    track.addEventListener('pointerup', resume, { passive: true });
    track.addEventListener('pointercancel', resume, { passive: true });
    track.addEventListener('scroll', trackManualScroll, { passive: true });
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.clearTimeout(settleTimer);
      window.clearTimeout(normalizeTimer);
      window.cancelAnimationFrame(frame);
      track.removeEventListener('pointerdown', pause);
      track.removeEventListener('pointerup', resume);
      track.removeEventListener('pointercancel', resume);
      track.removeEventListener('scroll', trackManualScroll);
    };
  }, [direction, enabled, itemCount, maxManualSteps, onAdvance, seamlessLoop, smoothManualSettle, touchLayout, trackRef]);

  return touchLayout;
}
