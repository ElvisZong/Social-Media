<script>
  import { goto } from "$app/navigation";
  import { BASE_URL, IMAGES_URL } from "../../../lib/js/api-urls";
  import { getAvatarUrl, getArticleImageUrl } from "../../../lib/js/ui";

  export let data = {};
  const {
    user = {},
    articles = [],
    isOwnProfile = false,
    currentUser = null,
    isFollowing: initialFollowing = false
  } = data;

  // Local reactive state
  let following = initialFollowing;
  let localArticles = [...articles];

  const formatDate = (date) => {
    if (!date) return "";
    try {
      return new Date(date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    } catch {
      return date;
    }
  };

  // Compute mutual followers (if currentUser provided)
  const mutualFollowers =
    !isOwnProfile && currentUser
      ? (user.followers || []).filter((id) => currentUser.following?.includes(id))
      : [];

  function handleBack() {
    goto("/").catch(() => {});
  }

  function handleEditProfile() {
    goto("/profile/edit").catch(() => {});
  }

  function handleCreateArticle() {
    goto("/articles/create").catch(() => {});
  }

  function handleArticleClick(id) {
    goto(`/articles/${id}`).catch(() => {});
  }

  function handleEditArticle(id) {
    goto(`/articles/${id}/edit`).catch(() => {});
  }

  async function handleDeleteArticle(id) {
    if (!confirm("Are you sure you want to delete this article?")) {
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/articles/${id}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (response.ok) {
        // Remove from local articles array
        localArticles = localArticles.filter((a) => a.id !== id);
      } else {
        const error = await response.json();
        console.error(error.message || "Failed to delete article");
      }
    } catch (error) {
      console.error("Error deleting article:", error);
    }
  }

  async function handleFollow() {
    if (!currentUser) {
      console.error("You must be logged in to follow users");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/users/${currentUser.id}/follows/users/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include"
      });

      if (response.ok) {
        following = true;
      } else if (response.status === 403) {
        const error = await response.json();
        console.error("You don't have permission to perform this action");
      } else {
        const error = await response.json();
        console.error(error.message || "Failed to follow user");
      }
    } catch (error) {
      console.error("Error following user:", error);
    }
  }

  async function handleUnfollow() {
    if (!currentUser) {
      console.error("You must be logged in to unfollow users");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/users/${currentUser.id}/follows/users/${user.id}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (response.ok || response.status === 204) {
        following = false;
      } else if (response.status === 403) {
        const error = await response.json();
        console.error("You don't have permission to perform this action");
      } else {
        const error = await response.json();
        console.error(error.message || "Failed to unfollow user");
      }
    } catch (error) {
      console.error("Error unfollowing user:", error);
    }
  }

  function handleViewFollowers() {
    // Could navigate to a followers page or show a modal
    console.log("View followers for user:", user.id);
  }
</script>

<div class="page">
  <div class="container">
    <button class="btn ghost back" on:click={handleBack} aria-label="Back">
      <svg viewBox="0 0 24 24" class="icon"
        ><path
          d="M15 18l-6-6 6-6"
          stroke="currentColor"
          stroke-width="1.6"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        /></svg
      >
      Back
    </button>

    <section class="card profile-card">
      <div class="card-inner">
        <div class="avatar">
          <img src={getAvatarUrl(user.avatarUrl, IMAGES_URL)} alt="avatar" />
        </div>

        <div class="profile-main">
          <div class="profile-header">
            <div>
              <h1 class="name">{user.name}</h1>
              <div class="username">@{user.username}</div>
            </div>

            <div class="profile-actions">
              {#if data.isLoggedIn}
                {#if isOwnProfile}
                  <button class="btn" on:click={handleEditProfile} aria-label="Edit profile">
                    <svg viewBox="0 0 24 24" class="icon"
                      ><path
                        d="M3 21v-3l11-11 3 3L6 21H3zM18 6l0 0 0 0"
                        stroke="currentColor"
                        stroke-width="1.4"
                        fill="none"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      /></svg
                    >
                    Edit Profile
                  </button>
                {:else if currentUser}
                  {#if following}
                    <button class="btn outline" on:click={handleUnfollow}>
                      <svg viewBox="0 0 24 24" class="icon"
                        ><path
                          d="M12 5v14"
                          stroke="currentColor"
                          stroke-width="1.6"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        /><path
                          d="M5 12h14"
                          stroke="currentColor"
                          stroke-width="1.6"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        /></svg
                      >
                      Unfollow
                    </button>
                  {:else}
                    <button class="btn primary" on:click={handleFollow}>
                      <svg viewBox="0 0 24 24" class="icon"
                        ><path
                          d="M12 5v14"
                          stroke="currentColor"
                          stroke-width="1.6"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        /><path
                          d="M5 12h14"
                          stroke="currentColor"
                          stroke-width="1.6"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        /></svg
                      >
                      Follow
                    </button>
                  {/if}
                {/if}{/if}
            </div>
          </div>

          {#if user.bio}
            <p class="bio">{user.bio}</p>
          {/if}

          <div class="meta">
            <div class="meta-item">
              <svg viewBox="0 0 24 24" class="icon small"
                ><path
                  d="M3 7h3l2-2h6l2 2h3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
                  stroke="currentColor"
                  stroke-width="1.4"
                  fill="none"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                /></svg
              >
              <span>Joined {formatDate(user.created_at)}</span>
            </div>

            <div class="sep" />

            <div class="meta-item link" aria-label="Followers">
              <svg viewBox="0 0 24 24" class="icon small"
                ><path
                  d="M17 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"
                  stroke="currentColor"
                  stroke-width="1.4"
                  fill="none"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                /><circle
                  cx="12"
                  cy="7"
                  r="4"
                  stroke="currentColor"
                  stroke-width="1.4"
                  fill="none"
                /></svg
              >
              <span
                ><strong>{user.followersCount || 0}</strong> followers ·
                <strong>{user.followingCount || 0}</strong> following</span
              >
            </div>

            {#if mutualFollowers.length > 0}
              <div class="mutual">· {mutualFollowers.length} mutual</div>
            {/if}
          </div>
        </div>
      </div>
    </section>

    <div class="toolbar">
      <h2>Articles ({localArticles.length})</h2>
      {#if data.isLoggedIn && isOwnProfile}
        <button class="btn primary" on:click={handleCreateArticle}>
          <svg viewBox="0 0 24 24" class="icon"
            ><path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              stroke-width="1.6"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
          >
          New Article
        </button>
      {/if}
    </div>

    <div class="list">
      {#if localArticles.length === 0}
        <section class="card empty">
          <div class="empty-text">
            {isOwnProfile ? "You haven't written any articles yet" : "No articles yet"}
          </div>
        </section>
      {/if}

      {#each localArticles as article (article.id)}
        <article class="card article">
          <div class="article-inner">
            {#if article.headerImageUrl}
              <div
                class="thumb"
                on:click={() => handleArticleClick(article.id)}
                on:keydown={(e) => e.key === "Enter" && handleArticleClick(article.id)}
                role="button"
                tabindex="0"
              >
                <img src={getArticleImageUrl(article.headerImageUrl, IMAGES_URL)} alt={article.title} />
              </div>
            {/if}

            <div class="article-main">
              <button class="article-title-btn" on:click={() => handleArticleClick(article.id)}>
                <h3 class="article-title">
                  {article.title}
                </h3>
              </button>
              <p class="summary">{article.contentPreview || ""}</p>

              <div class="article-footer">
                <div class="meta-row">
                  <div class="meta-item small">
                    <svg viewBox="0 0 24 24" class="icon small"
                      ><circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        stroke-width="1.2"
                        fill="none"
                      /><path
                        d="M12 6v6l4 2"
                        stroke="currentColor"
                        stroke-width="1.2"
                        fill="none"
                        stroke-linecap="round"
                      /></svg
                    >
                    <span>{formatDate(article.createdAt)}</span>
                  </div>
                  <div class="meta-item small">
                    <svg viewBox="0 0 24 24" class="icon small"
                      ><path
                        d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                        stroke="currentColor"
                        stroke-width="1.2"
                        fill="none"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      /><circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        stroke-width="1.2"
                        fill="none"
                      /></svg
                    >
                    <span>{article.viewCount || 0}</span>
                  </div>
                  <div class="meta-item small">
                    <svg viewBox="0 0 24 24" class="icon small"
                      ><path
                        d="M20.8 4.6c-1.9-1.8-5-1.8-6.9 0L12 6.5l-1.9-1.9c-1.9-1.8-5-1.8-6.9 0-2 1.9-2 5 0 7l8.8 8.6 8.8-8.6c2-1.9 2-5.1 0-7z"
                        stroke="currentColor"
                        stroke-width="1.2"
                        fill="none"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      /></svg
                    >
                    <span>{article.likesCount || 0}</span>
                  </div>
                </div>

                {#if isOwnProfile}
                  <div class="article-actions">
                    <button
                      class="btn outline small"
                      on:click={() => handleEditArticle(article.id)}
                    >
                      <svg viewBox="0 0 24 24" class="icon"
                        ><path
                          d="M3 21v-3l11-11 3 3L6 21H3z"
                          stroke="currentColor"
                          stroke-width="1.4"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        /></svg
                      >
                      Edit
                    </button>
                    <button
                      class="btn outline small"
                      on:click={() => handleDeleteArticle(article.id)}
                    >
                      <svg viewBox="0 0 24 24" class="icon"
                        ><path
                          d="M3 6h18M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6M10 6V4h4v2"
                          stroke="currentColor"
                          stroke-width="1.3"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        /></svg
                      >
                      Delete
                    </button>
                  </div>
                {/if}
              </div>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
</div>

<style>
  :global(:root) {
    /* --primary:#b05b6f; */
    --muted: #f8fafc;
    --fg: #0f172a;
    --muted-border: #f1f5f9;
    --danger: #dc2626;
  }

  .page {
    min-height: 100vh;
    /* background: var(--muted); */
    padding: 2rem 1rem;
    box-sizing: border-box;
    font-family:
      system-ui,
      -apple-system,
      "Segoe UI",
      Roboto,
      "Helvetica Neue",
      Arial;
    color: var(--fg);
    display: flex;
    justify-content: center;
  }

  .container {
    width: 100%;
    max-width: 920px;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #e6edf3;
    background: #fff;
    color: var(--fg);
    cursor: pointer;
    font-size: 14px;
  }
  .btn.ghost,
  .btn.ghost:hover {
    background: transparent;
    border: none;
    color: #374151;
    box-shadow: none;
  }
  .btn.primary {
    background: var(--primary);
    color: #fff;
    border-color: var(--primary);
  }
  .btn.outline {
    background: transparent;
    border-color: #e6edf3;
  }
  .btn.small {
    padding: 6px 8px;
    font-size: 13px;
  }
  .btn.ghost.back {
    margin-bottom: 14px;
  }

  .icon {
    width: 16px;
    height: 16px;
  }
  .icon.small {
    width: 14px;
    height: 14px;
    vertical-align: middle;
  }

  .card {
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(2, 6, 23, 0.06);
    margin-bottom: 18px;
    overflow: hidden;
  }

  .profile-card {
    padding: 18px;
  }
  .card-inner {
    display: flex;
    gap: 16px;
    align-items: flex-start;
  }
  .avatar {
    width: 96px;
    height: 96px;
    border-radius: 9999px;
    overflow: hidden;
    background: #eef2ff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 2px solid transparent;
  }
  .avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .avatar-fallback {
    font-size: 32px;
    font-weight: 700;
    color: #1e293b;
  }

  .profile-main {
    flex: 1;
  }
  .profile-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .name {
    margin: 0;
    font-size: 28px;
  }
  .username {
    color: #6b7280;
    margin-top: 4px;
  }

  .profile-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .bio {
    color: #374151;
    margin: 12px 0;
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #6b7280;
    font-size: 14px;
    flex-wrap: wrap;
  }
  .meta-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .sep {
    width: 1px;
    height: 18px;
    background: #e6edf3;
    border-radius: 2px;
  }

  .mutual {
    color: #6b7280;
    font-size: 13px;
  }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 8px 0 18px;
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .card.article {
    padding: 12px;
  }
  .article-inner {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .thumb {
    width: 128px;
    height: 96px;
    flex-shrink: 0;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }
  .thumb:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(2, 6, 23, 0.12);
  }
  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .article-main {
    flex: 1;
  }
  .article-title-btn {
    background: none;
    border: none;
    padding: 0;
    text-align: left;
    width: 100%;
    cursor: pointer;
  }
  .article-title {
    margin: 0 0 6px;
    font-size: 18px;
    color: #0f172a;
    font-weight: 600;
  }
  .article-title-btn:hover .article-title {
    color: var(--primary);
    text-decoration: underline;
  }
  .summary {
    color: #475569;
    margin: 0 0 12px;
    font-size: 14px;
    line-height: 1.5;
    display: block;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .meta-row {
    display: flex;
    gap: 16px;
    color: #6b7280;
    font-size: 13px;
    margin-bottom: 0;
  }
  .meta-item.small {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .article-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-top: 10px;
  }

  .article-actions {
    display: flex;
    gap: 8px;
  }

  .empty {
    padding: 28px;
    text-align: center;
    color: #6b7280;
  }

  /* Responsive */
  @media (max-width: 700px) {
    .card-inner {
      flex-direction: column;
      align-items: flex-start;
    }
    .thumb {
      width: 100%;
      height: 180px;
    }
    .profile-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
    .toolbar {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
    .article-inner {
      flex-direction: column;
    }
    .article-footer {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
    .meta-row {
      flex-wrap: wrap;
    }
  }
</style>
