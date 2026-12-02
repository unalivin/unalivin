import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("build/data", { recursive: true });
copyFileSync("data/services.json", "build/data/services.json");
console.log("Published build/data/services.json");
