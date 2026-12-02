import FaceMark from "./FaceMark";
import {
   AVATAR_SIZE,
   CARD_FILL,
   DISC_DIAMETER,
   HAIRLINE,
} from "./devAvatarData";

const AvatarMark = () => (
   <div
      style={{
         position: "absolute",
         inset: (AVATAR_SIZE - DISC_DIAMETER) / 2,
         borderRadius: "50%",
         background: CARD_FILL,
         border: `1px solid ${HAIRLINE}`,
         display: "flex",
         alignItems: "center",
         justifyContent: "center",
         overflow: "hidden",
      }}
   >
      <FaceMark size={DISC_DIAMETER - 2} />
   </div>
);

export default AvatarMark;
