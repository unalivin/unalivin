export const LEVEL_ORDER: Record<string, number> = {
   Foundational: 0,
   Associate: 1,
   Intermediate: 1,
   Professional: 2,
   Advanced: 2,
};

export const isPodium = (title: string): boolean =>
   /^(?:1st|2nd|3rd) Place - /.test(title);
