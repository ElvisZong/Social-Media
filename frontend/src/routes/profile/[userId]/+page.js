import { BASE_URL } from "../../../lib/js/api-urls";
import { error } from '@sveltejs/kit';

export async function load({ fetch, parent, params }) {
  const { userId } = params;
  const { user: currentUser, isLoggedIn } = await parent();

  try {
    // Fetch user profile by ID
    const userResp = await fetch(`${BASE_URL}/users/${userId}`, {
      credentials: "include"
    });

    if (!userResp.ok) {
      throw error(userResp.status, `User not found`);
    }

    const user = await userResp.json();

    // Check if this is the current user's profile
    const isOwnProfile = isLoggedIn && currentUser?.id === parseInt(userId);

    // Fetch user's articles
    const articlesResp = await fetch(
      `${BASE_URL}/articles?authorId=${user.id}`,
      { credentials: "include" }
    );

    let articles = [];
    if (articlesResp.ok) {
      const data = await articlesResp.json();
      articles = data.articles || [];
    }

    // Check if current user is following this user
    let isFollowing = false;
    if (isLoggedIn && !isOwnProfile && currentUser?.id) {
      try {
        const followResp = await fetch(
          `${BASE_URL}/users/${currentUser.id}/followees`,
          { credentials: "include" }
        );
        if (followResp.ok) {
          const { followees = [] } = await followResp.json();
          isFollowing = followees.some(followee => followee.id === user.id);
        }
      } catch (err) {
        console.error("Error checking follow status:", err);
      }
    }

    return {
      user,
      articles,
      isOwnProfile,
      currentUser,
      isFollowing
    };
  } catch (err) {
    console.error("Error loading profile:", err);
    throw error(500, "Failed to load profile");
  }
}
