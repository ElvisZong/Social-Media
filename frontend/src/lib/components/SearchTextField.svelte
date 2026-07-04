<script>
  /**
   * Search Bar
   * Used in ArticleGallery, My Articles page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";

  export let searchText = "";
  export let placeholder = "Search by title, content or author name...";
</script>

<div class="search">
  <Icon icon="mdi-light:magnify" />
  <input type="text" {placeholder} bind:value={searchText} />
</div>

<style>
  .search {
    display: flex;
    align-items: center;
    border: 1px solid lightgray;
    border-radius: 0.5rem;
    padding: 0.3rem 0.5rem 0.3rem 0.5rem;
    gap: 0.5rem;
    background-color: var(--input-background);

    & input {
      flex-grow: 1;
      border: 0;
      outline: none;
      font-size: 1rem;
      background-color: transparent;
    }
  }
</style>
