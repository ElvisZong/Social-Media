<script>
  import { goto } from "$app/navigation";
  import IconBtn from "$lib/components/IconBtn.svelte";
  import Icon from "@iconify/svelte";
  import SavedScroll from "$lib/components/SavedScroll.svelte";

  export let data;

  let query = "";
  let articles = data.articles;

  // filter articles according to query
  $: filteredArticles = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(query.toLowerCase()) ||
      article.content.toLowerCase().includes(query.toLowerCase()) ||
      article.author.name.toLowerCase().includes(query.toLowerCase())
  );

  function backToHome() {
    goto("/");
  }
</script>

<div class="save">
  <div class="cotainer">
    <div class="header">
      <IconBtn
        btnText={"Back to Articles"}
        icon="material-symbols-light:arrow-left-alt"
        isFilled={false}
        onClick={backToHome}
      />
    </div>
    <h1 class="title">Saved Articles</h1>
    <p>{data.articles.length} articles saved</p>
    <div class="search">
      <Icon icon="mdi-light:magnify" />
      <input
        type="text"
        placeholder="Search saved article by title, content or author name..."
        bind:value={query}
      />
    </div>

    <SavedScroll {data} {filteredArticles} />
  </div>
</div>

<style>
  .save {
    padding: 1rem min(10rem, 5%) 1rem min(10rem, 5%);
    width: 100%;
    align-items: center;
    &.container {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      align-items: center;

      & .title {
        font-size: 2rem;
      }

      @media (max-width: 768px) {
        & .search-bar {
          flex-direction: column;
        }
      }
    }
  }

  .search {
    display: flex;
    align-items: center;
    width: 100%;
    max-width: 500px;
    margin: 1rem auto;
    padding: 0.5rem 1rem;
    border: 2px solid #ccc;
    border-radius: 9999px;
    background-color: #f9f9f9;
    transition:
      border-color 0.2s,
      box-shadow 0.2s;
  }

  .search:hover {
    border-color: #c66;
    box-shadow: 0 2px 6px rgba(198, 102, 102, 0.2);
  }

  .search:focus-within {
    border-color: #c66;
    box-shadow: 0 2px 8px rgba(198, 102, 102, 0.3);
  }

  .search input {
    border: none;
    outline: none;
    flex: 1;
    background: transparent;
    font-size: 1rem;
    color: #333;
  }

  .search input::placeholder {
    color: #aaa;
  }
  p {
    margin: 10px;
  }
  h1{
    margin-left: 10px;
  }
</style>
