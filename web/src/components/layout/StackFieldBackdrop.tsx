import { useEffect, type CSSProperties } from "react";
import {
   motion,
   useMotionValue,
   useScroll,
   useTransform,
   type MotionValue,
} from "motion/react";
import useMediaQuery from "@hooks/useMediaQuery";
import useMotionPreference from "@hooks/useMotionPreference";
import usePointerParallax from "@hooks/usePointerParallax";
import { MAX_WIDTH, MEDIA_QUERIES } from "@/constants/theme";
import { clamp01 } from "@utils/math";
import StackTile from "./StackTile";
import {
   END_FADE,
   FLANK_BAND,
   FLANK_SLOTS,
   TILE_OPACITY,
   TILE_SIZES,
   placeItems,
   type FieldValues,
   type FlankSlot,
   type Placement,
} from "./Header/heroStackData";

const SIZE = TILE_SIZES.wide;
const placements = placeItems(FLANK_SLOTS);
const BAND_INSET = FLANK_BAND.top + FLANK_BAND.bottom + SIZE.tile;

const LAYER_STYLE: CSSProperties = {
   position: "fixed",
   inset: 0,
   zIndex: 0,
   overflow: "hidden",
   pointerEvents: "none",
};

const smoothstep = (value: number) => {
   const t = clamp01(value);
   return t * t * (3 - 2 * t);
};
const wrap = (value: number, length: number) =>
   ((value % length) + length) % length;

const bandPosition = (
   slot: FlankSlot,
   scroll: number,
   viewportHeight: number,
) => {
   const length = Math.max(viewportHeight - BAND_INSET, 1);
   return wrap(slot.rest * length - scroll * slot.speed, length);
};

const edgeFade = (position: number, viewportHeight: number) => {
   const length = viewportHeight - BAND_INSET;
   return smoothstep(Math.min(position, length - position) / FLANK_BAND.fade);
};

const endFadeAt = (progress: number) =>
   1 - smoothstep((progress - END_FADE.start) / END_FADE.span);

const DRIFT_X = 5;
const COPY_GAP = 4;

const edgeOffset = (slot: FlankSlot) =>
   `min(${slot.edge}px, calc((100% - ${MAX_WIDTH}px) / 2 - ${SIZE.tile + DRIFT_X + slot.depth + COPY_GAP}px))`;

const edgeStyle = (slot: FlankSlot): CSSProperties =>
   slot.side === "left"
      ? { left: edgeOffset(slot) }
      : { right: edgeOffset(slot) };

const slotStyle = (slot: FlankSlot): CSSProperties => ({
   ...edgeStyle(slot),
   position: "absolute",
   width: SIZE.tile,
   height: SIZE.tile,
});

const restTop = (slot: FlankSlot) =>
   `calc(${FLANK_BAND.top}px + ${slot.rest} * (100% - ${BAND_INSET}px))`;

const readViewportHeight = () => globalThis.innerHeight;

const useViewportHeight = () => {
   const height = useMotionValue(readViewportHeight());
   useEffect(() => {
      const update = () => height.set(readViewportHeight());
      globalThis.addEventListener("resize", update, { passive: true });
      return () => globalThis.removeEventListener("resize", update);
   }, [height]);
   return height;
};

interface BackdropValues extends FieldValues {
   viewportHeight: MotionValue<number>;
   endFade: MotionValue<number>;
}

type FloatingTileProps = Placement<FlankSlot> & {
   index: number;
   values: BackdropValues;
};

const FloatingTile = ({ item, slot, index, values }: FloatingTileProps) => {
   const { scrollY, viewportHeight, endFade, pointerX, pointerY } = values;
   const position = useTransform(
      [scrollY, viewportHeight],
      ([scroll = 0, height = 0]: number[]) =>
         bandPosition(slot, scroll, height),
   );
   const y = useTransform(
      [position, pointerY],
      ([top = 0, pointer = 0]: number[]) =>
         FLANK_BAND.top + top + pointer * slot.depth,
   );
   const x = useTransform(pointerX, (pointer) => pointer * slot.depth);
   const opacity = useTransform(
      [position, viewportHeight, endFade],
      ([top = 0, height = 0, fade = 1]: number[]) =>
         TILE_OPACITY * edgeFade(top, height) * fade,
   );
   return (
      <motion.div style={{ ...slotStyle(slot), top: 0, x, y, opacity }}>
         <StackTile
            item={item}
            index={index}
            size={SIZE}
            period={slot.period}
            reducedMotion={false}
         />
      </motion.div>
   );
};

const FloatingTiles = ({ canHover }: { canHover: boolean }) => {
   const { scrollY, scrollYProgress } = useScroll();
   const viewportHeight = useViewportHeight();
   const endFade = useTransform(scrollYProgress, endFadeAt);
   const { x: pointerX, y: pointerY } = usePointerParallax({
      enabled: canHover,
   });
   const values = { scrollY, viewportHeight, endFade, pointerX, pointerY };
   return placements.map(({ item, slot }, index) => (
      <FloatingTile
         key={item.name}
         item={item}
         slot={slot}
         index={index}
         values={values}
      />
   ));
};

const RestingTiles = () =>
   placements.map(({ item, slot }, index) => (
      <div
         key={item.name}
         style={{
            ...slotStyle(slot),
            top: restTop(slot),
            opacity: TILE_OPACITY,
         }}
      >
         <StackTile
            item={item}
            index={index}
            size={SIZE}
            period={slot.period}
            reducedMotion
         />
      </div>
   ));

const StackFieldBackdrop = () => {
   const { reducedMotion } = useMotionPreference();
   const wide = useMediaQuery(MEDIA_QUERIES.wide);
   const canHover = useMediaQuery(MEDIA_QUERIES.hover);

   if (!wide || placements.length === 0) return null;

   return (
      <div aria-hidden="true" style={LAYER_STYLE}>
         {reducedMotion ? (
            <RestingTiles />
         ) : (
            <FloatingTiles canHover={canHover} />
         )}
      </div>
   );
};

export default StackFieldBackdrop;
