/**
 * CreateNewArticle page load
 *
 * Overall base
 * @author Nathan Naylin
 */

import { goto } from "$app/navigation";
import { browser } from "$app/environment";

export async function load({ parent }) {
  if (!browser) return;
  const { isLoggedIn, user } = await parent();
  if (!isLoggedIn) goto("/", { replaceState: true });
  return { isLoggedIn, user }
}
