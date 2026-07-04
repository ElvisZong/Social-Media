<script>
  /**
   * Folowing Authors
   *
   * @author Htin Kyaw
   */

  import { goto } from "$app/navigation";
  import { IMAGES_URL } from "../js/api-urls";
  import { getAvatarUrl } from "../js/ui";
  import Icon from "@iconify/svelte";

  export let articles = [];
  //   export let currentUser = null;

  // Get recent articles from people the user follows
  $: followingArticles = articles
    .filter((article) => article.author?.isFollowing)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Converts dates to relative time format like:
  // "Just now" (less than 1 hour)
  // "5h ago" (less than 24 hours)
  // "Yesterday" (less than 48 hours)
  // "5d ago" (more than 48 hours)
  const formatDate = (date) => {
    const now = new Date();
    const articleDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - articleDate.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return "Just now";
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const onArticleClick = (articleId) => {
    goto(`/articles/${articleId}`);
  };

  const onViewProfile = (event, userId) => {
    event.stopPropagation();
    goto(`/profile/${userId}`);
  };
</script>

{#if followingArticles.length > 0}
  <div class="following-activity-card">
    <div class="header">
      <Icon icon="mdi:file-document-outline" class="header-icon" />
      <h3 class="title">Recent from Following</h3>
    </div>

    <div class="articles-list">
      {#each followingArticles as article (article.id)}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <div class="article-item" on:click={() => onArticleClick(article.id)}>
          <div class="author-info">
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
            <img
              class="avatar"
              src={getAvatarUrl(article.author?.avatarUrl, IMAGES_URL)}
              alt={article.author?.name}
              on:click={(e) => onViewProfile(e, article.author?.id)}
            />

            <div class="author-details">
              <p class="author-text">
                <!-- svelte-ignore a11y-click-events-have-key-events -->
                <!-- svelte-ignore a11y-no-static-element-interactions -->
                <span class="author-name" on:click={(e) => onViewProfile(e, article.author?.id)}>
                  {article.author?.name}
                </span>
                <span class="posted-text"> posted</span>
              </p>
              <p class="time-ago">{formatDate(article.createdAt)}</p>
            </div>
          </div>

          <h4 class="article-title">{article.title}</h4>
        </div>
      {/each}
    </div>
  </div>
{/if}

<style>
  .following-activity-card {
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
    align-items: center;
    gap: 0.5rem;
    padding-bottom: 0.5rem;
  }

  .header :global(.header-icon) {
    width: 1.25rem;
    height: 1.25rem;
    color: #6b7280;
  }

  .title {
    font-size: 1.125rem;
    font-weight: 600;
    margin: 0;
  }

  .articles-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .article-item {
    cursor: pointer;
    padding: 0.75rem;
    border-radius: 8px;
    transition: background-color 0.2s;
    margin: 0 -0.75rem;
  }

  .article-item:hover {
    background-color: #f9fafb;
  }

  .author-info {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
  }

  .avatar {
    width: 2rem;
    height: 2rem;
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

  .author-details {
    flex: 1;
    min-width: 0;
  }

  .author-text {
    font-size: 0.875rem;
    margin: 0;
  }

  .author-name {
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s;
  }

  .author-name:hover {
    color: #6366f1;
  }

  .posted-text {
    color: #6b7280;
  }

  .time-ago {
    font-size: 0.75rem;
    color: #9ca3af;
    margin: 0;
  }

  .article-title {
    font-size: 0.875rem;
    font-weight: 500;
    margin: 0;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    transition: color 0.2s;
  }

  .article-item:hover .article-title {
    color: #6366f1;
  }

  @media (max-width: 768px) {
    .following-activity-card {
      padding: 1rem;
    }
  }
</style>
