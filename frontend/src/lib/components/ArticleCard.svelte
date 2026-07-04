<script>
  /**
   * ArticleCard - Article Card
   *
   * Article Card base
   * @author Nathan Naylin
   *
   * Implementation of like functionality
   * Reactive state for likes
   * @author Htin Kyaw
   */

  import dayjs from "dayjs";
  import IconText from "./IconText.svelte";
  import IconToggleBtn from "./IconToggleBtn.svelte";
  import { BASE_URL, IMAGES_URL } from "../js/api-urls";
  import { getAvatarUrl } from "../js/ui";
  import { goto } from "$app/navigation";
  import IconOnlyBtn from "./IconOnlyBtn.svelte";
  import { formatNumToReadableStr } from "../js/utils";

  export let data;
  export let article;
  export let showEditDelete = false;
  export let fetchArticles;
  export let onFollowSuccess = () => {}; // Callback to refresh data after follow/unfollow

  let isLiked = article?.isLiked || false;
  let likesCount = article?.likesCount || 0;
  $: isBookmarked = article.isBookmarked;

  // Update reactive variables when article prop changes
  $: {
    isLiked = article?.isLiked || false;
    likesCount = article?.likesCount || 0;
  }

  const toggleLike = async (event) => {
    // Prevent navigation to article details
    event.stopPropagation();
    if (!data.isLoggedIn) return;

    const articleId = article.id;
    const wasLiked = isLiked;
    const previousCount = likesCount;

    try {
      if (isLiked) {
        // Unlike the article
        const response = await fetch(`${BASE_URL}/articles/${articleId}/likes/me`, {
          method: "DELETE",
          credentials: "include"
        });

        if (response.ok) {
          isLiked = false;
          likesCount = Math.max(0, likesCount - 1);
        } else {
          console.log("Failed to unlike article");
        }
      } else {
        // Like the article
        const response = await fetch(`${BASE_URL}/articles/${articleId}/likes`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          }
        });

        if (response.ok) {
          isLiked = true;
          likesCount = likesCount + 1;
        } else {
          console.error("Failed to like article");
        }
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      // Revert on error
      isLiked = wasLiked;
      likesCount = previousCount;
    }
  };

  const toggleBookmark = async () => {
    const method = isBookmarked ? "DELETE" : "POST";
    const res = await fetch(
      `${BASE_URL}/articles/${article?.id}/bookmarks/users/${data?.user?.id}`,
      {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include"
      }
    );
    isBookmarked = !isBookmarked;
  };

  const toggleFollow = async (event) => {
    event.stopPropagation();
    if (!data.isLoggedIn || !data.user) return;

    const userId = data.user.id;
    const followeeId = article?.author?.id;
    if (!followeeId) return;

    const wasFollowing = article.author.isFollowing;

    try {
      if (article.author.isFollowing) {
        // Unfollow
        const response = await fetch(`${BASE_URL}/users/${userId}/follows/users/${followeeId}`, {
          method: "DELETE",
          credentials: "include"
        });

        if (response.ok) {
          article.author.isFollowing = false;
          // Refresh articles list to update FollowingActivity
          if (fetchArticles) {
            fetchArticles(1, false);
          }
          // Trigger callback to refresh SuggestedUsers
          onFollowSuccess();
        } else {
          console.error("Failed to unfollow user");
        }
      } else {
        // Follow
        const response = await fetch(`${BASE_URL}/users/${userId}/follows/users/${followeeId}`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          }
        });

        if (response.ok) {
          article.author.isFollowing = true;
          // Refresh articles list to update FollowingActivity
          if (fetchArticles) {
            fetchArticles(1, false);
          }
          // Trigger callback to refresh SuggestedUsers
          onFollowSuccess();
        } else {
          console.error("Failed to follow user");
        }
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
      article.author.isFollowing = wasFollowing;
    }
  };

  const onClickArticle = () => {
    goto(`/articles/${article?.id}`);
  };

  const deleteArticle = async (id) => {
    try {
      const resp = await fetch(`${BASE_URL}/articles/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      if (!resp.ok) return;
      fetchArticles(1, false);
    } catch (error) {
      console.error(error);
    }
  };

  const onClickAuthor = (event) => {
    event.stopPropagation();
    goto(`/profile/${article?.author?.id}`);
  };
</script>

<div class="card">
  {#if showEditDelete}
    <div class="edit-delete-btns">
      <IconOnlyBtn
        icon={"material-symbols-light:edit-square-outline"}
        isFilled={false}
        onClick={() => goto(`/articles/${article.id}/edit`)}
      />
      <IconOnlyBtn
        icon={"material-symbols-light:delete-rounded"}
        isFilled={true}
        onClick={() => deleteArticle(article.id)}
      />
    </div>
  {/if}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div on:click={onClickArticle}>
    <img
      class="card-image"
      src={article && article.headerImageUrl
        ? `${IMAGES_URL}${article?.headerImageUrl}`
        : `${IMAGES_URL}/images/default-article-header.png`}
      alt={article?.title}
    />
    <div class="card-body">
      <div class="author">
        <div class="author-img-name" on:click={onClickAuthor}>
          <img
            class="author-img"
            src={getAvatarUrl(article?.author?.avatarUrl, IMAGES_URL)}
            alt={article?.author?.name}
            on:error={(e) => {
              console.log("Avatar URL:", article?.author?.avatarUrl);
              console.log("Full URL:", e.target.src);
            }}
          />
          <p class="author-name">{article?.author?.name}</p>
        </div>
        {#if data?.isLoggedIn && data?.user?.id != article?.author?.id}
          <div class="follow-button">
            <IconToggleBtn
              isOn={article?.author?.isFollowing}
              iconOn={"material-symbols:person-remove-outline"}
              iconOff={"material-symbols:person-add-outline"}
              callAPI={toggleFollow}
            />
          </div>
        {/if}
      </div>
      <p class="card-title">{article?.title}</p>
      <p class="card-description">{article?.contentPreview}</p>
    </div>
    <div class="card-footer">
      <div class="card-likes-date">
        {#if data?.isLoggedIn}
          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <!-- svelte-ignore a11y-no-static-element-interactions -->
          <div class="like-button" on:click={toggleLike}>
            <IconText
              icon={isLiked ? "mdi:cards-heart" : "mdi:cards-heart-outline"}
              text={formatNumToReadableStr(likesCount)}
              class={isLiked ? "liked" : ""}
            />
          </div>
        {:else}
          <IconText icon="mdi-light:heart" text={formatNumToReadableStr(likesCount)} />
        {/if}
        <!-- Display views to public -->
        <IconText icon="mdi-light:eye" text={formatNumToReadableStr(article?.viewCount)} />
        <IconText
          icon="mdi-light:calendar"
          text={dayjs(article?.createdAt).format("MMM DD, YYYY")}
        />
      </div>
      {#if data?.isLoggedIn}
        <div class="bookmark-button">
          <IconToggleBtn
            isOn={article?.isBookmarked}
            iconOn={"material-symbols:bookmark"}
            iconOff={"material-symbols-light:bookmark-outline"}
            callAPI={toggleBookmark}
          />
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .card {
    flex: 1 1 auto;
    align-self: flex-start;
    border-radius: 10px;
    background: #fff;
    box-shadow: 0 2px 1px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s ease;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    cursor: pointer;
    position: relative;

    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
    }

    & .edit-delete-btns {
      top: 1rem;
      right: 1rem;
      position: absolute;
      display: flex;
      gap: 0.5rem;
      z-index: 10;
    }
  }

  .card-image {
    width: 100%;
    height: 190px;
    border-radius: 10px;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    object-fit: cover;
  }

  .card-body {
    padding: 1rem 1rem;
    height: calc(2.6rem + 4.5rem + 2rem + 5rem);

    & .author {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;

      & .author-img-name {
        display: flex;
        align-items: center;
      }

      & .author-img {
        width: 2rem;
        height: 2rem;
        border-radius: 50%;
        margin-right: 8px;
      }
    }

    & .card-title {
      font-size: 1.2rem;
      line-height: 1.3rem;
      font-weight: bold;
      margin: 20px 0;
      max-height: 2.6rem;
      overflow: hidden;
    }

    & .card-description {
      font-size: 0.92rem;
      line-height: 1.5rem;
      color: #555;
      margin-bottom: 16px;
      max-height: 4.5rem;
      overflow: hidden;
    }
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0px 15px;
    margin-bottom: 1rem;
    font-size: 0.9rem;
    color: #777;

    & .card-likes-date {
      display: flex;
      justify-content: start;
      align-items: center;
      gap: 0.8rem;

      & .like-button {
        cursor: pointer;
        transition: transform 0.2s ease;

        &:hover {
          transform: scale(1.1);
        }

        & :global(.liked) {
          color: #e74c3c;
        }
      }
    }
  }

  .follow-button,
  .bookmark-button {
    cursor: pointer;
    transition: transform 0.2s ease;

    &:hover {
      transform: scale(1.1);
    }
  }

  @media only screen and (max-width: 768px) {
    .card {
      width: 100%;
    }
  }
</style>
