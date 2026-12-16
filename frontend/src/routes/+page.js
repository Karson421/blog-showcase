import { PUBLIC_API_BASE_URL } from "$env/static/public";

const ARTICLES_URL = `${PUBLIC_API_BASE_URL}/articles`;

/**
 * TODO Load your own data in the homepage here.
 *
 * You may need other *.js files with other load functions too.
 */
export async function load({ fetch }) {
  try {
    const response = await fetch(ARTICLES_URL, { credentials: "include" });
    if (!response.ok) return { articles: [], initialLoadError: true };
    return { articles: await response.json(), initialLoadError: false };
  } catch {
    return { articles: [], initialLoadError: true };
  }
}
