import gsap from 'gsap';

interface SlidePillOptions {
  duration?: number;
  ease?: string;
  leadingDuration?: number;
  trailingDuration?: number;
  leadingEase?: string;
  trailingEase?: string;
}

const DEFAULT_OPTIONS = {
  duration: 0.35,
  ease: 'power3.out',
};

const pillTweens = new WeakMap<HTMLElement, gsap.core.Tween[]>();

function killTweensForPill(pill: HTMLElement): void {
  const tweens = pillTweens.get(pill);
  if (tweens) {
    tweens.forEach(tween => tween.kill());
    pillTweens.delete(pill);
  }
}

function addTweenForPill(pill: HTMLElement, tween: gsap.core.Tween): void {
  const tweens = pillTweens.get(pill) || [];
  tweens.push(tween);
  pillTweens.set(pill, tweens);
}

export function slidePill(
  pill: HTMLElement,
  target: HTMLElement,
  options: SlidePillOptions = {}
): gsap.core.Tween | null {
  if (!pill || !target) return null;

  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  killTweensForPill(pill);

  const container = pill.parentElement;
  if (!container) return null;

  const pillRect = pill.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  const x = target.offsetLeft;
  const y = target.offsetTop;
  const width = target.offsetWidth || targetRect.width;
  const height = target.offsetHeight || targetRect.height;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduced ? 0 : (mergedOptions.duration ?? DEFAULT_OPTIONS.duration);
  const ease = mergedOptions.ease ?? DEFAULT_OPTIONS.ease;

  gsap.set(pill, { autoAlpha: 1 });
  if (pillRect.width === 0 && pillRect.height === 0) {
    gsap.set(pill, { x, y, width, height });
  }

  const tween = gsap.to(pill, {
    x,
    y,
    width,
    height,
    duration,
    ease,
    overwrite: 'auto',
  });

  addTweenForPill(pill, tween);

  tween.eventCallback('onComplete', () => {
    const tweens = pillTweens.get(pill);
    if (tweens) {
      const idx = tweens.indexOf(tween);
      if (idx !== -1) tweens.splice(idx, 1);
    }
  });

  return tween;
}

export function createPillElement(): HTMLElement {
  const pill = document.createElement('div');
  pill.className = 'nav-pill';
  pill.style.position = 'absolute';
  pill.style.top = '0';
  pill.style.left = '0';
  pill.style.pointerEvents = 'none';
  pill.style.zIndex = '0';
  pill.style.borderRadius = '9999px';
  pill.style.background = 'rgba(255, 255, 255, 0.08)';
  pill.style.border = '1px solid rgba(255, 255, 255, 0.15)';
  pill.style.boxShadow = 'inset 0 0 12px rgba(163, 230, 53, 0.15)';
  pill.style.willChange = 'transform, width, height';
  return pill;
}

export function animateRailGeometry(rail: HTMLElement, isExpanded: boolean): gsap.core.Tween | null {
  if (!rail) return null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return gsap.to(rail, {
    width: isExpanded ? 264 : 62,
    borderRadius: isExpanded ? 28 : 9999,
    padding: isExpanded ? 16 : '12px 0px',
    duration: reduced ? 0 : 0.38,
    ease: 'power3.out',
    overwrite: 'auto',
  });
}

export function slideDrilldown(panel: HTMLElement | null): gsap.core.Tween | null {
  if (!panel) return null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return gsap.fromTo(
    panel,
    { x: '100%' },
    { x: '0%', duration: reduced ? 0 : 0.3, ease: 'power3.out', overwrite: 'auto' }
  );
}

export function cleanupPill(pill: HTMLElement): void {
  killTweensForPill(pill);
  pill.style.transform = 'none';
  pill.style.width = 'auto';
  pill.style.height = 'auto';
}