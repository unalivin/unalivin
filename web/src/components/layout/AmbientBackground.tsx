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
         backgroundColor: "#000",
         backgroundImage:
            "radial-gradient(rgb(var(--ch-white) / 0.05) 1px, transparent 1px)",
         backgroundSize: "28px 28px",
      }}
   />
);

export default AmbientBackground;
