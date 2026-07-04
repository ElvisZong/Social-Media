<script>
  /**
   * EditArticle page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import ArticleForm from "$lib/components/ArticleForm.svelte";
  import GoBack from "$lib/components/GoBack.svelte";

  export let data;
</script>

<svelte:head>
  <title>Edit Article</title>
</svelte:head>

<div class="container">
  <GoBack />
  <ArticleForm formTitle="Edit Article" {data} isEditForm={true} />
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    padding: 1rem min(30rem, 15%);
    gap: 1.5rem;
  }

  @media (max-width: 1200px) {
    .container {
      padding: 1rem 5%;
    }
  }
</style>
