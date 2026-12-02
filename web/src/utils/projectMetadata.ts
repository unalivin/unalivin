const MONTHS: Record<string, number> = {
   January: 0,
   February: 1,
   March: 2,
   April: 3,
   May: 4,
   June: 5,
   July: 6,
   August: 7,
   September: 8,
   October: 9,
   November: 10,
   December: 11,
};

export const tryParseProjectDate = (dateStr: string): Date | null => {
   const [month, year] = dateStr.split(" ");
   const y = Number(year);
   const m = MONTHS[month];
   if (typeof m !== "number" || !Number.isFinite(y) || y === 0) return null;
   return new Date(y, m);
};

export const parseProjectDate = (dateStr: string): Date =>
   tryParseProjectDate(dateStr) ?? new Date(0, 0);

export const hasProjectUrl = (url: string | undefined): url is string =>
   !!url && url !== "#";
