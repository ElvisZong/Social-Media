/**
 * Layout load
 *
 * Overall base
 * @author Nathan Naylin
 */

// Disable server-side rendering
export const ssr = false;

import { BASE_URL } from "../lib/js/api-urls";
export async function load({ fetch }) {
  try {
    const USER_ME_URL = `${BASE_URL}/users/me`;
    const resp = await fetch(USER_ME_URL, { credentials: "include" });
    if (!resp.ok) return { isLoggedIn: false };
    const data = await resp.json();
    if (!data) return { isLoggedIn: false };
    return { isLoggedIn: true, user: data };
  } catch (error) {
    console.error(error);
    return { isLoggedIn: false };
  }
}
