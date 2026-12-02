export const splitDateRange = (
   range: string,
): { start: string; end?: string } => {
   const parts = range.split(" - ");
   const start = parts[0] ?? range;
   const end = parts.length > 1 ? parts.at(-1) : undefined;
   return { start, end };
};

export const isPresent = (range: string): boolean => {
   const { end } = splitDateRange(range);
   return end?.trim().toLowerCase() === "present";
};

export const shortMonths = (range: string): string =>
   range.replaceAll(/\b([A-Z][a-z]{2})[a-z]+(?= \d{4})/g, "$1");
