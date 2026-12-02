import { GLOSSARY_BY_TERM, segmentGloss } from "@utils/glossary";
import Gloss from "./Gloss";

const GlossText = ({ text }: { text: string }) => (
   <>
      {segmentGloss(text).map(({ at, text: part, term }) => {
         const entry = term ? GLOSSARY_BY_TERM.get(term) : undefined;
         return entry ? (
            <Gloss key={at} term={entry.term} definition={entry.definition}>
               {part}
            </Gloss>
         ) : (
            <span key={at}>{part}</span>
         );
      })}
   </>
);

export default GlossText;
