import { writeFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";

export async function writeJson(path, data) {
   const options = await resolveConfig(path);
   const text = await format(JSON.stringify(data, null, 3), {
      ...options,
      filepath: path,
   });
   writeFileSync(path, text, "utf8");
}
