import { useId } from "react";
import styles from "./MakerMark.module.css";

const RobotArt = ({ transparent = false }: { transparent?: boolean }) => {
   const uid = useId().replace(/:/g, "");
   const head = `head-${uid}`;
   const ear = `ear-${uid}`;
   const eye = `eye-${uid}`;
   const node = `node-${uid}`;
   return (
      <svg
         viewBox="0 0 100 100"
         width="100%"
         height="100%"
         aria-hidden="true"
         focusable="false"
      >
         <defs>
            <linearGradient id={head} x1="0" y1="0" x2="0.4" y2="1">
               <stop offset="0" stopColor="#f5f2ec" />
               <stop offset="1" stopColor="#e4dfd6" />
            </linearGradient>
            <linearGradient id={ear} x1="0" y1="0" x2="1" y2="1">
               <stop offset="0" stopColor="#f0ece4" />
               <stop offset="1" stopColor="#8f8a80" />
            </linearGradient>
            <linearGradient id={eye} x1="0" y1="0" x2="0" y2="1">
               <stop offset="0" stopColor="#faf8f4" />
               <stop offset="1" stopColor="#f5f2ec" />
            </linearGradient>
            <radialGradient id={node} cx="0.4" cy="0.35" r="0.7">
               <stop offset="0" stopColor="#faf8f4" />
               <stop offset="1" stopColor="#e4dfd6" />
            </radialGradient>
         </defs>
         {!transparent && <rect width="100" height="100" fill="none" />}
         <path
            d="M50 26V15"
            stroke="#f0ece4"
            strokeWidth="4.5"
            strokeLinecap="round"
         />
         <circle
            className={styles.halo}
            cx="50"
            cy="10"
            r="9"
            fill="#e4dfd6"
            opacity="0.25"
         />
         <circle cx="50" cy="10" r="6" fill={`url(#${node})`} />
         <rect
            x="2"
            y="45"
            width="11"
            height="21"
            rx="5.5"
            fill={`url(#${ear})`}
         />
         <rect
            x="87"
            y="45"
            width="11"
            height="21"
            rx="5.5"
            fill={`url(#${ear})`}
         />
         <rect
            x="9"
            y="24"
            width="82"
            height="64"
            rx="26"
            fill={`url(#${head})`}
         />
         <path
            d="M20 40C22 31 30 28 40 28"
            stroke="#fff"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
         />
         <rect
            x="18"
            y="33"
            width="64"
            height="46"
            rx="19"
            fill="#000000"
            stroke="#262626"
            strokeWidth="2"
         />
         <path d="M28 36H46L34 76H24Z" fill="#fff" opacity="0.05" />
         <g className={styles.eyes}>
            <rect
               x="33"
               y="46"
               width="11"
               height="18"
               rx="5.5"
               fill={`url(#${eye})`}
            />
            <rect
               x="56"
               y="46"
               width="11"
               height="18"
               rx="5.5"
               fill={`url(#${eye})`}
            />
            <circle cx="36.5" cy="50.5" r="1.8" fill="#fff" />
            <circle cx="59.5" cy="50.5" r="1.8" fill="#fff" />
         </g>
         <path
            d="M43 70Q50 75 57 70"
            stroke="#f5f2ec"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
         />
         <circle cx="27" cy="68" r="3.2" fill="#e4dfd6" opacity="0.55" />
         <circle cx="73" cy="68" r="3.2" fill="#e4dfd6" opacity="0.55" />
      </svg>
   );
};

export default RobotArt;
