import { defineConfig } from "astro/config";

import site from "./site.config.json" with { type: "json" };

export default defineConfig({
  site: site.origin,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  devToolbar: { enabled: false },
});
