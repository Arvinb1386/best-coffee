export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const SOFT_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.85,
};

export const GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.9,
};

export const QUICK_TRANSITION = {
  duration: 0.22,
  ease: LUXURY_EASE,
};

export const PANEL_ENTRANCE = {
  duration: 0.45,
  ease: LUXURY_EASE,
};
