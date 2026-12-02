import { createStore } from "./createStore";

const palette = createStore(false);

export const setPaletteOpen = (next: boolean) => palette.set(next);

export const usePaletteOpen = palette.useValue;
