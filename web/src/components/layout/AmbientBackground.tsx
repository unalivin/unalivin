const AmbientBackground = () => (
   <div
      aria-hidden="true"
      style={{
         position: "fixed",
         top: 0,
         left: 0,
         width: "100%",
         height: "100lvh",
         zIndex: -1,
         pointerEvents: "none",
         transform: "translateZ(0)",
         backgroundColor: "#121211",
         backgroundImage: [
            "radial-gradient(circle, rgb(228 223 214 / 0.11) 1.2px, transparent 1.6px)",
            "radial-gradient(circle, rgb(228 223 214 / 0.07) 0.8px, transparent 1.2px)",
         ].join(", "),
         backgroundSize: "96px 96px, 24px 24px",
      }}
   />
);

export default AmbientBackground;
