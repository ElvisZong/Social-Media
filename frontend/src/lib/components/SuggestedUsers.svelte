<script>
  /**
   * Suggested Authors   
   * @author Htin Kyaw
   */
  import { goto } from "$app/navigation";
  import { BASE_URL, IMAGES_URL } from "../js/api-urls";
  import { getAvatarUrl } from "../js/ui";
  import Icon from "@iconify/svelte";

  export let users = [];
  export let currentUser = null;
  export let onFollowSuccess = () => {}; // Callback to refresh data

  // Filter users to show only those not already followed and not self
  $: suggestedUsers = users.filter((u) => u.id !== currentUser?.id && !u.isFollowing).slice(0, 3);

  const handleFollow = async (user, event) => {
    event.stopPropagation();
    if (!currentUser) return;

    try {
      const response = await fetch(`${BASE_URL}/users/${currentUser.id}/follows/users/${user.id}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        // Update the user in the list
        users = users.map((u) => (u.id === user.id ? { ...u, isFollowing: true } : u));

        // Trigger refresh at root level
        onFollowSuccess();
      } else {
        console.error("Failed to follow user");
      }
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  const onViewProfile = (userId) => {
    goto(`/profile/${userId}`);
  };

  const onViewAll = () => {
    goto("/discover");
  };
</script>

{#if suggestedUsers.length > 0}
  <div class="suggested-users-card">
    <div class="header">
      <h3 class="title">Who to Follow</h3>
      <!-- svelte-ignore a11y-click-events-have-key-events -->
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <span class="see-all" on:click={onViewAll}>See all</span>
    </div>

    <div class="users-list">
      {#each suggestedUsers as user (user.id)}
        <div class="user-item">
          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
          <img
            class="avatar"
            src={getAvatarUrl(user.avatarUrl, IMAGES_URL)}
            alt={user.name}
            on:click={() => onViewProfile(user.id)}
          />

          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <!-- svelte-ignore a11y-no-static-element-interactions -->
          <div class="user-info" on:click={() => onViewProfile(user.id)}>
            <p class="name">{user.name}</p>
            <p class="username">@{user.username}</p>
          </div>

          {#if currentUser}
            <button class="follow-btn" on:click={(e) => handleFollow(user, e)}>
              <Icon icon="mdi:account-plus-outline" class="icon" />
            </button>
          {/if}
        </div>
      {/each}
    </div>
  </div>
{/if}

<style>
  .suggested-users-card {
    background: white;
    border-radius: 10px;
    box-shadow: 0 2px 1px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 0.5rem;
  }

  .title {
    font-size: 1.125rem;
    font-weight: 600;
    margin: 0;
  }

  .see-all {
    font-size: 0.875rem;
    color: #6366f1;
    cursor: pointer;
    transition: color 0.2s;
  }

  .see-all:hover {
    color: #4f46e5;
    text-decoration: underline;
  }

  .users-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .user-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .avatar {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    object-fit: cover;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    flex-shrink: 0;
    transition: transform 0.2s;
  }

  .avatar:hover {
    transform: scale(1.05);
  }

  .user-info {
    flex: 1;
    min-width: 0;
    cursor: pointer;
  }

  .name {
    font-size: 0.875rem;
    font-weight: 500;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s;
  }

  .user-info:hover .name {
    color: #6366f1;
  }

  .username {
    font-size: 0.75rem;
    color: #6b7280;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .follow-btn {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    border: 1px solid #e5e7eb;
    background: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    flex-shrink: 0;
  }

  .follow-btn:hover {
    background: #6366f1;
    border-color: #6366f1;
  }

  .follow-btn:hover :global(.icon) {
    color: white;
  }

  .follow-btn :global(.icon) {
    font-size: 1.125rem;
    color: #6366f1;
    transition: color 0.2s;
  }

  @media (max-width: 768px) {
    .suggested-users-card {
      padding: 1rem;
    }
  }
</style>
