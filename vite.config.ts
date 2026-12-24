import { createReadStream, readFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Serve e copia o WASM do MediaPipe para /mediapipe/wasm (o provador carrega só quando é aberto). */
function mediapipeWasm(): Plugin {
  const dir = "node_modules/@mediapipe/tasks-vision/wasm";
  const files = [
    "vision_wasm_internal.js",
    "vision_wasm_internal.wasm",
    "vision_wasm_nosimd_internal.js",
    "vision_wasm_nosimd_internal.wasm",
  ];
  return {
    name: "mediapipe-wasm",
    configureServer(server) {
      server.middlewares.use("/mediapipe/wasm", (req, res, next) => {
        const file = (req.url ?? "").replace(/^\//, "").split("?")[0] ?? "";
        if (!files.includes(file)) return next();
        res.setHeader("Content-Type", file.endsWith(".wasm") ? "application/wasm" : "text/javascript");
        createReadStream(join(dir, file)).pipe(res);
      });
    },
    generateBundle() {
      for (const file of files) this.emitFile({ type: "asset", fileName: `mediapipe/wasm/${file}`, source: readFileSync(join(dir, file)) });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), mediapipeWasm()],
});
