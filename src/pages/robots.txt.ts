import type { APIRoute } from "astro";
import { yol } from "../lib/yol";
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nSitemap: ${site!.toString().replace(/\/$/, "")}${yol("/sitemap.xml")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
