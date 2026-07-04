import { browser } from "$app/environment";
import { goto } from "$app/navigation";
import { BASE_URL } from "../../lib/js/api-urls";

export async function load({ fetch, parent }) {
  if (!browser) return;
  const { isLoggedIn } = await parent();
  if (isLoggedIn) goto("/", { replaceState: true });

  // Fetch default avatars
  let defaultAvatars = [];
  try {
    const response = await fetch(`${BASE_URL}/users/default-avatars`, {
      credentials: 'include'
    });
    if (response.ok) {
      defaultAvatars = await response.json();
    }
  } catch (error) {
    console.error('Error fetching default avatars:', error);
  }

  return {
    defaultAvatars
  };
}
