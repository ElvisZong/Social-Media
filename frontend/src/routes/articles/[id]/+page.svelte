<script>
  /**
   * Article Details Page
   *
   * Article Details Page base
   * @author Nathan Naylin
   *
   * Reactive state for like and follow functionality
   * @author Htin Kyaw
   */

  import dayjs from "dayjs";
  import DOMPurify from "dompurify";
  import GoBack from "../../../lib/components/GoBack.svelte";
  import IconText from "../../../lib/components/IconText.svelte";
  import IconToggleBtn from "../../../lib/components/IconToggleBtn.svelte";
  import IconToggleFilledBtn from "../../../lib/components/IconToggleFilledBtn.svelte";
  import Comments from "../../../lib/components/Comments.svelte";
  import { BASE_URL, IMAGES_URL } from "../../../lib/js/api-urls";
  import { getAvatarUrl } from "../../../lib/js/ui";
  import { onMount } from "svelte";
  import { invalidate, goto } from "$app/navigation";
  import { page } from "$app/stores";
  import ShareArticle from "../../../lib/components/ShareArticle.svelte";
  import { formatNumToReadableStr } from "../../../lib/js/utils";

  let showShareDialog = false;

  export let data;
  let articleId = $page.params.id;
  $: article = data.article;
  $: isBookmarked = article?.isBookmarked;

  let isLiked = article?.isLiked || false;
  let likesCount = article?.likesCount || 0;
  let isFollowing = article?.author?.isFollowing || false;

  // Update reactive variables when article changes
  $: if (article) {
    isLiked = article.isLiked || false;
    likesCount = article.likesCount || 0;
    isFollowing = article.author?.isFollowing || false;
  }

  const toggleLike = async () => {
    if (!data.isLoggedIn) return;

    const articleId = article.id;
    const wasLiked = isLiked;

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
          console.error("Failed to unlike article");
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
    }
  };

  //todo:
  const toggleBookmark = async () => {
    if (!data.isLoggedIn) return;
    const articleId = article.id;
    const wasBookmarked = isBookmarked;
    try {
      const method = isBookmarked ? "DELETE" : "POST";
      const res = await fetch(
        `${BASE_URL}/articles/${article.id}/bookmarks/users/${data.user.id}`,
        {
          method,
          headers: { "Content-Type": "application/json" },
          credentials: "include"
        }
      );
      isBookmarked = !isBookmarked;
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      // Revert on error
      article.isBookmarked = wasBookmarked;
    }
  };

  const toggleFollow = async () => {
    if (!data.isLoggedIn) return;

    const userId = data.user.id;
    const followeeId = article.author.id;
    const wasFollowing = isFollowing;

    try {
      if (isFollowing) {
        // Unfollow the user
        const response = await fetch(`${BASE_URL}/users/${userId}/follows/users/${followeeId}`, {
          method: "DELETE",
          credentials: "include"
        });

        if (response.ok) {
          isFollowing = false;
        } else {
          console.error("Failed to unfollow user");
        }
      } else {
        // Follow the user
        const response = await fetch(`${BASE_URL}/users/${userId}/follows/users/${followeeId}`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          }
        });

        if (response.ok) {
          isFollowing = true;
        } else {
          console.error("Failed to follow user");
        }
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
      // Revert on error
      isFollowing = wasFollowing;
    }
  };

  const safeHTML = (html) => {
    // DOMPurify will strip out everything that contains dangerous HTML and thereby prevent XSS attacks and other nastiness.
    return DOMPurify ? DOMPurify.sanitize(html) : html;
  };

  const incrementViewCount = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/articles/${articleId}/view`, {
        method: "PATCH",
        credentials: "include"
      });
      if (!resp.ok) return;
      await invalidate(`${BASE_URL}/articles/${articleId}`);
    } catch (error) {
      console.error(error);
    }
  };

  const onClickAuthor = () => {
    goto(`/profile/${article?.author?.id}`);
  };

  onMount(() => {
    if (!data?.isLoggedIn) return;
    if (data?.user?.id == data?.article?.author?.id) return;
    incrementViewCount();
  });
</script>

<svelte:head>
  <title>Article</title>
</svelte:head>

<div class="container">
  <GoBack btnText="Back to Articles" previousPage="/" />

  <div class="card">
    <img
      class="card-image"
      src={article && article.headerImageUrl
        ? `${IMAGES_URL}${article?.headerImageUrl}`
        : `${IMAGES_URL}/images/default-article-header.png`}
      alt={article?.title}
    />

    <p class="card-title">{article?.title}</p>

    <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="author-btns">
      <div class="author">
        <div class="author-img-name">
          <img
            class="author-img"
            src={getAvatarUrl(article?.author?.avatarUrl, IMAGES_URL)}
            alt={article?.author?.name}
            on:click={onClickAuthor}
          />
          <div class="author-name-views-date">
            <p class="author-name" on:click={onClickAuthor}>
              {article?.author?.name}
            </p>
            <div class="author-views-date">
              <IconText
                class="icon"
                icon="mdi-light:calendar"
                text={dayjs(article?.createdAt).format("MMMM DD, YYYY")}
              />
              <IconText
                class="icon"
                icon="mdi-light:eye"
                text={`${formatNumToReadableStr(article?.viewCount)} views`}
              />
            </div>
          </div>
        </div>
        {#if data.isLoggedIn}
          <IconToggleBtn
            isOn={isFollowing}
            iconOn={"material-symbols:person-remove-outline"}
            iconOff={"material-symbols:person-add-outline"}
            callAPI={toggleFollow}
          />
        {/if}
      </div>

      <div class="card-btns">
        {#if data.isLoggedIn}
          <IconToggleFilledBtn
            isOn={isLiked}
            iconOn={"mdi:cards-heart"}
            iconOff={"mdi:cards-heart-outline"}
            callAPI={toggleLike}
            text={formatNumToReadableStr(likesCount)}
          />
          <IconToggleFilledBtn
            isOn={isBookmarked}
            iconOn={"mdi:bookmark"}
            iconOff={"mdi:bookmark-outline"}
            callAPI={toggleBookmark}
            text={"Save"}
          />

          <button class="icon-btn" on:click={() => (showShareDialog = true)}>
            <IconToggleBtn iconOff="mdi:share-variant" iconOn="mdi:share-variant" />
            <span>Share</span>
          </button>
          <ShareArticle
            bind:open={showShareDialog}
            articleTitle={article?.title}
            articleId={article?.id}
          />
        {/if}
      </div>
    </div>

    <div class="line"></div>

    <div class="card-description">
      {@html safeHTML(article?.content)}
    </div>
  </div>
  <div class="card">
    <Comments articleId={data.article?.id} {data} articleAuthorId = {data.article?.author.id}/>
  </div>
</div>

<style>
  .icon-btn {
    display: flex;
    align-items: center;
    font-size: 1rem;
    color: black;
    border: 1px solid lightgray;
    border-radius: 0.5rem;
    padding: 0.4rem 0.8rem;
    background-color: var(--background);
    gap: 0.5rem;
    transition: all 0.4s ease;
    cursor: pointer;
    height: 34px;
  }
  .container {
    display: flex;
    flex-direction: column;
    padding: 1rem min(30rem, 15%);
    gap: 1.5rem;

    & .card {
      flex: 1;
      border-radius: 10px;
      background: #fff;
      box-shadow: 0 2px 1px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      padding: 2rem;

      @media (max-width: 1200px) {
        &.card {
          padding: 1rem 5%;
        }
      }

      & .card-image {
        width: 100%;
        height: 20rem;
        border-radius: 10px;
        border-bottom-left-radius: 0;
        border-bottom-right-radius: 0;
        object-fit: cover;
      }

      & .card-title {
        font-size: 2.25rem;
        line-height: 2.25rem;
        height: 2.6rem;
        overflow: hidden;
      }

      & .author {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;

        & .author-img-name {
          display: flex;
          gap: 0.5rem;

          & .author-img {
            width: 3rem;
            height: 3rem;
            border-radius: 50%;
            margin-right: 0.5rem;
            cursor: pointer;
          }

          & .author-name-views-date {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;

            & .author-name {
              font-size: 1rem;
              cursor: pointer;
            }

            & .author-views-date {
              display: flex;
              flex-direction: row;
              font-size: 0.875rem;
              color: var(--color-gray-500);
              gap: 0.5rem;

              & .icon {
                font-size: 1rem;
                color: black;
              }
            }

            @media (max-width: 1200px) {
              & .author-views-date {
                flex-direction: column;
              }
            }
          }
        }
      }

      & .card-btns {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      & .line {
        border-bottom: 1px solid lightgray;
      }

      /* The following style should be the same as TinyMCE editor content style. */
      & .card-description {
        & * {
          /* font-family, margin and box-sizing is defined in app.css */
          line-height: 1.6;
          color: black;
        }
        & h1,
        h2,
        h3 {
          font-weight: 600;
          margin: 0.5em 0;
        }
        & ul,
        ol {
          padding: 0 1rem;
        }
        & p {
          margin: 0.5em 0;
        }
        & img {
          max-width: 100%;
          height: auto;
          object-fit: cover;
        }
        & blockquote {
          border-left: 4px solid #ddd;
          padding-left: 1rem;
          color: #666;
        }
        & pre {
          background: #f5f5f5;
          padding: 0.8rem;
          overflow: auto;
        }
      }
    }
  }

  @media (max-width: 1200px) {
    .container {
      padding: 1rem 5%;
    }
  }
</style>
