export interface GlassProfile {
   readonly bend: number;
   readonly rim: number;
   readonly dispersion: number;
   readonly zoom: number;
}

export const GLASS_PROFILE: GlassProfile = {
   bend: 2,
   rim: 45,
   dispersion: 0.15,
   zoom: 1.15,
};
