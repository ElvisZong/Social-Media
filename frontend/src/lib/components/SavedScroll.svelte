<script>
  import Icon from "@iconify/svelte";
  import NoArticleSaved from "./NoArticleSaved.svelte";
  import SavedArticleCard from "./SavedArticleCard.svelte";
  export let data;
  export let filteredArticles = [];
  let isLoading = false;
</script>

<div class="gallery">
  {#if filteredArticles.length == 0}
    <div class="no-article">
      <NoArticleSaved />
    </div>
  {:else}
    {#each filteredArticles as article (article.id)}
      <div class="card">
        <SavedArticleCard {data} {article} />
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
