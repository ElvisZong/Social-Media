<script>
  /**
   * Articles Scroll
   * Used in Home page, MyArticles page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import ArticleCard from "./ArticleCard.svelte";
  import { onDestroy, onMount } from "svelte";
  import Icon from "@iconify/svelte";
  import AddNewArticleCard from "./AddNewArticleCard.svelte";
  import NoArticleMessage from "./NoArticleMessage.svelte";

  export let data;
  export let fetchArticlesFromAPI = async (page = 1) => {};
  export let showAddIfNoContent = false;
  export let onClickCreateNewArticle = () => {};
  export let showEditDelete = false;
  export let onFollowSuccess = () => {}; // Callback to refresh data after follow/unfollow
  let articles = [];
  let currentPage = 1;
  let hasMore = true;
  let isLoading = false;

  export let fetchArticles = async (page = 1, append = false) => {
    isLoading = true;
    console.log("page ", page, "append", append);
    try {
      const data = await fetchArticlesFromAPI(page);
      if (!data || !data.articles) return;

      if (append) articles = [...articles, ...data.articles];
      else articles = data.articles;
      currentPage = page;
      hasMore = articles.length < data.totalCount;
    } catch (error) {
      console.error(error);
    } finally {
      isLoading = false;
    }
  };

  const handleScroll = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const currentScrollPosition = window.scrollY;
    // Check if the user is near the bottom (within 500px)
    if (currentScrollPosition > scrollableHeight - 500 && !isLoading && hasMore) {
      fetchArticles(currentPage + 1, true);
    }
  };

  onMount(() => {
    window.addEventListener("scroll", handleScroll);
  });

  onDestroy(() => {
    window.removeEventListener("scroll", handleScroll);
  });
</script>

<div class="gallery">
  {#if articles.length == 0}
    {#if showAddIfNoContent}
      <AddNewArticleCard {onClickCreateNewArticle} />
    {:else}
      <div class="no-article">
        <NoArticleMessage />
      </div>
    {/if}
  {:else}
    {#each articles as article (article.id)}
      <div class="card">
        <ArticleCard {article} {showEditDelete} {fetchArticles} {data} {onFollowSuccess} />
      </div>
    {/each}
  {/if}

  {#if isLoading}
    <div class="loading-container">
      <Icon class="loading" icon="mdi-light:loading" />
    </div>
  {/if}
</div>

<style>
  .gallery {
    flex: 1;
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;

    & .card {
      width: calc((100% - (2 * 1rem)) / 3);
      display: flex;
    }

    & .no-article {
      flex: 1;
      height: 30rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }

    @media (max-width: 900px) {
      & .card {
        width: calc((100% - 20px) / 2);
      }
    }

    @media (max-width: 768px) {
      & .card {
        width: 100%;
      }
    }

    & .loading-container {
      display: flex;
      width: 100%;
      justify-content: center;

      & .loading {
        font-size: 2rem;
        animation: spin 1s linear infinite;
      }
    }
  }
</style>
