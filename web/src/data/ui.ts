import type { UiCopy } from "@/types";
import uiData from "../../data/ui.json";

const ui = uiData as UiCopy;

export const getUiCopy = (): UiCopy => ui;

export { newTabLabel } from "./copyShell";
