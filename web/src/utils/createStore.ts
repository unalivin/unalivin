import { useSyncExternalStore } from "react";

export const createStore = <T>(initial: T) => {
   let value = initial;
   const listeners = new Set<() => void>();

   const subscribe = (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
   };

   return {
      get: () => value,
      set: (next: T, notify = true) => {
         if (Object.is(value, next)) return;
         value = next;
         if (notify) for (const listener of listeners) listener();
      },
      useValue: () =>
         useSyncExternalStore(
            subscribe,
            () => value,
            () => initial,
         ),
   };
};
