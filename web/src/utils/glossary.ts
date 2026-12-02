import glossaryData from "../../data/glossary.json";

interface GlossEntry {
   term: string;
   match: string[];
   definition: string;
}

export const GLOSSARY: GlossEntry[] = glossaryData;

export const GLOSSARY_BY_TERM = new Map(
   GLOSSARY.map((entry) => [entry.term, entry]),
);

interface GlossSegment {
   at: number;
   text: string;
   term?: string;
}

const FORM_TO_TERM = new Map(
   GLOSSARY.flatMap(({ term, match }) =>
      match.map((form) => [form, term] as const),
   ),
);

const escapeRegExp = (value: string) =>
   value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

const GLOSS_PATTERN = new RegExp(
   "(?<![A-Za-z0-9])(?:" +
      [...FORM_TO_TERM.keys()]
         .sort((a, b) => b.length - a.length)
         .map(escapeRegExp)
         .join("|") +
      ")(?![A-Za-z0-9])",
   "g",
);

export const segmentGloss = (text: string): GlossSegment[] => {
   const out: GlossSegment[] = [];
   const seen = new Set<string>();
   let cursor = 0;
   for (const match of text.matchAll(GLOSS_PATTERN)) {
      const term = FORM_TO_TERM.get(match[0]);
      if (!term || seen.has(term)) continue;
      seen.add(term);
      if (match.index > cursor)
         out.push({ at: cursor, text: text.slice(cursor, match.index) });
      out.push({ at: match.index, text: match[0], term });
      cursor = match.index + match[0].length;
   }
   if (cursor < text.length) out.push({ at: cursor, text: text.slice(cursor) });
   return out;
};
