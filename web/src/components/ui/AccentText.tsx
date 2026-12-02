import { segments } from "@utils/accentSegments";

const AccentText = ({ text }: { text: string }) => (
   <>
      {segments(text).map(({ at, text: part, accent }) =>
         accent ? (
            <em key={at} className="accent-serif">
               {part}
            </em>
         ) : (
            <span key={at}>{part}</span>
         ),
      )}
   </>
);

export default AccentText;
