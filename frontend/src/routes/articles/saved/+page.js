import { browser } from "$app/environment";
import { goto } from "$app/navigation";
import { BASE_URL } from "../../../lib/js/api-urls.js"

export async function load({ fetch, parent, params }) {
  if (!browser) return;
  const { isLoggedIn, user } = await parent();
  if (!isLoggedIn) goto("/", { replaceState: true });

  const ARTICLE_DETAILS_URL = `${BASE_URL}/articles/bookmarks`;
  const resp = await fetch(ARTICLE_DETAILS_URL, { credentials: "include" });
  if (!resp.ok) return { isLoggedIn, user };
  const data = await resp.json();
  if (!data) return { isLoggedIn, user };

  return { isLoggedIn, user, articles: data.articles };
}
