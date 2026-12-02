const PARAM = "project";

export const projectSlug = (title: string) =>
   title
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "");

export const readProjectParam = () =>
   new URL(globalThis.location.href).searchParams.get(PARAM);

export const writeProjectParam = (slug: string | null) => {
   const url = new URL(globalThis.location.href);
   if (slug) url.searchParams.set(PARAM, slug);
   else url.searchParams.delete(PARAM);
   if (url.href !== globalThis.location.href)
      globalThis.history.replaceState(globalThis.history.state, "", url);
};

export const projectShareUrl = (slug: string) => {
   const url = new URL(import.meta.env.BASE_URL, globalThis.location.origin);
   url.searchParams.set(PARAM, slug);
   url.hash = "projects";
   return url.href;
};
