declare module "virtual:hero-latest" {
   const latest: {
      pr: { repo: string; number: string; url: string } | null;
      project: { title: string; live: string } | null;
   };
   export default latest;
}

declare module "virtual:copy-shell" {
   export const personal: import("@data/copyShellSlices").PersonalShell;
   export const ui: import("@data/copyShellSlices").UiShell;
   export const sections: import("@data/copyShellSlices").SectionsShell;
}
