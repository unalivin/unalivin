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
         background: [
            "radial-gradient(ellipse 80% 55% at 6% 0%, rgb(56 56 56 / 0.7), transparent 70%)",
            "radial-gradient(ellipse 90% 50% at 50% 112%, rgb(246 197 107 / 0.22), transparent 70%)",
            "radial-gradient(ellipse 70% 45% at 95% 105%, rgb(184 184 184 / 0.16), transparent 70%)",
            "linear-gradient(170deg, #121212 0%, #050505 45%, #000 62%, #100c04 100%)",
         ].join(", "),
      }}
   >
      <div
         style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
               "radial-gradient(rgb(var(--ch-white) / 0.04) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
               "radial-gradient(ellipse 90% 70% at 50% 30%, black 20%, transparent 80%)",
            WebkitMaskImage:
               "radial-gradient(ellipse 90% 70% at 50% 30%, black 20%, transparent 80%)",
         }}
      />
   </div>
);

export default AmbientBackground;
