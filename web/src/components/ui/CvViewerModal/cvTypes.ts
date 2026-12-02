export type CvInline =
   | string
   | { t: "b" | "i" | "code"; c: CvInline[] }
   | { t: "a"; href: string; c: CvInline[] }
   | { t: "icon"; name: string }
   | { t: "br" };

export type CvBullet = { text: CvInline[]; sub: CvInline[][] };

export type CvBlock =
   | {
        t: "entry";
        title: CvInline[];
        subtitle: CvInline[];
        date: CvInline[];
        meta: CvInline[];
        items: CvBullet[];
     }
   | { t: "list"; items: (CvBullet & { aside?: CvInline[] })[] }
   | { t: "rows"; rows: CvInline[][] }
   | { t: "para"; c: CvInline[] };

export interface CvJson {
   version: string | null;
   header: { name: string; tagline: string[]; links: CvInline[][] };
   sections: { title: string; blocks: CvBlock[] }[];
}
