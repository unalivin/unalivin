import { getUiCopy } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";

const COPY = getUiCopy().footer;

const offsetFormats = new Map<string, Intl.DateTimeFormat>();

const offsetFormat = (timeZone: string) => {
   let format = offsetFormats.get(timeZone);
   if (!format) {
      format = new Intl.DateTimeFormat("en-US", {
         timeZone,
         timeZoneName: "shortOffset",
      });
      offsetFormats.set(timeZone, format);
   }
   return format;
};

export const offsetMinutes = (timeZone: string, date = new Date()) => {
   const name =
      offsetFormat(timeZone)
         .formatToParts(date)
         .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
   const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
   if (!match) return 0;
   const sign = match[1] === "-" ? -1 : 1;
   return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0));
};

export const describeGap = (mine: number, theirs: number) => {
   const diff = mine - theirs;
   if (diff === 0) return null;
   const abs = Math.abs(diff);
   const hours = Math.floor(abs / 60);
   const minutes = abs % 60;
   const span = [
      hours && fillTemplate(COPY.gap_hours, { count: hours }),
      minutes && fillTemplate(COPY.gap_minutes, { count: minutes }),
   ]
      .filter(Boolean)
      .join(" ");
   return fillTemplate(diff > 0 ? COPY.gap_ahead : COPY.gap_behind, { span });
};
