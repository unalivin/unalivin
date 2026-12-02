import { createStore } from "./createStore";

const introDone = createStore(true);

export const markIntroActive = () => introDone.set(false, false);

export const markIntroDone = () => introDone.set(true);

export const useIntroDone = introDone.useValue;
