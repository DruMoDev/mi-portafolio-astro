import type { APIRoute } from "astro";
import { handleRelay } from "../../lib/relay";

export const prerender = false;

export const ALL: APIRoute = ({ request }) => handleRelay(request, fetch);
