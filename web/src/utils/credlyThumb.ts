const CREDLY_HOST = "images.credly.com";

export const credlyThumb = (url: string, px = 220): string => {
   let host: string;
   try {
      host = new URL(url).hostname;
   } catch {
      return url;
   }
   if (host !== CREDLY_HOST) return url;
   if (url.includes("/size/")) return url;
   return url.replace("/images/", `/size/${px}x${px}/images/`);
};
