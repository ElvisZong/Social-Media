<script>
    /**
   * Discover Page
   *
   * Suggested Authors: Returns users not followed by current user, ordered by follower count and view count
   * Popular Authors: Returns users ordered by total article views
   * Active Writers:  Returns users ordered by recent article activity and views
   * @author Htin Kyaw
   */

  import { goto } from "$app/navigation";
  import { BASE_URL, IMAGES_URL } from "../../lib/js/api-urls";
  import { getAvatarUrl } from "../../lib/js/ui";
  import Icon from "@iconify/svelte";

  export let data;

  let searchQuery = "";
  let activeTab = "suggested";

  $: currentUser = data.user;
  $: suggestedUsers = data.suggestedUsers || [];
  $: popularUsers = data.popularUsers || [];
  $: activeWriters = data.activeWriters || [];

  // Get current user list based on active tab
  $: currentUserList =
    activeTab === "suggested"
      ? suggestedUsers
      : activeTab === "popular"
        ? popularUsers
        : activeWriters;

  // Apply search filter reactively - updates whenever searchQuery or currentUserList changes
  $: displayedUsers = !searchQuery
    ? currentUserList
    : currentUserList.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.bio?.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const handleFollow = async (user) => {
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
        // Update the user in all lists
        suggestedUsers = suggestedUsers.map((u) =>
          u.id === user.id ? { ...u, isFollowing: true } : u
        );
        popularUsers = popularUsers.map((u) =>
          u.id === user.id ? { ...u, isFollowing: true } : u
        );
        activeWriters = activeWriters.map((u) =>
          u.id === user.id ? { ...u, isFollowing: true } : u
        );
      }
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  const handleUnfollow = async (user) => {
    if (!currentUser) return;

    try {
      const response = await fetch(`${BASE_URL}/users/${currentUser.id}/follows/users/${user.id}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (response.ok) {
        // Update the user in all lists
        suggestedUsers = suggestedUsers.map((u) =>
          u.id === user.id ? { ...u, isFollowing: false } : u
        );
        popularUsers = popularUsers.map((u) =>
          u.id === user.id ? { ...u, isFollowing: false } : u
        );
        activeWriters = activeWriters.map((u) =>
          u.id === user.id ? { ...u, isFollowing: false } : u
        );
      }
    } catch (error) {
      console.error("Error unfollowing user:", error);
    }
  };

  const onViewProfile = (userId) => {
    goto(`/profile/${userId}`);
  };
</script>

<svelte:head>
  <title>Discover People</title>
</svelte:head>

<div class="container">
  <div class="header">
    <h1 class="title">Discover People</h1>
    <p class="subtitle">Find interesting writers and grow your network</p>
  </div>

  <!-- Search -->
  <div class="search-card">
    <div class="search-input-wrapper">
      <Icon icon="mdi:magnify" class="search-icon" />
      <input
        type="text"
        placeholder="Search users by name, username, or bio..."
        bind:value={searchQuery}
        class="search-input"
      />
    </div>
  </div>

  <!-- Tabs -->
  <div class="tabs">
    <button
      class="tab"
      class:active={activeTab === "suggested"}
      on:click={() => (activeTab = "suggested")}
    >
      <Icon icon="mdi:account-group-outline" class="tab-icon" />
      Suggested
    </button>
    <button
      class="tab"
      class:active={activeTab === "popular"}
      on:click={() => (activeTab = "popular")}
    >
      <Icon icon="mdi:trending-up" class="tab-icon" />
      Popular
    </button>
    <button
      class="tab"
      class:active={activeTab === "active"}
      on:click={() => (activeTab = "active")}
    >
      Active Writers
    </button>
  </div>

  <!-- User Grid -->
  <div class="user-grid">
    {#if displayedUsers.length > 0}
      {#each displayedUsers as user (user.id)}
        <div class="user-card">
          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
          <img
            class="avatar-large"
            src={getAvatarUrl(user.avatarUrl, IMAGES_URL)}
            alt={user.name}
            on:click={() => onViewProfile(user.id)}
          />

          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <!-- svelte-ignore a11y-no-static-element-interactions -->
          <div class="user-info" on:click={() => onViewProfile(user.id)}>
            <h3 class="user-name">{user.name}</h3>
            <p class="user-username">@{user.username}</p>
          </div>

          {#if user.bio}
            <p class="user-bio">{user.bio}</p>
          {/if}

          <div class="user-stats">
            <span>{user.followersCount || 0} followers</span>
            <span>•</span>
            <span>{user.articleCount || 0} articles</span>
          </div>

          {#if currentUser}
            <button
              class="follow-button"
              class:following={user.isFollowing}
              on:click={() => (user.isFollowing ? handleUnfollow(user) : handleFollow(user))}
            >
              <Icon icon="mdi:account-plus-outline" class="btn-icon" />
              {user.isFollowing ? "Following" : "Follow"}
            </button>
          {/if}
        </div>
      {/each}
    {:else}
      <div class="empty-state">
        <Icon icon="mdi:account-search-outline" class="empty-icon" />
        <p class="empty-text">
          {searchQuery
            ? "No users found matching your search"
            : activeTab === "suggested"
              ? "No suggested users at the moment"
              : "No users found"}
        </p>
      </div>
    {/if}
  </div>
</div>

<style>
  .container {
    min-height: 100vh;
    background-color: oklch(0.98 0.008 15);
    padding: 2rem min(10rem, 5%);
  }

  .header {
    margin-bottom: 2rem;
  }

  .title {
    font-size: 1.875rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
    color: oklch(0.35 0.02 15);
    line-height: 1.3;
  }

  .subtitle {
    color: oklch(0.55 0.03 15);
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.5;
  }

  .search-card {
    background: oklch(0.99 0.005 15);
    border-radius: var(--radius, 0.625rem);
    border: 1px solid oklch(0.88 0.02 15);
    padding: 0.875rem;
    margin-bottom: 1.5rem;
  }

  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .search-input-wrapper :global(.search-icon) {
    position: absolute;
    left: 0.875rem;
    width: 1.125rem;
    height: 1.125rem;
    color: oklch(0.55 0.03 15);
    pointer-events: none;
  }

  .search-input {
    width: 100%;
    padding: 0.625rem 0.875rem 0.625rem 2.75rem;
    border: 1px solid oklch(0.88 0.02 15);
    border-radius: calc(var(--radius, 0.625rem) - 2px);
    background: oklch(0.96 0.012 15);
    font-size: 0.9375rem;
    color: oklch(0.35 0.02 15);
    outline: none;
    transition: all 0.2s ease;
  }

  .search-input::placeholder {
    color: oklch(0.55 0.03 15);
  }

  .search-input:focus {
    border-color: oklch(0.58 0.11 5);
    background: oklch(0.99 0.005 15);
    box-shadow: 0 0 0 3px oklch(0.58 0.11 5 / 0.1);
  }

  .tabs {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 1.75rem;
    background: oklch(0.99 0.005 15);
    border-radius: var(--radius, 0.625rem);
    padding: 0.375rem;
    border: 1px solid oklch(0.88 0.02 15);
  }

  .tab {
    flex: 1;
    padding: 0.625rem 1rem;
    border: none;
    background: transparent;
    border-radius: calc(var(--radius, 0.625rem) - 4px);
    cursor: pointer;
    font-size: 0.875rem;
    font-weight: 500;
    color: oklch(0.55 0.03 15);
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  .tab:hover:not(.active) {
    background: oklch(0.94 0.015 15);
    color: oklch(0.35 0.02 15);
  }

  .tab.active {
    background: oklch(0.58 0.11 5);
    color: oklch(0.99 0.005 15);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .tab :global(.tab-icon) {
    width: 1rem;
    height: 1rem;
  }

  .user-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }

  .user-card {
    background: oklch(0.99 0.005 15);
    border-radius: var(--radius, 0.625rem);
    border: 1px solid oklch(0.88 0.02 15);
    padding: 1.5rem;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .user-card:hover {
    border-color: oklch(0.58 0.11 5 / 0.3);
    box-shadow: 0 4px 12px oklch(0.35 0.02 15 / 0.08);
    transform: translateY(-2px);
  }

  .avatar-large {
    width: 4rem;
    height: 4rem;
    border-radius: 50%;
    object-fit: cover;
    cursor: pointer;
    border: 2px solid oklch(0.88 0.02 15);
    box-shadow: 0 2px 4px oklch(0.35 0.02 15 / 0.06);
    margin-bottom: 1rem;
    transition: transform 0.2s ease;
  }

  .avatar-large:hover {
    transform: scale(1.05);
    border-color: oklch(0.58 0.11 5);
  }

  .user-info {
    cursor: pointer;
    margin-bottom: 0.75rem;
    width: 100%;
  }

  .user-name {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 0.25rem 0;
    color: oklch(0.35 0.02 15);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s ease;
    line-height: 1.5;
  }

  .user-info:hover .user-name {
    color: oklch(0.58 0.11 5);
  }

  .user-username {
    font-size: 0.875rem;
    color: oklch(0.55 0.03 15);
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.5;
  }

  .user-bio {
    font-size: 0.875rem;
    color: oklch(0.45 0.025 15);
    margin: 0 0 0.875rem 0;
    line-height: 1.6;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    width: 100%;
  }

  .user-stats {
    font-size: 0.8125rem;
    color: oklch(0.55 0.03 15);
    margin-bottom: 1rem;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    line-height: 1.5;
  }

  .follow-button {
    width: 100%;
    padding: 0.625rem 1rem;
    border: 1px solid oklch(0.58 0.11 5);
    background: oklch(0.58 0.11 5);
    color: oklch(0.99 0.005 15);
    border-radius: calc(var(--radius, 0.625rem) - 2px);
    cursor: pointer;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    line-height: 1.5;
  }

  .follow-button:hover {
    background: oklch(0.52 0.11 5);
    border-color: oklch(0.52 0.11 5);
    box-shadow: 0 2px 4px oklch(0.58 0.11 5 / 0.2);
  }

  .follow-button.following {
    background: oklch(0.92 0.025 15);
    color: oklch(0.35 0.02 15);
    border-color: oklch(0.88 0.02 15);
  }

  .follow-button.following:hover {
    background: oklch(0.88 0.04 5);
    border-color: oklch(0.82 0.03 15);
  }

  .follow-button :global(.btn-icon) {
    width: 1.125rem;
    height: 1.125rem;
  }

  .empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 4rem 2rem;
    background: oklch(0.99 0.005 15);
    border-radius: var(--radius, 0.625rem);
    border: 1px solid oklch(0.88 0.02 15);
  }

  .empty-state :global(.empty-icon) {
    width: 4rem;
    height: 4rem;
    color: oklch(0.82 0.03 15);
    margin-bottom: 1rem;
  }

  .empty-text {
    color: oklch(0.55 0.03 15);
    font-size: 1rem;
    line-height: 1.5;
  }

  @media (max-width: 768px) {
    .container {
      padding: 1rem 5%;
    }

    .user-grid {
      grid-template-columns: 1fr;
    }

    .title {
      font-size: 1.5rem;
    }

    .tabs {
      flex-direction: column;
    }

    .tab {
      justify-content: flex-start;
    }
  }
</style>
