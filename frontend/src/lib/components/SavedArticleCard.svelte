<script>
  import dayjs from "dayjs";
  import IconText from "./IconText.svelte";
  import IconToggleBtn from "./IconToggleBtn.svelte";
  import { BASE_URL, IMAGES_URL } from "../js/api-urls";
  import { getAvatarUrl, getArticleImageUrl } from "../js/ui";
  import { goto } from "$app/navigation";

  export let article = {};
  export let isLoggedIn = false;
  export let data;

  $: isBookmarked = article.Bookmarked;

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

  const toggleFollow = () => {
    // TODO: call API
  };

  const onClickArticle = () => {
    goto(`/articles/${article?.id}`);
  };
</script>

<div class="card">
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div on:click={onClickArticle}>
    <img class="card-image" src={getArticleImageUrl(article?.headerImageUrl, IMAGES_URL)} alt={article.title} />
    <div class="card-body">
      <div class="author">
        <div class="author-img-name">
          <img
            class="author-img"
            src={getAvatarUrl(article?.author?.avatarUrl, IMAGES_URL)}
            alt={article?.author?.name}
          />
          <p class="author-name">{article?.author?.name}</p>
        </div>
        {#if isLoggedIn}
          <IconToggleBtn
            isOn={article?.author?.isFollowing}
            iconOn={"material-symbols:person-remove-outline"}
            iconOff={"material-symbols:person-add-outline"}
            callAPI={toggleFollow}
          />
        {/if}
      </div>
      <p class="card-title">{article?.title}</p>
      <p class="card-description">{article?.contentPreview}</p>
    </div>
    <div class="card-footer">
      <div class="card-likes-date">
        <IconText
          icon="mdi-light:calendar"
          text={dayjs(article?.createdAt).format("MMM DD, YYYY")}
        />
      </div>
      <IconToggleBtn
        isOn={isBookmarked}
        iconOn={"material-symbols:bookmark"}
        iconOff={"material-symbols-light:bookmark-outline"}
        callAPI={toggleBookmark}
      />
    </div>
  </div>
</div>

<style>
  .card {
    flex: 1;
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
    }
  }

  @media only screen and (max-width: 768px) {
    .card {
      width: 100%;
    }
  }
</style>
