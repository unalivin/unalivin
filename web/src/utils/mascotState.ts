import type { ContentSectionId } from "@/constants/sections";
import { createStore } from "./createStore";

const activeSection = createStore<string | null>(null);
let observer: IntersectionObserver | null = null;

const getObserver = () => {
   if (observer || typeof IntersectionObserver === "undefined") return observer;
   observer = new IntersectionObserver(
      (entries) => {
         for (const entry of entries) {
            if (entry.isIntersecting) activeSection.set(entry.target.id);
         }
      },
      { rootMargin: "-35% 0px -60% 0px" },
   );
   return observer;
};

export const watchMascotSection = (id: ContentSectionId) => {
   const element = document.getElementById(id);
   const io = getObserver();
   if (!element || !io) return undefined;
   io.observe(element);
   return () => io.unobserve(element);
};

export const useMascotSection = activeSection.useValue;
