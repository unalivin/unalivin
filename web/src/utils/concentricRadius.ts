export const concentricRadius = (
   outer: number,
   distance: number,
   own: number = outer,
) => {
   const floor = outer / 2;
   const grown = floor + ((own - floor) * (distance - outer)) / outer;
   return Math.max(outer - distance, floor, Math.min(own, grown));
};
