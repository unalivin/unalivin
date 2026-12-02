export type TemplateValues = Record<string, string | number | undefined>;

export const fillTemplate = (
   template: string,
   values: TemplateValues = {},
): string =>
   template.replaceAll(/\{(\w+)\}/g, (_, name: string) =>
      String(values[name] ?? ""),
   );
