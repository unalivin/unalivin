import type { TransformProperties, Variants } from "motion/react";
import { DURATION, EASING } from "@/constants/theme";

const OFFSET = 24;
const ITEM_OFFSET = 16;
export const VIEWPORT_MARGIN = "0px 0px -60px 0px";

const transitions = {
   default: { duration: 0.5, ease: EASING.cinematic },
   item: { duration: 0.35, ease: EASING.cinematic },
};

type Direction = "up" | "down" | "left" | "right" | "none";

const directionOffset: Record<Direction, { x?: number; y?: number }> = {
   up: { y: OFFSET },
   down: { y: -OFFSET },
   left: { x: -OFFSET },
   right: { x: OFFSET },
   none: {},
};

const createFade = (direction: Direction = "up"): Variants => ({
   hidden: { opacity: 0, ...directionOffset[direction] },
   visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: transitions.default,
   },
});

export const fadeInUp: Variants = createFade("up");
export const fadeInLeft: Variants = createFade("left");
export const fadeInRight: Variants = createFade("right");

export const staggerContainer: Variants = {
   hidden: {},
   visible: {
      transition: {
         staggerChildren: 0.06,
         delayChildren: 0.1,
      },
   },
};

export const staggerItem: Variants = {
   hidden: { opacity: 0, y: ITEM_OFFSET },
   visible: { opacity: 1, y: 0, transition: transitions.item },
};

export const sectionRevealEnhanced: Variants = {
   hidden: { opacity: 0, y: OFFSET },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: EASING.cinematic },
   },
};

export const rotateInUp: Variants = createFade("up");
export const waveCascadeContainer: Variants = {
   hidden: {},
   visible: {
      transition: { staggerChildren: 0.04, delayChildren: 0.1 },
   },
};

export const waveCascadeItem: Variants = {
   hidden: { opacity: 0, y: ITEM_OFFSET, scale: 0.94 },
   visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: DURATION.default, ease: EASING.brisk },
   },
};

export const passThroughTransform = (
   _transform: TransformProperties,
   generated: string,
) => generated;
