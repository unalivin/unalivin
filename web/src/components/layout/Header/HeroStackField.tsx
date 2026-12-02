import { useEffect, type CSSProperties, type RefObject } from "react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import useMediaQuery from "@hooks/useMediaQuery";
import useMotionPreference from "@hooks/useMotionPreference";
import { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import usePointerParallax from "@hooks/usePointerParallax";
import { MEDIA_QUERIES } from "@/constants/theme";
import { clamp01 } from "@utils/math";
import StackTile from "../StackTile";
import {
   HERO_STACK_SLOTS,
   TILE_OPACITY,
   TILE_SIZES,
   TOP_LANE_FADE,
   isTopLane,
   laneSign,
   placeItems,
   type FieldValues,
   type HeroStackSlot,
   type Placement,
} from "./heroStackData";

const SIZE = TILE_SIZES.compact;
const placements = placeItems(HERO_STACK_SLOTS);

const slotStyle = (slot: HeroStackSlot): CSSProperties => ({
   position: "absolute",
   left: `${slot.x}%`,
   top: `${slot.y}%`,
   width: SIZE.tile,
   height: SIZE.tile,
   marginLeft: -SIZE.tile / 2,
   marginTop: -SIZE.tile / 2,
   opacity: TILE_OPACITY,
});

type FloatingTileProps = Placement<HeroStackSlot> & {
   index: number;
   values: FieldValues;
};

const laneOpacity = (slot: HeroStackSlot, scroll: number) =>
   isTopLane(slot)
      ? TILE_OPACITY * (1 - clamp01(scroll / TOP_LANE_FADE))
      : TILE_OPACITY;

const FloatingTile = ({ item, slot, index, values }: FloatingTileProps) => {
   const { scrollY, pointerX, pointerY } = values;
   const outward = laneSign(slot) * slot.speed;
   const x = useTransform(
      [scrollY, pointerX],
      ([scroll = 0, pointer = 0]: number[]) =>
         scroll * outward + pointer * slot.depth,
   );
   const y = useTransform(pointerY, (pointer) => pointer * slot.depth);
   const opacity = useTransform(scrollY, (scroll) => laneOpacity(slot, scroll));
   return (
      <motion.div style={{ ...slotStyle(slot), x, y, opacity }}>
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

interface FloatingTilesProps {
   hostRef: RefObject<HTMLElement | null>;
   canHover: boolean;
}

const useHeroScroll = (hostRef: RefObject<HTMLElement | null>) => {
   const { scrollY: pageScrollY } = useScroll();
   const scrollY = useMotionValue(0);

   useEffect(() => {
      const host = hostRef.current;
      if (!host) return;

      let unfollow: (() => void) | undefined;
      const observer = new IntersectionObserver(
         (entries) => {
            unfollow?.();
            unfollow = undefined;
            if (!entries.at(-1)?.isIntersecting) return;
            scrollY.set(pageScrollY.get());
            unfollow = pageScrollY.on("change", (latest) =>
               scrollY.set(latest),
            );
         },
         { rootMargin: SECTION_MARGIN },
      );
      observer.observe(host);

      return () => {
         observer.disconnect();
         unfollow?.();
      };
   }, [hostRef, pageScrollY, scrollY]);

   return scrollY;
};

const FloatingTiles = ({ hostRef, canHover }: FloatingTilesProps) => {
   const scrollY = useHeroScroll(hostRef);
   const { x: pointerX, y: pointerY } = usePointerParallax({
      host: hostRef,
      enabled: canHover,
   });
   const values = { scrollY, pointerX, pointerY };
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
      <div key={item.name} style={slotStyle(slot)}>
         <StackTile
            item={item}
            index={index}
            size={SIZE}
            period={slot.period}
            reducedMotion
         />
      </div>
   ));

interface HeroStackFieldProps {
   hostRef: RefObject<HTMLElement | null>;
}

const HeroStackField = ({ hostRef }: HeroStackFieldProps) => {
   const { reducedMotion } = useMotionPreference();
   const wide = useMediaQuery(MEDIA_QUERIES.wide);
   const canHover = useMediaQuery(MEDIA_QUERIES.hover);

   if (wide || placements.length === 0) return null;

   return (
      <div
         aria-hidden="true"
         className="absolute inset-0 z-0 pointer-events-none"
      >
         {reducedMotion ? (
            <RestingTiles />
         ) : (
            <FloatingTiles hostRef={hostRef} canHover={canHover} />
         )}
      </div>
   );
};

export default HeroStackField;
