import { error } from "@sveltejs/kit";
import { PUBLIC_API_BASE_URL } from "$env/static/public";

export async function load({ fetch, params }) {
  const response = await fetch(`${PUBLIC_API_BASE_URL}/articles/${params.id}`, {
    credentials: "include"
  });

  if (response.status === 404) return { article: null };
  if (!response.ok) throw error(502, "The story could not be loaded.");

  return { article: await response.json() };
}
