import { BASE_URL } from "$lib/js/api-urls";
import { redirect } from '@sveltejs/kit';

export async function load({ fetch, parent }) {
  const { user, isLoggedIn } = await parent();

  // Redirect to login if not authenticated
  if (!isLoggedIn) {
    throw redirect(302, '/login');
  }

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

  // For username validation, we'll check availability dynamically
  // rather than loading all usernames upfront
  return {
    user,
    defaultAvatars,
    existingUsernames: [] // Will check via API during submission
  };
}

