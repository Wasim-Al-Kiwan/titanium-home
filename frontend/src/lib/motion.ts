import type { Transition, Variants } from 'framer-motion';

/** Luxury cinematic easing — slow, intentional, expensive feel */
export const luxuryEase = [0.22, 1, 0.36, 1] as const;

export const luxuryTransition: Transition = {
  duration: 1.1,
  ease: luxuryEase,
};

export const luxurySlow: Transition = {
  duration: 1.6,
  ease: luxuryEase,
};

export const luxuryReveal: Transition = {
  duration: 1.2,
  ease: luxuryEase,
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.14, delayChildren: 0.08 },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 48 },
  visible: {
    opacity: 1,
    y: 0,
    transition: luxuryReveal,
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 1.4, ease: luxuryEase },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 1.06 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.8, ease: luxuryEase },
  },
};

export const slideIn: Variants = {
  hidden: { opacity: 0, x: 60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: luxurySlow,
  },
};

export const slideInRtl: Variants = {
  hidden: { opacity: 0, x: -60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: luxurySlow,
  },
};

/** Subtle hover lift for premium cards */
export const hoverLift = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -6,
    scale: 1.01,
    transition: { duration: 0.7, ease: luxuryEase },
  },
};
