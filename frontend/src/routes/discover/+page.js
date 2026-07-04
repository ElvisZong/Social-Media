/* P
* @Author: Htin Kyaw
* Load data for suggested, popular, active
*/

import { browser } from "$app/environment";
import { BASE_URL } from "../../lib/js/api-urls";

export async function load({ fetch, parent }) {
  if (!browser) return;

  const { isLoggedIn, user } = await parent();

  if (!isLoggedIn) {
    return {
      isLoggedIn: false,
      user: null,
      suggestedUsers: [],
      popularUsers: [],
      activeWriters: []
    };
  }

  try {
    // Fetch all three types of users in parallel
    const [suggestedResp, popularResp, activeResp] = await Promise.all([
      fetch(`${BASE_URL}/users/suggested?limit=20`, { credentials: "include" }),
      fetch(`${BASE_URL}/users/popular?limit=20`, { credentials: "include" }),
      fetch(`${BASE_URL}/users/active?limit=20`, { credentials: "include" })
    ]);

    const suggestedUsers = suggestedResp.ok ? await suggestedResp.json() : [];
    const popularUsers = popularResp.ok ? await popularResp.json() : [];
    const activeWriters = activeResp.ok ? await activeResp.json() : [];

    return {
      isLoggedIn,
      user,
      suggestedUsers: suggestedUsers || [],
      popularUsers: popularUsers || [],
      activeWriters: activeWriters || []
    };
  } catch (error) {
    console.error("Error loading discover data:", error);
    return {
      isLoggedIn,
      user,
      suggestedUsers: [],
      popularUsers: [],
      activeWriters: []
    };
  }
}
