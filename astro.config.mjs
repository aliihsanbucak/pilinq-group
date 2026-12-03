import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// OKUNUR=1 ile derlenirse çıktı küçültülmez: HTML/CSS/JS okunabilir halde kalır (inceleme için).
const okunur = process.env.OKUNUR === "1";
// GH=1: GitHub Pages için (aliihsanbucak.github.io/pilinq-group/). Kendi alan adında boş bırakılır.
const gh = process.env.GH === "1";

// Statik çıktı: dist/ klasörü herhangi bir hosting'e (cPanel, Cloudflare Pages) yüklenebilir.
export default defineConfig({
  site: gh ? "https://aliihsanbucak.github.io" : "https://www.pilinqtekstil.com",
  base: gh ? "/pilinq-group" : "/",
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: okunur ? "never" : "auto" },
  compressHTML: !okunur,
  outDir: okunur ? "./html-cikti" : gh ? "./dist-gh" : "./dist",
  vite: { plugins: [tailwindcss()], build: { minify: !okunur, cssMinify: !okunur } },
});
