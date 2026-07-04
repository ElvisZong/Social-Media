/**
 * ArticleDetails page load
 *
 * Overall base
 * @author Nathan Naylin
 */

import { goto } from "$app/navigation";
import { browser } from "$app/environment";
import { BASE_URL } from "../../../lib/js/api-urls";

export async function load({ fetch, parent, params }) {
  if (!browser) return;
  const { isLoggedIn, user } = await parent();

  const articleId = params.id;
  const ARTICLE_DETAILS_URL = `${BASE_URL}/articles/${articleId}`;
  const resp = await fetch(ARTICLE_DETAILS_URL, { credentials: "include" });
  if (!resp.ok) {
    throw new Error("Article does not exist");
  }
  const data = await resp.json();
  if (!data) return { isLoggedIn, user };

  return { isLoggedIn, user, article: data }
}
