import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { parse, resolve } from "node:path";
import {
   copyFileSync,
   mkdirSync,
   readdirSync,
   readFileSync,
   writeFileSync,
} from "node:fs";
import { PRIVATE_DATA_FILES } from "./scripts/lib/data-files.js";
import { buildMachineFiles } from "./scripts/machine-view.js";
import heroLatest from "./src/data/heroLatestPlugin.js";
import copyShell from "./src/data/copyShellPlugin.js";

const pkg = JSON.parse(
   readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);

function publishData() {
   return {
      name: "publish-data",
      apply: "build",
      closeBundle() {
         const src = new URL("./data/", import.meta.url);
         const out = new URL("./build/data/", import.meta.url);
         mkdirSync(out, { recursive: true });
         for (const file of readdirSync(src)) {
            const { name, ext } = parse(file);
            if (ext === ".json" && !PRIVATE_DATA_FILES.includes(name)) {
               copyFileSync(new URL(file, src), new URL(file, out));
            }
         }
      },
   };
}

const MACHINE_TYPES = new Map([
   ["llms.txt", "text/plain; charset=utf-8"],
   ["index.md", "text/markdown; charset=utf-8"],
   ["unalivin.vcf", "text/vcard; charset=utf-8"],
   ["rss.xml", "application/rss+xml; charset=utf-8"],
]);
function machineView() {
   const root = fileURLToPath(new URL(".", import.meta.url));
   let config;
   return {
      name: "machine-view",
      configResolved(resolved) {
         config = resolved;
      },
      closeBundle() {
         if (config.command !== "build") return;
         const out = resolve(config.root, config.build.outDir);
         for (const [file, body] of buildMachineFiles(root)) {
            writeFileSync(resolve(out, file), body);
         }
      },
      configureServer(server) {
         server.middlewares.use((req, res, next) => {
            const path = req.url?.split("?")[0] ?? "";
            const file = path.slice(config.base.length);
            if (!path.startsWith(config.base) || !MACHINE_TYPES.has(file)) {
               return next();
            }
            res.setHeader("Content-Type", MACHINE_TYPES.get(file));
            res.end(buildMachineFiles(root).get(file));
         });
      },
   };
}

const PRELOAD_FONTS = [
   "yellowtail-latin-400-normal.woff2",
   "bricolage-grotesque-latin-opsz-normal.woff2",
];
function preloadFonts() {
   let base = "/";
   return {
      name: "preload-fonts",
      apply: "build",
      configResolved(resolved) {
         base = resolved.base;
      },
      transformIndexHtml(_html, { bundle = {} }) {
         const assets = Object.values(bundle).filter(
            (output) => output.type === "asset",
         );
         return PRELOAD_FONTS.map((name) => {
            const asset = assets.find((output) => output.names.includes(name));
            if (!asset) {
               throw new Error(`preload-fonts: ${name} is not in the bundle`);
            }
            return {
               tag: "link",
               attrs: {
                  rel: "preload",
                  as: "font",
                  type: "font/woff2",
                  href: base + asset.fileName,
                  crossorigin: true,
               },
               injectTo: "head",
            };
         });
      },
   };
}

const CSP = [
   "default-src 'self'",
   "script-src 'self' https://scripts.simpleanalyticscdn.com https://www.googletagmanager.com",
   "style-src 'self' 'unsafe-inline'",
   "img-src 'self' data: https://images.credly.com https://queue.simpleanalyticscdn.com https://*.google-analytics.com https://*.googletagmanager.com",
   "font-src 'self'",
   "connect-src 'self' https://github-contributions-api.jogruber.de https://queue.simpleanalyticscdn.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
   "object-src 'none'",
   "base-uri 'self'",
   "form-action 'self'",
].join("; ");
function contentSecurityPolicy() {
   return {
      name: "content-security-policy",
      apply: "build",
      transformIndexHtml: () => [
         {
            tag: "meta",
            attrs: { "http-equiv": "Content-Security-Policy", content: CSP },
            injectTo: "head-prepend",
         },
      ],
   };
}

export default defineConfig(() => ({
   plugins: [
      tailwindcss(),
      react(),
      publishData(),
      machineView(),
      preloadFonts(),
      contentSecurityPolicy(),
      heroLatest(),
      copyShell(),
   ],
   base: "/",
   define: {
      "import.meta.env.APP_VERSION": JSON.stringify(pkg.version),
      "import.meta.env.BUILD_DATE": JSON.stringify(
         new Date().toISOString().slice(0, 10),
      ),
   },
   resolve: {
      alias: {
         "@": fileURLToPath(new URL("./src", import.meta.url)),
         "@components": fileURLToPath(
            new URL("./src/components", import.meta.url),
         ),
         "@pages": fileURLToPath(new URL("./src/pages", import.meta.url)),
         "@assets": fileURLToPath(new URL("./src/assets", import.meta.url)),
         "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
         "@hooks": fileURLToPath(new URL("./src/hooks", import.meta.url)),
         "@data": fileURLToPath(new URL("./src/data", import.meta.url)),
      },
   },
   server: {
      port: 3000,
      allowedHosts: [".e2b.app"],
      open: false,
   },
   build: {
      outDir: "build",
      sourcemap: false,
      target: "esnext",
      cssCodeSplit: true,
      rollupOptions: {
         output: {
            manualChunks(id) {
               if (!id.includes("node_modules")) return;
               if (id.includes("/motion/") || id.includes("framer-motion"))
                  return "animations";
               if (
                  id.includes("/node_modules/react/") ||
                  id.includes("/node_modules/react-dom/")
               )
                  return "vendor";
            },
         },
      },
      chunkSizeWarningLimit: 1000,
   },
   test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/__tests__/setup.ts"],
      testTimeout: 30_000,
      maxWorkers: 4,
   },
}));
